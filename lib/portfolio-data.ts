export const GITHUB_URL = 'https://github.com/Stonefaced'
export const LINKEDIN_URL = 'https://www.linkedin.com/in/asish-kumar-patro-36b8b02b8'
export const CONTACT_EMAIL = ''

export type Project = {
  slug: string
  name: string
  eyebrow: string
  description: string
  category: 'Web & Full-Stack' | 'Cloud & Infrastructure'
  status: 'SHIPPED' | 'PUBLIC'
  stack: string[]
  repoUrl: string
  preview: string[]
  problem?: string
  solution?: string
  architecture?: string[]
  checklist?: string[]
  stars?: number | null
  primaryLanguage?: string | null
  updatedAt?: string | null
  githubDescription?: string | null
}

export const projects: Project[] = [
  {
    slug: 'ackodrive-ai',
    name: 'AckoDrive-AI',
    eyebrow: '01 / AI AUTOMOTIVE',
    description: 'AI-powered automotive discovery and drive assistant app.',
    category: 'Web & Full-Stack',
    status: 'SHIPPED',
    stack: ['TypeScript', 'AI', 'Automotive'],
    repoUrl: 'https://github.com/Stonefaced/AckoDrive-AI',
    preview: ['stack: TypeScript', 'surface: vehicle discovery · drive assistant'],
    problem: 'Discovering the right vehicle and getting useful guidance can involve a fragmented research journey.',
    solution: 'An AI-powered automotive discovery and drive assistant experience.',
    architecture: ['TypeScript application surface for automotive discovery.', 'AI-assisted guidance supports the drive-assistant experience.', 'Repository: Stonefaced/AckoDrive-AI.'],
    checklist: ['Explore vehicle discovery flows', 'Review the assistant experience', 'Inspect TypeScript application structure', 'Try the shipped project'],
  },
  {
    slug: 'campus-connect',
    name: 'Campus Connect',
    eyebrow: '02 / CAMPUS PLATFORM',
    description: 'Campus collaboration and student utility web platform.',
    category: 'Web & Full-Stack',
    status: 'SHIPPED',
    stack: ['TypeScript', 'Web Platform', 'Campus'],
    repoUrl: 'https://github.com/Stonefaced/campus-connect',
    preview: ['stack: TypeScript', 'surface: campus collaboration · student utilities'],
    problem: 'Students need a shared digital place for campus collaboration and useful student tools.',
    solution: 'A campus-focused web platform combining collaboration and student utilities.',
    architecture: ['TypeScript web platform organizes student-facing experiences.', 'Campus collaboration and utilities are the core product surfaces.', 'Repository: Stonefaced/campus-connect.'],
    checklist: ['Explore campus collaboration features', 'Review student utility flows', 'Inspect the TypeScript project structure', 'Try the shipped project'],
  },
  {
    slug: 'serverless-url-shortener',
    name: 'Serverless URL Shortener',
    eyebrow: '03 / SERVERLESS',
    description: 'Lightweight serverless link shortener and redirect service.',
    category: 'Cloud & Infrastructure',
    status: 'SHIPPED',
    stack: ['JavaScript', 'Serverless', 'Redirects'],
    repoUrl: 'https://github.com/Stonefaced/serverless-url-shortener',
    preview: ['stack: JavaScript · serverless', 'flow: short link → redirect destination'],
    problem: 'Long URLs are cumbersome to share and need a lightweight way to resolve to their destinations.',
    solution: 'A serverless link-shortening project focused on creating short links and redirecting requests.',
    architecture: ['Serverless functions handle link operations.', 'A short-link request resolves to its destination through a redirect.', 'Repository: Stonefaced/serverless-url-shortener.'],
    checklist: ['Inspect function and deployment structure', 'Trace short-link and redirect flow', 'Review JavaScript implementation', 'Try the shipped project'],
  },
  {
    slug: 'serverless-cloud-portfolio',
    name: 'Serverless Cloud Portfolio',
    eyebrow: '04 / CLOUD EXPERIMENT',
    description: 'Cloud-hosted developer portfolio experiment.',
    category: 'Cloud & Infrastructure',
    status: 'SHIPPED',
    stack: ['HTML', 'Cloud Hosting', 'Serverless'],
    repoUrl: 'https://github.com/Stonefaced/serverless-cloud-portfolio',
    preview: ['stack: HTML · cloud hosting', 'surface: static portfolio · serverless delivery'],
    problem: 'A personal site is a useful way to explore how a static experience can be delivered through cloud infrastructure.',
    solution: 'A cloud-hosted portfolio experiment built with HTML and serverless delivery.',
    architecture: ['HTML provides the portfolio experience.', 'Cloud hosting delivers the site without a traditional always-on server.', 'Repository: Stonefaced/serverless-cloud-portfolio.'],
    checklist: ['Review the HTML portfolio structure', 'Inspect the hosting and deployment setup', 'Explore the delivered pages', 'Try the shipped project'],
  },
  {
    slug: 'acko-drive-clone',
    name: 'Acko Drive Clone',
    eyebrow: '05 / FRONTEND STUDY',
    description: 'Full frontend clone exploring automotive UI workflows.',
    category: 'Web & Full-Stack',
    status: 'SHIPPED',
    stack: ['Frontend', 'Automotive UI', 'Web'],
    repoUrl: 'https://github.com/Stonefaced/acko-drive-clone',
    preview: ['focus: automotive frontend', 'flow: vehicle discovery · interface study'],
    problem: 'Automotive products offer rich frontend patterns worth studying through a complete interface build.',
    solution: 'A full frontend clone exploring automotive UI workflows.',
    architecture: ['Frontend pages model the automotive user journey.', 'UI workflows focus on vehicle discovery and product presentation.', 'Repository: Stonefaced/acko-drive-clone.'],
    checklist: ['Explore the implemented frontend workflows', 'Review automotive interface patterns', 'Inspect page and component organization', 'Try the shipped project'],
  },
]

export const notes = [
  { slug: 'thinking-in-invariants', title: 'Thinking in invariants while solving problems', category: 'DSA', date: 'Oct 12, 2026', read: '4 min', excerpt: 'A practical way to make a solution easier to reason about before reaching for code.', body: 'An invariant is a statement that stays true while an algorithm runs. Before coding, write down what must remain true after each loop iteration. For a two-pointer scan, that might be: every element left of the left pointer has already been ruled out. This small habit turns debugging into checking a clear claim rather than guessing at edge cases.' },
  { slug: 'git-small-commits', title: 'Git notes: small commits, clear intent', category: 'Tools', date: 'Sep 28, 2026', read: '3 min', excerpt: 'A lightweight workflow for keeping experiments easy to understand and undo.', body: 'A useful commit describes one coherent change. Stage deliberately, inspect the diff, and make the commit message explain intent rather than repeat filenames. Small commits make experiments cheaper to review and easier to revert.' },
  { slug: 'http-redirects', title: 'What happens during an HTTP redirect?', category: 'Web', date: 'Sep 03, 2026', read: '5 min', excerpt: 'Following a request from the first response through a browser navigation.', body: 'A redirect is a response that asks the client to make another request. The status code communicates whether the destination is temporary or permanent, while the Location header supplies the next URL. For a URL shortener, the redirect endpoint resolves a code, validates the stored destination, and responds with a temporary redirect.' },
  { slug: 'linux-cli-rhythm', title: 'A calmer Linux command-line rhythm', category: 'Systems', date: 'Aug 19, 2026', read: '3 min', excerpt: 'A few habits that make terminal exploration safer and more deliberate.', body: 'Inspect before changing. Use pwd and ls to orient yourself, then read the relevant file before editing. Prefer small commands with visible output, and use version control checkpoints before broad changes. The terminal becomes less mysterious when each command has a specific question it answers.' },
]

export const skillGroups = [
  { category: 'Core', items: [['C++', 'DSA practice and foundational problem solving'], ['Java', 'Object-oriented programming fundamentals'], ['Python', 'Scripting and small CLI experiments'], ['Git', 'Version control and collaborative workflows']] },
  { category: 'Active', items: [['TypeScript', 'Building stronger type-safe frontend habits'], ['React', 'Components, state, and accessible UI'], ['Linux', 'Command-line workflows and system basics'], ['SQL', 'Relational modeling and query fundamentals']] },
  { category: 'Learning', items: [['Data Structures', 'Arrays, strings, trees, graphs, and complexity'], ['Operating Systems', 'Processes, memory, and concurrency concepts'], ['DBMS', 'Normalization, indexes, and transactions'], ['Node.js', 'HTTP services and backend fundamentals']] },
]
