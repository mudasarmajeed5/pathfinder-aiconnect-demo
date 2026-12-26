// Public fictional course catalog and deterministic filtering.
export const TRACKS = ['Development', 'Cybersecurity', 'Automation'] as const;
export const LEVELS = ['Beginner', 'Intermediate'] as const;
export const COURSES = [
  { id:'web-foundations', title:'Web Foundations', track:'Development', level:'Beginner', weeks:4, hours:20, priceUsd:49, prerequisites:[], skills:['HTML','CSS','JavaScript'], description:'Build a responsive website from scratch.' },
  { id:'react-next', title:'React & Next.js', track:'Development', level:'Intermediate', weeks:6, hours:36, priceUsd:99, prerequisites:['typescript'], skills:['React','TypeScript','Next.js'], description:'Ship a production-ready full-stack web app.' },
  { id:'typescript', title:'Practical TypeScript', track:'Development', level:'Beginner', weeks:3, hours:15, priceUsd:39, prerequisites:['web-foundations'], skills:['TypeScript','Types','Testing'], description:'Write safer JavaScript with static types.' },
  { id:'cyber-basics', title:'Cybersecurity Essentials', track:'Cybersecurity', level:'Beginner', weeks:4, hours:24, priceUsd:59, prerequisites:[], skills:['Networking','Threats','Defence'], description:'Understand security risks and defensive practices.' },
  { id:'workflow', title:'Workflow Automation', track:'Automation', level:'Beginner', weeks:3, hours:18, priceUsd:45, prerequisites:[], skills:['Webhooks','APIs','n8n'], description:'Connect apps and automate repetitive work.' },
  { id:'ai-apps', title:'AI Tool Integration', track:'Automation', level:'Intermediate', weeks:5, hours:30, priceUsd:89, prerequisites:['react-next','workflow'], skills:['MCP','APIs','React'], description:'Connect AI interfaces to structured data.' },
  { id:'automation-reliability', title:'Reliable Workflow Automation', track:'Automation', level:'Intermediate', weeks:4, hours:20, priceUsd:65, prerequisites:['workflow'], skills:['Retries','Observability','Testing'], description:'Build and validate resilient automated workflows.' },
  { id:'defensive-security-lab', title:'Defensive Security Lab', track:'Cybersecurity', level:'Intermediate', weeks:4, hours:24, priceUsd:75, prerequisites:['cyber-basics'], skills:['Monitoring','Incident Response','Hardening'], description:'Practise defensive security checks in a fictional lab.' },
] as const;
export type Course = typeof COURSES[number];
export type CourseId = Course['id'];
export interface Filters {
  track?: typeof TRACKS[number];
  level?: typeof LEVELS[number];
  maxPriceUsd?: number;
  maxWeeks?: number;
  skill?: string;
}
export function searchCourses(filters: Filters = {}) {
  const skill = filters.skill?.trim().toLowerCase();
  return COURSES.filter(c =>
    (!filters.track || c.track === filters.track) &&
    (!filters.level || c.level === filters.level) &&
    (filters.maxPriceUsd === undefined || c.priceUsd <= filters.maxPriceUsd) &&
    (filters.maxWeeks === undefined || c.weeks <= filters.maxWeeks) &&
    (!skill || c.skills.some(s => s.toLowerCase().includes(skill))));
}
export function getCourse(id:string) { return COURSES.find(c => c.id === id) ?? null; }
