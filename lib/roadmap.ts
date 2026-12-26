// Deterministic planning against the checked-in fictional catalog only.
// One course at a time; course hours are spread across whole calendar weeks.
import { COURSES, type Course, type CourseId } from './catalog.ts';

export const SKILL_LEVELS = [
  { id:'beginner', label:'Beginner', explanation:'No prior course experience assumed', equivalents:[] },
  { id:'web-basics', label:'Web basics', explanation:'Already comfortable with HTML, CSS and JavaScript', equivalents:['web-foundations'] },
  { id:'typescript-ready', label:'TypeScript ready', explanation:'Already comfortable with web basics, TypeScript and testing', equivalents:['web-foundations','typescript'] },
] as const;
export const GOALS = [
  { id:'full-stack', label:'Build full-stack web apps', target:'react-next' },
  { id:'ai-apps', label:'Build AI-powered web apps', target:'ai-apps' },
  { id:'automation', label:'Build reliable workflows', target:'automation-reliability' },
  { id:'defensive-security', label:'Practise defensive security', target:'defensive-security-lab' },
] as const;
export const ROADMAP_LIMITS = { minHours:1,maxHours:40,minBudget:0,maxBudget:10000 } as const;
export type SkillLevel = typeof SKILL_LEVELS[number]['id'];
export type Goal = typeof GOALS[number]['id'];
export interface RoadmapRequest { currentSkillLevel:SkillLevel; goal:Goal; hoursPerWeek:number; totalBudgetUsd:number; }
export interface RoadmapStep { courseId:CourseId; title:string; prerequisites:readonly CourseId[]; priceUsd:number; hours:number; startWeek:number; endWeek:number; }
export interface RoadmapResult {
  status:'feasible'|'budget_shortfall';
  goal:Goal; goalLabel:string; currentSkillLevel:SkillLevel;
  hoursPerWeek:number; totalBudgetUsd:number;
  creditedPrerequisites:CourseId[]; steps:RoadmapStep[];
  totalCostUsd:number; totalHours:number; estimatedWeeks:number; budgetShortfallUsd:number; remainingBudgetUsd:number;
  explanation:string;
  source:'Pathfinder fictional catalog v2';
  assumptions:string[];
}
const byId=new Map<CourseId,Course>(COURSES.map(c=>[c.id,c]));
function requireInteger(value:number,min:number,max:number,label:string) {
  if(!Number.isInteger(value)||value<min||value>max) throw new RangeError(label+' must be a whole number from '+min+' to '+max+'.');
}

export function planRoadmap(input:RoadmapRequest):RoadmapResult {
  const level=SKILL_LEVELS.find(x=>x.id===input.currentSkillLevel);
  const goal=GOALS.find(x=>x.id===input.goal);
  if(!level||!goal) throw new RangeError('Choose a supported skill level and goal.');
  requireInteger(input.hoursPerWeek,ROADMAP_LIMITS.minHours,ROADMAP_LIMITS.maxHours,'Hours per week');
  requireInteger(input.totalBudgetUsd,ROADMAP_LIMITS.minBudget,ROADMAP_LIMITS.maxBudget,'Total budget (USD)');
  const credited=new Set<CourseId>(level.equivalents);
  const usedCredits=new Set<CourseId>();
  const visited=new Set<CourseId>(),visiting=new Set<CourseId>();
  const sequence:Course[]=[];
  function visit(id:CourseId) {
    if(credited.has(id)){usedCredits.add(id);return;}
    if(visited.has(id))return;
    if(visiting.has(id))throw new Error('Catalog prerequisite cycle.');
    const course=byId.get(id);
    if(!course)throw new Error('Catalog prerequisite missing: '+id);
    visiting.add(id);
    for(const requirement of course.prerequisites)visit(requirement);
    visiting.delete(id);visited.add(id);sequence.push(course);
  }
  visit(goal.target);
  // A credited intermediate course also implies its declared prerequisites. Retain only credits relevant to the target.
  for(const id of [...usedCredits]){
    const course=byId.get(id);
    for(const requirement of course?.prerequisites??[])if(credited.has(requirement))usedCredits.add(requirement);
  }
  let week=1;
  const steps=sequence.map(course=>{
    const duration=Math.ceil(course.hours/input.hoursPerWeek);
    const step={courseId:course.id,title:course.title,prerequisites:course.prerequisites,priceUsd:course.priceUsd,hours:course.hours,startWeek:week,endWeek:week+duration-1};
    week+=duration;
    return step;
  });
  const totalCostUsd=steps.reduce((sum,step)=>sum+step.priceUsd,0);
  const totalHours=steps.reduce((sum,step)=>sum+step.hours,0);
  const budgetShortfallUsd=Math.max(0,totalCostUsd-input.totalBudgetUsd);
  return {
    status:budgetShortfallUsd?'budget_shortfall':'feasible',
    goal:input.goal,goalLabel:goal.label,currentSkillLevel:input.currentSkillLevel,hoursPerWeek:input.hoursPerWeek,totalBudgetUsd:input.totalBudgetUsd,
    creditedPrerequisites:[...usedCredits],steps,totalCostUsd,totalHours,estimatedWeeks:week-1,budgetShortfallUsd,
    remainingBudgetUsd:Math.max(0,input.totalBudgetUsd-totalCostUsd),
    explanation:budgetShortfallUsd
      ? 'This goal needs every listed course. The full sequence exceeds your budget by $'+budgetShortfallUsd+'. Increase the budget or choose a different goal; required prerequisites are not skipped.'
      : 'The ordered courses satisfy the catalog prerequisites, fit the stated budget and stay within your weekly study limit by studying one course at a time.',
    source:'Pathfinder fictional catalog v2',
    assumptions:['Catalog, prices, course hours and prerequisites are fictional demonstration data.',
      'Current skill level is self-reported and credited prerequisites are assumed, not assessed.',
      'Estimated weeks are a planning pace, not fixed course schedules. Each course starts in a new week; there is no completion deadline.'],
  };
}

export function roadmapQuestion(input:RoadmapRequest):string {
  const goal=GOALS.find(g=>g.id===input.goal);
  const level=SKILL_LEVELS.find(l=>l.id===input.currentSkillLevel);
  return 'Plan my roadmap for '+goal?.label+'; current skill level: '+level?.label+' ('+input.currentSkillLevel+'); '+input.hoursPerWeek+' hours per week; total budget $'+input.totalBudgetUsd+' USD. Explain the ordered prerequisite-safe courses, total cost, hours, pace estimate and any budget shortfall using the roadmap tool.';
}
