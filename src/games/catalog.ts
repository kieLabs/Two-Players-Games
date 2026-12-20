export type GameCategory = "3D Sports" | "Arcade" | "Action" | "Classic" | "Puzzle";
export type Game = {
  id: number;
  slug: string;
  title: string;
  category: GameCategory;
  description: string;
  objective: string;
  icon: string;
  controls: string;
};

const entries: Omit<Game, "id">[] = [
  { slug: "emerald-air-hockey", title: "Emerald Air Hockey 3D", category: "3D Sports", description: "Flick a glowing puck across a polished table and defend your goal.", objective: "Score five goals before your rival.", icon: "◉", controls: "WASD / arrows · Drag to strike" },
  { slug: "championship-table-tennis", title: "Championship Table Tennis 3D", category: "3D Sports", description: "Trade quick serves and returning shots across the net.", objective: "Win the rally and reach seven points.", icon: "⌁", controls: "WASD / arrows · Space / Enter to hit" },
  { slug: "pocket-billiards", title: "Pocket Billiards Duel 3D", category: "3D Sports", description: "Line up a cue, pick a power, and sink your colour group.", objective: "Pocket your set, then the gold ball.", icon: "●", controls: "Aim with WASD / arrows · Space to shoot" },
  { slug: "striker-carrom", title: "Striker Carrom Board 3D", category: "3D Sports", description: "Angle your striker to send your discs into the corner pockets.", objective: "Pocket all of your discs first.", icon: "◌", controls: "Aim with WASD / arrows · Space to strike" },
  { slug: "armored-tank-warfare", title: "Armored Tank Warfare 3D", category: "3D Sports", description: "Navigate cover and launch arcing shells across the arena.", objective: "Land three clean hits.", icon: "▰", controls: "WASD / arrows · Space to fire" },
  { slug: "dojo-sumo-showdown", title: "Dojo Sumo Showdown 3D", category: "3D Sports", description: "Use a burst of momentum to push your opponent out of the ring.", objective: "Push your rival off the platform twice.", icon: "◉", controls: "WASD / arrows · Space to dash" },
  { slug: "stadium-penalty-kick", title: "Stadium Penalty Kick 3D", category: "3D Sports", description: "Take turns picking a corner and reading the goalkeeper.", objective: "Score more penalty kicks.", icon: "⚽", controls: "Aim with WASD / arrows · Space to kick" },
  { slug: "street-hoops-shootout", title: "Street Hoops Shootout 3D", category: "3D Sports", description: "Time your release and arc the ball through the hoop.", objective: "Make the most baskets in the round.", icon: "◉", controls: "Aim with WASD / arrows · Space to shoot" },
  { slug: "bowling-alley-clash", title: "Bowling Alley Clash 3D", category: "3D Sports", description: "Set your line and roll for a clean strike.", objective: "Knock down the most pins in three turns.", icon: "●", controls: "Aim with WASD / arrows · Space to roll" },
  { slug: "turbo-drift-circuit", title: "Turbo Drift Circuit 3D", category: "3D Sports", description: "Steer through a floodlit circuit and build a clean drift.", objective: "Complete three laps first.", icon: "◈", controls: "WASD / arrows · Space to boost" },
  { slug: "mini-golf-masters", title: "Mini Golf Masters 3D", category: "3D Sports", description: "Read the green, avoid the sand, and putt to the cup.", objective: "Finish the course in fewer strokes.", icon: "◎", controls: "Aim with WASD / arrows · Space to putt" },
  { slug: "darts-tavern-pro", title: "Darts Tavern Pro 3D", category: "3D Sports", description: "Steady your aim and land darts in the highest-value rings.", objective: "Reach the target score first.", icon: "✣", controls: "Aim with WASD / arrows · Space to throw" },
  { slug: "foosball-table-clash", title: "Foosball Table Clash 3D", category: "3D Sports", description: "Move your rows and send the ball past the keeper.", objective: "Score five table goals.", icon: "⚽", controls: "WASD / arrows · Space to shoot" },
  { slug: "axe-target-throw", title: "Axe Target Throw 3D", category: "3D Sports", description: "Time a clean throw at the wooden target.", objective: "Earn the highest score in five throws.", icon: "✦", controls: "Aim with WASD / arrows · Space to throw" },
  { slug: "monster-truck-tug", title: "Monster Truck Tug 3D", category: "3D Sports", description: "Shift gears and build torque in a head-to-head pull.", objective: "Pull the marker across your finish line.", icon: "▰", controls: "Tap WASD / arrows rapidly · Space to boost" },
  { slug: "prism-light-cycles", title: "Prism Light Cycles", category: "Arcade", description: "Carve a neon trail and leave your rival nowhere to turn.", objective: "Survive longer without crossing a trail.", icon: "✧", controls: "WASD · Arrow keys" },
  { slug: "volley-slime-clash", title: "Volley Slime Clash", category: "Arcade", description: "Bounce a springy ball over the net with perfectly timed jumps.", objective: "Win five rallies.", icon: "◒", controls: "WASD + Space · Arrows + Enter" },
  { slug: "soccer-head-masters", title: "Soccer Head Masters", category: "Arcade", description: "Leap for headers and volley the ball into the other goal.", objective: "Score five goals.", icon: "⚽", controls: "WASD + Space · Arrows + Enter" },
  { slug: "sky-jet-dogfight", title: "Sky Jet Dogfight", category: "Arcade", description: "Loop around a wraparound sky and line up a plasma shot.", objective: "Tag the other pilot five times.", icon: "✈", controls: "WASD + Space · Arrows + Enter" },
  { slug: "laser-dodge-arena", title: "Laser Dodge Arena", category: "Arcade", description: "Read the warning lights and dodge sweeping laser bars.", objective: "Outlast the other player.", icon: "⌁", controls: "WASD · Arrow keys" },
  { slug: "meteor-blaster-duel", title: "Meteor Blaster Duel", category: "Arcade", description: "Clear falling meteors and race to the high score.", objective: "Score ten points first.", icon: "☄", controls: "WASD + Space · Arrows + Enter" },
  { slug: "pinball-bumper-battle", title: "Pinball Bumper Battle", category: "Arcade", description: "Flip the ball back through the bright center bumpers.", objective: "Score the most points in sixty seconds.", icon: "◉", controls: "A / D flippers · J / L flippers" },
  { slug: "tug-of-power", title: "Tug of Power", category: "Arcade", description: "Tap in rhythm and pull the glowing knot to your side.", objective: "Pull the rope beyond your line.", icon: "⇔", controls: "Tap Space · Tap Enter" },
  { slug: "reflex-draw-showdown", title: "Reflex Draw Showdown", category: "Arcade", description: "Wait for the green signal, then react faster than your rival.", objective: "Win three clean draws.", icon: "⚡", controls: "Space · Enter or tap" },
  { slug: "hammer-whack-blitz", title: "Hammer Whack Blitz", category: "Arcade", description: "Whack emerald gems and golden crowns; avoid hazard sparks.", objective: "Score the most hits in thirty seconds.", icon: "✦", controls: "WASD · Arrow keys" },
  { slug: "neon-snake-arena", title: "Neon Snake Arena", category: "Arcade", description: "Collect energy orbs and block the other snake's route.", objective: "Be the last snake moving.", icon: "〰", controls: "WASD · Arrow keys" },
  { slug: "brick-breaker-versus", title: "Brick Breaker Versus", category: "Arcade", description: "Keep your ball alive and clear your side of the neon wall.", objective: "Clear your bricks first.", icon: "▦", controls: "A / D · J / L to move paddles" },
  { slug: "archery-wind-duel", title: "Archery Wind Duel", category: "Action", description: "Read the wind, set an angle, and arc your arrow at the target.", objective: "Land the most accurate arrows.", icon: "➶", controls: "Aim with WASD / arrows · Space to fire" },
  { slug: "cannon-siege-fort", title: "Cannon Siege Fort", category: "Action", description: "Set the elevation and send a shell over the hillside.", objective: "Hit the other fort three times.", icon: "◉", controls: "Aim with WASD / arrows · Space to fire" },
  { slug: "sword-clash-arena", title: "Sword Clash Arena", category: "Action", description: "Jump, guard, and counter with a well-timed dash slash.", objective: "Win three rounds.", icon: "⚔", controls: "WASD + Space · Arrows + Enter" },
  { slug: "gladiator-bumper-cars", title: "Gladiator Bumper Cars", category: "Action", description: "Boost across the slick arena and bump your rival toward the edge.", objective: "Ring out the other car twice.", icon: "◈", controls: "WASD + Space · Arrows + Enter" },
  { slug: "paint-turf-wars", title: "Paint Turf Wars", category: "Action", description: "Race to claim floor tiles and overwrite your rival's colour.", objective: "Own the most tiles when time expires.", icon: "▦", controls: "WASD · Arrow keys" },
  { slug: "coin-rush-dash", title: "Coin Rush Dash", category: "Action", description: "Dodge pillars and collect the gold before your opponent.", objective: "Collect the most coins.", icon: "◉", controls: "WASD · Arrow keys" },
  { slug: "balloon-pop-frenzy", title: "Balloon Pop Frenzy", category: "Action", description: "Aim at rising balloons and save your darts for the gold targets.", objective: "Pop the most balloons in thirty seconds.", icon: "○", controls: "Aim with WASD / arrows · Space to throw" },
  { slug: "hockey-puck-flick", title: "Hockey Puck Flick", category: "Action", description: "Flick pucks through the center gate and clear your side.", objective: "Clear your pucks before the rival.", icon: "◉", controls: "Drag / flick · WASD / arrows" },
  { slug: "gravity-flip-runners", title: "Gravity Flip Runners", category: "Action", description: "Flip gravity at the right moment and race through obstacles.", objective: "Reach the finish first.", icon: "⇅", controls: "Space · Enter to flip" },
  { slug: "bomber-maze-clash", title: "Bomber Maze Clash", category: "Action", description: "Place timed charges, break crates, and find a safe route.", objective: "Trap your rival without getting caught.", icon: "▦", controls: "WASD + Space · Arrows + Enter" },
  { slug: "royal-ludo-express", title: "Royal Ludo Express", category: "Classic", description: "Race your tokens home, capture rivals, and claim safe stars.", objective: "Bring all four tokens home first.", icon: "♟", controls: "Tap Roll, then choose a token" },
  { slug: "serpent-ladders-gold", title: "Serpent & Ladders Gold", category: "Classic", description: "Roll across the hundred-square board and climb every ladder.", objective: "Reach square one hundred first.", icon: "▤", controls: "Tap Roll" },
  { slug: "crown-checkers-pro", title: "Crown Checkers Pro", category: "Classic", description: "Capture diagonally and crown a checker at the far edge.", objective: "Capture every rival piece.", icon: "◐", controls: "Select a piece, then a highlighted square" },
  { slug: "four-in-row-drop", title: "Four-In-Row Drop", category: "Classic", description: "Drop a disc into a column and connect four in any direction.", objective: "Connect four discs first.", icon: "●", controls: "Tap a column" },
  { slug: "othello-flip-master", title: "Othello Flip Master", category: "Classic", description: "Outflank discs on the emerald felt and control the corners.", objective: "Own the most squares at the end.", icon: "◑", controls: "Tap a highlighted square" },
  { slug: "dots-and-boxes", title: "Dots & Boxes Classic", category: "Classic", description: "Connect edges, close boxes, and earn another turn for each square.", objective: "Claim the most boxes.", icon: "⊞", controls: "Tap a line between two dots" },
  { slug: "royal-chess-express", title: "Royal Chess Express", category: "Classic", description: "Play the complete royal strategy game with legal moves and check.", objective: "Checkmate the opposing king.", icon: "♜", controls: "Select a piece, then a highlighted square" },
  { slug: "grid-crown-xo-blitz", title: "Grid Crown XO Blitz", category: "Puzzle", description: "Connect three in classic mode or outlast the rotating-mark blitz.", objective: "Make a line or force a tactical win.", icon: "✕", controls: "Tap a square" },
  { slug: "memory-vault-duel", title: "Memory Vault Duel", category: "Puzzle", description: "Flip the vault cards and remember where each symbol is hiding.", objective: "Collect the most matching pairs.", icon: "▧", controls: "Tap two cards" },
  { slug: "math-sprint-duel", title: "Math Sprint Duel", category: "Puzzle", description: "Solve a quick mental-math challenge before your opponent.", objective: "Answer the most questions correctly.", icon: "∑", controls: "Tap the correct answer" },
  { slug: "color-match-rush", title: "Color Match Rush", category: "Puzzle", description: "Ignore the word when needed and judge the ink colour quickly.", objective: "Make the most correct calls.", icon: "◉", controls: "Tap MATCH or NO MATCH" },
  { slug: "gem-mancala-pit", title: "Gem Mancala Pit", category: "Puzzle", description: "Sow gems around the pits, capture the opposite row, and fill your store.", objective: "Collect the most gems in your store.", icon: "◇", controls: "Tap one of your pits" },
  { slug: "battleship-fleet-grid", title: "Battleship Fleet Grid", category: "Puzzle", description: "Scan the radar, call your shots, and locate the hidden fleet.", objective: "Sink every hidden ship first.", icon: "▦", controls: "Tap a radar square" },
];

export const GAMES: Game[] = entries.map((game, index) => ({ ...game, id: index + 1 }));
export const CATEGORIES = ["All Games", "3D Sports", "Arcade", "Action", "Classic", "Puzzle"] as const;
