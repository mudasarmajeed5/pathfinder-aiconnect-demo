import assert from 'node:assert/strict';
import test from 'node:test';
import { COURSES } from './catalog.ts';
import { GOALS, SKILL_LEVELS, planRoadmap, roadmapQuestion, type RoadmapRequest } from './roadmap.ts';

const base:RoadmapRequest={currentSkillLevel:'beginner',goal:'full-stack',hoursPerWeek:8,totalBudgetUsd:200};
test('exact beginner full-stack plan and sequential weekly estimate',()=>{
  const r=planRoadmap(base);
  assert.equal(r.status,'feasible');
  assert.deepEqual(r.steps.map(x=>x.courseId),['web-foundations','typescript','react-next']);
  assert.deepEqual(r.steps.map(x=>[x.startWeek,x.endWeek]),[[1,3],[4,5],[6,10]]);
  assert.equal(r.totalCostUsd,187);assert.equal(r.totalHours,71);assert.equal(r.estimatedWeeks,10);assert.equal(r.remainingBudgetUsd,13);
});
test('a self-reported skill level credits only relevant prerequisites',()=>{
  const r=planRoadmap({...base,currentSkillLevel:'typescript-ready',totalBudgetUsd:99});
  assert.deepEqual(r.steps.map(x=>x.courseId),['react-next']);
  assert.equal(r.status,'feasible');assert.equal(r.totalCostUsd,99);assert.equal(r.remainingBudgetUsd,0);
  assert.deepEqual(new Set(r.creditedPrerequisites),new Set(['typescript','web-foundations']));
  const security=planRoadmap({...base,currentSkillLevel:'typescript-ready',goal:'defensive-security'});
  assert.deepEqual(security.creditedPrerequisites,[]);
  assert.deepEqual(security.steps.map(x=>x.courseId),['cyber-basics','defensive-security-lab']);
});
test('cross-track AI goal needs both development and workflow foundations',()=>{
  const r=planRoadmap({...base,goal:'ai-apps',totalBudgetUsd:321});
  assert.deepEqual(r.steps.map(x=>x.courseId),['web-foundations','typescript','react-next','workflow','ai-apps']);
  assert.equal(r.status,'feasible');assert.equal(r.totalCostUsd,321);assert.equal(r.totalHours,119);
});
test('one dollar short is infeasible and no prerequisite is dropped',()=>{
  const r=planRoadmap({...base,totalBudgetUsd:186});
  assert.equal(r.status,'budget_shortfall');assert.equal(r.budgetShortfallUsd,1);assert.equal(r.remainingBudgetUsd,0);
  assert.deepEqual(r.steps.map(x=>x.courseId),planRoadmap(base).steps.map(x=>x.courseId));
  assert.match(r.explanation,/exceeds your budget by \$1/);
});
test('zero budget, one-hour pace, and 40-hour pace have accurate bounds',()=>{
  const slow=planRoadmap({...base,goal:'automation',hoursPerWeek:1,totalBudgetUsd:0});
  assert.equal(slow.status,'budget_shortfall');assert.equal(slow.budgetShortfallUsd,110);assert.equal(slow.estimatedWeeks,38);
  const fast=planRoadmap({...base,goal:'automation',hoursPerWeek:40,totalBudgetUsd:110});
  assert.equal(fast.estimatedWeeks,2);assert.equal(fast.status,'feasible');
});
test('invalid input does not silently generate a plan',()=>{
  for(const patch of [{hoursPerWeek:0},{hoursPerWeek:41},{hoursPerWeek:1.5},{hoursPerWeek:NaN},{totalBudgetUsd:-1},{totalBudgetUsd:10001},{totalBudgetUsd:1.1},{totalBudgetUsd:Infinity},{goal:'unknown'},{currentSkillLevel:'unknown'}]){
    assert.throws(()=>planRoadmap({...base,...patch} as RoadmapRequest),RangeError);
  }
});
test('all goals and levels satisfy ordering, uniqueness, cumulative totals and weekly capacity',()=>{
  const byId=new Map(COURSES.map(c=>[c.id,c] as const));
  for(const level of SKILL_LEVELS) for(const goal of GOALS) for(const hours of [1,7,40]){
    const input={currentSkillLevel:level.id,goal:goal.id,hoursPerWeek:hours,totalBudgetUsd:10000};
    const r=planRoadmap(input);
    assert.deepEqual(r,planRoadmap(input));
    const seen=new Set<string>(r.creditedPrerequisites);
    let nextWeek=1,totalHours=0,totalCost=0;
    for(const step of r.steps){
      assert.ok(!seen.has(step.courseId));assert.ok(byId.has(step.courseId));
      assert.ok(step.prerequisites.every(id=>seen.has(id)));seen.add(step.courseId);
      assert.equal(step.startWeek,nextWeek);
      assert.ok((step.endWeek-step.startWeek+1)*hours>=step.hours);
      assert.ok((step.endWeek-step.startWeek)*hours<step.hours);
      totalHours+=step.hours;totalCost+=step.priceUsd;nextWeek=step.endWeek+1;
    }
    assert.ok(seen.has(goal.target));assert.equal(r.totalHours,totalHours);assert.equal(r.totalCostUsd,totalCost);
    assert.equal(r.estimatedWeeks,nextWeek-1);assert.equal(r.status,'feasible');
  }
});
test('AI handoff explicitly includes goal, level, hours and budget',()=>{
  const question=roadmapQuestion(base);
  assert.match(question,/full-stack/);assert.match(question,/beginner/);assert.match(question,/8 hours per week/);assert.match(question,/\$200 USD/);
});
