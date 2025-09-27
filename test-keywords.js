const { ATSScorer } = require('./src/lib/ats-scorer')

// Simple test to verify keyword matching works properly
function testKeywordMatching() {
    console.log('🧪 Testing ATS Keyword Matching...')

    const jobDescription = `
        We are looking for a Full Stack Developer with experience in:
        - JavaScript and TypeScript
        - React and Next.js
        - Node.js backend development
        - PostgreSQL database
        - AWS cloud services
        - Docker and Kubernetes
        - Git version control
        - Agile methodology
        - Problem-solving skills
        - API development
    `

    const resumeText = `
        John Doe
        Full Stack Software Engineer
        
        Experience:
        - 5 years of JavaScript and TypeScript development
        - Expertise in React.js and Next.js framework
        - Node.js backend development with Express
        - Database design with PostgreSQL and MongoDB
        - Cloud deployment on AWS (EC2, S3, Lambda)
        - Containerization with Docker
        - Kubernetes orchestration
        - Version control with Git and GitHub
        - Agile development practices
        - RESTful API design and implementation
        - Problem-solving and debugging
        - Team collaboration and leadership
        
        Skills:
        - Programming languages: JavaScript, TypeScript, Python
        - Frontend: React, Next.js, HTML, CSS
        - Backend: Node.js, Express, API development
        - Databases: PostgreSQL, MongoDB, Redis
        - Cloud: AWS, Docker, Kubernetes
        - Tools: Git, GitHub, VS Code, Jira
    `

    try {
        const scorer = new ATSScorer(jobDescription)
        const result = scorer.calculateScore(resumeText)

        console.log('✅ Test Results:')
        console.log(`📊 Overall Score: ${result.score}%`)
        console.log(`🔍 Found Keywords (${result.foundKeywords.length}):`, result.foundKeywords.slice(0, 10))
        console.log(`❌ Missing Keywords (${result.missingKeywords.length}):`, result.missingKeywords.slice(0, 10))
        console.log(`📈 Keyword Match Score: ${result.breakdown.keywordMatches}%`)

        if (result.foundKeywords.length === 0) {
            console.error('❌ CRITICAL: No keywords found! This indicates a problem with keyword matching.')
            return false
        }

        if (result.foundKeywords.length < 5) {
            console.warn('⚠️  WARNING: Very few keywords found. Expected more matches.')
        }

        // Check for specific expected keywords
        const expectedKeywords = ['javascript', 'react', 'node.js', 'postgresql', 'aws', 'docker', 'git', 'api']
        const foundExpected = expectedKeywords.filter(kw =>
            result.foundKeywords.some(found => found.toLowerCase().includes(kw.toLowerCase()))
        )

        console.log(`🎯 Expected keywords found: ${foundExpected.length}/${expectedKeywords.length}`)
        console.log(`🎯 Found expected:`, foundExpected)

        if (foundExpected.length >= 5) {
            console.log('✅ TEST PASSED: Keyword matching is working correctly!')
            return true
        } else {
            console.error('❌ TEST FAILED: Too few expected keywords found!')
            return false
        }

    } catch (error) {
        console.error('❌ TEST ERROR:', error)
        return false
    }
}

// Run the test
testKeywordMatching()