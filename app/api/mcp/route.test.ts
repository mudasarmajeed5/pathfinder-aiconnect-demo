import assert from 'node:assert/strict';
import test from 'node:test';
import {McpToolSource} from '@tensorpass/aiconnect';
import {POST,GET,DELETE} from './route.ts';
const url='http://localhost:3000/api/mcp';
const source=new McpToolSource(url,'test',{fetch:(url,init)=>POST(new Request(url,init)),announce:false});
test('SDK lists three read-only catalog tools',async()=>{const tools=await source.listTools();assert.deepEqual(tools.map(t=>t.name),['search_courses','get_course','plan_roadmap']);assert.ok(tools.every(t=>t.annotations?.readOnlyHint))});
test('SDK calls the actual MCP handler',async()=>{const result=await source.callTool('search_courses',{track:'Automation',maxPriceUsd:50});assert.equal(typeof result,'string');assert.deepEqual(JSON.parse(result as string).map((x:{id:string})=>x.id),['workflow'])});
test('details lookup and unknown lookup',async()=>{const result=await source.callTool('get_course',{id:'typescript'});assert.equal(JSON.parse(result as string).priceUsd,39);assert.equal(JSON.parse(await source.callTool('get_course',{id:'missing'}) as string),null)});
test('GET and DELETE only respond 405',()=>{assert.equal(GET().status,405);assert.equal(DELETE().status,405)});

test('SDK calls the real roadmap tool with exact shared algorithm results', async()=>{
  const input={currentSkillLevel:'beginner',goal:'full-stack',hoursPerWeek:8,totalBudgetUsd:200} as const;
  const result=await source.callTool('plan_roadmap',input);
  assert.equal(typeof result,'string');
  const {planRoadmap}=await import('../../../lib/roadmap.ts');
  assert.deepEqual(JSON.parse(result as string),planRoadmap(input));
  const shortfall=JSON.parse(await source.callTool('plan_roadmap',{...input,totalBudgetUsd:0}) as string);
  assert.equal(shortfall.status,'budget_shortfall');assert.equal(shortfall.budgetShortfallUsd,187);
});
test('roadmap rejects malformed constraints at the MCP boundary',async()=>{
  const input={currentSkillLevel:'beginner',goal:'full-stack',hoursPerWeek:0,totalBudgetUsd:200};
  const response=await source.callTool('plan_roadmap',input);
  assert.match(String(response),/Tool error:.*Input validation error:.*hoursPerWeek/i);
});
test('roadmap declares required bounded inputs and read-only closed-world annotations',async()=>{
  const tool=(await source.listTools()).find(t=>t.name==='plan_roadmap');
  assert.ok(tool);
  assert.deepEqual(tool.inputSchema.required,['currentSkillLevel','goal','hoursPerWeek','totalBudgetUsd']);
  assert.deepEqual(tool.annotations,{readOnlyHint:true,destructiveHint:false,openWorldHint:false});
  const properties=tool.inputSchema.properties as Record<string,{minimum:number;maximum:number}>;
  assert.equal(properties.hoursPerWeek.minimum,1);
  assert.equal(properties.hoursPerWeek.maximum,40);
  assert.equal(properties.totalBudgetUsd.minimum,0);
});
