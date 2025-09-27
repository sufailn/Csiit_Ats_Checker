import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { ATSScorer, EnrichedScoringResult } from '@/lib/ats-scorer'
import { hashKey, AtsScoreCache } from '@/lib/ats-config'
import { segmentResume, type SegmentedResume } from '@/lib/resume-segmentation'
// Static imports for better Vercel compatibility
import mammoth from 'mammoth'
import pdfParse from 'pdf-parse'

// Very loose brute-force text extraction (last resort before OCR)
function bruteForceExtract(buffer: Buffer): string {
    try {
        const raw = buffer.toString('latin1')
        // Collect sequences of printable characters that look like words
        const pattern = /[A-Za-z0-9@#&(),\.\-\/]{3,}(?:[ \t]+[A-Za-z0-9@#&(),\.\-\/]{2,}){2,}/g
        const matches = raw.match(pattern) || []
        // Deduplicate while preserving order
        const seen = new Set<string>()
        const parts: string[] = []
        for (const m of matches) {
            const cleaned = m.replace(/[^A-Za-z0-9@#&(),\.\-\/_ ]+/g, ' ').trim()
            if (cleaned.length > 5 && !seen.has(cleaned)) {
                seen.add(cleaned)
                parts.push(cleaned)
            }
            if (parts.join(' ').length > 8000) break // safety cap
        }
        const text = parts.join('\n')
        return text
    } catch (e) {
        console.error('bruteForceExtract failed:', e)
        return ''
    }
}

// OCR function for image-based PDFs (Web hosting compatible)
async function extractTextWithOCR(buffer: Buffer): Promise<string> {
    try {
        console.log('Attempting browser-compatible OCR...')

        // Use Tesseract.js in browser mode (no file system dependencies)
        const { createWorker } = await import('tesseract.js')

        // Try to extract embedded images from PDF buffer directly
        const pdfData = new Uint8Array(buffer)

        // Simple approach: Try to find embedded JPEG images in PDF
        const jpegMarkers = []
        for (let i = 0; i < pdfData.length - 10; i++) {
            // Look for JPEG markers in PDF
            if (pdfData[i] === 0xFF && pdfData[i + 1] === 0xD8) { // JPEG start
                const endIdx = findJpegEnd(pdfData, i)
                if (endIdx > i) {
                    jpegMarkers.push({ start: i, end: endIdx })
                }
            }
        }

        if (jpegMarkers.length === 0) {
            throw new Error('No embedded images found in PDF for OCR')
        }

        // Extract and process first image with OCR
        const firstImage = Buffer.from(pdfData.slice(jpegMarkers[0].start, jpegMarkers[0].end))

        const worker = await createWorker('eng')
        const { data: { text } } = await worker.recognize(firstImage)
        await worker.terminate()

        return text.trim()

    } catch (error) {
        console.error('Browser-compatible OCR failed:', error)
        throw error
    }
}

// Helper function to find JPEG end marker
function findJpegEnd(data: Uint8Array, start: number): number {
    for (let i = start + 2; i < data.length - 1; i++) {
        if (data[i] === 0xFF && data[i + 1] === 0xD9) { // JPEG end
            return i + 2
        }
    }
    return -1
}

export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const formData = await request.formData()
        const file = formData.get('resume') as File
        const jobDescription = formData.get('jobDescription') as string

        if (!file || !jobDescription) {
            return NextResponse.json(
                { error: 'Resume file and job description are required' },
                { status: 400 }
            )
        }

        // Extract text from file with better error handling
        let resumeText = ''
        const fileType = file.type
        const fileName = file.name.toLowerCase()

        console.log(`Processing file: ${fileName}, type: ${fileType}, size: ${file.size}`)

        try {
            if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
                try {
                    const arrayBuffer = await file.arrayBuffer()
                    const buffer = Buffer.from(arrayBuffer)

                    console.log(`Attempting to parse PDF, buffer size: ${buffer.length}`)

                    // Try multiple PDF parsing methods
                    let pdfText = ''

                    // Method 1: Try pdf-parse with enhanced settings for Vercel
                    try {
                        console.log(`[PDF-PARSE] Processing PDF, buffer size: ${buffer.length}`)
                        const pdfData = await pdfParse(buffer, {
                            max: 20, // Limit pages for serverless performance
                            version: 'v1.10.100'
                        })
                        pdfText = pdfData.text
                        console.log(`[PDF-PARSE] Success - ${pdfText.length} chars from ${pdfData.numpages} pages`)

                        // Quality check
                        const meaningfulWords = pdfText.split(/\s+/).filter(w => w.length > 2 && /[a-zA-Z]/.test(w)).length
                        if (meaningfulWords < 10) {
                            throw new Error(`Low quality text: ${meaningfulWords} meaningful words`)
                        }
                    } catch (pdfParseError) {
                        console.error('pdf-parse failed, trying pdfjs-dist:', pdfParseError)

                        // Method 2: Try pdfjs-dist (Mozilla's PDF.js)
                        try {
                            const pdfjsLib = await import('pdfjs-dist')

                            // Load PDF document
                            const loadingTask = pdfjsLib.getDocument({ data: buffer })
                            const pdf = await loadingTask.promise

                            let fullText = ''

                            // Extract text from all pages (limit to first 10 pages for performance)
                            for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 10); pageNum++) {
                                const page = await pdf.getPage(pageNum)
                                const textContent = await page.getTextContent()
                                const pageText = textContent.items
                                    .map((item) => ('str' in item ? item.str : ''))
                                    .join(' ')
                                fullText += pageText + '\n'
                            }

                            pdfText = fullText.trim()
                            console.log(`PDF parsed with pdfjs-dist, text length: ${pdfText.length}`)

                        } catch (pdfjsError) {
                            console.error('pdfjs-dist failed, trying basic extraction:', pdfjsError)

                            // Method 3: Try basic text extraction
                            try {
                                // Convert buffer to string and try to extract readable text
                                const bufferText = buffer.toString('binary')
                                // Look for text patterns in PDF - simplified regex for compatibility
                                const textPatterns = [
                                    /BT[\s\S]*?ET/g, // PDF text objects
                                    /Tj\s*\[(.*?)\]/g, // PDF text show operators
                                    /\s([A-Za-z]{3,}\s+[A-Za-z\s,\.]{10,})/g // Readable text patterns
                                ]

                                let extractedText = ''
                                for (const pattern of textPatterns) {
                                    const matches = bufferText.match(pattern)
                                    if (matches && matches.length > 0) {
                                        extractedText += matches.join(' ').replace(/[^\w\s\.,@-]/g, ' ')
                                    }
                                }

                                if (extractedText.length > 25) {
                                    pdfText = extractedText.replace(/\s+/g, ' ').trim()
                                    console.log(`PDF parsed with basic extraction, text length: ${pdfText.length}`)
                                } else {
                                    console.log('Basic pattern extraction too small, attempting brute-force sequence scan...')
                                    const brute = bruteForceExtract(buffer)
                                    if (brute && brute.replace(/\s+/g, ' ').trim().length > 25) {
                                        pdfText = brute.replace(/\s+/g, ' ').trim()
                                        console.log(`PDF parsed with brute-force extraction, text length: ${pdfText.length}`)
                                    } else {
                                        // Method 4: Try OCR for image-based PDFs
                                        console.log('Attempting OCR extraction for image-based / glyph-only PDF...')
                                        try {
                                            const ocrText = await extractTextWithOCR(buffer)
                                            if (ocrText && ocrText.length > 15) {
                                                pdfText = ocrText.replace(/\s+/g, ' ').trim()
                                                console.log(`PDF parsed with OCR, text length: ${pdfText.length}`)
                                            } else {
                                                throw new Error('No readable text found in PDF using any method including OCR')
                                            }
                                        } catch (ocrError) {
                                            console.error('OCR extraction failed:', ocrError)
                                            throw new Error('This PDF file cannot be read. It may be password protected, heavily corrupted, or contain no readable text. Please try converting to DOCX or TXT format.')
                                        }
                                    }
                                }
                            } catch (basicError) {
                                console.error('All PDF extraction methods failed:', basicError)
                                throw new Error('This PDF file cannot be read. It may be image-based, password protected, or corrupted. Please try converting to DOCX or TXT format.')
                            }
                        }
                    }

                    resumeText = pdfText

                    if (!resumeText.trim()) {
                        throw new Error('PDF was processed but no readable text was found. The file may contain only images.')
                    }

                } catch (pdfError) {
                    console.error('PDF parsing failed:', pdfError)
                    const errorMsg = pdfError instanceof Error ? pdfError.message : 'Failed to parse PDF file'
                    throw new Error(errorMsg)
                }
            } else if (
                fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                fileName.endsWith('.docx')
            ) {
                try {
                    console.log(`[DOCX] Processing file: ${fileName}`)
                    const arrayBuffer = await file.arrayBuffer()
                    const buffer = Buffer.from(arrayBuffer)

                    const result = await mammoth.extractRawText({ buffer })
                    resumeText = result.value

                    console.log(`[DOCX] Success - Extracted ${resumeText.length} characters`)

                    // Validate content quality
                    const meaningfulWords = resumeText.split(/\s+/).filter(w => w.length > 2 && /[a-zA-Z]/.test(w)).length
                    if (meaningfulWords < 5) {
                        throw new Error(`DOCX contains insufficient text: ${meaningfulWords} words`)
                    }
                } catch (docxError) {
                    console.error('[DOCX] Parsing failed:', docxError)
                    throw new Error('Failed to parse DOCX file. Please ensure it contains readable text.')
                }
            } else if (fileType === 'application/msword' || fileName.endsWith('.doc')) {
                // For .doc files, try text extraction (limited support)
                try {
                    resumeText = await file.text()
                    console.log(`DOC parsed as text, length: ${resumeText.length}`)
                } catch (docError) {
                    console.error('DOC parsing failed:', docError)
                    throw new Error('Failed to parse DOC file. Please convert to DOCX or PDF for better compatibility.')
                }
            } else if (fileType === 'text/plain' || fileName.endsWith('.txt')) {
                try {
                    resumeText = await file.text()
                    console.log(`TXT parsed successfully, length: ${resumeText.length}`)
                } catch (txtError) {
                    console.error('TXT parsing failed:', txtError)
                    throw new Error('Failed to parse text file.')
                }
            } else {
                return NextResponse.json(
                    { error: 'Unsupported file type. Please upload PDF, DOCX, DOC, or TXT files.' },
                    { status: 400 }
                )
            }
        } catch (parseError) {
            console.error('File parsing error:', parseError)
            const errorMessage = parseError instanceof Error ? parseError.message : 'Unable to parse the uploaded file. Please ensure it is not corrupted.'
            return NextResponse.json(
                { error: errorMessage },
                { status: 400 }
            )
        }

        if (!resumeText || !resumeText.trim()) {
            return NextResponse.json(
                { error: 'No text content found in the uploaded file. Please ensure the file contains readable text.' },
                { status: 400 }
            )
        }

        // Enhanced text preprocessing for better keyword extraction
        resumeText = resumeText
            .replace(/\u0000/g, '') // Remove null characters
            .replace(/[\r\n\t]+/g, ' ') // Normalize whitespace
            .replace(/\s{2,}/g, ' ') // Remove multiple spaces
            .trim()

        console.log(`[ANALYSIS] Text preprocessing completed - Final length: ${resumeText.length}`)

        // Enhanced validation
        const wordCount = resumeText.split(/\s+/).filter(w => w.length > 1).length
        const meaningfulWords = resumeText.split(/\s+/).filter(w => w.length > 2 && /[a-zA-Z]/.test(w)).length

        console.log(`[ANALYSIS] Quality metrics - Words: ${wordCount}, Meaningful: ${meaningfulWords}`)

        if (meaningfulWords < 10) {
            const sample = resumeText.substring(0, 200) + (resumeText.length > 200 ? '...' : '')
            console.error(`[ANALYSIS] Poor text quality. Sample: "${sample}"`)
            throw new Error(`Text quality too poor for analysis. Only ${meaningfulWords} meaningful words found.`)
        }

        // Segment resume early (non-blocking if fails)
        let segmented: SegmentedResume | null = null
        try { segmented = segmentResume(resumeText) } catch (e) { console.warn('Segmentation failed', e) }

        // Caching key (job description + resume slice to keep key short)
        const cacheKey = hashKey(jobDescription + '::' + resumeText.slice(0, 4000))
        let analysisResult = AtsScoreCache.get(cacheKey) as EnrichedScoringResult | undefined
        if (!analysisResult) {
            const scorer = new ATSScorer(jobDescription)
            analysisResult = scorer.calculateScore(resumeText)
            AtsScoreCache.set(cacheKey, analysisResult)
        }

        // Dynamic import for Prisma (serverless compatibility)
        const { prisma } = await import('@/lib/prisma')

        // Save to database
        const resume = await prisma.resume.create({
            data: {
                userId: session.user.id,
                fileName: file.name,
                originalText: resumeText,
                jobDescription: jobDescription,
                atsScore: analysisResult.score,
                suggestions: JSON.stringify(analysisResult.suggestions),
                breakdown: JSON.stringify(analysisResult.breakdown)
            }
        })

        console.log(`Resume analysis completed for user ${session.user.id}, score: ${analysisResult.score}`)

        return NextResponse.json({
            success: true,
            resumeId: resume.id,
            score: analysisResult.score,
            breakdown: analysisResult.breakdown,
            suggestions: analysisResult.suggestions,
            missingKeywords: analysisResult.missingKeywords,
            foundKeywords: analysisResult.foundKeywords,
            categories: analysisResult.categories,
            keywordDetails: analysisResult.keywordDetails,
            stacks: analysisResult.stacks,
            repetitionFlag: analysisResult.repetitionFlag,
            sections: segmented
        })

    } catch (error) {
        console.error('Resume analysis error:', error)
        return NextResponse.json(
            { error: 'Internal server error. Please try again.' },
            { status: 500 }
        )
    }
}