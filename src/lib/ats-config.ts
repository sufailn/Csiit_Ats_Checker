// Central configuration for ATS scoring (all free / no external paid APIs)
// This isolates tunable values so future adjustments do not require logic changes.

export const STOP_WORDS: string[] = [
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'as', 'from', 'there', 'their', 'them', 'his', 'her', 'our', 'your', 'yours', 'about', 'than', 'then', 'so', 'if', 'into', 'over', 'under', 'while', 'within', 'without', 'like', 'just', 'also', 'such', 'per', 'via', 'using', 'use', 'used', 'using', 'an', 'etc'
]

// Canonical keywords grouped by category
export const CATEGORY_KEYWORDS = {
    job: [
        // Generic role / responsibility terms - matched after stemming
        'developer', 'engineer', 'software', 'application', 'solution', 'design', 'architecture', 'scalable', 'performance', 'security', 'quality', 'testing', 'automation', 'cloud', 'data', 'analysis', 'analytics', 'ci', 'cd', 'delivery', 'deployment', 'api', 'integration', 'programming', 'development', 'coding', 'implementation', 'maintenance', 'optimization', 'debugging', 'troubleshooting', 'requirements', 'specifications', 'documentation'
    ],
    technical: [
        'javascript', 'typescript', 'node.js', 'node', 'react', 'next.js', 'nextjs', 'angular', 'vue', 'svelte', 'express', 'graphql', 'rest', 'api', 'microservices', 'python', 'django', 'flask', 'fastapi', 'java', 'spring', 'spring boot', 'kotlin', 'go', 'golang', 'rust', 'php', 'laravel', 'mysql', 'postgres', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'kafka', 'docker', 'kubernetes', 'k8s', 'helm', 'aws', 'azure', 'gcp', 'lambda', 's3', 'ec2', 'terraform', 'ansible', 'git', 'github', 'github actions', 'gitlab', 'linux', 'bash', 'shell', 'powershell', 'cicd', 'ci', 'cd', 'html', 'css', 'sass', 'scss', 'webpack', 'vite', 'babel', 'eslint', 'prettier', 'jest', 'cypress', 'jenkins', 'jira', 'agile', 'scrum', 'kanban', 'sql', 'nosql', 'database', 'orm', 'mvc', 'mvvm', 'solid', 'dry', 'kiss', 'yagni'
    ],
    soft: [
        'leadership', 'communication', 'teamwork', 'collaboration', 'problem solving', 'analytical', 'time management', 'project management', 'stakeholder', 'ownership', 'mentorship', 'adaptability', 'flexibility', 'presentation', 'negotiation', 'decision making', 'critical thinking', 'innovation', 'creativity', 'attention to detail', 'multitasking', 'organization', 'planning', 'coordination', 'delegation', 'motivation', 'conflict resolution'
    ],
    phrase: [
        'full stack', 'object oriented', 'test driven', 'continuous integration', 'continuous delivery', 'user experience', 'responsive design', 'performance optimization', 'code review', 'version control', 'database design', 'system architecture', 'web development', 'mobile development', 'frontend development', 'backend development', 'software engineering', 'data structures', 'algorithms', 'design patterns', 'best practices', 'clean code', 'unit testing', 'integration testing', 'end to end testing'
    ]
} as const

// Synonyms mapping: canonical term -> variants (each variant will count toward canonical)
export const SYNONYMS: Record<string, string[]> = {
    'javascript': ['js', 'ecmascript', 'es6', 'es2015', 'es2020', 'vanilla js'],
    'typescript': ['ts'],
    'node.js': ['node', 'nodejs', 'node js'],
    'react': ['react.js', 'reactjs', 'react js'],
    'next.js': ['nextjs', 'next', 'next js'],
    'angular': ['angular.js', 'angularjs'],
    'vue': ['vue.js', 'vuejs'],
    'postgresql': ['postgres', 'postgres sql', 'pg'],
    'mongodb': ['mongo', 'mongo db'],
    'kubernetes': ['k8s', 'k8'],
    'docker': ['containerization', 'containers'],
    'aws': ['amazon web services', 'amazon aws'],
    'azure': ['microsoft azure'],
    'gcp': ['google cloud platform', 'google cloud'],
    'cicd': ['ci/cd', 'ci-cd', 'ci', 'cd', 'continuous integration/continuous delivery'],
    'problem solving': ['problem-solving', 'troubleshooting', 'debugging'],
    'full stack': ['full-stack', 'fullstack', 'full stack developer'],
    'object oriented': ['oo', 'oop', 'object-oriented'],
    'test driven': ['tdd', 'test-driven', 'test driven development'],
    'continuous integration': ['ci', 'build automation'],
    'continuous delivery': ['cd', 'deployment automation'],
    'cloud': ['cloud computing', 'cloud services'],
    'api': ['rest api', 'restful api', 'web api', 'application programming interface'],
    'database': ['db', 'data storage', 'data management'],
    'frontend': ['front-end', 'front end', 'client-side'],
    'backend': ['back-end', 'back end', 'server-side'],
    'responsive design': ['mobile-first', 'responsive web design', 'adaptive design'],
    'version control': ['git', 'source control', 'revision control'],
    'agile': ['agile methodology', 'agile development'],
    'scrum': ['scrum methodology', 'scrum master'],
    'software': ['software development', 'software engineering'],
    'web development': ['web dev', 'website development'],
    'mobile development': ['mobile dev', 'app development']
}

// Relative weight contribution per category (used in keyword match scoring)
export const CATEGORY_WEIGHTS: Record<string, number> = {
    job: 1.0,
    technical: 1.25,
    soft: 0.6,
    phrase: 1.1,
    synonym: 1.0
}

// Action verbs for experience relevance & dynamic suggestions
export const ACTION_VERBS = [
    'led', 'managed', 'developed', 'created', 'implemented', 'designed', 'optimized', 'increased', 'improved', 'reduced', 'migrated', 'architected', 'delivered', 'built', 'automated', 'refactored', 'deployed', 'integrated', 'secured', 'scaled'
]

// Common technology stack definitions to evaluate completeness
export const STACK_DEFINITIONS = [
    { name: 'MERN', components: ['mongodb', 'express', 'react', 'node.js'] },
    { name: 'MEAN', components: ['mongodb', 'express', 'angular', 'node.js'] },
    { name: 'LAMP', components: ['linux', 'apache', 'mysql', 'php'] },
    { name: 'JAMstack', components: ['javascript', 'api', 'markup'] },
    { name: 'Serverless', components: ['lambda', 'api', 'cloud'] },
    { name: 'DevOps Core', components: ['git', 'docker', 'kubernetes', 'terraform'] }
]

// Repetition / stuffing detection parameters
export const REPETITION_CONFIG = {
    maxRepeatPerTerm: 12,           // beyond this begins penalty consideration
    softRepeatThreshold: 6,         // mild warning threshold
    stuffingWindow: 80,             // sliding window (words) for dense repetition scan
    stuffingDensity: 0.35,          // if >35% of window are repeated same limited set -> flag
    maxPenalty: 0.12                // max 12% score reduction
}

// Simple utility FNV-1a hash for caching keys (string output)
export function hashKey(input: string): string {
    let hash = 0x811c9dc5
    for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i)
        hash = (hash * 0x01000193) >>> 0
    }
    return ('0000000' + hash.toString(16)).slice(-8)
}

// Minimal LRU cache (in-memory, process scoped). Not persistent across deployments.
class SimpleLRU<K, V> {
    private map = new Map<K, V>()
    constructor(private readonly max: number) { }
    get(key: K): V | undefined {
        if (!this.map.has(key)) return undefined
        const value = this.map.get(key) as V
        this.map.delete(key)
        this.map.set(key, value)
        return value
    }
    set(key: K, value: V) {
        if (this.map.has(key)) this.map.delete(key)
        this.map.set(key, value)
        if (this.map.size > this.max) {
            const first = this.map.keys().next().value as K | undefined
            if (first !== undefined) this.map.delete(first as K)
        }
    }
    size() { return this.map.size }
}

// Export a shared cache instance (can tune size based on memory constraints)
// Generic type param unknown for cache values; using unknown to avoid any
export const AtsScoreCache = new SimpleLRU<string, unknown>(50)

export interface StackCoverage {
    name: string
    components: string[]
    present: string[]
    missing: string[]
    coverage: number
}
