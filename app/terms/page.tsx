import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <><Nav /><main className="legal-page"><span className="eyebrow">Last updated August 16, 2026</span><h1>Terms of use</h1><p className="legal-lede">CounterCapper is an independent AI research project. By using it, you agree to use the information responsibly and at your own risk.</p><section><h2>Entertainment and research only</h2><p>CounterCapper provides AI-generated information for general entertainment and research. It is not financial, legal, or professional gambling advice. Outputs may be inaccurate, incomplete, delayed, or based on stale sources.</p></section><section><h2>No guarantees</h2><p>No recommendation is a promise of a result or profit. Sports and esports markets carry risk, and you are solely responsible for verifying schedules, participants, prices, rules, and availability before acting.</p></section><section><h2>Eligibility and responsible use</h2><p>You must meet the legal gambling age in your jurisdiction—21+ where required—and comply with local law. Never bet money you cannot afford to lose, and do not chase losses.</p></section><section><h2>Fair access</h2><p>Public use is limited to five AI messages per day unless the operator changes the limit. Attempts to evade limits, abuse the service, disrupt access, or automate excessive requests may be blocked.</p></section><section><h2>Availability</h2><p>The project is provided “as is” without warranties. Features, limits, models, and availability may change or end at any time.</p></section></main><Footer /></>
  );
}
