'use client';

import { useState, type FormEvent } from 'react';
import { COURSES } from '../lib/catalog.ts';
import { SKILL_LEVELS, GOALS, ROADMAP_LIMITS, planRoadmap, roadmapQuestion, type RoadmapRequest, type SkillLevel, type Goal } from '../lib/roadmap.ts';
import { useAdviserHandle } from './AdviserBridge.tsx';

const initial:RoadmapRequest={currentSkillLevel:'beginner',goal:'full-stack',hoursPerWeek:8,totalBudgetUsd:200};
const titles=new Map(COURSES.map(c=>[c.id,c.title] as const));
const dollars=(value:number)=>'$'+value.toLocaleString('en-US');

export default function RoadmapPlanner(){
  const adviser=useAdviserHandle();
  const [level,setLevel]=useState<SkillLevel>(initial.currentSkillLevel);
  const [goal,setGoal]=useState<Goal>(initial.goal);
  const [hours,setHours]=useState(String(initial.hoursPerWeek));
  const [budget,setBudget]=useState(String(initial.totalBudgetUsd));
  const [request,setRequest]=useState(initial);
  const [result,setResult]=useState(()=>planRoadmap(initial));
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const dirty=level!==request.currentSkillLevel||goal!==request.goal||hours!==String(request.hoursPerWeek)||budget!==String(request.totalBudgetUsd);
  function generate(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    setError('');setNotice('');
    try {
      if(!hours.trim()||!budget.trim())throw new Error('Enter weekly hours and total budget.');
      const next={currentSkillLevel:level,goal,hoursPerWeek:Number(hours),totalBudgetUsd:Number(budget)};
      const plan=planRoadmap(next);
      setRequest(next);setResult(plan);
    } catch (e) { setError(e instanceof Error?e.message:'Unable to generate a roadmap.'); }
  }
  function openAdviser(){
    if(dirty)return;
    if(!adviser.current){setNotice('The adviser is still loading. Try again in a moment.');return;}
    adviser.current.ask(roadmapQuestion(request));
  }
  const feasible=result.status==='feasible';
  return <section id="roadmap" className="roadmapSection" aria-labelledby="roadmap-title">
    <div className="frame">
      <div className="sectionHeading roadmapHeading">
        <div><p className="eyebrow"><span className="eyebrowLine"/> YOUR LEARNING ROADMAP</p><h2 id="roadmap-title">A plan, not a guess.</h2></div>
        <p>Set your constraints to build a prerequisite-safe path.<br className="desktopBreak"/> Then ask your AI to explain the computed results.</p>
      </div>
      <div className="plannerGrid">
        <form className="plannerForm" onSubmit={generate}>
          <p className="plannerKicker">01 / YOUR INPUTS</p>
          <h3>Make it yours.</h3>
          <div className="field">
            <label htmlFor="skill-level">Current skill level</label>
            <select id="skill-level" value={level} onChange={e=>setLevel(e.target.value as SkillLevel)} aria-describedby="skill-note">
              {SKILL_LEVELS.map(l=><option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
            <small id="skill-note">{SKILL_LEVELS.find(l=>l.id===level)?.explanation}. Self-reported.</small>
          </div>
          <div className="field">
            <label htmlFor="goal">Learning goal</label>
            <select id="goal" value={goal} onChange={e=>setGoal(e.target.value as Goal)}>
              {GOALS.map(g=><option key={g.id} value={g.id}>{g.label}</option>)}
            </select>
          </div>
          <div className="formRow">
            <div className="field">
              <label htmlFor="weekly-hours">Hours / week</label>
              <input id="weekly-hours" type="number" required min={ROADMAP_LIMITS.minHours} max={ROADMAP_LIMITS.maxHours} step="1" value={hours} onChange={e=>setHours(e.target.value)} inputMode="numeric"/>
            </div>
            <div className="field">
              <label htmlFor="budget">Total budget (USD)</label>
              <input id="budget" type="number" required min={ROADMAP_LIMITS.minBudget} max={ROADMAP_LIMITS.maxBudget} step="1" value={budget} onChange={e=>setBudget(e.target.value)} inputMode="numeric"/>
            </div>
          </div>
          <button type="submit" className="plannerGenerate">Generate roadmap <span aria-hidden="true">→</span></button>
          {error&&<p role="alert" className="plannerError">{error}</p>}
          {dirty&&<p className="plannerHint" role="status">Inputs changed. Generate again to update this preview.</p>}
          <p className="plannerHint">An estimate based on our fictional catalog. No AI account required to calculate the plan.</p>
        </form>
        <section className="plannerResults" aria-labelledby="results-title">
          <div className="resultTop">
            <div><p className="plannerKicker">02 / CALCULATED PREVIEW</p><h3 id="results-title">{feasible?'Your roadmap':'Required path'}</h3><p>{result.goalLabel} · {result.hoursPerWeek} h/week</p></div>
            <span className={'resultState '+(feasible?'good':'limited')}>{feasible?'Fits budget':'Over budget'}</span>
          </div>
          <div className="resultMetrics" aria-live="polite">
            <div><span>Total cost</span><strong>{dollars(result.totalCostUsd)}</strong></div>
            <div><span>Study time</span><strong>{result.totalHours}<small> h</small></strong></div>
            <div><span>Estimated pace</span><strong>{result.estimatedWeeks}<small> wk</small></strong></div>
          </div>
          {!feasible&&<div className="resultWarning" role="status"><strong>{dollars(result.budgetShortfallUsd)} more needed.</strong> This required sequence cannot be completed within your stated budget of {dollars(result.totalBudgetUsd)}. It is not a feasible plan.</div>}
          {result.creditedPrerequisites.length>0&&<p className="creditNote">Assumed prior knowledge: {result.creditedPrerequisites.map(id=>titles.get(id)).join(', ')}.</p>}
          <ol className="roadmapSteps">
            {result.steps.map((step,index)=><li key={step.courseId}>
              <span className="stepIndex">{String(index+1).padStart(2,'0')}</span>
              <div><h4>{step.title}</h4><p className="stepId">{step.courseId}</p><p>Week {step.startWeek}{step.endWeek!==step.startWeek?'–'+step.endWeek:''} · {step.hours} h · {dollars(step.priceUsd)}</p></div>
            </li>)}
          </ol>
          <p className="plannerHint resultExplanation">{feasible?dollars(result.remainingBudgetUsd)+' left in your budget. ':''}{result.explanation}</p>
          <details className="planAssumptions"><summary>How this plan was calculated</summary><ul>{result.assumptions.map(item=><li key={item}>{item}</li>)}</ul></details>
          <button type="button" onClick={openAdviser} className="explainButton" disabled={dirty}>Explain with my AI <span aria-hidden="true">→</span></button>
          <p className="plannerHint">Uses AI Connect to send your chosen goal and constraints to your own AI account; the model can call the same roadmap tool. An AI explanation requires a connected account.</p>
          {notice&&<p role="status" className="plannerHint">{notice}</p>}
        </section>
      </div>
    </div>
  </section>;
}
