"use client";

import { useEffect, useRef, useState } from "react";
import type { Move } from "./ArcadeArena";

type Props = { move: Move | null; onEnd: (message: string) => void };
type Hazard = { lane: number; distance: number; kind: "train" | "barrier" | "sign" | "enemy" };
type Pickup = { lane: number; distance: number; kind: "coin" | "shield" | "magnet" | "boost" };
type RunnerState = {
  phase: "ready" | "running" | "ended";
  lane: number;
  distance: number;
  coins: number;
  speed: number;
  elapsed: number;
  spawn: number;
  pickupSpawn: number;
  jump: number;
  slide: number;
  shield: number;
  magnet: number;
  boost: number;
  hazards: Hazard[];
  pickups: Pickup[];
  ended: boolean;
};

const initialState = (): RunnerState => ({
  phase: "ready", lane: 0, distance: 0, coins: 0, speed: 17, elapsed: 0, spawn: 0.7,
  pickupSpawn: 0.25, jump: 0, slide: 0, shield: 0, magnet: 0, boost: 0, hazards: [], pickups: [], ended: false,
});
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export default function SkylineRunner({ move, onEnd }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<RunnerState>(initialState());
  const lastMove = useRef(0);
  const endRef = useRef(onEnd);
  const [hud, setHud] = useState({ distance: 0, coins: 0, best: 0, power: "" });
  const [started, setStarted] = useState(false);

  useEffect(() => { endRef.current = onEnd; }, [onEnd]);
  useEffect(() => {
    try { setHud((current) => ({ ...current, best: Number(localStorage.getItem("skyline-sprint-best") ?? "0") })); }
    catch (error) { console.warn("The Skyline Sprint best distance could not be loaded.", error); }
  }, []);

  const start = () => {
    stateRef.current = { ...initialState(), phase: "running" };
    setHud((current) => ({ ...current, distance: 0, coins: 0, power: "" }));
    setStarted(true);
  };

  useEffect(() => {
    if (!move || move.sequence === lastMove.current) return;
    lastMove.current = move.sequence;
    const state = stateRef.current;
    if (state.phase === "ready") {
      state.phase = "running";
      setStarted(true);
    }
    if (state.phase !== "running") return;
    if (move.control === "left") state.lane = clamp(state.lane - 1, -1, 1);
    if (move.control === "right") state.lane = clamp(state.lane + 1, -1, 1);
    if (move.control === "up") state.jump = Math.max(state.jump, 0.78);
    if (move.control === "down") state.slide = Math.max(state.slide, 0.72);
    if (move.control === "action") {
      if (state.shield <= 0) state.shield = 2.8;
      state.boost = Math.max(state.boost, 1.4);
    }
  }, [move]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let frame = 0;
    let width = 1;
    let height = 1;
    let previous = 0;
    let uiClock = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const draw = (timestamp: number) => {
      frame = requestAnimationFrame(draw);
      const state = stateRef.current;
      const delta = Math.min(0.04, previous ? (timestamp - previous) / 1000 : 0);
      previous = timestamp;
      const horizon = height * 0.35;
      const center = width * 0.5;
      const ground = height * 0.9;
      const laneAt = (lane: number, progress: number) => center + lane * width * (0.045 + progress * 0.17);
      const yAt = (progress: number) => horizon + progress * (ground - horizon);

      const sky = context.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#75b5c0");
      sky.addColorStop(0.36, "#f5b87d");
      sky.addColorStop(0.61, "#4b5360");
      sky.addColorStop(1, "#101c25");
      context.fillStyle = sky;
      context.fillRect(0, 0, width, height);

      const sunX = width * 0.76;
      const sunY = height * 0.2;
      const sun = context.createRadialGradient(sunX, sunY, 2, sunX, sunY, height * 0.19);
      sun.addColorStop(0, "#ffe8a8b8");
      sun.addColorStop(1, "#ffcb7755");
      context.fillStyle = sun;
      context.fillRect(sunX - height * 0.19, sunY - height * 0.19, height * 0.38, height * 0.38);
      context.fillStyle = "#ffdc9b";
      context.beginPath();
      context.arc(sunX, sunY, height * 0.038, 0, Math.PI * 2);
      context.fill();

      for (let side = 0; side < 2; side++) {
        const direction = side === 0 ? -1 : 1;
        let x = center + direction * width * 0.12;
        for (let i = 0; i < 10; i++) {
          const buildingWidth = width * (0.035 + (i % 3) * 0.012);
          const buildingHeight = height * (0.09 + ((i * 37 + side * 19) % 21) / 100);
          const base = horizon + height * (0.015 + (i % 2) * 0.02);
          context.fillStyle = i % 2 ? "#35444c" : "#293941";
          context.fillRect(x, base - buildingHeight, buildingWidth, buildingHeight);
          context.fillStyle = "#f5c27b88";
          for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) {
            context.fillRect(x + buildingWidth * (0.22 + col * 0.43), base - buildingHeight + buildingHeight * (0.18 + row * 0.22), Math.max(1, buildingWidth * 0.09), Math.max(1, buildingHeight * 0.035));
          }
          x += direction * buildingWidth * 1.12;
        }
      }

      const trackLeftTop = center - width * 0.075;
      const trackRightTop = center + width * 0.075;
      const trackLeftBottom = center - width * 0.46;
      const trackRightBottom = center + width * 0.46;
      context.fillStyle = "#333b42";
      context.beginPath();
      context.moveTo(trackLeftTop, horizon);
      context.lineTo(trackRightTop, horizon);
      context.lineTo(trackRightBottom, height);
      context.lineTo(trackLeftBottom, height);
      context.closePath();
      context.fill();
      context.fillStyle = "#64605b";
      context.beginPath();
      context.moveTo(trackLeftTop - width * 0.01, horizon);
      context.lineTo(trackLeftTop, horizon);
      context.lineTo(trackLeftBottom, height);
      context.lineTo(trackLeftBottom - width * 0.045, height);
      context.closePath();
      context.fill();
      context.beginPath();
      context.moveTo(trackRightTop, horizon);
      context.lineTo(trackRightTop + width * 0.01, horizon);
      context.lineTo(trackRightBottom + width * 0.045, height);
      context.lineTo(trackRightBottom, height);
      context.closePath();
      context.fill();

      for (let laneLine = -1; laneLine <= 1; laneLine += 2) {
        context.strokeStyle = "#d1b58a99";
        context.lineWidth = Math.max(1, width * 0.0015);
        context.beginPath();
        context.moveTo(center + laneLine * width * 0.025, horizon);
        context.lineTo(center + laneLine * width * 0.15, height);
        context.stroke();
      }
      for (let i = 0; i < 20; i++) {
        const progress = ((i / 20) + (state.distance * 0.08) % 1) % 1;
        const y = yAt(progress);
        const spread = width * (0.075 + progress * 0.385);
        context.strokeStyle = `rgba(202,177,142,${0.17 + progress * 0.35})`;
        context.lineWidth = Math.max(1, progress * width * 0.008);
        context.beginPath();
        context.moveTo(center - spread, y);
        context.lineTo(center + spread, y);
        context.stroke();
      }
      context.strokeStyle = "#a9b5b477";
      context.lineWidth = Math.max(1, width * 0.003);
      for (let lane = -1; lane <= 1; lane++) {
        const railX = center + lane * width * 0.05;
        context.beginPath();
        context.moveTo(railX, horizon);
        context.lineTo(center + lane * width * 0.29, height);
        context.stroke();
      }

      if (state.phase === "running") {
        state.elapsed += delta;
        state.distance += state.speed * delta / 3.6;
        state.speed = Math.min(31, 17 + state.distance * 0.025);
        state.jump = Math.max(0, state.jump - delta);
        state.slide = Math.max(0, state.slide - delta);
        state.shield = Math.max(0, state.shield - delta);
        state.magnet = Math.max(0, state.magnet - delta);
        state.boost = Math.max(0, state.boost - delta);
        state.spawn -= delta;
        state.pickupSpawn -= delta;
        const travel = (state.speed * (state.boost > 0 ? 1.5 : 1) * delta);
        state.hazards.forEach((hazard) => { hazard.distance -= travel; });
        state.pickups.forEach((pickup) => { pickup.distance -= travel; });

        if (state.spawn <= 0) {
          const lane = Math.floor(Math.random() * 3) - 1;
          const kinds: Hazard["kind"][] = ["train", "barrier", "sign", "enemy"];
          state.hazards.push({ lane, distance: 78, kind: kinds[Math.floor(Math.random() * kinds.length)] });
          state.spawn = Math.max(0.54, 1.12 - state.distance / 850) + Math.random() * 0.25;
        }
        if (state.pickupSpawn <= 0) {
          const lane = Math.floor(Math.random() * 3) - 1;
          const kind = Math.random() < 0.08 ? (["shield", "magnet", "boost"] as const)[Math.floor(Math.random() * 3)] : "coin";
          for (let i = 0; i < (kind === "coin" ? 5 : 1); i++) state.pickups.push({ lane, distance: 68 + i * 4.1, kind });
          state.pickupSpawn = 0.68 + Math.random() * 0.72;
        }

        state.hazards = state.hazards.filter((hazard) => {
          if (hazard.distance <= 0) {
            if (hazard.lane === state.lane && (hazard.kind === "train" || hazard.kind === "enemy" || (hazard.kind === "barrier" && state.jump < 0.18) || (hazard.kind === "sign" && state.slide < 0.16))) {
              if (state.shield > 0) state.shield = 0;
              else {
                state.phase = "ended";
                state.ended = true;
                const best = Math.max(hud.best, Math.floor(state.distance));
                try { localStorage.setItem("skyline-sprint-best", String(best)); }
                catch (error) { console.warn("The Skyline Sprint best distance could not be saved.", error); }
                setHud({ distance: Math.floor(state.distance), coins: state.coins, best, power: "" });
                endRef.current(`Run over · ${Math.floor(state.distance)} m · ${state.coins} coins`);
              }
            }
            return false;
          }
          return true;
        });

        state.pickups = state.pickups.filter((pickup) => {
          if (state.magnet > 0 && pickup.kind === "coin" && pickup.distance < 19) pickup.lane += Math.sign(state.lane - pickup.lane) * delta * 4;
          if (pickup.distance <= 0 && Math.abs(pickup.lane - state.lane) < 0.48) {
            if (pickup.kind === "coin") state.coins++;
            if (pickup.kind === "shield") state.shield = 9;
            if (pickup.kind === "magnet") state.magnet = 9;
            if (pickup.kind === "boost") state.boost = 4;
            return false;
          }
          return pickup.distance > -4;
        });
        uiClock += delta;
        if (uiClock > 0.12) {
          uiClock = 0;
          const power = state.shield > 0 ? `Shield ${Math.ceil(state.shield)}s` : state.magnet > 0 ? `Coin magnet ${Math.ceil(state.magnet)}s` : state.boost > 0 ? `Boost ${Math.ceil(state.boost)}s` : "";
          setHud((current) => ({ ...current, distance: Math.floor(state.distance), coins: state.coins, power }));
        }
      }

      const objectProgress = (distance: number) => clamp(1 - distance / 80, 0, 1);
      state.pickups.slice().sort((a, b) => b.distance - a.distance).forEach((pickup) => {
        if (pickup.distance > 80 || pickup.distance < -3) return;
        const progress = objectProgress(pickup.distance);
        const x = laneAt(pickup.lane, progress);
        const y = yAt(progress);
        const size = Math.max(3, progress * width * 0.022);
        if (pickup.kind === "coin") {
          context.fillStyle = "#ffd76b";
          context.shadowColor = "#ffd76b";
          context.shadowBlur = size;
          context.beginPath();
          context.ellipse(x, y - size, size * 0.65, size, Math.sin(timestamp / 250) * 0.18, 0, Math.PI * 2);
          context.fill();
          context.shadowBlur = 0;
          context.strokeStyle = "#fff2ad";
          context.lineWidth = Math.max(1, size * 0.14);
          context.stroke();
        } else {
          const colors = { shield: "#77d9ff", magnet: "#fa79c1", boost: "#a7ed8a" };
          context.fillStyle = colors[pickup.kind];
          context.shadowColor = colors[pickup.kind];
          context.shadowBlur = size;
          context.beginPath();
          context.arc(x, y - size, size * 1.05, 0, Math.PI * 2);
          context.fill();
          context.shadowBlur = 0;
          context.fillStyle = "#15212b";
          context.font = `bold ${Math.max(7, size)}px system-ui`;
          context.textAlign = "center";
          context.fillText(pickup.kind === "shield" ? "S" : pickup.kind === "magnet" ? "M" : "↗", x, y - size * 0.62);
        }
      });

      state.hazards.slice().sort((a, b) => b.distance - a.distance).forEach((hazard) => {
        if (hazard.distance > 80 || hazard.distance < -2) return;
        const progress = objectProgress(hazard.distance);
        const x = laneAt(hazard.lane, progress);
        const y = yAt(progress);
        const scale = 0.12 + progress * 1.5;
        const objectWidth = width * 0.085 * scale;
        const objectHeight = height * 0.12 * scale;
        if (hazard.kind === "train") {
          context.fillStyle = "#182b35";
          context.beginPath();
          context.roundRect(x - objectWidth * 0.53, y - objectHeight, objectWidth * 1.06, objectHeight, objectWidth * 0.12);
          context.fill();
          context.fillStyle = "#317d88";
          context.fillRect(x - objectWidth * 0.46, y - objectHeight * 0.8, objectWidth * 0.92, objectHeight * 0.34);
          context.fillStyle = "#ffcf78";
          context.fillRect(x - objectWidth * 0.47, y - objectHeight * 0.12, objectWidth * 0.16, objectHeight * 0.04);
          context.fillRect(x + objectWidth * 0.31, y - objectHeight * 0.12, objectWidth * 0.16, objectHeight * 0.04);
        } else if (hazard.kind === "barrier") {
          context.fillStyle = "#59453e";
          context.fillRect(x - objectWidth * 0.42, y - objectHeight * 0.56, objectWidth * 0.11, objectHeight * 0.56);
          context.fillRect(x + objectWidth * 0.31, y - objectHeight * 0.56, objectWidth * 0.11, objectHeight * 0.56);
          context.fillStyle = "#f1be67";
          context.fillRect(x - objectWidth * 0.55, y - objectHeight * 0.59, objectWidth * 1.1, objectHeight * 0.2);
          context.strokeStyle = "#85483b";
          context.lineWidth = Math.max(1, objectWidth * 0.055);
          context.beginPath();
          context.moveTo(x - objectWidth * 0.4, y - objectHeight * 0.58);
          context.lineTo(x - objectWidth * 0.2, y - objectHeight * 0.4);
          context.moveTo(x, y - objectHeight * 0.58);
          context.lineTo(x + objectWidth * 0.2, y - objectHeight * 0.4);
          context.stroke();
        } else if (hazard.kind === "sign") {
          context.fillStyle = "#343e43";
          context.fillRect(x - objectWidth * 0.08, y - objectHeight, objectWidth * 0.16, objectHeight);
          context.fillStyle = "#ea7654";
          context.beginPath();
          context.moveTo(x, y - objectHeight * 1.15);
          context.lineTo(x - objectWidth * 0.52, y - objectHeight * 0.56);
          context.lineTo(x + objectWidth * 0.52, y - objectHeight * 0.56);
          context.closePath();
          context.fill();
          context.fillStyle = "#fff1bd";
          context.fillRect(x - objectWidth * 0.15, y - objectHeight * 0.78, objectWidth * 0.3, objectHeight * 0.07);
        } else {
          context.fillStyle = "#3e4b58";
          context.beginPath();
          context.roundRect(x - objectWidth * 0.31, y - objectHeight * 0.88, objectWidth * 0.62, objectHeight * 0.82, objectWidth * 0.14);
          context.fill();
          context.fillStyle = "#f18667";
          context.fillRect(x - objectWidth * 0.2, y - objectHeight * 0.7, objectWidth * 0.4, objectHeight * 0.12);
          context.fillStyle = "#1f2c34";
          context.fillRect(x - objectWidth * 0.23, y - objectHeight * 0.08, objectWidth * 0.15, objectHeight * 0.12);
          context.fillRect(x + objectWidth * 0.08, y - objectHeight * 0.08, objectWidth * 0.15, objectHeight * 0.12);
        }
      });

      if (state.phase !== "ready") {
        const runnerX = laneAt(state.lane, 0.96);
        const baseY = height * 0.83 - state.jump * height * 0.19;
        const runnerScale = Math.min(width, height) * 0.001;
        const bodyWidth = 34 * runnerScale;
        const bodyHeight = (state.slide > 0 ? 35 : 59) * runnerScale;
        const shadowWidth = 30 * runnerScale;
        context.fillStyle = "#07121999";
        context.beginPath();
        context.ellipse(runnerX, height * 0.85, shadowWidth, 7 * runnerScale, 0, 0, Math.PI * 2);
        context.fill();
        if (state.shield > 0) {
          context.strokeStyle = "#82dcffbb";
          context.lineWidth = 2;
          context.beginPath();
          context.arc(runnerX, baseY - bodyHeight / 2, bodyWidth * 1.5, 0, Math.PI * 2);
          context.stroke();
        }
        const torsoY = baseY - bodyHeight * 0.55;
        context.fillStyle = "#ec7651";
        context.beginPath();
        context.roundRect(runnerX - bodyWidth / 2, torsoY, bodyWidth, bodyHeight * 0.52, bodyWidth * 0.3);
        context.fill();
        context.fillStyle = "#f3c793";
        context.beginPath();
        context.arc(runnerX, torsoY - bodyWidth * 0.36, bodyWidth * 0.34, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#314d5d";
        context.fillRect(runnerX - bodyWidth * 0.4, torsoY - bodyWidth * 0.48, bodyWidth * 0.8, bodyWidth * 0.15);
        context.fillStyle = "#233947";
        if (state.slide > 0) {
          context.fillRect(runnerX - bodyWidth * 0.55, baseY - bodyHeight * 0.25, bodyWidth * 1.1, bodyHeight * 0.19);
        } else {
          context.fillRect(runnerX - bodyWidth * 0.42, baseY - bodyHeight * 0.1, bodyWidth * 0.3, bodyHeight * 0.36);
          context.fillRect(runnerX + bodyWidth * 0.12, baseY - bodyHeight * 0.1, bodyWidth * 0.3, bodyHeight * 0.36);
          context.fillStyle = "#f3c793";
          context.fillRect(runnerX - bodyWidth * 0.55, torsoY + bodyHeight * 0.14, bodyWidth * 0.16, bodyHeight * 0.23);
          context.fillRect(runnerX + bodyWidth * 0.39, torsoY + bodyHeight * 0.14, bodyWidth * 0.16, bodyHeight * 0.23);
        }
        context.fillStyle = "#f4d276";
        context.fillRect(runnerX - bodyWidth * 0.48, baseY + bodyHeight * 0.22, bodyWidth * 0.4, bodyHeight * 0.1);
        context.fillRect(runnerX + bodyWidth * 0.08, baseY + bodyHeight * 0.22, bodyWidth * 0.4, bodyHeight * 0.1);
      }

      if (state.boost > 0 && state.phase === "running") {
        context.fillStyle = "#e0f6ff";
        context.font = `700 ${Math.max(10, width * 0.018)}px system-ui`;
        context.textAlign = "center";
        context.fillText("BOOST", center, height * 0.19);
      }
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [hud.best]);

  return <div className="skyline-runner">
    <canvas ref={canvasRef} className="skyline-canvas" aria-label="Skyline Sprint endless runner game" />
    <div className="skyline-hud" aria-live="polite">
      <span><small>DISTANCE</small><b>{hud.distance} m</b></span>
      <span><small>COINS</small><b>◉ {hud.coins}</b></span>
      <span><small>BEST</small><b>{hud.best} m</b></span>
      {hud.power && <span className="skyline-power">{hud.power}</span>}
    </div>
    {!started && <div className="skyline-start">
      <span className="skyline-kicker">ORIGINAL ENDLESS RUNNER</span>
      <h2>Run the <span>night line.</span></h2>
      <p>Switch lanes, leap over barriers, slide beneath signs, and collect coins. Pick up a shield, coin magnet, or speed boost along the way.</p>
      <button onClick={start}>Start running <span>→</span></button>
      <small>← → lanes &nbsp; · &nbsp; ↑ jump &nbsp; · &nbsp; ↓ slide &nbsp; · &nbsp; SPACE power</small>
      <a className="skyline-model-link" href="/Two-Players-Games/assets/skyline-sprint/nova-courier.glb" download>Download Nova courier GLB ↗</a>
    </div>}
  </div>;
}
