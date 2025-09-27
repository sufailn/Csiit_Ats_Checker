// Simple rule-based resume section segmentation (free, no ML dependency)
// Extracts: summary, experience, education, skills, projects, certifications

export interface SegmentedResume {
    summary?: string
    experience?: string[]
    education?: string[]
    skills?: string[]
    projects?: string[]
    certifications?: string[]
    raw: string
}

const HEADER_PATTERNS: Record<string, RegExp> = {
    experience: /(experience|work history|professional experience|employment|career)/i,
    education: /(education|academic|qualifications|university|college|school)/i,
    skills: /(skills|technical skills|core competencies|competencies|technologies)/i,
    projects: /(projects?|selected projects|notable projects)/i,
    certifications: /(certifications?|licenses?|credentials)/i,
    summary: /(summary|professional summary|profile|about me|objective)/i
}

// Split text into lines and attempt to map sections
export function segmentResume(raw: string, maxSectionLength = 5000): SegmentedResume {
    const lines = raw.split(/\r?\n|(?<=\.)\s{2,}/).map(l => l.trim()).filter(Boolean)
    const sections: Record<string, string[]> = {}
    let current = 'summary'
    sections[current] = []

    for (const line of lines) {
        const headerKey = detectHeader(line)
        if (headerKey) {
            current = headerKey
            if (!sections[current]) sections[current] = []
            continue
        }
        if (!sections[current]) sections[current] = []
        sections[current].push(line)
    }

    const result: SegmentedResume = { raw }
    if (sections.summary && sections.summary.length) result.summary = truncate(joinClean(sections.summary), maxSectionLength)
    if (sections.experience) result.experience = condenseBullets(sections.experience, maxSectionLength)
    if (sections.education) result.education = condenseBullets(sections.education, maxSectionLength)
    if (sections.skills) result.skills = extractSkills(joinClean(sections.skills))
    if (sections.projects) result.projects = condenseBullets(sections.projects, maxSectionLength)
    if (sections.certifications) result.certifications = condenseBullets(sections.certifications, maxSectionLength)
    return result
}

function detectHeader(line: string): string | null {
    const normalized = line.toLowerCase().replace(/[^a-z0-9 ]/g, '')
    for (const [key, pattern] of Object.entries(HEADER_PATTERNS)) {
        if (pattern.test(normalized) && normalized.length < 80) return key
    }
    return null
}

function joinClean(lines: string[]): string {
    return lines.join('\n').replace(/\s+/g, ' ').trim()
}

function truncate(text: string, max: number): string { return text.length > max ? text.slice(0, max) + '…' : text }

function condenseBullets(lines: string[], max: number): string[] {
    const grouped: string[] = []
    let buffer: string[] = []
    const flush = () => { if (buffer.length) { const block = buffer.join(' ').replace(/\s+/g, ' ').trim(); if (block) grouped.push(truncate(block, max)); buffer = [] } }
    for (const l of lines) {
        if (/^[•*\-\u2022]/.test(l) || /^[A-Z].+/.test(l)) { // treat bullet or capitalized start as potential new item
            flush(); buffer.push(l.replace(/^[•*\-\u2022]\s?/, ''))
        } else {
            buffer.push(l)
        }
    }
    flush()
    return grouped.slice(0, 25)
}

// Very naive skill extraction: split by commas/semicolons/pipes & filter tokens
function extractSkills(text: string): string[] {
    const rawTokens = text.split(/[,;|]/).map(t => t.trim().toLowerCase()).filter(Boolean)
    const cleaned = rawTokens.map(t => t.replace(/[^a-z0-9+.#\- ]/g, '').trim()).filter(t => t.length > 1)
    return Array.from(new Set(cleaned)).slice(0, 100)
}
