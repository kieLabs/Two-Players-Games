import type { Metadata } from "next";
import InfoPage from "../../src/components/InfoPage";

export const metadata: Metadata = { title: "Two-Player Strategy Guide | Gamerkie", description: "Friendly strategy tips for arcade, sports, classic board and puzzle games." };

export default function GuidePage() {
  return <InfoPage eyebrow="PLAY SMARTER" title="Two-player strategy guide">
    <p>Good matches reward observation, patience and a little imagination. Use these practical tips to sharpen your next rematch.</p>
    <h2>Arcade and reflex games</h2><p>Keep an escape route open in trail and dodge games. Avoid making a big commitment when the arena is crowded. In timing games, wait for the signal rather than guessing early.</p>
    <h2>Sports and arena games</h2><p>Take a moment to line up your shot. For puck and ball games, central positions create more angles; for target games, make small aim corrections before adding power.</p>
    <h2>Classic board games</h2><p>Before you move, check whether you can win immediately, whether your opponent has an immediate threat, and which square gives you the best follow-up. In Reversi, corners are stable; avoid giving one away for a small early gain.</p>
    <h2>Puzzle and memory games</h2><p>Use a consistent scanning order when remembering revealed cards. Read each question fully before answering. A calm, accurate choice is often better than a fast guess.</p>
    <h2>Keep it friendly</h2><p>Choose a difficulty that makes the game enjoyable, take turns fairly, and treat a close loss as useful information for the next round.</p>
    <h2>Frequently asked questions</h2><p><b>Can I play with a friend on one device?</b> Yes. Choose Local in a game’s arena and pass the device when the turn changes.</p><p><b>Can I use a phone?</b> Yes. The portal layout and on-screen controls adapt to mobile screens.</p><p><b>Do I need an account?</b> No account or download is required to play.</p>
  </InfoPage>;
}
