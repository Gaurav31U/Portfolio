export const PROFILE_INFO = {
  name: 'Gaurav Kumar',
  title: 'Systems, Full-Stack & 3D Simulation Engineer',
  shortMobileLead: 'Android apps, fault-tolerant backends, C++ systems, and 60 FPS WebGL.',
  institution: 'Indian Institute of Technology (BHU), Varanasi',
  shortInstitution: 'IIT (BHU), Varanasi',
  degree: 'Integrated Dual Degree (B.Tech + M.Tech)',
  major: 'Computer Science & Engineering',
  graduationStatus: 'Graduated',
  graduationYear: '2026',
  cpi: '8.57',
  cpiScale: '10.0',
  email: 'gkxp1000@gmail.com',
  githubUrl: 'https://github.com/Gaurav31U',
  linkedinUrl: 'https://linkedin.com/in/gaurav31u',
};

export const EXPERIENCES = [
  {
    id: 'exp-equal',
    role: 'Software Engineer Intern (Microservices)',
    company: 'Equal',
    shortTitle: 'Equal Microservices (Internship)',
    date: 'July 2025 – Jan 2026',
    desc: 'Built scalable backend infrastructure including PII encryption with hashed lookups, database-backed semaphore concurrency control for consent creation that reduced database write failures by 15%, and centralized microservice logging pipelines.',
    summary: 'Backend microservices at Equal: encryption, concurrency control and logging pipelines.',
    techs: ['Java', 'Spring Boot', 'MySQL', 'Redis', 'Docker', 'Microservices'],
    graphHubs: ['Spring Boot'],
    graphTools: ['Java', 'MySQL', 'Redis', 'Docker', 'PII Encryption'],
  },
  {
    id: 'exp-10xr',
    role: 'Product Development Intern',
    company: '10XR',
    shortTitle: '10XR Backend (Internship)',
    date: 'June 2024 – July 2024',
    desc: 'Developed a Ruby on Rails backend with 100+ REST APIs, implementing JWT authentication, Role-Based Access Control (RBAC), Kafka event messaging, and OpenCV pipelines, plus full GitHub Actions CI/CD automation.',
    summary: '100+ REST APIs with auth, Kafka messaging and CI/CD at 10XR.',
    techs: ['Ruby on Rails', 'Apache Kafka', 'OpenCV', 'PostgreSQL', 'CI/CD', 'GitHub Actions'],
    graphHubs: ['Ruby on Rails'],
    graphTools: ['Ruby', 'Apache Kafka', 'PostgreSQL', 'JWT / RBAC', 'OpenCV', 'GitHub Actions'],
  },
];

// Centralized personal competitive-programming records and descriptive practice note.
// Avoids mixing unverified cross-platform totals across sections.
export const MILESTONES = [
  {
    id: 'cf-expert',
    metric: '1775',
    title: 'Codeforces Expert',
    heroLabel: 'Codeforces Expert',
    desc: 'Peak competitive programming rating achieved across rated contests.',
    sourceNote: 'Source: Peak rated Codeforces contest rating',
    accentColor: 'var(--accent-green)',
    iconKey: 'trophy',
  },
  {
    id: 'cf-rank-81',
    metric: '#81',
    title: 'Global Contest Rank',
    heroLabel: 'Codeforces Round 1077',
    desc: 'Rank 81 in Codeforces Round 1077 (Div. 2).',
    sourceNote: 'Source: Codeforces Round 1077 (Div. 2) standing',
    accentColor: 'var(--accent-cyan)',
    iconKey: 'star',
  },
  {
    id: 'algo-practice',
    metric: 'Multi-judge',
    title: 'Algorithmic Practice',
    heroLabel: 'LeetCode & Codeforces',
    heroValue: 'DSA Practice',
    desc: 'Consistent problem solving across LeetCode and competitive judges with optimal complexity.',
    sourceNote: 'Descriptive label · No unified external total linked',
    accentColor: 'var(--accent-amber)',
    iconKey: 'target',
  },
];

export const ABOUT_PRACTICE_LINE =
  'Backed by extensive algorithmic practice across LeetCode and Codeforces, I bring strict complexity discipline to clean, maintainable production software.';
