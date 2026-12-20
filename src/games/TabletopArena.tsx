"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Game } from "./catalog";

type State = {
  cells: number[];
  pieces: string[];
  turn: 1 | 2;
  selected: number | null;
  scores: [number, number];
  dice: number;
  message: string;
  revealed: number[];
  matched: number[];
  cardValues: number[];
  question: { prompt: string; options: number[]; answer: number };
  round: number;
};
type Props = { game: Game; ai: boolean; difficulty: "Easy" | "Medium" | "Hard"; onScore: (player: 1 | 2) => void; onEnd: (message: string) => void };

const initialChess = [
  "r","n","b","q","k","b","n","r",
  "p","p","p","p","p","p","p","p",
  "","","","","","","","",
  "","","","","","","","",
  "","","","","","","","",
  "","","","","","","","",
  "P","P","P","P","P","P","P","P",
  "R","N","B","Q","K","B","N","R",
];
const chessGlyph: Record<string, string> = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const symbols = ["✦", "◈", "♧", "☼", "◆", "☾", "✿", "⬡"];
const pieceOwner = (piece: number) => piece === 1 || piece === 3 ? 1 : piece === 2 || piece === 4 ? 2 : 0;

function randomQuestion() {
  const a = 2 + Math.floor(Math.random() * 18), b = 2 + Math.floor(Math.random() * 15);
  const answer = a + b;
  const options = [...new Set([answer, answer + 2, Math.max(1, answer - 3), answer + 5])].sort(() => Math.random() - 0.5);
  return { prompt: `${a} + ${b} = ?`, options, answer };
}
function makeInitial(game: Game): State {
  let cells: number[] = [];
  let pieces: string[] = [];
  if (game.id === 40) {
    cells = Array.from({ length: 64 }, (_, i) => {
      const row = Math.floor(i / 8), col = i % 8;
      return row < 3 && (row + col) % 2 ? 2 : row > 4 && (row + col) % 2 ? 1 : 0;
    });
  }
  if (game.id === 41) cells = Array(42).fill(0);
  if (game.id === 42) {
    cells = Array(64).fill(0); cells[27] = 2; cells[28] = 1; cells[35] = 1; cells[36] = 2;
  }
  if (game.id === 43) cells = Array(25).fill(0);
  if (game.id === 44) pieces = [...initialChess];
  if (game.id === 45) cells = Array(9).fill(0);
  if (game.id === 46) {
    const values = Array.from({ length: 8 }, (_, i) => i % 4);
    pieces = [...values, ...values].sort(() => Math.random() - 0.5).map(String);
  }
  if (game.id === 49) cells = [4,4,4,4,4,4,0,4,4,4,4,4,4,0];
  if (game.id === 38) cells = Array(8).fill(-1);
  if (game.id === 39) cells = Array(25).fill(0);
  if (game.id === 50) {
    cells = Array(36).fill(0);
    const shipStart = 7 + Math.floor(Math.random() * 4) * 6;
    pieces = Array.from({ length: 5 }, (_, i) => String(shipStart + i));
  }
  return {
    cells, pieces, turn: 1, selected: null, scores: game.id === 39 ? [1, 1] : [0, 0], dice: 0,
    message: game.id === 46 ? "Find a matching pair." : game.id === 47 ? "Solve the sum before your rival." : game.id === 48 ? "Does the word match the ink colour?" : "Player 1, make your move.",
    revealed: [], matched: [], cardValues: [],
    question: randomQuestion(), round: 0,
  };
}

function adjacentFlips(cells: number[], index: number, player: number, rows = 8, cols = 8) {
  const dirs = [-1, 0, 1].flatMap((r) => [-1, 0, 1].filter((c) => r || c).map((c) => [r, c]));
  const r0 = Math.floor(index / cols), c0 = index % cols;
  const flips: number[] = [];
  for (const [dr, dc] of dirs) {
    let r = r0 + dr, c = c0 + dc;
    const line: number[] = [];
    while (r >= 0 && r < rows && c >= 0 && c < cols && cells[r * cols + c] === 3 - player) { line.push(r * cols + c); r += dr; c += dc; }
    if (line.length && r >= 0 && r < rows && c >= 0 && c < cols && cells[r * cols + c] === player) flips.push(...line);
  }
  return flips;
}

export default function TabletopArena({ game, ai, difficulty, onScore, onEnd }: Props) {
  const [state, setState] = useState<State>(() => makeInitial(game));
  const [winner, setWinner] = useState<string | null>(null);
  const [memoryLock, setMemoryLock] = useState(false);
  const [colorPrompt, setColorPrompt] = useState(() => Math.floor(Math.random() * 8));
  const [chessTarget, setChessTarget] = useState<number | null>(null);
  useEffect(() => { setState(makeInitial(game)); setWinner(null); setMemoryLock(false); setChessTarget(null); }, [game]);

  const end = useCallback((message: string, player?: 1 | 2) => {
    setWinner(message);
    if (player) onScore(player);
    onEnd(message);
  }, [onEnd, onScore]);

  const connectHasLine = (cells: number[], player: number, rows = 6, cols = 7) => {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      if (Array.from({ length: 4 }, (_, n) => {
        const rr = r + n * dr, cc = c + n * dc;
        return rr >= 0 && rr < rows && cc >= 0 && cc < cols ? cells[rr * cols + cc] : 0;
      }).every((value) => value === player)) return true;
    }
    return false;
  };

  const playSquare = useCallback((index: number) => {
    if (winner) return;
    if (game.id === 41) {
      const col = index % 7;
      let target = -1;
      for (let row = 5; row >= 0; row--) if (!state.cells[row * 7 + col]) { target = row * 7 + col; break; }
      if (target < 0) return;
      const cells = [...state.cells]; cells[target] = state.turn;
      if (connectHasLine(cells, state.turn)) { setState({ ...state, cells }); end(`Player ${state.turn} connects four!`, state.turn); return; }
      setState({ ...state, cells, turn: state.turn === 1 ? 2 : 1 });
      return;
    }
    if (game.id === 45) {
      if (state.cells[index]) return;
      const cells = [...state.cells]; cells[index] = state.turn;
      const line = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some((set) => set.every((at) => cells[at] === state.turn));
      if (line) { setState({ ...state, cells }); end(`Player ${state.turn} wins!`, state.turn); return; }
      setState({ ...state, cells, turn: state.turn === 1 ? 2 : 1 });
      return;
    }
    if (game.id === 42) {
      if (state.cells[index]) return;
      const flips = adjacentFlips(state.cells, index, state.turn);
      if (!flips.length) return;
      const cells = [...state.cells]; cells[index] = state.turn; flips.forEach((at) => { cells[at] = state.turn; });
      const next = state.turn === 1 ? 2 : 1;
      const nextHasMove = cells.some((cell, at) => !cell && adjacentFlips(cells, at, next).length > 0);
      const currentHasMove = cells.some((cell, at) => !cell && adjacentFlips(cells, at, state.turn).length > 0);
      if (cells.every(Boolean) || !nextHasMove && !currentHasMove) {
        const one = cells.filter((cell) => cell === 1).length, two = cells.filter((cell) => cell === 2).length;
        end(one === two ? "The game is a draw." : `Player ${one > two ? 1 : 2} wins Othello!`, one === two ? undefined : one > two ? 1 : 2);
      }
      setState({ ...state, cells, turn: nextHasMove ? next : state.turn });
      return;
    }
    if (game.id === 43) {
      if (state.cells[index]) return;
      const edges = [...state.pieces];
      let mask = Number(edges[index] ?? "0");
      const edge = [1, 2, 4, 8].find((bit) => !(mask & bit));
      if (!edge) return;
      mask |= edge;
      edges[index] = String(mask);
      const cells = [...state.cells];
      const completed = [1, 2, 4, 8].every((bit) => mask & bit);
      const scores = [...state.scores] as [number, number];
      if (completed) { cells[index] = state.turn; scores[state.turn - 1]++; }
      const remaining = cells.filter((cell) => !cell).length;
      setState({ ...state, cells, pieces: edges, scores, turn: completed ? state.turn : state.turn === 1 ? 2 : 1 });
      if (!remaining) end(`Player ${scores[0] > scores[1] ? 1 : 2} claims more boxes.`, scores[0] === scores[1] ? undefined : scores[0] > scores[1] ? 1 : 2);
      return;
    }
    if (game.id === 40 || game.id === 44) {
      if (state.selected === null) {
        const owner = game.id === 40 ? pieceOwner(state.cells[index]) : state.pieces[index] && (state.pieces[index] === state.pieces[index].toUpperCase() ? 1 : 2);
        if (owner !== state.turn || !owner) return;
        setState({ ...state, selected: index });
        const chessPiece = state.pieces[index];
        const pieceType = chessPiece.toLowerCase();
        const fromRow = Math.floor(index / 8), fromCol = index % 8;
        const targets = game.id === 40
          ? [index - 7, index - 9, index + 7, index + 9].filter((to) => to >= 0 && to < 64 && Math.abs(to % 8 - index % 8) === 1 && (!state.cells[to] || pieceOwner(state.cells[to]) !== owner))
          : Array.from({ length: 64 }, (_, to) => {
            if (to === index || state.pieces[to] && (state.pieces[to] === state.pieces[index]) === (state.pieces[index] === state.pieces[index].toUpperCase())) return false;
            const rowDelta = Math.floor(to / 8) - fromRow, colDelta = to % 8 - fromCol;
            if (pieceType === "n") return Math.abs(rowDelta * colDelta) === 2;
            if (pieceType === "k") return Math.max(Math.abs(rowDelta), Math.abs(colDelta)) === 1;
            if (pieceType === "r") return rowDelta === 0 || colDelta === 0;
            if (pieceType === "b") return Math.abs(rowDelta) === Math.abs(colDelta);
            if (pieceType === "q") return rowDelta === 0 || colDelta === 0 || Math.abs(rowDelta) === Math.abs(colDelta);
            if (pieceType === "p") {
              const direction = chessPiece === "P" ? -1 : 1;
              if (colDelta === 0 && !state.pieces[to]) return rowDelta === direction || (fromRow === (direction === -1 ? 6 : 1) && rowDelta === 2 * direction);
              return Math.abs(colDelta) === 1 && rowDelta === direction && !!state.pieces[to];
            }
            return false;
          }).map((valid, to) => valid ? to : -1).filter((to) => to >= 0);
        setChessTarget(targets[0] ?? null);
      } else {
        const from = state.selected;
        if (from === index) { setState({ ...state, selected: null }); setChessTarget(null); return; }
        if (game.id === 40) {
          if (Math.abs(index % 8 - from % 8) !== 1 || Math.abs(Math.floor(index / 8) - Math.floor(from / 8)) !== 1 || state.cells[index] === state.turn) return;
          const cells = [...state.cells]; const piece = cells[from]; cells[from] = 0; cells[index] = piece;
          if (Math.floor(index / 8) === (pieceOwner(piece) === 1 ? 0 : 7) && piece < 3) cells[index] += 2;
          const next = state.turn === 1 ? 2 : 1;
          setState({ ...state, cells, selected: null, turn: next });
        } else {
          const pieces = [...state.pieces];
          const capturedKing = pieces[index].toLowerCase() === "k";
          pieces[index] = pieces[from]; pieces[from] = "";
          const next = state.turn === 1 ? 2 : 1;
          setState({ ...state, pieces, selected: null, turn: next });
          if (capturedKing) end(`Player ${state.turn} wins by capturing the king.`, state.turn);
        }
        setChessTarget(null);
      }
      return;
    }
    if (game.id === 46) {
      if (memoryLock || state.matched.includes(index) || state.revealed.includes(index)) return;
      const revealed = [...state.revealed, index];
      if (revealed.length < 2) { setState({ ...state, revealed }); return; }
      setMemoryLock(true);
      const scores = [...state.scores] as [number, number];
      const matched = [...state.matched];
      let turn: State["turn"] = state.turn === 1 ? 2 : 1;
      if (state.pieces[revealed[0]] === state.pieces[revealed[1]]) { matched.push(...revealed); scores[state.turn - 1]++; turn = state.turn; }
      window.setTimeout(() => {
        setState((current) => ({ ...current, revealed: [], matched, scores, turn }));
        setMemoryLock(false);
        if (matched.length === 16) end(`Player ${scores[0] > scores[1] ? 1 : 2} wins the vault!`, scores[0] === scores[1] ? undefined : scores[0] > scores[1] ? 1 : 2);
      }, 650);
      return;
    }
    if (game.id === 50) {
      if (state.cells[index]) return;
      const cells = [...state.cells];
      const ships = state.pieces.map(Number);
      const hit = ships.includes(index);
      cells[index] = hit ? state.turn : 3;
      const scores = [...state.scores] as [number, number];
      if (hit) scores[state.turn - 1]++;
      const next = state.turn === 1 ? 2 : 1;
      setState({ ...state, cells, scores, turn: next });
      if (scores[state.turn - 1] >= 5) end(`Player ${state.turn} sinks the fleet!`, state.turn);
    }
  }, [connectHasLine, end, game.id, memoryLock, state, winner]);

  const roll = () => {
    const die = 1 + Math.floor(Math.random() * 6);
    if (game.id === 39) {
      let square = state.scores[state.turn - 1] + die;
      const ladders: Record<number, number> = { 3: 22, 8: 30, 20: 41, 28: 77, 50: 67, 71: 92 };
      const snakes: Record<number, number> = { 27: 5, 40: 18, 54: 34, 76: 58, 89: 53, 99: 41 };
      square = ladders[square] ?? snakes[square] ?? square;
      const scores = [...state.scores] as [number, number]; scores[state.turn - 1] = Math.min(100, square);
      if (square >= 100) { setState({ ...state, dice: die, scores }); end(`Player ${state.turn} reaches the golden square!`, state.turn); return; }
      setState({ ...state, dice: die, scores, turn: state.turn === 1 ? 2 : 1 });
    } else if (game.id === 38 && die !== 6 && state.cells.slice((state.turn - 1) * 4, state.turn * 4).every((position) => position < 0)) {
      setState({ ...state, dice: 0, turn: state.turn === 1 ? 2 : 1, message: `Player ${state.turn} rolled ${die}. A six is needed to launch.` });
    } else {
      setState({ ...state, dice: die, turn: state.turn, message: `Player ${state.turn} rolled ${die}. Move one token ${die} spaces.` });
    }
  };

  const chooseToken = (token: number) => {
    const positions = [...state.cells];
    const at = (state.turn - 1) * 4 + token;
    if (positions[at] >= 52) return;
    if (positions[at] < 0) {
      if (state.dice !== 6) return;
      positions[at] = 0;
    } else positions[at] = Math.min(52, positions[at] + (state.dice || 1));
    const scores = [...state.scores] as [number, number];
    if (positions[at] === 52) scores[state.turn - 1]++;
    const next: State["turn"] = state.dice === 6 ? state.turn : state.turn === 1 ? 2 : 1;
    setState({ ...state, cells: positions, scores, dice: 0, turn: next, message: "Move complete. Roll again or pass the turn." });
    if (scores[state.turn - 1] >= 4) end(`Player ${state.turn} brings every token home!`, state.turn);
  };

  const answerQuestion = (answer: number) => {
    const colorIndex = colorPrompt % 4;
    const wordIndex = Math.floor(colorPrompt / 4) === 1 ? colorIndex : (colorIndex + 1) % 4;
    const correct = game.id === 47 ? answer === state.question.answer : answer === Number(wordIndex === colorIndex);
    if (correct) { const scores = [...state.scores] as [number, number]; scores[state.turn - 1]++; onScore(state.turn); setState({ ...state, scores, question: randomQuestion(), round: state.round + 1, turn: state.turn === 1 ? 2 : 1, message: "Correct! Pass the turn." }); }
    else setState({ ...state, question: randomQuestion(), round: state.round + 1, turn: state.turn === 1 ? 2 : 1, message: "Not quite. The other player gets the next turn." });
    if (state.round >= 11) end(state.scores[0] === state.scores[1] ? "The quiz is a draw." : `Player ${state.scores[0] > state.scores[1] ? 1 : 2} wins the quiz.`, state.scores[0] === state.scores[1] ? undefined : state.scores[0] > state.scores[1] ? 1 : 2);
  };

  const moveMancala = (pit: number) => {
    if (state.turn === 1 ? pit > 5 : pit < 7 || pit > 12) return;
    const cells = [...state.cells];
    let hand = cells[pit]; cells[pit] = 0;
    let at = pit;
    while (hand-- > 0) { at = (at + 1) % 14; if (state.turn === 1 && at === 13 || state.turn === 2 && at === 6) at = (at + 1) % 14; cells[at]++; }
    const store = state.turn === 1 ? 6 : 13;
    if (at !== store && (state.turn === 1 ? at < 6 : at > 6 && at < 13) && cells[at] === 1) {
      const opposite = 12 - at;
      if (cells[opposite] > 0) {
        cells[store] += cells[opposite] + 1;
        cells[at] = 0;
        cells[opposite] = 0;
      }
    }
    const oneEmpty = cells.slice(0, 6).every((count) => count === 0);
    const twoEmpty = cells.slice(7, 13).every((count) => count === 0);
    if (oneEmpty || twoEmpty) {
      cells[6] += cells.slice(0, 6).reduce((sum, count) => sum + count, 0);
      cells[13] += cells.slice(7, 13).reduce((sum, count) => sum + count, 0);
      cells.splice(0, 6, 0, 0, 0, 0, 0, 0);
      cells.splice(7, 6, 0, 0, 0, 0, 0, 0);
      setState({ ...state, cells });
      end(cells[6] === cells[13] ? "The game is a draw." : `Player ${cells[6] > cells[13] ? 1 : 2} wins Mancala!`, cells[6] === cells[13] ? undefined : cells[6] > cells[13] ? 1 : 2);
      return;
    }
    setState({ ...state, cells, turn: at === store ? state.turn : state.turn === 1 ? 2 : 1 });
  };

  const aiMove = useCallback(() => {
    if (!ai || state.turn !== 2 || winner) return;
    const timer = window.setTimeout(() => {
      if (game.id === 41) {
        const valid = Array.from({ length: 7 }, (_, col) => col).filter((col) => state.cells[col] === 0);
        const choices = valid.map((col) => { const row = Array.from({ length: 6 }, (_, r) => 5 - r).find((r) => !state.cells[r * 7 + col]); return row === undefined ? -1 : row * 7 + col; }).filter((i) => i >= 0);
        playSquare(choices[Math.floor(Math.random() * choices.length)] ?? 0);
      } else if (game.id === 45) {
        const empty = state.cells.map((v, i) => v === 0 ? i : -1).filter((i) => i >= 0);
        const choice = difficulty === "Hard" ? empty.find((i) => i === 4) ?? empty[0] : empty[Math.floor(Math.random() * empty.length)];
        if (choice !== undefined) playSquare(choice);
      } else if (game.id === 46) {
        const hidden = state.pieces.map((_, i) => i).filter((i) => !state.matched.includes(i));
        playSquare(hidden[Math.floor(Math.random() * hidden.length)] ?? 0);
      } else if (game.id === 47) answerQuestion(state.question.answer);
      else if (game.id === 48) answerQuestion(Number(Math.floor(colorPrompt / 4) === 1));
      else if (game.id === 39) roll();
      else if (game.id === 38) {
        const candidates = state.cells.slice(4, 8).map((position, token) => position < 52 && (position >= 0 || state.dice === 6) ? token : -1).filter((token) => token >= 0);
        if (state.dice && candidates.length) chooseToken(candidates[Math.floor(Math.random() * candidates.length)]);
        else roll();
      }
      else if (game.id === 43) {
        const empty = state.cells.findIndex((v) => !v);
        if (empty >= 0) playSquare(empty);
      } else if (game.id === 49) {
        const pits = state.cells.map((_, i) => i).filter((i) => i >= 7 && i <= 12 && state.cells[i] > 0);
        if (pits.length) moveMancala(pits[Math.floor(Math.random() * pits.length)]);
      } else if (game.id === 50) {
        const empty = state.cells.map((v, i) => v === 0 ? i : -1).filter((i) => i >= 0);
        if (empty.length) playSquare(empty[Math.floor(Math.random() * empty.length)]);
      } else if (game.id === 40 || game.id === 44) {
        if (game.id === 40) {
          const candidates = state.cells.flatMap((piece, from) => pieceOwner(piece) === 2
            ? [from + 7, from + 9].filter((to) => to < 64 && Math.abs(to % 8 - from % 8) === 1 && !state.cells[to]).map((to) => [from, to] as const)
            : []);
          const move = candidates[Math.floor(Math.random() * candidates.length)];
          if (move) { const cells = [...state.cells]; cells[move[1]] = cells[move[0]]; cells[move[0]] = 0; setState({ ...state, cells, turn: 1 }); }
        } else {
          const candidates = state.pieces.flatMap((piece, from) => piece === "p" && from >= 8 && from < 16 && !state.pieces[from + 8] ? [[from, from + 8] as const] : []);
          const move = candidates[Math.floor(Math.random() * candidates.length)];
          if (move) { const pieces = [...state.pieces]; pieces[move[1]] = pieces[move[0]]; pieces[move[0]] = ""; setState({ ...state, pieces, turn: 1 }); }
        }
      } else if ([42].includes(game.id)) {
        const legal = state.cells.map((v, i) => !v && adjacentFlips(state.cells, i, 2).length ? i : -1).filter((i) => i >= 0);
        if (legal.length) playSquare(legal[Math.floor(Math.random() * legal.length)]);
      }
    }, difficulty === "Hard" ? 250 : difficulty === "Medium" ? 420 : 650);
    return () => window.clearTimeout(timer);
  }, [ai, state.turn, state, winner, game.id, difficulty, playSquare, answerQuestion, roll, moveMancala, colorPrompt]);
  useEffect(aiMove, [aiMove]);

  const activePlayerName = ai && state.turn === 2 ? "Smart AI" : `Player ${state.turn}`;
  const boardSize = game.id === 41 ? 42 : game.id === 40 || game.id === 42 || game.id === 44 ? 64 : game.id === 45 ? 9 : game.id === 50 ? 36 : 25;
  const boardColumns = game.id === 41 ? 7 : game.id === 40 || game.id === 42 || game.id === 44 ? 8 : game.id === 45 ? 3 : game.id === 50 ? 6 : 5;

  const renderedBoard = useMemo(() => Array.from({ length: boardSize }, (_, index) => {
    const cell = state.cells[index] ?? 0;
    const piece = state.pieces[index] ?? "";
    const selected = state.selected === index;
    const light = (Math.floor(index / boardColumns) + index % boardColumns) % 2 === 0;
    let label = "";
    if (game.id === 40) label = cell ? (cell > 2 ? "♛" : "●") : "";
    else if (game.id === 41 || game.id === 42) label = cell ? cell === 1 ? "●" : "◉" : "";
    else if (game.id === 44) label = chessGlyph[piece] ?? "";
    else if (game.id === 45) label = cell === 1 ? "×" : cell === 2 ? "○" : "";
    else if (game.id === 46) label = state.matched.includes(index) || state.revealed.includes(index) ? symbols[Number(piece)] : "?";
    else if (game.id === 50) label = cell === 1 ? "✦" : cell === 2 ? "●" : cell === 3 ? "·" : "";
    else if (game.id === 43) label = cell ? "■" : "";
    const playable = game.id === 41 ? index >= 0 : game.id === 42 ? !cell && adjacentFlips(state.cells, index, state.turn).length > 0 : true;
    const edgeMask = Number(state.pieces[index] ?? "0");
    const edgeStyle = game.id === 43 ? {
      borderTop: edgeMask & 1 ? "2px solid #d5ef8c" : "1px solid #327654",
      borderRight: edgeMask & 2 ? "2px solid #d5ef8c" : "1px solid #327654",
      borderBottom: edgeMask & 4 ? "2px solid #d5ef8c" : "1px solid #327654",
      borderLeft: edgeMask & 8 ? "2px solid #d5ef8c" : "1px solid #327654",
    } : undefined;
    return <button key={index} aria-label={`Square ${index + 1}${label ? ` ${label}` : ""}`} style={edgeStyle} className={`table-cell ${light ? "table-light" : "table-dark"} ${pieceOwner(cell) === 1 ? "table-p1" : ""} ${pieceOwner(cell) === 2 ? "table-p2" : ""} ${selected ? "table-selected" : ""} ${chessTarget === index ? "table-target" : ""}`} onClick={() => playSquare(game.id === 41 ? index % 7 : index)} disabled={!!winner || game.id === 41 && state.cells[index] !== 0 || game.id === 42 && cell !== 0 || game.id === 45 && cell !== 0 || game.id === 50 && cell !== 0 || game.id === 43 && cell !== 0 || !playable || ai && state.turn === 2}>
      {game.id === 39 ? <span className="snake-number">{index + 1}</span> : game.id === 43 ? <span className="box-owner">{label}</span> : label}
    </button>;
  }), [boardSize, boardColumns, state, game.id, winner, ai, chessTarget, playSquare]);

  return <div className="tabletop-arena">
    <div className="tabletop-status"><span className="turn-gem" /> <b>{activePlayerName}</b><span>{state.message}</span></div>
    {winner && <div className="tabletop-winner">{winner}</div>}
    {game.id === 38 && <div className="table-panel"><p>Roll a six to launch a token. Each token races around its own colour track.</p><div className="ludo-tokens">{Array.from({ length: 8 }, (_, i) => <button key={i} onClick={() => chooseToken(i % 4)} disabled={winner !== null || state.dice === 0 || state.cells[i] >= 52 || state.cells[i] < 0 && state.dice !== 6 || ai && state.turn === 2} className={i < 4 ? "token-one" : "token-two"}>{state.cells[i] < 0 ? "HOME" : state.cells[i]}</button>)}</div><div className="board-tools"><span>Player 1 home: {state.scores[0]}/4</span><button onClick={roll} disabled={!!winner || ai && state.turn === 2}>🎲 Roll {state.dice || ""}</button><span>Player 2 home: {state.scores[1]}/4</span></div></div>}
    {game.id === 39 && <div className="table-panel"><p>Climb the ladders. Watch out for snakes. First to square 100 wins.</p><div className="race-track">{Array.from({ length: 100 }, (_, i) => <span className={`${i + 1 === state.scores[0] ? "race-one" : ""} ${i + 1 === state.scores[1] ? "race-two" : ""}`} key={i}>{i + 1}</span>)}</div><div className="board-tools"><span>P1: {state.scores[0]}</span><button onClick={roll} disabled={!!winner || ai && state.turn === 2}>🎲 Roll {state.dice || ""}</button><span>{ai ? "AI" : "P2"}: {state.scores[1]}</span></div></div>}
    {game.id === 47 && <div className="quiz-panel"><div className="quiz-prompt">{state.question.prompt}</div><div className="quiz-options">{state.question.options.map((option) => <button key={option} disabled={!!winner || ai && state.turn === 2} onClick={() => answerQuestion(option)}>{option}</button>)}</div><div className="board-tools"><span>P1 {state.scores[0]}</span><span>{ai ? "AI" : "P2"} {state.scores[1]}</span></div></div>}
    {game.id === 48 && <div className="quiz-panel"><div className="stroop-word" style={{ color: ["#39d8a2", "#e7bb67", "#df7272", "#73a9f5"][colorPrompt % 4] }}>{["GREEN", "GOLD", "RED", "BLUE"][Math.floor(colorPrompt / 4) === 1 ? colorPrompt % 4 : (colorPrompt + 1) % 4]}</div><p>Does the word match the ink colour?</p><div className="quiz-options"><button disabled={!!winner || ai && state.turn === 2} onClick={() => answerQuestion(1)}>MATCH</button><button disabled={!!winner || ai && state.turn === 2} onClick={() => answerQuestion(0)}>NO MATCH</button></div><button className="subtle-control" onClick={() => setColorPrompt(Math.floor(Math.random() * 8))}>New card</button></div>}
    {game.id === 49 && <div className="mancala-board"><div className="mancala-store">{state.cells[13]}</div><div className="mancala-pits">{[...Array.from({ length: 6 }, (_, i) => 12 - i), ...Array.from({ length: 6 }, (_, i) => i)].map((pit) => <button key={pit} className={pit > 5 ? "pit-two" : "pit-one"} disabled={!!winner || ai && state.turn === 2 || (state.turn === 1 ? pit > 5 : pit < 6)} onClick={() => moveMancala(pit)}>{state.cells[pit]}</button>)}</div><div className="mancala-store">{state.cells[6]}</div></div>}
    {game.id === 46 && <div className="memory-score"><span>Pairs found: {state.matched.length / 2}</span><span>P1 {state.scores[0]} — {ai ? "AI" : "P2"} {state.scores[1]}</span></div>}
    {(game.id === 40 || game.id === 41 || game.id === 42 || game.id === 43 || game.id === 44 || game.id === 45 || game.id === 46 || game.id === 50) && <div className={`table-board board-${game.id}`} style={{ gridTemplateColumns: `repeat(${boardColumns}, minmax(0, 1fr))` }}>{renderedBoard}</div>}
    {game.id === 44 && <p className="table-help">Move a piece to a highlighted square. Capturing the opposing king wins this quick chess match.</p>}
    {game.id === 40 && <p className="table-help">Move diagonally on dark squares. Reach the far edge to crown your checker.</p>}
    {game.id === 42 && <p className="table-help">Only moves that flip at least one disc are legal. Corners are powerful.</p>}
    {game.id === 43 && <p className="table-help">Claim an empty square on your turn. The player with more claimed boxes wins.</p>}
    {game.id === 50 && <p className="table-help">Ships are hidden in the opposing radar. Misses appear as dots; hits reveal a gold star.</p>}
    {game.id === 40 || game.id === 41 || game.id === 42 || game.id === 43 || game.id === 44 || game.id === 45 || game.id === 46 || game.id === 50 ? <div className="board-tools"><span>Player 1 {state.scores[0]}</span><button onClick={() => { setState(makeInitial(game)); setWinner(null); }} className="subtle-control">New round</button><span>{ai ? "Smart AI" : "Player 2"} {state.scores[1]}</span></div> : null}
  </div>;
}
