import Link from "next/link";
import { Footer } from "@/components/footer";
import {
  ArrowRight,
  Brain,
  Check,
  Globe,
  Search,
  Shield,
  Sparkles,
  Target,
} from "@/components/icons";
import { Nav } from "@/components/nav";

const promptLinks = [
  "Find the best value bet in today’s CS2 matches.",
  "Research FaZe vs Vitality and find the sharpest market.",
  "Find a live underdog with a real price edge.",
  "What is the safest CS2 moneyline available today?",
];

export default function Home() {
  return (
    <>
      <Nav />
      <main className="landing">
        <section className="hero">
          <div className="hero-grid" />
          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="eyebrow"><i /> Free public project · Built for CS2</span>
              <h1>
                Find the edge.<br />
                <span>Make the call.</span>
              </h1>
              <p>
                One AI that searches current matches, market prices, roster news, and team form—then
                gives you a clear bet, confidence rating, and the reasons it could be wrong.
              </p>
              <div className="hero-actions">
                <Link className="button button-primary button-large" href="/chat">
                  <Sparkles size={18} /> Ask CounterCapper — Free
                </Link>
                <Link className="text-link" href="#how-it-works">
                  See how it researches <ArrowRight size={16} />
                </Link>
              </div>
              <div className="hero-proof">
                <span><Check size={14} /> No account</span>
                <span><Check size={14} /> No subscription</span>
                <span><Check size={14} /> 5 free messages daily</span>
              </div>
            </div>

            <div className="hero-console">
              <div className="console-top">
                <div className="agent-lockup"><span><Sparkles size={18} /></span><div><strong>CounterCapper AI</strong><small><i /> Searching the live web</small></div></div>
                <span className="free-chip">FREE</span>
              </div>
              <div className="console-prompt">
                <span>YOU</span>
                <p>Find the strongest CS2 moneyline on today&apos;s slate.</p>
              </div>
              <div className="console-response">
                <div className="console-scan"><span /><p>Cross-checking schedule, rosters & current prices</p></div>
                <div className="pick-card">
                  <span className="pick-label">BEST BET</span>
                  <div className="pick-title"><div><small>MONEYLINE</small><strong>Best verified edge</strong></div><span>7.8<small>/10</small></span></div>
                  <div className="edge-bars"><span style={{ width: "78%" }} /><i /></div>
                  <div className="pick-meta"><span><small>CONFIDENCE</small>78%</span><span><small>PRICE CHECK</small>Live</span><span><small>RISK</small>Medium</span></div>
                </div>
                <div className="source-row"><Globe size={14} /> Sources and timestamps included with every current-data answer</div>
              </div>
            </div>
          </div>
          <div className="stat-ribbon">
            <div><strong>1</strong><span>focused AI</span></div><div><strong>MAX</strong><span>reasoning mode</span></div><div><strong>LIVE</strong><span>web research</span></div><div><strong>$0</strong><span>to use</span></div>
          </div>
        </section>

        <section className="section process-section" id="how-it-works">
          <div className="section-heading">
            <span className="eyebrow"><Search size={14} /> Research before recommendations</span>
            <h2>Not another picks feed.</h2>
            <p>CounterCapper starts from your question, researches the live market, and shows its work.</p>
          </div>
          <div className="process-grid">
            <article><span className="step-number">01</span><div className="feature-icon"><Target /></div><h3>Ask naturally</h3><p>Name a matchup, market, team, or simply ask for the best value on the board.</p></article>
            <article><span className="step-number">02</span><div className="feature-icon"><Globe /></div><h3>Search the market</h3><p>The AI checks current schedules, prices, roster news, form, map pools, and matchup context.</p></article>
            <article><span className="step-number">03</span><div className="feature-icon"><Brain /></div><h3>Get a real verdict</h3><p>See the play, odds, implied probability, confidence, edge, risks, and a safer alternative—or a PASS.</p></article>
          </div>
        </section>

        <section className="section prompt-section">
          <div className="prompt-card-large">
            <div className="prompt-copy">
              <span className="eyebrow"><Sparkles size={14} /> Start with a real question</span>
              <h2>Talk to it like a sharp friend.</h2>
              <p>No filters to learn. No stat dashboard to decode. Use a quick prompt or describe exactly what you want researched.</p>
              <Link className="button button-primary" href="/chat">Open the AI chat <ArrowRight size={16} /></Link>
            </div>
            <div className="prompt-list">
              {promptLinks.map((prompt) => (
                <Link key={prompt} href={`/chat?prompt=${encodeURIComponent(prompt)}`}>
                  <span>{prompt}</span><ArrowRight size={16} />
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section transparency-section">
          <div className="transparency-panel">
            <div className="transparency-visual">
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <span className="center-mark"><Shield size={34} /></span>
              <span className="orbit-label label-one">PRICE</span><span className="orbit-label label-two">FORM</span><span className="orbit-label label-three">RISK</span>
            </div>
            <div className="transparency-copy">
              <span className="eyebrow"><Shield size={14} /> Honest by design</span>
              <h2>A recommendation should show its weak spots.</h2>
              <p>Confidence is not certainty. Every pick is structured to make the downside visible before you stake anything.</p>
              <ul>
                <li><Check size={16} /> Current price and when it was checked</li>
                <li><Check size={16} /> Implied probability versus model estimate</li>
                <li><Check size={16} /> Strongest reasons the bet could lose</li>
                <li><Check size={16} /> A lower-risk alternative—or a clear PASS</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section faq-section" id="faq">
          <div className="section-heading"><span className="eyebrow">The fine print</span><h2>Good questions.</h2></div>
          <div className="faq-grid">
            <article><h3>Is CounterCapper really free?</h3><p>Yes. This version is an independent public project with five AI messages per visitor each day and no account required.</p></article>
            <article><h3>Where does the data come from?</h3><p>There is no private odds database. The model uses live web research during each chat and should cite the sources it finds.</p></article>
            <article><h3>Are the picks guaranteed?</h3><p>No. AI can be incomplete or wrong, and odds move quickly. Treat every answer as research, verify the price, and make your own decision.</p></article>
            <article><h3>Where is chat history stored?</h3><p>In your browser&apos;s local storage. There are no user accounts in this release, and clearing browser data removes the history.</p></article>
          </div>
        </section>

        <section className="final-cta">
          <div className="cta-glow" />
          <span className="eyebrow"><i /> The board is moving</span>
          <h2>Research the next play.</h2>
          <p>One model, full reasoning, live search. No account and no paywall.</p>
          <Link className="button button-primary button-large" href="/chat"><Sparkles size={18} /> Ask CounterCapper — Free</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
