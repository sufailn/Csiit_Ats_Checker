import { CATEGORY_KEYWORDS, STOP_WORDS, SYNONYMS, CATEGORY_WEIGHTS, ACTION_VERBS, STACK_DEFINITIONS, REPETITION_CONFIG } from './ats-config'
import type { StackCoverage } from './ats-config'

interface ATSCriteria { keywordMatches: number; sectionCompleteness: number; formatCompliance: number; contactInfo: number; experienceRelevance: number }
interface ScoreBreakdown extends ATSCriteria { totalScore: number; repetitionPenalty: number }
export interface KeywordDetail { term: string; canonical: string; category: string; weight: number; count: number; firstIndex: number }
export interface CategoryCoverage { category: string; present: string[]; missing: string[]; coverage: number }
export interface EnrichedScoringResult { score: number; breakdown: ScoreBreakdown; suggestions: string[]; keywordDetails: KeywordDetail[]; categories: CategoryCoverage[]; stacks: StackCoverage[]; missingKeywords: string[]; foundKeywords: string[]; repetitionFlag: boolean }

export class ATSScorer {
    private normalizedJob: string
    private jobTokens: string[]
    private requiredSections = ['experience', 'education', 'skills', 'contact']
    constructor(jobDescription: string) {
        this.normalizedJob = this.normalize(jobDescription)
        this.jobTokens = this.tokenize(this.normalizedJob)
    }

    // Basic normalization & lightweight stemming (English naive)
    private normalize(text: string): string {
        return text
            .replace(/\r\n?|\n/g, ' ') // flatten lines
            .replace(/[“”]/g, '"')
            .replace(/[’']/g, "'")
            .toLowerCase()
    }

    private stem(word: string): string {
        // Very light stemmer (avoid heavy libs) – remove common suffixes
        return word
            .replace(/(ing|ers|er|ies|ied|ly|ness|ments|ment|ation|ations|ed|s)$/, '')
    }

    private tokenize(text: string): string[] { return text.replace(/[^a-z0-9+.# ]/gi, ' ').split(/\s+/).filter(t => t && !STOP_WORDS.includes(t)) }
    private canonicalize(term: string): { canonical: string; category: string } {
        for (const [canon, variants] of Object.entries(SYNONYMS)) {
            if (canon === term) return { canonical: canon, category: this.detectCategory(canon) }
            if (variants.includes(term)) return { canonical: canon, category: this.detectCategory(canon) }
        }
        return { canonical: term, category: this.detectCategory(term) }
    }
    private detectCategory(term: string): string {
        for (const [cat, list] of Object.entries(CATEGORY_KEYWORDS) as [string, ReadonlyArray<string>][]) {
            if ((list as ReadonlyArray<string>).includes(term)) return cat
        }
        return 'other'
    }
    private extractPhrases(tokens: string[]): string[] { // simple n-gram pass
        const phrases = new Set<string>()
        for (let i = 0; i < tokens.length - 1; i++) {
            const bigram = tokens[i] + ' ' + tokens[i + 1]
            const phraseList: ReadonlyArray<string> = CATEGORY_KEYWORDS.phrase as ReadonlyArray<string>
            if (phraseList.includes(bigram)) phrases.add(bigram)
            if (i < tokens.length - 2) {
                const trigram = bigram + ' ' + tokens[i + 2]
                if (phraseList.includes(trigram)) phrases.add(trigram)
            }
        }
        return [...phrases]
    }
    private buildKeywordUniverse(): { canonical: string; category: string; weight: number }[] {
        const base: { canonical: string; category: string; weight: number }[] = []
        for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
            words.forEach(w => base.push({ canonical: w, category: cat, weight: CATEGORY_WEIGHTS[cat] || 1 }))
        }
        // Add phrases discovered dynamically from job description tokens
        const dynamicPhrases = this.extractPhrases(this.jobTokens)
        dynamicPhrases.forEach(p => base.push({ canonical: p, category: 'phrase', weight: CATEGORY_WEIGHTS['phrase'] }))
        return base
    }

    public calculateScore(resumeText: string): EnrichedScoringResult {
        console.log('[SCORING] Starting ATS analysis...')

        try {
            const normalizedResume = this.normalize(resumeText)
            const resumeTokens = this.tokenize(normalizedResume)
            console.log(`[SCORING] Tokenized resume: ${resumeTokens.length} tokens`)

            const resumeIndex = new Map<string, number[]>()
            resumeTokens.forEach((t, i) => {
                const { canonical } = this.canonicalize(t)
                if (!resumeIndex.has(canonical)) resumeIndex.set(canonical, [])
                resumeIndex.get(canonical)!.push(i)
            })
            console.log(`[SCORING] Built resume index with ${resumeIndex.size} unique terms`)

            const universe = this.buildKeywordUniverse()
            console.log(`[SCORING] Keyword universe contains ${universe.length} terms`)

            const keywordDetails: KeywordDetail[] = []
            let achieved = 0
            let possible = 0
            const presentSet = new Set<string>()

            // Enhanced keyword matching with better logging
            for (const kw of universe) {
                possible += kw.weight
                let occurrences = resumeIndex.get(kw.canonical) || []

                // Try synonym lookup if direct match fails
                if (occurrences.length === 0) {
                    occurrences = this.lookupSynonym(kw.canonical, resumeIndex)
                }

                // Try partial/fuzzy matching for important keywords
                if (occurrences.length === 0 && kw.weight > 1) {
                    occurrences = this.fuzzyMatch(kw.canonical, resumeIndex)
                }

                if (occurrences.length > 0) {
                    achieved += kw.weight
                    presentSet.add(kw.canonical)
                    keywordDetails.push({
                        term: kw.canonical,
                        canonical: kw.canonical,
                        category: kw.category,
                        weight: kw.weight,
                        count: occurrences.length,
                        firstIndex: occurrences[0]
                    })
                } else {
                    keywordDetails.push({
                        term: kw.canonical,
                        canonical: kw.canonical,
                        category: kw.category,
                        weight: kw.weight,
                        count: 0,
                        firstIndex: -1
                    })
                }
            }

            console.log(`[SCORING] Keyword analysis: ${presentSet.size} found, ${universe.length - presentSet.size} missing, score: ${achieved}/${possible}`)
            const keywordScore = possible ? achieved / possible : 0
            console.log(`[SCORING] Keyword score: ${(keywordScore * 100).toFixed(1)}%`)

            const sectionCompleteness = this.checkSections(normalizedResume)
            console.log(`[SCORING] Section completeness: ${(sectionCompleteness * 100).toFixed(1)}%`)
            const formatCompliance = this.checkFormat(resumeText)
            const contactInfo = this.checkContactInfo(resumeText)
            const experienceRelevance = this.calculateExperienceRelevance(normalizedResume)
            const repetitionPenaltyInfo = this.computeRepetitionPenalty(resumeTokens)

            const rawTotal = (
                keywordScore * 0.40 +
                sectionCompleteness * 0.25 +
                formatCompliance * 0.15 +
                contactInfo * 0.10 +
                experienceRelevance * 0.10
            )
            const penalized = rawTotal * (1 - repetitionPenaltyInfo.penalty)

            const breakdown: ScoreBreakdown = {
                keywordMatches: Math.round(keywordScore * 100),
                sectionCompleteness: Math.round(sectionCompleteness * 100),
                formatCompliance: Math.round(formatCompliance * 100),
                contactInfo: Math.round(contactInfo * 100),
                experienceRelevance: Math.round(experienceRelevance * 100),
                repetitionPenalty: Math.round(repetitionPenaltyInfo.penalty * 100),
                totalScore: Math.max(0, Math.round(penalized * 100))
            }

            const categories = this.buildCategoryCoverage(universe, keywordDetails)
            const stacks = this.evaluateStacks(resumeIndex)
            const suggestions = this.generateSuggestions(breakdown, { found: [...presentSet], missing: categories.flatMap(c => c.missing).slice(0, 15) }, resumeText, repetitionPenaltyInfo)

            const missingKeywords = categories.flatMap(c => c.missing)
            const foundKeywords = [...presentSet]

            console.log(`[SCORING] Final results - Score: ${breakdown.totalScore}%, Found: ${foundKeywords.length}, Missing: ${missingKeywords.length}`)

            // Ensure we always return valid arrays even if empty
            return {
                score: breakdown.totalScore,
                breakdown,
                suggestions: suggestions || [],
                keywordDetails: keywordDetails || [],
                categories: categories || [],
                stacks: stacks || [],
                missingKeywords: missingKeywords || [],
                foundKeywords: foundKeywords || [],
                repetitionFlag: repetitionPenaltyInfo.flag || false
            }
        } catch (error) {
            console.error('[SCORING] Analysis failed:', error)
            throw new Error(`ATS analysis failed: ${error}`)
        }
    }

    private lookupSynonym(canonical: string, index: Map<string, number[]>): number[] {
        const variants = SYNONYMS[canonical]
        if (!variants) return []
        for (const v of variants) {
            if (index.has(v)) return index.get(v) || []
        }
        return []
    }

    // Enhanced fuzzy matching for important keywords
    private fuzzyMatch(canonical: string, index: Map<string, number[]>): number[] {
        const canonicalLower = canonical.toLowerCase()

        // Try partial matches for compound terms
        if (canonicalLower.includes(' ')) {
            const parts = canonicalLower.split(' ')
            for (const part of parts) {
                if (part.length > 3 && index.has(part)) {
                    return index.get(part) || []
                }
            }
        }

        // Try stem-based matching
        const stemmed = this.stem(canonicalLower)
        if (stemmed !== canonicalLower && index.has(stemmed)) {
            return index.get(stemmed) || []
        }

        // Try common variations
        const variations = [
            canonicalLower.replace(/[-_]/g, ''), // Remove separators
            canonicalLower.replace(/\s+/g, ''), // Remove spaces
            canonicalLower.replace(/\.js$/, ''), // Remove .js extension
            canonicalLower.replace(/\+\+$/, ''), // Remove ++ suffix
        ]

        for (const variation of variations) {
            if (variation !== canonicalLower && index.has(variation)) {
                return index.get(variation) || []
            }
        }

        return []
    }
    private buildCategoryCoverage(universe: { canonical: string; category: string; weight: number }[], details: KeywordDetail[]): CategoryCoverage[] {
        const grouped: Record<string, { present: string[], missing: string[] }> = {}
        universe.forEach(u => {
            if (!grouped[u.category]) grouped[u.category] = { present: [], missing: [] }
            const d = details.find(k => k.canonical === u.canonical)
            if (d && d.count > 0) grouped[u.category].present.push(u.canonical)
            else grouped[u.category].missing.push(u.canonical)
        })
        return Object.entries(grouped).map(([category, v]) => ({ category, present: v.present, missing: v.missing, coverage: v.present.length / (v.present.length + v.missing.length || 1) }))
    }
    private evaluateStacks(index: Map<string, number[]>): StackCoverage[] {
        return STACK_DEFINITIONS.map(def => {
            const present = def.components.filter(c => index.has(c) || (SYNONYMS[c] && SYNONYMS[c].some(v => index.has(v))))
            const missing = def.components.filter(c => !present.includes(c))
            const coverage = present.length / def.components.length
            return { name: def.name, components: def.components, present, missing, coverage }
        }).filter(s => s.coverage > 0)
    }

    private checkSections(resumeText: string): number {
        let foundSections = 0
        const sectionPatterns = {
            experience: /(experience|work\s+history|employment|professional\s+experience|career)/i,
            education: /(education|academic|degree|university|college|school)/i,
            skills: /(skills|technical\s+skills|competencies|abilities|proficiencies)/i,
            contact: /(contact|phone|email|address|linkedin)/i
        }

        for (const [, pattern] of Object.entries(sectionPatterns)) {
            if (pattern.test(resumeText)) {
                foundSections++
            }
        }

        return foundSections / this.requiredSections.length
    }

    private checkFormat(text: string): number {
        let formatScore = 0

        // Check for bullet points
        const hasBulletPoints = /[•\-\*]\s/.test(text)
        if (hasBulletPoints) formatScore += 0.25

        // Check for dates (indicating timeline)
        const hasDates = /\b(19|20)\d{2}\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(text)
        if (hasDates) formatScore += 0.25

        // Check for reasonable length (not too short, not too long)
        const wordCount = text.split(/\s+/).length
        if (wordCount >= 200 && wordCount <= 1000) formatScore += 0.25

        // Check for proper capitalization patterns
        const hasProperCapitalization = /[A-Z][a-z]+(\s[A-Z][a-z]+)*/.test(text)
        if (hasProperCapitalization) formatScore += 0.25

        return formatScore
    }

    private checkContactInfo(text: string): number {
        let contactScore = 0

        // Check for email
        const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/
        if (emailRegex.test(text)) contactScore += 0.4

        // Check for phone number
        const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/
        if (phoneRegex.test(text)) contactScore += 0.3

        // Check for LinkedIn profile
        const linkedinRegex = /(linkedin\.com\/in\/|linkedin\.com\/pub\/)/i
        if (linkedinRegex.test(text)) contactScore += 0.2

        // Check for location/address
        const locationRegex = /\b(street|st|avenue|ave|boulevard|blvd|road|rd|lane|ln|drive|dr|city|state|zip|\d{5})\b/i
        if (locationRegex.test(text)) contactScore += 0.1

        return Math.min(contactScore, 1.0) // Cap at 1.0
    }

    private calculateExperienceRelevance(resumeText: string): number {
        let relevanceScore = 0
        const indicators = ['years of experience', 'experienced in', 'expertise', 'proficient', 'responsible for', 'managed', 'led', 'developed', 'implemented', 'achieved', 'improved', 'increased', 'reduced', 'optimized']
        indicators.forEach(ind => { if (resumeText.includes(ind)) relevanceScore += 0.075 })
        const hasNumbers = /\d+%|\$\d+|\d+\s*(million|thousand|k|m)\b|\d+\s*(years?|months?)\b/i.test(resumeText)
        if (hasNumbers) relevanceScore += 0.25
        let actionVerbCount = 0
        ACTION_VERBS.forEach(v => { if (new RegExp(`\\b${v}\\b`, 'i').test(resumeText)) actionVerbCount++ })
        relevanceScore += (actionVerbCount / ACTION_VERBS.length) * 0.5
        return Math.min(relevanceScore, 1)
    }

    private stemAll(text: string): string {
        return text.split(/\s+/).map(w => this.stem(w)).join(' ')
    }

    private generateSuggestions(
        breakdown: ScoreBreakdown,
        keywordAnalysis: { found: string[]; missing: string[] },
        resumeText: string,
        repetition: { penalty: number; flag: boolean; offenders: string[] }
    ): string[] {
        const suggestions: string[] = []
        if (breakdown.keywordMatches < 70) suggestions.push(`Improve keyword alignment: add missing terms like ${keywordAnalysis.missing.slice(0, 5).join(', ')}`)
        if (breakdown.sectionCompleteness < 75) suggestions.push('Add or strengthen core sections (Experience, Education, Skills, Contact).')
        if (breakdown.formatCompliance < 80) suggestions.push('Improve formatting: bullet points, dates, consistent headings, length 200-1000 words.')
        if (breakdown.contactInfo < 90) suggestions.push('Complete contact info (email, phone, LinkedIn, general location).')
        if (breakdown.experienceRelevance < 70) suggestions.push('Use more action verbs and quantifiable achievements to elevate experience relevance.')
        if (keywordAnalysis.missing.length > 12) suggestions.push('Broaden terminology: incorporate more industry-specific technical and role keywords.')
        if (!/achievement|accomplished|delivered/i.test(resumeText)) suggestions.push('Add explicit achievement statements with metrics (% improvement, time saved, revenue impact).')
        if (repetition.flag) suggestions.push(`Reduce repetitive keyword stuffing of: ${repetition.offenders.slice(0, 5).join(', ')}`)
        return [...new Set(suggestions)].slice(0, 12)
    }

    private computeRepetitionPenalty(tokens: string[]): { penalty: number; flag: boolean; offenders: string[] } {
        const counts = new Map<string, number>()
        tokens.forEach(t => counts.set(t, (counts.get(t) || 0) + 1))
        const offenders = [...counts.entries()].filter(entry => entry[1] > REPETITION_CONFIG.softRepeatThreshold).sort((a, b) => b[1] - a[1])
        let penalty = 0
        if (offenders.length) {
            const worst = offenders[0][1]
            if (worst > REPETITION_CONFIG.maxRepeatPerTerm) penalty += 0.06
        }
        // Density-based stuffing detection
        let denseWindows = 0
        for (let i = 0; i < tokens.length; i += Math.max(10, Math.floor(REPETITION_CONFIG.stuffingWindow / 2))) {
            const windowSlice = tokens.slice(i, i + REPETITION_CONFIG.stuffingWindow)
            if (windowSlice.length < 15) continue
            const local = new Map<string, number>()
            windowSlice.forEach(t => local.set(t, (local.get(t) || 0) + 1))
            const topEntries = [...local.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
            const topSum = topEntries.reduce((s, [, c]) => s + c, 0)
            if (topSum / windowSlice.length > REPETITION_CONFIG.stuffingDensity) denseWindows++
        }
        if (denseWindows >= 2) penalty += 0.06
        penalty = Math.min(penalty, REPETITION_CONFIG.maxPenalty)
        return { penalty, flag: penalty > 0, offenders: offenders.map(o => o[0]) }
    }
}