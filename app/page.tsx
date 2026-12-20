"use client";

import { useEffect, useMemo, useState } from "react";

type Engine = "align" | "gravity" | "misere" | "reversi" | "nim";
type Game = {
  id: number;
  name: string;
  engine: Engine;
  rows?: number;
  cols?: number;
  target?: number;
  piles?: number[];
  maxTake?: number;
  lastLoses?: boolean;
  accent: string;
  icon: string;
  description: string;
  level: string;
};

const games: Game[] = [
  { id: 1, name: "Pocket Tic Tac Toe", engine: "align", rows: 3, cols: 3, target: 3, accent: "coral", icon: "✕", description: "Three in a row. A timeless quick duel.", level: "Quick" },
  { id: 2, name: "Mini Grid", engine: "align", rows: 4, cols: 4, target: 3, accent: "violet", icon: "▦", description: "A bigger board, same sharp instincts.", level: "Easy" },
  { id: 3, name: "Four Corners", engine: "align", rows: 4, cols: 4, target: 4, accent: "blue", icon: "✣", description: "Connect four on a compact grid.", level: "Easy" },
  { id: 4, name: "Five by Five", engine: "align", rows: 5, cols: 5, target: 4, accent: "mint", icon: "▤", description: "Plan ahead and claim a line of four.", level: "Medium" },
  { id: 5, name: "Crossfire", engine: "align", rows: 5, cols: 5, target: 5, accent: "gold", icon: "✳", description: "A clean five-in-a-row showdown.", level: "Medium" },
  { id: 6, name: "Sixfold", engine: "align", rows: 6, cols: 6, target: 4, accent: "pink", icon: "⌗", description: "Four connected marks take the round.", level: "Medium" },
  { id: 7, name: "Long Game", engine: "align", rows: 7, cols: 7, target: 5, accent: "blue", icon: "⠿", description: "Five in a row across a wide field.", level: "Medium" },
  { id: 8, name: "Grand Grid", engine: "align", rows: 8, cols: 8, target: 5, accent: "violet", icon: "▦", description: "An open board for patient thinkers.", level: "Hard" },
  { id: 9, name: "Nine Lines", engine: "align", rows: 9, cols: 9, target: 5, accent: "coral", icon: "✥", description: "Find the winning path through nine.", level: "Hard" },
  { id: 10, name: "Mega Marks", engine: "align", rows: 10, cols: 10, target: 6, accent: "mint", icon: "✣", description: "Six in a row. No room for mistakes.", level: "Hard" },
  { id: 11, name: "Drop Four", engine: "gravity", rows: 6, cols: 7, target: 4, accent: "coral", icon: "●", description: "Drop a disc and connect four.", level: "Quick" },
  { id: 12, name: "Tall Tower", engine: "gravity", rows: 7, cols: 6, target: 4, accent: "blue", icon: "⬇", description: "A taller take on the falling-disc duel.", level: "Easy" },
  { id: 13, name: "Wide Drop", engine: "gravity", rows: 6, cols: 8, target: 4, accent: "violet", icon: "◉", description: "More columns, more ways to win.", level: "Easy" },
  { id: 14, name: "Five Down", engine: "gravity", rows: 7, cols: 7, target: 5, accent: "mint", icon: "⬇", description: "Stack five discs in a row.", level: "Medium" },
  { id: 15, name: "Deep Blue", engine: "gravity", rows: 8, cols: 7, target: 4, accent: "blue", icon: "◍", description: "A deeper board rewards foresight.", level: "Medium" },
  { id: 16, name: "Drop Six", engine: "gravity", rows: 8, cols: 8, target: 6, accent: "gold", icon: "⬇", description: "Build a long chain through the grid.", level: "Hard" },
  { id: 17, name: "Cross Drop", engine: "gravity", rows: 7, cols: 9, target: 5, accent: "pink", icon: "✛", description: "Line up five across a wide arena.", level: "Hard" },
  { id: 18, name: "High Stakes", engine: "gravity", rows: 9, cols: 7, target: 5, accent: "coral", icon: "◉", description: "A tall arena with plenty of traps.", level: "Hard" },
  { id: 19, name: "Grand Drop", engine: "gravity", rows: 9, cols: 9, target: 5, accent: "violet", icon: "⬇", description: "A broad board for tactical players.", level: "Hard" },
  { id: 20, name: "Drop Royale", engine: "gravity", rows: 10, cols: 8, target: 6, accent: "gold", icon: "♛", description: "Six in a row wins this big-board battle.", level: "Expert" },
  { id: 21, name: "Last Line", engine: "misere", rows: 3, cols: 3, target: 3, accent: "pink", icon: "↗", description: "Make a line and lose. Can you avoid it?", level: "Quick" },
  { id: 22, name: "Reverse Grid", engine: "misere", rows: 4, cols: 4, target: 3, accent: "violet", icon: "↶", description: "A small line is a big mistake.", level: "Easy" },
  { id: 23, name: "No Fours", engine: "misere", rows: 4, cols: 4, target: 4, accent: "blue", icon: "⊘", description: "Avoid completing four connected marks.", level: "Easy" },
  { id: 24, name: "Trapline", engine: "misere", rows: 5, cols: 5, target: 4, accent: "coral", icon: "⌁", description: "Every move can set a trap for later.", level: "Medium" },
  { id: 25, name: "Last Mark", engine: "misere", rows: 5, cols: 5, target: 5, accent: "mint", icon: "⌖", description: "The player who makes five loses.", level: "Medium" },
  { id: 26, name: "Reverse Six", engine: "misere", rows: 6, cols: 6, target: 4, accent: "gold", icon: "↶", description: "Keep your opponent away from a line.", level: "Medium" },
  { id: 27, name: "Quiet Threat", engine: "misere", rows: 7, cols: 7, target: 5, accent: "blue", icon: "⌁", description: "Think twice before every placement.", level: "Hard" },
  { id: 28, name: "Forbidden Five", engine: "misere", rows: 8, cols: 8, target: 5, accent: "pink", icon: "⊘", description: "Five in a row is the losing move.", level: "Hard" },
  { id: 29, name: "Careful Crosses", engine: "misere", rows: 9, cols: 9, target: 5, accent: "violet", icon: "✕", description: "Every potential line is a liability.", level: "Hard" },
  { id: 30, name: "Last Stand", engine: "misere", rows: 10, cols: 10, target: 6, accent: "coral", icon: "⌖", description: "Keep the sixth mark off the board.", level: "Expert" },
  { id: 31, name: "Reversi Mini", engine: "reversi", rows: 4, cols: 4, accent: "mint", icon: "◐", description: "Flip discs and control the corners.", level: "Quick" },
  { id: 32, name: "Reversi Classic", engine: "reversi", rows: 6, cols: 6, accent: "blue", icon: "◐", description: "A classic disc-flipping strategy game.", level: "Easy" },
  { id: 33, name: "Reversi Eight", engine: "reversi", rows: 8, cols: 8, accent: "violet", icon: "◑", description: "The familiar eight-by-eight board.", level: "Medium" },
  { id: 34, name: "Reversi Wide", engine: "reversi", rows: 6, cols: 8, accent: "coral", icon: "◐", description: "A wide field changes every edge.", level: "Medium" },
  { id: 35, name: "Reversi Tall", engine: "reversi", rows: 8, cols: 6, accent: "gold", icon: "◑", description: "Use the long sides to your advantage.", level: "Medium" },
  { id: 36, name: "Reversi Nine", engine: "reversi", rows: 10, cols: 10, accent: "pink", icon: "◐", description: "A larger board with room to recover.", level: "Hard" },
  { id: 37, name: "Corner Control", engine: "reversi", rows: 8, cols: 10, accent: "blue", icon: "◈", description: "Secure the corners before the endgame.", level: "Hard" },
  { id: 38, name: "Long Reversi", engine: "reversi", rows: 10, cols: 8, accent: "mint", icon: "◑", description: "A long board full of shifting fronts.", level: "Hard" },
  { id: 39, name: "Reversi Arena", engine: "reversi", rows: 10, cols: 10, accent: "violet", icon: "◈", description: "Think ahead on the full-size arena.", level: "Expert" },
  { id: 40, name: "Reversi Pro", engine: "reversi", rows: 12, cols: 12, accent: "coral", icon: "◐", description: "The biggest board in the collection.", level: "Expert" },
  { id: 41, name: "Little Nim", engine: "nim", piles: [1, 3, 5], maxTake: 3, lastLoses: true, accent: "gold", icon: "◦", description: "Take one to three tokens. Avoid the last!", level: "Quick" },
  { id: 42, name: "Nim Classic", engine: "nim", piles: [3, 4, 5], accent: "mint", icon: "◦", description: "Take any number from one pile; last wins.", level: "Easy" },
  { id: 43, name: "Misere Nim", engine: "nim", piles: [2, 4, 6], maxTake: 3, lastLoses: true, accent: "pink", icon: "◉", description: "Take one to three. Taking the last loses.", level: "Medium" },
  { id: 44, name: "Nim Towers", engine: "nim", piles: [4, 5, 6, 7], accent: "violet", icon: "▥", description: "Four heaps, one winning strategy.", level: "Medium" },
  { id: 45, name: "Short Stack", engine: "nim", piles: [2, 3, 4], maxTake: 2, accent: "blue", icon: "▤", description: "Remove up to two tokens per turn.", level: "Easy" },
  { id: 46, name: "Nim Sprint", engine: "nim", piles: [5, 6, 7], maxTake: 3, accent: "coral", icon: "◦", description: "Three heaps. Up to three tokens per move.", level: "Medium" },
  { id: 47, name: "Big Heap", engine: "nim", piles: [8, 11, 13], accent: "gold", icon: "◉", description: "A larger classic Nim challenge.", level: "Hard" },
  { id: 48, name: "Four Heaps", engine: "nim", piles: [3, 6, 8, 9], maxTake: 3, accent: "mint", icon: "▥", description: "Read the heaps and find the balance.", level: "Hard" },
  { id: 49, name: "Nim Marathon", engine: "nim", piles: [7, 9, 11, 13], accent: "violet", icon: "◉", description: "Four large heaps. One clever move.", level: "Expert" },
  { id: 50, name: "Last Token", engine: "nim", piles: [6, 8, 10, 12], maxTake: 3, lastLoses: true, accent: "pink", icon: "◎", description: "The player who takes the final token loses.", level: "Expert" },
];

type Mode = "ai" | "local";
type BoardState = { cells: number[]; turn: number } | { piles: number[]; turn: number };
const engineNames: Record<Engine, string> = { align: "Line-up", gravity: "Drop four", misere: "Reverse line", reversi: "Reversi", nim: "Nim" };

function initialState(game: Game): BoardState {
  if (game.engine === "reversi") {
    const rows = game.rows ?? 8, cols = game.cols ?? 8;
    const cells = Array(rows * cols).fill(0);
    const middleRow = rows / 2, middleCol = cols / 2;
    cells[(middleRow - 1) * cols + middleCol - 1] = -1;
    cells[(middleRow - 1) * cols + middleCol] = 1;
    cells[middleRow * cols + middleCol - 1] = 1;
    cells[middleRow * cols + middleCol] = -1;
    return { cells, turn: 1 };
  }
  return game.engine === "nim"
    ? { piles: [...(game.piles ?? [])], turn: 1 }
    : { cells: Array((game.rows ?? 3) * (game.cols ?? 3)).fill(0), turn: 1 };
}

function lineAt(cells: number[], rows: number, cols: number, target: number, player: number) {
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    for (const [dr, dc] of directions) {
      const endR = r + (target - 1) * dr;
      const endC = c + (target - 1) * dc;
      if (endR < 0 || endR >= rows || endC < 0 || endC >= cols) continue;
      if (Array.from({ length: target }, (_, i) => cells[(r + dr * i) * cols + c + dc * i]).every((v) => v === player)) return true;
    }
  }
  return false;
}

function reversiMoves(cells: number[], rows: number, cols: number, player: number) {
  const moves: number[] = [];
  const dirs = [-1, 0, 1].flatMap((r) => [-1, 0, 1].filter((c) => r !== 0 || c !== 0).map((c) => [r, c]));
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] !== 0) continue;
    const row = Math.floor(i / cols), col = i % cols;
    const valid = dirs.some(([dr, dc]) => {
      let r = row + dr, c = col + dc, seenOther = false;
      while (r >= 0 && r < rows && c >= 0 && c < cols && cells[r * cols + c] === -player) { seenOther = true; r += dr; c += dc; }
      return seenOther && r >= 0 && r < rows && c >= 0 && c < cols && cells[r * cols + c] === player;
    });
    if (valid) moves.push(i);
  }
  return moves;
}

function placeReversi(cells: number[], rows: number, cols: number, index: number, player: number) {
  const next = [...cells];
  next[index] = player;
  const row = Math.floor(index / cols), col = index % cols;
  const dirs = [-1, 0, 1].flatMap((r) => [-1, 0, 1].filter((c) => r !== 0 || c !== 0).map((c) => [r, c]));
  for (const [dr, dc] of dirs) {
    let r = row + dr, c = col + dc;
    const captured: number[] = [];
    while (r >= 0 && r < rows && c >= 0 && c < cols && next[r * cols + c] === -player) { captured.push(r * cols + c); r += dr; c += dc; }
    if (captured.length && r >= 0 && r < rows && c >= 0 && c < cols && next[r * cols + c] === player) captured.forEach((at) => { next[at] = player; });
  }
  return next;
}

function getWinner(game: Game, state: BoardState): number | null | "draw" {
  if ("piles" in state) {
    if (state.piles.some(Boolean)) return null;
    return game.lastLoses ? state.turn : -state.turn;
  }
  const { cells } = state;
  const rows = game.rows ?? 3, cols = game.cols ?? 3;
  if (game.engine === "reversi") {
    const p1Moves = reversiMoves(cells, rows, cols, 1), p2Moves = reversiMoves(cells, rows, cols, -1);
    if (p1Moves.length || p2Moves.length) return null;
    const score = cells.reduce((sum, cell) => sum + cell, 0);
    return score === 0 ? "draw" : score > 0 ? 1 : -1;
  }
  const target = game.target ?? 3;
  for (const player of [1, -1]) if (lineAt(cells, rows, cols, target, player)) return game.engine === "misere" ? -player : player;
  return cells.every(Boolean) ? "draw" : null;
}

function alignScore(cells: number[], rows: number, cols: number, target: number, player: number, misere = false) {
  let score = 0;
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (const [dr, dc] of dirs) {
    const er = r + (target - 1) * dr, ec = c + (target - 1) * dc;
    if (er < 0 || er >= rows || ec < 0 || ec >= cols) continue;
    const line = Array.from({ length: target }, (_, i) => cells[(r + dr * i) * cols + c + dc * i]);
    const mine = line.filter((v) => v === player).length, theirs = line.filter((v) => v === -player).length;
    if (mine && theirs) continue;
    if (misere) {
      if (mine) score -= Math.pow(mine, 2) * 2;
      if (theirs) score += Math.pow(theirs, 2) * 2;
    } else {
      if (mine) score += Math.pow(mine, 2) * 2;
      if (theirs) score -= Math.pow(theirs, 2) * 2;
    }
  }
  return score;
}

function chooseAiMove(game: Game, state: BoardState): number | { pile: number; count: number } | null {
  if ("piles" in state) {
    const piles = state.piles;
    const maxTake = game.maxTake ?? Infinity;
    const lastLoses = game.lastLoses ?? false;
    const memo = new Map<string, boolean>();
    const winning = (current: number[]): boolean => {
      const key = current.join(",");
      if (memo.has(key)) return memo.get(key)!;
      const options = current.flatMap((amount, pile) => Array.from({ length: Math.min(amount, maxTake) }, (_, i) => ({ pile, count: i + 1 })));
      if (!options.length) return false;
      const result = options.some(({ pile, count }) => {
        const next = [...current]; next[pile] -= count;
        const empty = next.every((n) => n === 0);
        return empty ? !lastLoses : !winning(next);
      });
      memo.set(key, result);
      return result;
    };
    for (let pile = 0; pile < piles.length; pile++) for (let count = 1; count <= Math.min(piles[pile], maxTake); count++) {
      const next = [...piles]; next[pile] -= count;
      if (next.every((n) => n === 0) ? !lastLoses : !winning(next)) return { pile, count };
    }
    const pile = piles.findIndex((n) => n > 0);
    return pile < 0 ? null : { pile, count: 1 };
  }
  const cells = state.cells;
  const rows = game.rows ?? 3, cols = game.cols ?? 3, target = game.target ?? 3;
  if (game.engine === "reversi") {
    const moves = reversiMoves(cells, rows, cols, -1);
    if (!moves.length) return null;
    return moves.sort((a, b) => {
      const weight = (i: number) => {
        const r = Math.floor(i / cols), c = i % cols;
        return (r === 0 || r === rows - 1 ? 4 : 0) + (c === 0 || c === cols - 1 ? 4 : 0) - Math.abs(r - rows / 2) - Math.abs(c - cols / 2);
      };
      return weight(b) - weight(a);
    })[0];
  }
  const legal = game.engine === "gravity"
    ? Array.from({ length: cols }, (_, c) => {
      for (let r = rows - 1; r >= 0; r--) if (!cells[r * cols + c]) return r * cols + c;
      return -1;
    }).filter((i) => i >= 0)
    : cells.map((v, i) => v === 0 ? i : -1).filter((i) => i >= 0);
  if (!legal.length) return null;
  const misere = game.engine === "misere";
  if (game.engine !== "misere") for (const player of [-1, 1]) for (const i of legal) {
    const trial = [...cells]; trial[i] = player;
    if (lineAt(trial, rows, cols, target, player)) return i;
  }
  const scored = legal.map((i) => {
    const trial = [...cells]; trial[i] = -1;
    const center = 1 - (Math.abs(Math.floor(i / cols) - (rows - 1) / 2) / Math.max(1, rows / 2) + Math.abs((i % cols) - (cols - 1) / 2) / Math.max(1, cols / 2));
    return { i, score: alignScore(trial, rows, cols, target, -1, misere) - alignScore(trial, rows, cols, target, 1, misere) * 1.15 + center * 1.5 + Math.random() * 0.02 };
  });
  return scored.sort((a, b) => b.score - a.score)[0]?.i ?? null;
}

export default function Home() {
  const [selected, setSelected] = useState<Game>(games[0]);
  const [active, setActive] = useState<Game | null>(null);
  const [mode, setMode] = useState<Mode>("ai");
  const [state, setState] = useState<BoardState>(initialState(games[0]));
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All games");
  const [showAll, setShowAll] = useState(false);

  const visibleGames = useMemo(() => games.filter((game) => {
    const matchesQuery = `${game.name} ${engineNames[game.engine]} ${game.level}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "All games" || (filter === "Quick play" ? game.level === "Quick" : engineNames[game.engine] === filter);
    return matchesQuery && matchesFilter;
  }), [query, filter]);
  const winner = active ? getWinner(active, state) : null;
  const turn = state.turn;
  const legalReversiMoves = useMemo(() => active?.engine === "reversi" && "cells" in state
    ? new Set(reversiMoves(state.cells, active.rows!, active.cols!, turn))
    : new Set<number>(), [active, state, turn]);

  const startGame = (game: Game) => {
    setActive(game);
    setSelected(game);
    setState(initialState(game));
    document.getElementById("play")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const reset = () => active && setState(initialState(active));

  const makeMove = (index: number) => {
    if (!active || winner || (mode === "ai" && turn === -1)) return;
    setState((current) => {
      if (!("cells" in current) || current.cells[index] !== 0) return current;
      let cells = [...current.cells];
      if (active.engine === "reversi") {
        if (!reversiMoves(cells, active.rows!, active.cols!, current.turn).includes(index)) return current;
        cells = placeReversi(cells, active.rows!, active.cols!, index, current.turn);
      } else if (active.engine === "gravity") {
        const col = index % active.cols!;
        let destination = -1;
        for (let row = active.rows! - 1; row >= 0; row--) {
          const at = row * active.cols! + col;
          if (!cells[at]) { destination = at; break; }
        }
        if (destination < 0) return current;
        cells[destination] = current.turn;
      } else cells[index] = current.turn;
      const nextTurn = current.turn * -1;
      if (active.engine === "reversi" && !reversiMoves(cells, active.rows!, active.cols!, nextTurn).length && reversiMoves(cells, active.rows!, active.cols!, current.turn).length) return { cells, turn: current.turn };
      return { cells, turn: nextTurn };
    });
  };
  const makeNimMove = (pile: number, count: number) => {
    if (!active || winner || mode === "ai" && turn === -1) return;
    setState((current) => {
      if (!("piles" in current) || current.piles[pile] < count) return current;
      const piles = [...current.piles]; piles[pile] -= count;
      return { piles, turn: current.turn * -1 };
    });
  };

  useEffect(() => {
    if (!active || mode !== "ai" || turn !== -1 || winner) return;
    const timeout = window.setTimeout(() => {
      setState((current) => {
        const move = chooseAiMove(active, current);
        if (move === null) return current;
        if (typeof move === "object") {
          if (!("piles" in current)) return current;
          const piles = [...current.piles]; piles[move.pile] -= move.count;
          return { piles, turn: 1 };
        }
        if (!("cells" in current)) return current;
        const cells = active.engine === "reversi" ? placeReversi(current.cells, active.rows!, active.cols!, move, -1) : [...current.cells];
        if (active.engine !== "reversi") cells[move] = -1;
        const nextTurn = 1;
        if (active.engine === "reversi" && !reversiMoves(cells, active.rows!, active.cols!, 1).length && reversiMoves(cells, active.rows!, active.cols!, -1).length) return { cells, turn: -1 };
        return { cells, turn: nextTurn };
      });
    }, 420);
    return () => window.clearTimeout(timeout);
  }, [active, mode, turn, winner]);

  const featured = games[10];
  const displayedGames = showAll ? visibleGames : visibleGames.slice(0, 12);
  const scoreText = winner === "draw" ? "It’s a draw!" : winner ? `${winner === 1 ? "Player 1" : mode === "ai" ? "AI" : "Player 2"} wins!` : turn === 1 ? "Player 1’s turn" : mode === "ai" ? "AI is thinking…" : "Player 2’s turn";

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Gamerkie home"><span className="brand-mark">G<span>.</span></span><span>gamer<span className="brand-light">kie</span></span></a>
        <nav className="nav-links" aria-label="Main navigation">
          <a className="nav-active" href="#games">Games</a><a href="#how">How to play</a>
        </nav>
        <a className="top-cta" href="#games">Find your game <span aria-hidden="true">↗</span></a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> THE TWO-PLAYER PLAYGROUND</div>
          <h1>Good games.<br /><span>Better together.</span></h1>
          <p>Quick matches, clever moves, happy rematches. Pick a game and challenge a friend — or see if you can beat the AI.</p>
          <div className="hero-actions"><a className="button button-primary" href="#games">Explore 50 games <span>↓</span></a><button className="button button-quiet" onClick={() => startGame(featured)}><span className="play-small">▶</span> Play featured</button></div>
          <div className="hero-proof"><div className="avatar-stack"><span>✦</span><span>◉</span><span>✕</span></div><span><b>50 hand-picked games</b><br />No downloads. Just play.</span><span className="hero-divider" /><span className="proof-tag">FREE FOREVER</span></div>
        </div>
        <div className="hero-art" aria-label="Abstract game board illustration">
          <div className="art-glow" />
          <div className="art-card art-card-back"><span>✕</span><span>◯</span><span>✕</span><span>◯</span></div>
          <div className="art-card art-card-front"><div className="art-top"><span>DUO ARENA</span><span className="art-live">● LIVE</span></div><div className="art-board"><span className="art-x">×</span><span /><span className="art-o">○</span><span /><span className="art-x">×</span><span /><span className="art-o">○</span><span className="art-x">×</span><span /></div><div className="art-foot"><span>PLAYER 01</span><span>YOUR MOVE <b>↗</b></span></div></div>
          <div className="float-pill"><span>✦</span> YOUR NEXT FAVOURITE</div>
          <div className="float-score"><span>✕</span><i>VS</i><span>◯</span></div>
          <div className="art-spark spark-one">✳</div><div className="art-spark spark-two">✦</div>
        </div>
        <div className="hero-stats"><div><strong>50</strong><span>GAMES TO PLAY</span></div><div><strong>2</strong><span>WAYS TO PLAY</span></div><div><strong>0</strong><span>DOWNLOADS NEEDED</span></div><div className="stats-note">MADE FOR<br /><b>YOUR NEXT REMATCH</b></div></div>
      </section>

      <section className="featured-section" id="play">
        <div className="section-heading"><div><div className="eyebrow">JUMP RIGHT IN</div><h2>Today’s <span>featured game</span></h2></div><button className="text-link" onClick={() => startGame(featured)}>Start a quick match <span>↗</span></button></div>
        <div className="featured-card">
          <div className="featured-info"><span className="featured-tag"><span className="live-dot" /> {active ? "NOW PLAYING" : `FEATURED · #${featured.id}`}</span><h3>{active ? active.name : featured.name}</h3><p>{active ? active.description : featured.description}</p><div className="featured-meta"><span>◷ &nbsp;3–5 MIN</span><span>♟ &nbsp;2 PLAYERS</span><span>✦ &nbsp;{active?.level ?? featured.level}</span></div><div className="game-actions"><button className="button button-primary" onClick={() => active ? reset() : startGame(featured)}>{active ? "New round" : "Play this game"} <span>↗</span></button>{active && <button className="button button-quiet" onClick={reset}>↻ &nbsp;Restart</button>}</div></div>
          <div className={`board-preview ${active ? "board-active" : ""}`}>
            {active ? <div className="play-board-wrap">
              <div className="game-toolbar"><div className="turn-indicator"><span className={`turn-dot ${turn === 1 ? "p1" : "p2"}`} />{scoreText}</div><div className="mode-toggle"><button className={mode === "ai" ? "selected" : ""} onClick={() => { setMode("ai"); if (active) setState(initialState(active)); }}>VS AI</button><button className={mode === "local" ? "selected" : ""} onClick={() => { setMode("local"); if (active) setState(initialState(active)); }}>2 Players</button></div></div>
              {winner && <div className="result-banner">{scoreText} <button onClick={reset}>Play again ↻</button></div>}
              {"piles" in state ? <div className="nim-board">
                {state.piles.map((amount, pile) => <div className="nim-pile" key={pile}><span className="pile-label">PILE {pile + 1} <b>{amount}</b></span><div className="tokens">{Array.from({ length: Math.min(amount, 14) }, (_, i) => <span className={`token ${turn === 1 ? "token-p1" : "token-p2"}`} key={i} />)}</div><div className="pile-controls">{Array.from({ length: Math.min(active.maxTake ?? amount, amount) }, (_, i) => <button key={i} disabled={winner !== null || mode === "ai" && turn === -1} onClick={() => makeNimMove(pile, i + 1)}>−{i + 1}</button>)}</div></div>)}
              </div> : <div className={`game-grid ${active.engine === "reversi" ? "reversi-grid" : ""}`} style={{ gridTemplateColumns: `repeat(${active.cols}, minmax(0, 1fr))` }}>
                {state.cells.map((cell, index) => {
                  const legalReversi = active.engine === "reversi" && !winner && turn === 1 && legalReversiMoves.has(index);
                  return <button key={index} aria-label={`Row ${Math.floor(index / active.cols!) + 1}, column ${index % active.cols! + 1}${cell ? `, ${cell === 1 ? "player one" : "player two"}` : ""}`} className={`game-cell ${cell === 1 ? "cell-p1" : cell === -1 ? "cell-p2" : ""} ${legalReversi ? "legal-move" : ""}`} disabled={!!winner || !!cell || mode === "ai" && turn === -1} onClick={() => makeMove(index)}>{cell === 1 ? <span>×</span> : cell === -1 ? <span>○</span> : legalReversi ? <i /> : null}</button>;
                })}
              </div>}
              <div className="board-footnote">{active.engine === "nim" ? "Remove tokens from one pile on your turn." : active.engine === "reversi" ? "Tap a glowing space to flip your opponent’s discs." : active.engine === "gravity" ? "Tap a column to drop your piece." : "Take turns placing a mark. Connect a line to win."}</div>
            </div> : <div className="preview-decor"><div className="preview-orbit orbit-a" /><div className="preview-orbit orbit-b" /><div className="preview-disc disc-a">×</div><div className="preview-disc disc-b">○</div><div className="preview-disc disc-c">✦</div><div className="preview-mini-grid">{Array.from({ length: 9 }, (_, i) => <span key={i} className={[0, 4, 8].includes(i) ? "mini-x" : [2, 6].includes(i) ? "mini-o" : ""}>{[0, 4, 8].includes(i) ? "×" : [2, 6].includes(i) ? "○" : ""}</span>)}</div><div className="preview-caption"><b>DROP FOUR</b><span>ONE MORE MOVE COULD CHANGE EVERYTHING</span></div></div>}
          </div>
        </div>
      </section>

      <section className="games-section" id="games">
        <div className="section-heading"><div><div className="eyebrow">PICK YOUR PLAYSTYLE</div><h2>Find your <span>kind of fun.</span></h2></div><div className="games-count"><b>{visibleGames.length.toString().padStart(2, "0")}</b><span>GAMES READY</span></div></div>
        <div className="game-filters"><label className="search-box"><span>⌕</span><input aria-label="Search games" value={query} onChange={(event) => { setQuery(event.target.value); setShowAll(false); }} placeholder="Find a game..." /><kbd>/</kbd></label><div className="filter-list">{["All games", "Quick play", "Line-up", "Drop four", "Reverse line", "Reversi", "Nim"].map((item) => <button key={item} className={filter === item ? "filter-active" : ""} onClick={() => { setFilter(item); setShowAll(false); }}>{item}</button>)}</div></div>
        <div className="games-grid">{displayedGames.map((game) => <button className={`game-card accent-${game.accent} ${selected.id === game.id ? "game-card-selected" : ""}`} key={game.id} onClick={() => { setSelected(game); startGame(game); }}>
          <span className="card-icon">{game.icon}</span><span className="card-number">#{String(game.id).padStart(2, "0")}</span><span className="card-title">{game.name}</span><span className="card-description">{game.description}</span><span className="card-bottom"><span className="card-type">{engineNames[game.engine]}</span><span className="card-level">{game.level}</span></span><span className="card-play">↗</span>
        </button>)}</div>
        {visibleGames.length === 0 && <div className="empty-state">No games found. Try another search.</div>}
        {visibleGames.length > 12 && <button className="load-more" onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer games" : `Show all ${visibleGames.length} games`} <span>{showAll ? "↑" : "↓"}</span></button>}
      </section>

      <section className="how-section" id="how"><div className="how-heading"><div className="eyebrow">EASY AS ONE, TWO, PLAY</div><h2>Less setup.<br /><span>More “one more game.”</span></h2><p>No accounts. No downloads. Just a good game and whoever’s sitting across from you — even if they’re across the internet of your imagination.</p></div><div className="how-steps"><div className="how-step"><span className="step-number">01</span><div className="step-icon">▦</div><h3>Pick your game</h3><p>Choose from 50 quick, clever games made for two.</p></div><div className="step-step-line" /><div className="how-step"><span className="step-number">02</span><div className="step-icon">✦</div><h3>Choose your rival</h3><p>Play side by side or practice against the AI.</p></div><div className="step-step-line" /><div className="how-step"><span className="step-number">03</span><div className="step-icon">↻</div><h3>Run it back</h3><p>Settle the score. Then settle it again.</p></div></div></section>
      <footer className="footer"><a className="brand" href="#" aria-label="Gamerkie home"><span className="brand-mark">G<span>.</span></span><span>gamer<span className="brand-light">kie</span></span></a><span>GOOD GAMES ARE BETTER TOGETHER.</span><a href="mailto:support@gamerkie.com">support@gamerkie.com</a><a href="#games">Back to games ↑</a><small>© 2026 Gamerkie · Original design, made to play.</small></footer>
    </main>
  );
}
