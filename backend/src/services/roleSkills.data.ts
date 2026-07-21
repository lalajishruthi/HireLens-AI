// Keyword banks used for role-specific skill-gap analysis and keyword matching.
// Extend this file to add more target roles.
export const ROLE_SKILLS: Record<string, { core: string[]; soft: string[]; certifications: string[] }> = {
  'Software Engineer': {
    core: ['JavaScript', 'TypeScript', 'Python', 'Java', 'Git', 'REST API', 'SQL', 'Docker', 'CI/CD', 'System Design', 'Data Structures', 'Algorithms', 'Unit Testing', 'AWS', 'Microservices'],
    soft: ['Problem Solving', 'Communication', 'Teamwork', 'Ownership', 'Time Management'],
    certifications: ['AWS Certified Developer', 'Oracle Certified Java Programmer'],
  },
  'Data Analyst': {
    core: ['SQL', 'Excel', 'Python', 'Power BI', 'Tableau', 'Data Cleaning', 'Statistics', 'A/B Testing', 'ETL', 'Data Visualization'],
    soft: ['Analytical Thinking', 'Attention to Detail', 'Stakeholder Communication', 'Business Acumen'],
    certifications: ['Google Data Analytics Certificate', 'Microsoft Power BI Certification'],
  },
  'Data Scientist': {
    core: ['Python', 'R', 'Machine Learning', 'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'SQL', 'Statistics', 'Deep Learning', 'NLP', 'Data Visualization', 'Feature Engineering'],
    soft: ['Critical Thinking', 'Communication', 'Research Mindset'],
    certifications: ['TensorFlow Developer Certificate', 'AWS Certified Machine Learning'],
  },
  'Product Manager': {
    core: ['Roadmapping', 'User Research', 'A/B Testing', 'Agile', 'Scrum', 'SQL', 'Wireframing', 'Stakeholder Management', 'Market Analysis', 'KPI Tracking'],
    soft: ['Leadership', 'Communication', 'Prioritization', 'Negotiation'],
    certifications: ['Certified Scrum Product Owner (CSPO)', 'Pragmatic Institute PMC'],
  },
  'DevOps Engineer': {
    core: ['Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Terraform', 'Ansible', 'Linux', 'Bash Scripting', 'Monitoring', 'Jenkins', 'GitOps'],
    soft: ['Collaboration', 'Incident Response', 'Documentation'],
    certifications: ['AWS Certified DevOps Engineer', 'Certified Kubernetes Administrator (CKA)'],
  },
  'UI/UX Designer': {
    core: ['Figma', 'Sketch', 'Adobe XD', 'Wireframing', 'Prototyping', 'User Research', 'Usability Testing', 'Design Systems', 'Interaction Design'],
    soft: ['Empathy', 'Creativity', 'Communication', 'Collaboration'],
    certifications: ['Google UX Design Certificate', 'NN/g UX Certification'],
  },
};

export const DEFAULT_ROLE = 'Software Engineer';

export const ACTION_VERBS = [
  'Led', 'Built', 'Designed', 'Implemented', 'Optimized', 'Architected', 'Launched', 'Reduced', 'Increased',
  'Automated', 'Streamlined', 'Developed', 'Delivered', 'Improved', 'Mentored', 'Spearheaded', 'Drove',
];

export const WEAK_VERBS = ['responsible for', 'worked on', 'helped with', 'involved in', 'assisted', 'duties included', 'tasked with'];
