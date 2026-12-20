"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ArcadeArena, { type Control, type Move } from "../games/ArcadeArena";
import SkylineRunner from "../games/SkylineRunner";
import { CATEGORIES, GAMES, type Game } from "../games/catalog";
import TabletopArena from "../games/TabletopArena";

const ThreeDArena = dynamic(() => import("../games/ThreeDArena"), { ssr: false, loading: () => <div className="arena-loading">Preparing the 3D arena…</div> });
type ViewMode = "2x2" | "3x3" | "List";
type GameMode = "AI" | "Local";
type Difficulty = "Easy" | "Medium" | "Hard";
const BASE_PATH = "/Two-Players-Games";

const isBoard = (id: number) => id >= 38 && id < 51;

function useSound() {
  const context = useRef<AudioContext | null>(null);
  return useCallback((enabled: boolean, type: "move" | "score" | "start" = "move") => {
    if (!enabled || typeof window === "undefined") return;
    try {
      const AudioContextConstructor = window.AudioContext;
      if (!AudioContextConstructor) return;
      context.current ??= new AudioContextConstructor();
      const audio = context.current;
      if (audio.state === "suspended") void audio.resume();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = type === "score" ? 740 : type === "start" ? 540 : 360;
      gain.gain.setValueAtTime(0.055, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.13);
      oscillator.connect(gain); gain.connect(audio.destination);
      oscillator.start(); oscillator.stop(audio.currentTime + 0.14);
    } catch (error) {
      console.warn("Audio is unavailable in this browser.", error);
    }
  }, []);
}

export default function ArcadePortal() {
  const [category, setCategory] = useState<string>("All Games");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ViewMode>("2x2");
  const [mode, setMode] = useState<GameMode>("AI");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [active, setActive] = useState<Game | null>(null);
  const [move, setMove] = useState<Move | null>(null);
  const [actionVersion, setActionVersion] = useState(0);
  const [sequence, setSequence] = useState(0);
  const [muted, setMuted] = useState(false);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const [result, setResult] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [roundKey, setRoundKey] = useState(0);
  const [played, setPlayed] = useState(0);
  const arenaRef = useRef<HTMLDivElement>(null);
  const sound = useSound();

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("gamerkie-settings") ?? "{}") as { muted?: boolean; favorites?: number[]; mode?: GameMode; difficulty?: Difficulty };
      setMuted(stored.muted ?? false); setFavorites(stored.favorites ?? []);
      setMode(stored.mode ?? "AI"); setDifficulty(stored.difficulty ?? "Medium");
      setPlayed(Number(localStorage.getItem("gamerkie-play-count") ?? "0"));
    } catch (error) { console.warn("Saved preferences could not be loaded.", error); }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("gamerkie-settings", JSON.stringify({ muted, favorites, mode, difficulty }));
    } catch (error) { console.warn("Saved preferences could not be updated.", error); }
  }, [muted, favorites, mode, difficulty]);

  useEffect(() => {
    if (!active) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setActive(null); return; }
      const key = event.key.toLowerCase();
      const controls: Record<string, Control> = { w: "up", s: "down", a: "left", d: "right", " ": "action", arrowup: "up", arrowdown: "down", arrowleft: "left", arrowright: "right", enter: "action" };
      const control = controls[key];
      if (!control) return;
      event.preventDefault();
      const player: 1 | 2 = ["w", "a", "s", "d", " "].includes(key) ? 1 : 2;
      sendMove(player, control);
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", onKey); };
  }, [active, mode]);

  const sendMove = useCallback((player: 1 | 2, control: Control) => {
    if (mode === "AI" && player === 2) return;
    setSequence((current) => current + 1);
    setMove({ player, control, sequence: sequence + 1 });
    if (control === "action") { setActionVersion((current) => current + 1); setTurn(player); }
    sound(!muted, control === "action" ? "score" : "move");
  }, [mode, muted, sequence, sound]);

  const filtered = useMemo(() => GAMES.filter((game) => {
    const text = `${game.title} ${game.description} ${game.category}`.toLowerCase();
    return (category === "All Games" || game.category === category)
      && (!showFavorites || favorites.includes(game.id))
      && text.includes(search.trim().toLowerCase());
  }), [category, search, showFavorites, favorites]);

  const launch = (game: Game) => {
    setActive(game); setResult(""); setScore([0, 0]); setTurn(1); setMove(null); setActionVersion(0);
    setRoundKey((value) => value + 1);
    setPlayed((current) => { const next = current + 1; try { localStorage.setItem("gamerkie-play-count", String(next)); } catch (error) { console.warn("Play stats could not be saved.", error); } return next; });
    sound(!muted, "start");
  };
  const setWinner = useCallback((message: string) => { setResult(message); }, []);
  const award = useCallback((player: 1 | 2) => {
    setScore((current) => { const next: [number, number] = [...current]; next[player - 1]++; return next; });
    if (score[player - 1] + 1 >= 5) setResult(`Player ${player === 1 ? "1" : mode === "AI" ? "AI" : "2"} wins the match!`);
    sound(!muted, "score");
  }, [mode, muted, score, sound]);
  const changeMode = (next: GameMode) => { setMode(next); setTurn(1); setResult(""); setScore([0, 0]); setRoundKey((value) => value + 1); };
  const closeArena = () => { setActive(null); if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined); };
  const toggleFullscreen = async () => {
    if (!arenaRef.current) return;
    try {
      if (!document.fullscreenElement) await arenaRef.current.requestFullscreen();
      else await document.exitFullscreen();
    } catch (error) { console.warn("Fullscreen is unavailable in this browser.", error); }
  };
  const toggleFavorite = (id: number) => setFavorites((current) => current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", name: "Two Players Game", applicationCategory: "GameApplication", operatingSystem: "Web", url: "https://kielabs.github.io/Two-Players-Games/", description: "Play original two-player arcade, sports, action and strategy games by Gamerkie Present.", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
      { "@type": "FAQPage", mainEntity: [
        { "@type": "Question", name: "Can I play these games with another person?", acceptedAnswer: { "@type": "Answer", text: "Yes. Choose Local for two people sharing one device, or choose AI to play against a computer opponent." } },
        { "@type": "Question", name: "Do the games work on phones?", acceptedAnswer: { "@type": "Answer", text: "The portal and its game controls are designed to adapt to desktop, tablet and phone screens." } },
        { "@type": "Question", name: "Do I need to download anything?", acceptedAnswer: { "@type": "Answer", text: "No download or account is required to play the browser games." } },
      ] },
    ],
  };

  return <main className="portal-shell">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <header className="site-header">
      <a className="wordmark" href="#home" aria-label="Two Players Game home"><span className="wordmark-icon">G</span><span>Gamerkie <b>Present</b></span></a>
      <nav className="header-nav"><a href="#games">Games</a><a href="#guide">Strategy Guide</a><a href={`${BASE_PATH}/about/`}>About</a></nav>
      <div className="header-actions"><button className="icon-button" aria-label={muted ? "Turn sound on" : "Mute sound"} onClick={() => setMuted(!muted)}>{muted ? "◖" : "♫"}</button><a className="header-cta" href="#games">Choose a game <span>↗</span></a></div>
    </header>

    <section className="hero-section" id="home">
      <div className="hero-copy"><span className="eyebrow"><i /> GAMERKIE PRESENTS · {GAMES.length} ORIGINAL GAMES</span><h1>Two Players.<br /><span>One more round.</span></h1><p>Emerald-lit arenas, quick-fire duels and clever tabletop battles. Play side by side or put your strategy to the test against AI.</p><div className="hero-cta-row"><a href="#games" className="primary-button">Explore all games <span>↓</span></a><span className="hero-note">Free to play · Mobile & desktop</span></div><div className="hero-mini-stats"><span><b>{GAMES.length}</b> ORIGINAL GAMES</span><span><b>2</b> PLAY STYLES</span><span><b>{played}</b> MATCHES STARTED</span></div></div>
      <div className="hero-visual" aria-hidden="true"><div className="hero-rings" /><div className="hero-board"><div className="board-label"><span>GAMERKIE PRESENT</span><span className="arena-live">● LIVE ARENA</span></div><div className="hero-board-grid"><span>×</span><span>◉</span><span>✦</span><span>◈</span><span>●</span><span>◇</span><span>✦</span><span>◉</span><span>×</span></div><div className="hero-board-foot"><span>PLAYER 01</span><b>READY TO PLAY ↗</b></div></div><span className="float-badge badge-top">✦ &nbsp;{GAMES.length} UNIQUE GAMES</span><span className="float-badge badge-bottom">P1 <i>VS</i> P2</span></div>
      <div className="hero-foot"><span>01 — PICK A GAME</span><span>02 — CHOOSE YOUR RIVAL</span><span>03 — PLAY AGAIN</span><span className="hero-foot-mark">BUILT FOR THE REMATCH <b>✳</b></span></div>
    </section>

    <section className="game-section" id="games">
      <div className="section-title-row"><div><span className="eyebrow">THE ARCADE · {GAMES.length} GAMES</span><h2>Find your next <span>favourite.</span></h2></div><button className={`favorite-filter ${showFavorites ? "is-active" : ""}`} onClick={() => setShowFavorites(!showFavorites)}>♡ Favorites <b>{favorites.length}</b></button></div>
      <div className="catalog-tools"><label className="search-field"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search games, sports, puzzles..." aria-label="Search games" /><kbd>/</kbd></label><div className="catalog-tools-right"><span className="view-label">VIEW</span>{(["2x2", "3x3", "List"] as ViewMode[]).map((option) => <button key={option} className={`view-button ${view === option ? "selected" : ""}`} onClick={() => setView(option)} aria-pressed={view === option}>{option === "List" ? "List" : option.replace("x", " × ")}</button>)}</div></div>
      <div className="category-row" role="tablist" aria-label="Game categories">{CATEGORIES.map((item) => <button key={item} role="tab" aria-selected={category === item} className={category === item ? "category-chip active" : "category-chip"} onClick={() => setCategory(item)}>{item}<span>{item === "All Games" ? GAMES.length : GAMES.filter((game) => game.category === item).length}</span></button>)}</div>
      <div className={`game-catalog view-${view.replace("x", "-")}`}>{filtered.map((game) => <article className={`game-card category-${game.category.replace(" ", "-").toLowerCase()}`} key={game.id}>
        <button className="favorite-button" onClick={() => toggleFavorite(game.id)} aria-label={favorites.includes(game.id) ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}>{favorites.includes(game.id) ? "♥" : "♡"}</button>
        <div className="game-cover"><div className="cover-grid" /><span className="cover-category">{game.category}</span><span className="cover-symbol">{game.icon}</span><span className="cover-number">{String(game.id).padStart(2, "0")}</span><span className="cover-brand">GAMERKIE PRESENT</span></div>
        <div className="game-card-copy"><div className="game-card-heading"><span className="game-card-category">{game.category}{game.category === "3D Sports" ? " · 3D" : ""}</span><span className="game-card-count">#{String(game.id).padStart(2, "0")}</span></div><h3>{game.title}</h3><p>{game.description}</p><div className="game-card-bottom"><span className="game-objective">{game.objective}</span><button className="play-button" onClick={() => launch(game)}>Play Now <span>↗</span></button></div></div>
      </article>)}</div>
      {filtered.length === 0 && <div className="empty-results"><span>⌕</span><h3>No matching games</h3><p>Try a different title or category.</p><button onClick={() => { setSearch(""); setCategory("All Games"); setShowFavorites(false); }}>Clear filters</button></div>}
      <div className="catalog-count">SHOWING <b>{filtered.length.toString().padStart(2, "0")}</b> OF {GAMES.length} ORIGINAL GAMES</div>
    </section>

    <div className="ad-slot" aria-label="Advertisement"><span>ADVERTISEMENT</span><p>Space for a responsive, policy-compliant advertisement.</p></div>

    <section className="guide-section" id="guide"><div className="guide-intro"><span className="eyebrow">PLAY BETTER · PLAY FAIR</span><h2>A small strategy guide<br />for <span>big rematches.</span></h2><p>Every game has its own rhythm. These simple habits help you read the board, make a plan and keep the match friendly.</p></div><div className="guide-grid">
      <article><span>01 / ARCADE & REFLEX</span><h3>Watch the space, not just the rival</h3><p>In trail, dodge and arena games, keep a clear escape route. Make small moves early and save your boost or action for a moment that changes the round.</p></article>
      <article><span>02 / SPORTS & ARENAS</span><h3>Control the centre</h3><p>In puck, ball and target games, centre position gives you more angles. Use measured shots first; add speed only when the opening is clear.</p></article>
      <article><span>03 / CLASSIC BOARDS</span><h3>Look one move ahead</h3><p>Before you commit, check for an immediate win, a forced response, and the square your opponent would most like to take.</p></article>
      <article><span>04 / PUZZLE & MEMORY</span><h3>Build a simple routine</h3><p>Remember revealed card locations, check the question carefully, and take a breath before the next tap. Accuracy beats a rushed guess.</p></article>
    </div><div className="faq-block"><h3>Frequently asked questions</h3><details><summary>Can two people play on one device?</summary><p>Yes. Choose Local in the game arena. The game will alternate turns or controls for both players on the same screen.</p></details><details><summary>Can I play against an AI opponent?</summary><p>Yes. Switch to AI and choose Easy, Medium or Hard. Board games and arcade arenas each use their own opponent behavior.</p></details><details><summary>Are the games free and playable on mobile?</summary><p>The games are free to play in your browser and the portal adapts to phones, tablets and desktop screens. Touch controls are available in the arena.</p></details></div><div className="guide-ad"><span>ADVERTISEMENT</span><p>Advertisement space is kept outside the game arena.</p></div></section>

    <footer className="site-footer"><div className="footer-brand"><span className="wordmark-icon">G</span><b>Two Players Game</b><span>Gamerkie Present</span></div><div className="footer-links"><a href={`${BASE_PATH}/about/`}>About</a><a href={`${BASE_PATH}/contact/`}>Contact</a><a href={`${BASE_PATH}/privacy-policy/`}>Privacy Policy</a><a href={`${BASE_PATH}/terms/`}>Terms</a><a href={`${BASE_PATH}/guide/`}>Player Guide</a><a href="mailto:support@gamerkie.com">support@gamerkie.com</a></div><p>Original browser games by Gamerkie Present. © 2026 Gamerkie.</p></footer>

    {active && <div className="arena-overlay" ref={arenaRef} role="dialog" aria-modal="true" aria-label={`${active.title} game arena`}>
      <div className="arena-topbar"><button className="arena-back" onClick={closeArena}>← <span>Exit game</span></button><div className="arena-game-title"><span className="arena-kicker">GAMERKIE PRESENT · {active.category.toUpperCase()}</span><strong>{active.title}</strong></div><div className="arena-top-actions"><button onClick={toggleFullscreen} title="Toggle fullscreen">⛶ <span>Fullscreen</span></button><button onClick={() => setMuted(!muted)} title={muted ? "Turn sound on" : "Mute sound"}>{muted ? "◖" : "♫"}</button></div></div>
      <div className="arena-hud"><div className="score-pill"><span className="player-dot player-one" /> P1 <b>{score[0]}</b><span className="score-divider">—</span><b>{score[1]}</b> {mode === "AI" ? "AI" : "P2"} <span className="player-dot player-two" /></div><div className="arena-settings"><div className="mode-tabs"><button className={mode === "AI" ? "active" : ""} onClick={() => changeMode("AI")}>VS AI</button><button className={mode === "Local" ? "active" : ""} onClick={() => changeMode("Local")}>2 PLAYERS</button></div>{mode === "AI" && <select aria-label="AI difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)}><option>Easy</option><option>Medium</option><option>Hard</option></select>}</div></div>
      <div className="arena-stage">
        {active.slug === "skyline-sprint" ? <SkylineRunner key={`${active.id}-${roundKey}`} move={move} onEnd={setWinner} /> :
          active.category === "3D Sports" ? <ThreeDArena key={`${active.id}-${mode}-${roundKey}`} game={active} actionVersion={actionVersion} actionPlayer={turn} ai={mode === "AI" && !result} difficulty={difficulty} onPoint={award} /> :
          isBoard(active.id) ? <TabletopArena key={`${active.id}-${mode}-${roundKey}`} game={active} ai={mode === "AI" && !result} difficulty={difficulty} onScore={award} onEnd={setWinner} /> :
          <ArcadeArena key={`${active.id}-${mode}-${roundKey}`} game={active} move={move} ai={mode === "AI" && !result} difficulty={difficulty} onScore={award} onEnd={setWinner} />}
        {result && <div className="arena-result"><div className="result-star">✦</div><span>ROUND COMPLETE</span><h2>{result}</h2><div className="result-actions"><button className="primary-button" onClick={() => launch(active)}>Play again ↻</button><button className="secondary-button" onClick={closeArena}>Back to games</button></div></div>}
      </div>
      <div className="arena-controls"><div className="controls-player"><span>PLAYER 1 <small>W A S D + SPACE</small></span><div className="touch-pad"><button onPointerDown={() => sendMove(1, "up")}>↑</button><div><button onPointerDown={() => sendMove(1, "left")}>←</button><button className="pad-action" onPointerDown={() => sendMove(1, "action")}>●</button><button onPointerDown={() => sendMove(1, "right")}>→</button></div><button onPointerDown={() => sendMove(1, "down")}>↓</button></div></div><div className="arena-control-help"><span>{active.controls}</span><span>{active.objective}</span><button onClick={() => { setResult(""); setScore([0, 0]); setMove(null); setRoundKey((value) => value + 1); }}>↻ Reset round</button></div><div className={`controls-player controls-two ${mode === "AI" ? "ai-controls" : ""}`}><span>{mode === "AI" ? "AI OPPONENT" : "PLAYER 2"} <small>{mode === "AI" ? difficulty.toUpperCase() : "ARROWS + ENTER"}</small></span><div className="touch-pad"><button onPointerDown={() => sendMove(2, "up")} disabled={mode === "AI"}>↑</button><div><button onPointerDown={() => sendMove(2, "left")} disabled={mode === "AI"}>←</button><button className="pad-action" onPointerDown={() => sendMove(2, "action")} disabled={mode === "AI"}>●</button><button onPointerDown={() => sendMove(2, "right")} disabled={mode === "AI"}>→</button></div><button onPointerDown={() => sendMove(2, "down")} disabled={mode === "AI"}>↓</button></div></div></div>
      <div className="arena-footer"><span>ESC TO EXIT</span><span>LOCAL PLAY · NO ACCOUNT REQUIRED</span><span>60 FPS READY</span></div>
    </div>}
  </main>;
}
