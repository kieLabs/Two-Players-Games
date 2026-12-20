import type { Metadata } from "next";
import InfoPage from "../../src/components/InfoPage";

export const metadata: Metadata = { title: "Contact | Two Players Game", description: "Contact Gamerkie Present for support and feedback." };

export default function ContactPage() {
  return <InfoPage eyebrow="WE’RE HERE TO HELP" title="Contact Gamerkie.">
    <p>For game feedback, site questions, accessibility requests or business enquiries, email our support address. Please include the game name and the device/browser you are using if you are reporting a technical issue.</p>
    <div className="contact-card"><span className="eyebrow">PLAYER SUPPORT</span><p><a href="mailto:support@gamerkie.com">support@gamerkie.com</a></p></div>
    <h2>Helpful details to include</h2><ul><li>The title of the game you were playing.</li><li>Your browser and device model.</li><li>A short description of what happened and what you expected.</li></ul>
  </InfoPage>;
}
