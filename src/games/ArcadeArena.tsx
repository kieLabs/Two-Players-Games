"use client";

import { useCallback, useEffect, useRef } from "react";
import type { PointerEvent } from "react";
import type { Game } from "./catalog";

export type Control = "up" | "down" | "left" | "right" | "action";
export type Move = { player: 1 | 2; control: Control; sequence: number };

type Props = { game: Game; move: Move | null; ai: boolean; difficulty: "Easy" | "Medium" | "Hard"; onScore: (player: 1 | 2) => void; onEnd: (message: string) => void };
type Dot = { x: number; y: number; radius: number; vx: number; vy: number; hue: string };
type Runner = { x: number; y: number; alive: boolean; trail: Array<{ x: number; y: number }>; score: number };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export default function ArcadeArena({ game, move, ai, difficulty, onScore, onEnd }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onScoreRef = useRef(onScore);
  const onEndRef = useRef(onEnd);
  const moveRef = useRef(move);
  const aiRef = useRef(ai);
  const difficultyRef = useRef(difficulty);
  const lastSequence = useRef(0);
  const stateRef = useRef({
    players: [
      { x: 0.22, y: 0.52, alive: true, trail: [] as Runner["trail"], score: 0 },
      { x: 0.78, y: 0.48, alive: true, trail: [] as Runner["trail"], score: 0 },
    ] as [Runner, Runner],
    dots: [] as Dot[],
    seconds: 60,
    previous: 0,
    elapsed: 0,
    lastAi: 0,
    target: { x: 0.5, y: 0.5 },
    ended: false,
    ball: { x: 0.5, y: 0.5, vx: 0.19, vy: 0.12 },
  });
  useEffect(() => { onScoreRef.current = onScore; }, [onScore]);
  useEffect(() => { onEndRef.current = onEnd; }, [onEnd]);
  useEffect(() => { moveRef.current = move; }, [move]);
  useEffect(() => { aiRef.current = ai; }, [ai]);
  useEffect(() => { difficultyRef.current = difficulty; }, [difficulty]);

  const reset = useCallback(() => {
    const state = stateRef.current;
    state.players = [
      { x: 0.22, y: 0.52, alive: true, trail: [], score: 0 },
      { x: 0.78, y: 0.48, alive: true, trail: [], score: 0 },
    ];
    state.dots = Array.from({ length: 14 }, () => ({
      x: 0.12 + Math.random() * 0.76, y: 0.12 + Math.random() * 0.76,
      radius: 3 + Math.random() * 4, vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
      hue: Math.random() > 0.78 ? "#edc66d" : "#3bd6a3",
    }));
    state.seconds = 60;
    state.previous = 0;
    state.elapsed = 0;
    state.lastAi = 0;
    state.target = { x: 0.5, y: 0.5 };
    state.ended = false;
    state.ball = { x: 0.5, y: 0.5, vx: 0.19, vy: 0.12 };
  }, []);

  useEffect(() => { reset(); }, [game, reset]);

  useEffect(() => {
    if (!move || move.sequence === lastSequence.current) return;
    lastSequence.current = move.sequence;
    const runner = stateRef.current.players[move.player - 1];
    if (!runner.alive || stateRef.current.ended) return;
    const step = game.id === 16 || game.id === 26 ? 0.035 : game.id === 36 ? 0.055 : 0.052;
    if (move.control === "up") runner.y -= step;
    if (move.control === "down") runner.y += step;
    if (move.control === "left") runner.x -= step;
    if (move.control === "right") runner.x += step;
    runner.x = clamp(runner.x, 0.04, 0.96);
    runner.y = clamp(runner.y, 0.1, 0.9);
    if (move.control === "action") {
      if (game.id === 23) {
        runner.score += 1;
        if (runner.score >= 18) onEndRef.current(`Player ${move.player} wins the tug!`);
      } else if (game.id === 24) {
        const delay = stateRef.current.elapsed - stateRef.current.target.x;
        if (delay < 0.15) onEndRef.current(`Player ${move.player} jumped the signal!`);
        else { runner.score += 1; onScoreRef.current(move.player); }
      } else {
        const nearby = stateRef.current.dots.find((dot) => Math.hypot(dot.x - runner.x, dot.y - runner.y) < 0.14);
        if (nearby) {
          stateRef.current.dots.splice(stateRef.current.dots.indexOf(nearby), 1);
          runner.score += nearby.hue === "#edc66d" ? 3 : 1;
          onScoreRef.current(move.player);
        }
      }
    }
    if (game.id === 16 || game.id === 26) runner.trail.push({ x: runner.x, y: runner.y });
  }, [game, move]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !context) return;
    let frame = 0;
    let width = 1, height = 1;
    let previousMove = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    const draw = (timestamp: number) => {
      frame = requestAnimationFrame(draw);
      const state = stateRef.current;
      const delta = Math.min(0.04, Math.max(0, (timestamp - state.previous) / 1000));
      state.previous = timestamp;
      state.elapsed += delta;
      if (!state.ended) state.seconds = Math.max(0, state.seconds - delta);
      const gradient = context.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#0b3b2d");
      gradient.addColorStop(0.55, "#09291f");
      gradient.addColorStop(1, "#071b15");
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
      const pad = Math.min(width, height) * 0.075;
      const x = (n: number) => pad + n * (width - pad * 2);
      const y = (n: number) => pad + n * (height - pad * 2);
      const grid = game.id === 16 || game.id === 26 || game.id === 37;
      context.strokeStyle = grid ? "#174a39" : "#164634";
      context.lineWidth = 1;
      const gridCount = game.id === 37 ? 13 : 10;
      for (let i = 1; i < gridCount; i++) {
        const gx = pad + (width - pad * 2) * i / gridCount;
        const gy = pad + (height - pad * 2) * i / gridCount;
        context.beginPath(); context.moveTo(gx, pad); context.lineTo(gx, height - pad); context.stroke();
        context.beginPath(); context.moveTo(pad, gy); context.lineTo(width - pad, gy); context.stroke();
      }
      context.strokeStyle = "#35bd8e";
      context.lineWidth = 2;
      context.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

      if (game.id === 17 || game.id === 18) {
        context.strokeStyle = "#b9d587"; context.lineWidth = 3;
        context.beginPath(); context.moveTo(width / 2, pad); context.lineTo(width / 2, height - pad); context.stroke();
        if (game.id === 17) {
          context.strokeRect(width / 2 - 20, height * 0.48, 40, 4);
          context.beginPath(); context.arc(x(state.ball.x), y(state.ball.y), 13, 0, Math.PI * 2); context.fillStyle = "#f3d982"; context.fill();
        } else {
          context.strokeRect(width / 2 - 26, height * 0.25, 52, height * 0.5);
          context.fillStyle = "#edc66d"; context.beginPath(); context.arc(x(state.ball.x), y(state.ball.y), 12, 0, Math.PI * 2); context.fill();
        }
      }
      if (game.id === 20) {
        const laserY = pad + ((state.elapsed * 0.42) % 1) * (height - pad * 2);
        context.fillStyle = "#f25c67"; context.shadowColor = "#ff556d"; context.shadowBlur = 18;
        context.fillRect(pad, laserY, width - pad * 2, 4); context.shadowBlur = 0;
      }
      if (game.id === 22) {
        context.fillStyle = "#e7bb67"; context.beginPath(); context.arc(width / 2, height / 2, Math.min(width, height) * 0.13, 0, Math.PI * 2); context.fill();
        context.strokeStyle = "#4b8f6c"; context.lineWidth = 11;
        context.beginPath(); context.moveTo(pad, height - pad * 1.5); context.lineTo(width / 2 - 18, height - pad); context.stroke();
        context.beginPath(); context.moveTo(width - pad, height - pad * 1.5); context.lineTo(width / 2 + 18, height - pad); context.stroke();
      }
      if (game.id === 27) {
        const brickW = (width - pad * 2) / 8;
        for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
          context.fillStyle = ["#18c990", "#b8dc70", "#e7bc65"][((r + c) % 3)];
          context.fillRect(pad + c * brickW + 2, pad + r * 15 + 2, brickW - 4, 10);
        }
      }
      if (game.id === 32) {
        const cols = 12, rows = 8, tileW = (width - pad * 2) / cols, tileH = (height - pad * 2) / rows;
        state.players.forEach((player, p) => {
          const cx = Math.floor(player.x * cols), cy = Math.floor(player.y * rows);
          context.fillStyle = p === 0 ? "#1cbd88" : "#d3a753";
          context.globalAlpha = 0.3;
          context.fillRect(pad + cx * tileW, pad + cy * tileH, tileW - 1, tileH - 1);
          context.globalAlpha = 1;
        });
      }
      if (game.id === 33 || game.id === 34 || game.id === 21 || game.id === 25) {
        state.dots.forEach((dot) => {
          dot.x += dot.vx * delta;
          dot.y += dot.vy * delta;
          if (game.id === 34) dot.y -= delta * 0.08;
          if (dot.x < 0.08 || dot.x > 0.92) dot.vx *= -1;
          if (dot.y < 0.08 || dot.y > 0.92) dot.vy *= -1;
          context.fillStyle = dot.hue;
          context.shadowColor = dot.hue; context.shadowBlur = 12;
          context.beginPath(); context.arc(x(dot.x), y(dot.y), dot.radius + (dot.hue === "#edc66d" ? 4 : 0), 0, Math.PI * 2); context.fill();
          context.shadowBlur = 0;
        });
      }
      if (game.id === 23) {
        context.strokeStyle = "#d9b560"; context.lineWidth = 8;
        context.beginPath(); context.moveTo(width * 0.18, height * 0.5); context.lineTo(width * 0.82, height * 0.5); context.stroke();
        context.fillStyle = "#fff2be"; context.beginPath(); context.arc(width * (0.5 + (state.players[0].score - state.players[1].score) * 0.012), height * 0.5, 15, 0, Math.PI * 2); context.fill();
      }
      if (game.id === 24) {
        const go = state.elapsed > state.target.x;
        context.fillStyle = go ? "#54e1a9" : "#e4bb6a";
        context.font = `700 ${Math.max(28, Math.min(width, height) * 0.1)}px system-ui`;
        context.textAlign = "center"; context.fillText(go ? "GO!" : "WAIT…", width / 2, height / 2);
        if (!go && state.elapsed === 0) state.target.x = 2.2 + Math.random() * 2.4;
      }
      if (game.id === 36) {
        context.fillStyle = "#b7d877";
        for (let i = 0; i < 5; i++) context.fillRect(pad + ((i * 131 + state.elapsed * 90) % (width - pad * 2)), height * (0.3 + i % 2 * 0.38), 16, 36);
      }
      if (game.id === 37) {
        context.fillStyle = "#7a5031";
        for (let i = 0; i < 15; i++) {
          const cx = pad + ((i * 73 + 35) % (width - pad * 2));
          const cy = pad + ((i * 59 + 50) % (height - pad * 2));
          context.fillRect(cx, cy, 18, 18);
        }
      }
      if (game.id === 28 || game.id === 29 || game.id === 30) {
        context.strokeStyle = "#d9b564"; context.lineWidth = 3;
        context.beginPath(); context.moveTo(pad + 16, height - pad - 14);
        context.quadraticCurveTo(width * 0.52, height * 0.05, width - pad - 16, height - pad - 30); context.stroke();
        context.fillStyle = "#edc66d"; context.beginPath(); context.arc(width - pad - 16, height - pad - 30, 8, 0, Math.PI * 2); context.fill();
      }
      if (game.id === 26 || game.id === 16) {
        state.players.forEach((player, index) => {
          context.strokeStyle = index === 0 ? "#35e7a8" : "#e6bb65";
          context.lineWidth = 7; context.lineCap = "round"; context.beginPath();
          player.trail.forEach((point, i) => i ? context.lineTo(x(point.x), y(point.y)) : context.moveTo(x(point.x), y(point.y)));
          if (player.trail.length) context.stroke();
        });
      }

      state.players.forEach((player, index) => {
        if (!player.alive) return;
        const px = x(player.x), py = y(player.y);
        context.shadowColor = index === 0 ? "#29e5a0" : "#f2c56b"; context.shadowBlur = 18;
        context.fillStyle = index === 0 ? "#35dca3" : "#e6bb65";
        context.beginPath(); context.arc(px, py, Math.min(width, height) * 0.033, 0, Math.PI * 2); context.fill();
        context.shadowBlur = 0;
        context.fillStyle = "#06231a"; context.font = "700 11px system-ui"; context.textAlign = "center"; context.fillText(index ? "2" : "1", px, py + 4);
      });

      if (aiRef.current && timestamp - state.lastAi > (difficultyRef.current === "Hard" ? 240 : difficultyRef.current === "Medium" ? 390 : 620)) {
        state.lastAi = timestamp;
        const aiPlayer = state.players[1];
        const target = state.dots.reduce((nearest, dot) => Math.hypot(dot.x - aiPlayer.x, dot.y - aiPlayer.y) < Math.hypot(nearest.x - aiPlayer.x, nearest.y - aiPlayer.y) ? dot : nearest, state.dots[0] ?? state.target);
        if (Math.abs(target.x - aiPlayer.x) > Math.abs(target.y - aiPlayer.y)) aiPlayer.x += Math.sign(target.x - aiPlayer.x) * 0.045;
        else aiPlayer.y += Math.sign(target.y - aiPlayer.y) * 0.045;
        aiPlayer.x = clamp(aiPlayer.x, 0.04, 0.96); aiPlayer.y = clamp(aiPlayer.y, 0.1, 0.9);
        if ([16, 26].includes(game.id)) aiPlayer.trail.push({ x: aiPlayer.x, y: aiPlayer.y });
        if (Math.hypot(target.x - aiPlayer.x, target.y - aiPlayer.y) < 0.08 && state.dots.length) {
          state.dots.splice(state.dots.indexOf(target as Dot), 1); aiPlayer.score++; onScoreRef.current(2);
        }
      }
      if (state.seconds === 0 && !state.ended) {
        state.ended = true;
        const [one, two] = state.players;
        onEndRef.current(one.score === two.score ? "Time! The round is a draw." : `Player ${one.score > two.score ? 1 : 2} wins!`);
      }
      if (state.dots.length < 5 && !state.ended) {
        state.dots.push({ x: 0.1 + Math.random() * 0.8, y: 0.12 + Math.random() * 0.75, radius: 4, vx: 0, vy: 0, hue: Math.random() > 0.8 ? "#edc66d" : "#3bd6a3" });
      }
      context.fillStyle = "#e6f5eb"; context.font = "600 14px system-ui"; context.textAlign = "left";
      context.fillText(`P1  ${state.players[0].score}`, pad + 8, pad + 25);
      context.textAlign = "right"; context.fillText(`${aiRef.current ? "AI" : "P2"}  ${state.players[1].score}`, width - pad - 8, pad + 25);
      if (game.id === 23) {
        context.textAlign = "center"; context.font = "700 16px system-ui";
        context.fillText(`${Math.max(0, 60 - Math.floor(state.elapsed))}s`, width / 2, pad + 25);
      }
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [game, reset]);

  const handlePointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const player: 1 | 2 = x < 0.5 ? 1 : 2;
    const moveX = x - stateRef.current.players[player - 1].x;
    const moveY = y - stateRef.current.players[player - 1].y;
    const control: Control = Math.abs(moveX) > Math.abs(moveY) ? moveX > 0 ? "right" : "left" : moveY > 0 ? "down" : "up";
    const runner = stateRef.current.players[player - 1];
    runner.x = clamp(runner.x + (control === "right" ? 0.08 : control === "left" ? -0.08 : 0), 0.04, 0.96);
    runner.y = clamp(runner.y + (control === "down" ? 0.08 : control === "up" ? -0.08 : 0), 0.1, 0.9);
    if (game.id === 16 || game.id === 26) runner.trail.push({ x: runner.x, y: runner.y });
    if (game.id !== 16 && game.id !== 26) {
      const dotIndex = stateRef.current.dots.findIndex((dot) => Math.hypot(dot.x - x, dot.y - y) < 0.12);
      if (dotIndex >= 0) { stateRef.current.dots.splice(dotIndex, 1); runner.score++; onScoreRef.current(player); }
    }
  };

  return <canvas ref={canvasRef} className="arena-canvas arcade-canvas" aria-label={`${game.title} game board`} onPointerDown={handlePointer} />;
}
