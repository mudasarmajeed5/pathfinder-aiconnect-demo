'use client';

import { useMemo, useState } from 'react';
import { COURSES, TRACKS } from '../lib/catalog.ts';

type Track = 'All' | typeof TRACKS[number];
type Course = typeof COURSES[number];
const courseTitles=new Map(COURSES.map(c=>[c.id,c.title] as const));

function TrackIcon({ track }: { track: Course['track'] }) {
  return (
    <span className={'courseIcon '+track.toLowerCase()} aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {track === 'Development' ? <><path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/></> : track === 'Cybersecurity' ? <><path d="m12 2 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5l8-3Z"/><path d="m9 12 2 2 4-4"/></> : <><path d="M4 7h16M4 17h16M8 4v6M16 14v6"/><circle cx="8" cy="7" r="2" fill="currentColor"/><circle cx="16" cy="17" r="2" fill="currentColor"/></>}
      </svg>
    </span>
  );
}

export default function CourseCatalog() {
  const [track,setTrack] = useState<Track>('All');
  const [query,setQuery] = useState('');
  const matching = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURSES.filter(c => (track === 'All' || c.track === track) && (!q || [c.title,c.description,c.track,c.level,...c.skills].some(value => value.toLowerCase().includes(q))));
  },[track,query]);

  return (
    <section className="catalogSection" id="catalog" aria-labelledby="catalog-title">
      <div className="frame">
        <div className="sectionHeading">
          <div><p className="eyebrow"><span className="eyebrowLine"/> CURATED SAMPLE CATALOG</p><h2 id="catalog-title">Find the right fit.</h2></div>
          <p>Compare at your own pace.<br className="desktopBreak"/> All listings are fictional demo data.</p>
        </div>
        <div className="catalogTools">
          <div className="filterGroup" aria-label="Filter courses by track">
            {(['All',...TRACKS] as Track[]).map(item => <button type="button" key={item} aria-pressed={track===item} onClick={()=>setTrack(item)}>{item==='All'?'All courses':item}</button>)}
          </div>
          <label className="searchBox"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span className="srOnly">Search courses</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search courses"/></label>
        </div>
        <div className="catalogCount" aria-live="polite">{matching.length} {matching.length===1?'course':'courses'}<span>{track==='All'?'All tracks':track}</span></div>
        {matching.length ? <div className="courseGrid">
          {matching.map(c => <article className="courseCard" key={c.id}>
            <div className="cardCategory"><TrackIcon track={c.track}/><span>{c.track}</span><span className="level">{c.level}</span></div>
            <h3>{c.title}</h3>
            <p className="description">{c.description}</p>
            <div className="skills">{c.skills.map(s=><span key={s}>{s}</span>)}</div>
            <p className="prerequisiteLine">Prerequisites: {c.prerequisites.length?c.prerequisites.map(id=>courseTitles.get(id)).join(", "):"None"}</p>
            <div className="cardFoot"><div className="courseTime"><span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>{c.weeks} weeks</span><span>{c.hours} learning hours</span></div><span className="coursePrice">${c.priceUsd}<small>USD</small></span></div>
          </article>)}
        </div> : <div className="emptyState"><h3>No matching courses</h3><p>Try a different skill, keyword, or track.</p><button type="button" onClick={()=>{setQuery('');setTrack('All')}}>Clear filters</button></div>}
      </div>
    </section>
  );
}
