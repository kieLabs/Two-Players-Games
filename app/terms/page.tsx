import type { Metadata } from "next";
import InfoPage from "../../src/components/InfoPage";

export const metadata: Metadata = { title: "Terms of Use | Two Players Game", description: "Terms for using Gamerkie Present's Two Players Game portal." };

export default function TermsPage() {
  return <InfoPage eyebrow="PLEASE PLAY FAIR" title="Terms of Use">
    <p>By using Two Players Game, you agree to use the site lawfully and respectfully. The portal is provided by Gamerkie Present as browser entertainment.</p>
    <h2>Using the games</h2><p>You may play the games for personal, non-commercial entertainment. Do not attempt to disrupt the site, interfere with other visitors, or misuse the content or services. Game progress and settings stored in your browser may be cleared when you remove site data.</p>
    <h2>Availability and no warranty</h2><p>The site is provided “as is” and may change or become temporarily unavailable. Browser, device and network performance can vary. We cannot guarantee uninterrupted availability, a particular frame rate, search ranking or advertising approval.</p>
    <h2>Content and intellectual property</h2><p>Original site text, interface, code and visual assets belong to their respective creators. General game ideas and public-domain rules may have separate legal status; no affiliation with third-party publishers is implied. Do not copy or redistribute site assets without permission.</p>
    <h2>Third-party services and updates</h2><p>Links or future advertising services may be operated by third parties with their own terms and privacy notices. We may update these terms and will post the current version here.</p>
    <h2>Contact</h2><p>Questions about these terms can be sent to <a href="mailto:support@gamerkie.com">support@gamerkie.com</a>.</p>
  </InfoPage>;
}
