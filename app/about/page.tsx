import type { Metadata } from "next";
import InfoPage from "../../src/components/InfoPage";

export const metadata: Metadata = { title: "About | Two Players Game", description: "About Gamerkie Present and the Two Players Game browser arcade." };

export default function AboutPage() {
  return <InfoPage eyebrow="ABOUT GAMERKIE PRESENT" title="Games are better together.">
    <p>Two Players Game is a browser arcade created by Gamerkie Present. It brings original two-player sports, arcade, action, classic and puzzle games together in one mobile-friendly place.</p>
    <h2>Our goal</h2><p>We make quick, approachable games for friendly competition. Pick local play to share a device, or choose an AI opponent for a solo practice match. No account or game download is required.</p>
    <h2>Original browser experiences</h2><p>Game names, rules, presentation and artwork on this portal are created for this site. Familiar tabletop concepts are presented with original interface design and are not affiliated with other game publishers.</p>
    <h2>Contact</h2><p>Questions, accessibility feedback and support requests are welcome at <a href="mailto:support@gamerkie.com">support@gamerkie.com</a>.</p>
  </InfoPage>;
}
