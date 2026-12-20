import type { Metadata } from "next";
import InfoPage from "../../src/components/InfoPage";

export const metadata: Metadata = { title: "Privacy Policy | Two Players Game", description: "Privacy information for Gamerkie Present's Two Players Game portal." };

export default function PrivacyPolicyPage() {
  return <InfoPage eyebrow="LAST UPDATED · DECEMBER 2026" title="Privacy Policy">
    <p>This policy explains how the Two Players Game website handles information. The portal is operated by Gamerkie Present. For privacy questions, email <a href="mailto:support@gamerkie.com">support@gamerkie.com</a>.</p>
    <h2>Information stored on your device</h2><p>Game preferences, favourites, audio settings and basic play preferences may be saved in your browser’s local storage so they remain available on that device. This information is not required to play and can be removed by clearing this site’s browser data.</p>
    <h2>Information you send us</h2><p>If you contact support, we receive the email address and any information you choose to include in your message. We use it to respond to your request and do not ask for sensitive personal information.</p>
    <h2>Cookies, analytics and advertising</h2><p>This site may use third-party analytics or advertising services in the future. If enabled, those providers may use cookies or similar technologies subject to their own privacy policies and your applicable consent choices. No advertisement is displayed inside a fullscreen game arena. The current static game experience does not require an advertising account to play.</p>
    <h2>Children and data choices</h2><p>The games are general-audience entertainment. Parents or guardians can contact us with questions. You can clear local game settings using your browser controls. Privacy rights vary by location; contact us to make a request related to information you have sent directly.</p>
    <h2>Changes and contact</h2><p>We may update this notice when the site changes. The latest version will be posted on this page. Contact <a href="mailto:support@gamerkie.com">support@gamerkie.com</a> with privacy questions.</p>
  </InfoPage>;
}
