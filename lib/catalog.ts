// Public fictional course catalog and deterministic filtering.
export const TRACKS = ['Development', 'Cybersecurity', 'Automation'] as const;
export const LEVELS = ['Beginner', 'Intermediate'] as const;
export const COURSES = [
  { id:'web-foundations', title:'Web Foundations', track:'Development', level:'Beginner', weeks:4, hours:20, priceUsd:49, skills:['HTML','CSS','JavaScript'], description:'Build a responsive website from scratch.' },
  { id:'react-next', title:'React & Next.js', track:'Development', level:'Intermediate', weeks:6, hours:36, priceUsd:99, skills:['React','TypeScript','Next.js'], description:'Ship a production-ready full-stack web app.' },
  { id:'typescript', title:'Practical TypeScript', track:'Development', level:'Beginner', weeks:3, hours:15, priceUsd:39, skills:['TypeScript','Types','Testing'], description:'Write safer JavaScript with static types.' },
  { id:'cyber-basics', title:'Cybersecurity Essentials', track:'Cybersecurity', level:'Beginner', weeks:4, hours:24, priceUsd:59, skills:['Networking','Threats','Defence'], description:'Understand security risks and defensive practices.' },
  { id:'workflow', title:'Workflow Automation', track:'Automation', level:'Beginner', weeks:3, hours:18, priceUsd:45, skills:['Webhooks','APIs','n8n'], description:'Connect apps and automate repetitive work.' },
  { id:'ai-apps', title:'AI Tool Integration', track:'Automation', level:'Intermediate', weeks:5, hours:30, priceUsd:89, skills:['MCP','APIs','React'], description:'Connect AI interfaces to structured data.' },
] as const;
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
