import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <><Nav /><main className="legal-page"><span className="eyebrow">Last updated August 16, 2026</span><h1>Privacy</h1><p className="legal-lede">CounterCapper is designed for anonymous use. There are no public user accounts in this release.</p><section><h2>Chat history</h2><p>Your visible conversation history is stored locally in your browser. It is not synchronized to a CounterCapper account. Clearing the site&apos;s browser data removes that local history.</p></section><section><h2>AI requests</h2><p>Messages you submit are sent to the CounterCapper server and then to the configured DeepSeek API to generate a response and perform web research. Do not include passwords, payment information, or other sensitive personal data in prompts.</p></section><section><h2>Usage limits</h2><p>The service uses a signed browser cookie and a short-lived, hashed network identifier to enforce the daily allowance. The cookie stores the day and message count, not your chat content.</p></section><section><h2>Administration</h2><p>The private admin interface uses a signed, HTTP-only session cookie. Active settings live in server memory and are mirrored locally in the authenticated administrator&apos;s browser; environment variables provide durable defaults after a server restart.</p></section><section><h2>Third parties</h2><p>Pages returned by live web search and the DeepSeek API are operated under their own privacy practices. Source links open those external sites directly.</p></section></main><Footer /></>
  );
}
