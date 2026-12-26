// Same-origin stateless MCP endpoint, exposing only public sample data.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { checkToolResult } from '@tensorpass/aiconnect/guards';
import { z } from 'zod';
import { TRACKS, LEVELS, searchCourses, getCourse } from '../../../lib/catalog.ts';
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
