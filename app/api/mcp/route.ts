// Same-origin stateless MCP endpoint, exposing only public sample data.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { checkToolResult } from '@tensorpass/aiconnect/guards';
import { z } from 'zod';
import { TRACKS, LEVELS, searchCourses, getCourse } from '../../../lib/catalog.ts';
import { GOALS, SKILL_LEVELS, ROADMAP_LIMITS, planRoadmap } from '../../../lib/roadmap.ts';
import { chatPolicy } from '../../../lib/chatPolicy.ts';

const annotations = {readOnlyHint:true, openWorldHint:false, destructiveHint:false};
let windowStart = Date.now(); let count = 0;
const maxRequests = 120; // Single process demo-wide cap; replace with trusted-proxy/shared rate limit for production.
function checked(data: unknown) {
  const value = JSON.stringify(data);
  const valid = checkToolResult(value, chatPolicy).ok;
  return {content:[{type:'text' as const,text:valid ? value : 'This result is not available.'}],isError:!valid};
}
function makeServer() {
  const server = new McpServer({name:'pathfinder-catalog',version:'1.0.0'});
  server.registerTool('search_courses',{
    title:'Find courses',description:'Search fictional courses using optional track, level, maximum US dollar price, maximum weeks and skill. All filters are combined; no match is an empty array.',
    inputSchema:{track:z.enum(TRACKS).optional(),level:z.enum(LEVELS).optional(),maxPriceUsd:z.number().finite().min(0).max(10000).optional(),maxWeeks:z.number().int().min(1).max(52).optional(),skill:z.string().trim().min(1).max(50).optional()},
    annotations,
  },async (args)=>checked(searchCourses(args)));
  server.registerTool('get_course',{
    title:'Course details',description:'Read a fictional course by the id returned by search. An unknown id returns null.',
    inputSchema:{id:z.string().min(1).max(80)},annotations,
  },async ({id})=>checked(getCourse(id)));
  server.registerTool('plan_roadmap',{
    title:'Plan a learning roadmap',
    description:'Calculate a deterministic prerequisite-safe course sequence from the fictional Pathfinder catalog, given current skill level, learning goal, whole hours per week and total budget in USD. A budget_shortfall result is a required path, not a feasible plan. Estimates are study pace, not actual dates.',
    inputSchema:{
      currentSkillLevel:z.enum(SKILL_LEVELS.map(level=>level.id)).describe('beginner: no assumed prior courses; web-basics: HTML/CSS/JavaScript; typescript-ready: those plus TypeScript and testing'),
      goal:z.enum(GOALS.map(goal=>goal.id)).describe('full-stack, ai-apps, automation or defensive-security'),
      hoursPerWeek:z.number().int().min(ROADMAP_LIMITS.minHours).max(ROADMAP_LIMITS.maxHours),
      totalBudgetUsd:z.number().int().min(ROADMAP_LIMITS.minBudget).max(ROADMAP_LIMITS.maxBudget),
    },annotations,
  },async (args)=>checked(planRoadmap(args)));
  return server;
}
export async function POST(request:Request) {
  if(Date.now()-windowStart>=60_000){windowStart=Date.now();count=0;}
  if(++count>maxRequests) return Response.json({jsonrpc:'2.0',id:null,error:{code:-32000,message:'Request limit reached'}},{status:429,headers:{'Retry-After':'60'}});
  const transport = new WebStandardStreamableHTTPServerTransport({sessionIdGenerator:undefined,maxRequestBodySize:16384});
  await makeServer().connect(transport);
  return transport.handleRequest(request);
}
function methodNotAllowed(){return Response.json({error:'Method not allowed'},{status:405,headers:{Allow:'POST'}});}
export const GET=methodNotAllowed;
export const DELETE=methodNotAllowed;
