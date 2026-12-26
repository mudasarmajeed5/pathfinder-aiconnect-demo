import CourseChat from './CourseChat.tsx';
import CourseCatalog from './CourseCatalog.tsx';
import RoadmapPlanner from './RoadmapPlanner.tsx';
import { AdviserBridge } from './AdviserBridge.tsx';
import { COURSES, TRACKS } from '../lib/catalog.ts';

export default function Home() {
  return (
    <AdviserBridge><main className="site" id="top">
      <div className="frame">
        <header className="siteHeader">
          <a href="#top" aria-label="Pathfinder home" className="brand">
            <span className="mark" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 18 12 4l8 14H4Z"/><path d="m9 18 3-6 3 6"/>
              </svg>
            </span>
            <span>pathfinder<span className="brandDot">.</span></span>
          </a>
          <nav aria-label="Main navigation" className="nav">
            <a href="#roadmap">Roadmap planner</a>
            <a href="#catalog">Course catalog</a>
            <a href="#how">How it works</a>
          </nav>
          <span className="demoBadge"><span aria-hidden="true"/> Independent SDK demo</span>
        </header>

        <section className="hero" aria-labelledby="hero-title">
          <div className="heroStory">
            <div className="eyebrow"><span className="eyebrowLine"/> LEARNING, WITHOUT THE GUESSWORK</div>
            <h1 id="hero-title">Make your<br className="desktopBreak"/> next move<br className="desktopBreak"/> <em>count.</em></h1>
            <p className="heroLead">Build a learning roadmap around your goals, budget, and time. The planner computes prerequisites and totals; your AI can explain the results.</p>
            <a className="primaryLink" href="#roadmap">Build my roadmap <span aria-hidden="true">↓</span></a>
            <div className="heroMeta"><span>{COURSES.length} Sample courses</span><span>{TRACKS.length} Learning tracks</span></div>
          </div>
          <div className="adviser" aria-label="AI course adviser">
            <div className="adviserDecor" aria-hidden="true">
              <svg viewBox="0 0 420 200" preserveAspectRatio="xMidYMid slice"><defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#8ca2a0" opacity=".35"/></pattern></defs><rect width="420" height="200" fill="url(#dots)"/><g fill="none" stroke="#789389" opacity=".42"><circle cx="343" cy="26" r="86"/><circle cx="343" cy="26" r="112"/><circle cx="343" cy="26" r="138"/><circle cx="343" cy="26" r="164"/></g><path d="M343 26 255 103 282 147 159 182" fill="none" stroke="#e5b77d" strokeWidth="1.5" strokeDasharray="5 5"/><g fill="#e5b77d"><circle cx="343" cy="26" r="4"/><circle cx="255" cy="103" r="4"/><circle cx="282" cy="147" r="4"/><circle cx="159" cy="182" r="4"/></g></svg>
            </div>
            <div className="adviserTop"><span className="adviserIcon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M12 2v20M2 12h20M5 5l14 14M5 19 19 5"/><circle cx="12" cy="12" r="6"/></svg></span><span className="powered">AI CONNECT / SDK</span></div>
            <div className="adviserCopy">
              <h2>Your AI.<br/>Your learning path.</h2>
              <p>Connect a supported AI account to get an explanation grounded in this catalog and the roadmap tool.</p>
            </div>
            <div className="promptBox">
              <span className="promptLabel">TRY A QUESTION</span>
              <p>“Plan a beginner full-stack path for 8 hours a week and $200 total.”</p>
              <span className="promptHint">Grounded in public course data through MCP.</span>
            </div>
            <div className="sdkAction"><CourseChat/></div>
            <p className="adviserFine">The model runs on your connected account. No site-held provider key.</p>
          </div>
        </section>
      </div>
      <RoadmapPlanner/>
      <CourseCatalog/>
      <section id="how" className="how">
        <div className="frame howInner">
          <div className="howIntro"><p className="eyebrow"><span className="eyebrowLine"/> UNDER THE HOOD</p><h2>Real SDK.<br/>Real tools.</h2><p>Intentionally small, transparent, and read-only.</p></div>
          <ol className="flow">
            <li><span className="flowIndex">01</span><div><h3>Connect</h3><p>AI Connect lets you use a compatible AI Wallet or web account.</p></div></li>
            <li><span className="flowIndex">02</span><div><h3>Search</h3><p>Three MCP tools search course data, read details and calculate a prerequisite-safe roadmap.</p></div></li>
            <li><span className="flowIndex">03</span><div><h3>Compare</h3><p>Your model can use the same computed roadmap to explain the sequence, totals and constraints.</p></div></li>
          </ol>
        </div>
      </section>
      <footer className="siteFooter frame"><div><strong>pathfinder.</strong><p>Independent integration demo. Not affiliated with TensorPass.</p></div><a href="https://github.com/tensorpass/aiconnect">Explore AI Connect <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 19 14-14M8 5h11v11"/></svg></a></footer>
    </main></AdviserBridge>
  );
}
