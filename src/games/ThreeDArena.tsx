"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Game } from "./catalog";

type Props = {
  game: Game;
  actionVersion: number;
  actionPlayer: 1 | 2;
  ai: boolean;
  difficulty: "Easy" | "Medium" | "Hard";
  onPoint: (player: 1 | 2) => void;
};

function makeTexture(kind: "felt" | "wood" | "asphalt" | "metal" | "stone") {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const colors = {
    felt: ["#07513c", "#0b674b"],
    wood: ["#653a20", "#956038"],
    asphalt: ["#242d2b", "#303a37"],
    metal: ["#60716d", "#9aa9a2"],
    stone: ["#34483f", "#596a5d"],
  }[kind];
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 80; i++) {
    ctx.globalAlpha = 0.13 + Math.random() * 0.16;
    ctx.strokeStyle = colors[1];
    ctx.lineWidth = kind === "wood" ? 1 + Math.random() * 5 : 1;
    ctx.beginPath();
    if (kind === "wood") {
      const y = Math.random() * 256;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(80, y - 9, 170, y + 9, 256, y);
    } else {
      ctx.arc(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 24, 0, Math.PI * 2);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

function addBox(scene: THREE.Scene, geometry: THREE.BoxGeometry, material: THREE.Material, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

export default function ThreeDArena({ game, actionVersion, actionPlayer, ai, difficulty, onPoint }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef(onPoint);
  const actionRef = useRef(actionVersion);
  const playerRef = useRef(actionPlayer);
  useEffect(() => { pointsRef.current = onPoint; }, [onPoint]);
  useEffect(() => { actionRef.current = actionVersion; }, [actionVersion]);
  useEffect(() => { playerRef.current = actionPlayer; }, [actionPlayer]);

  useEffect(() => {
    if (!ai) return;
    const timer = window.setInterval(() => pointsRef.current(2), difficulty === "Hard" ? 1900 : difficulty === "Medium" ? 3300 : 4700);
    return () => window.clearInterval(timer);
  }, [ai, difficulty]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fallback = () => {
      canvas.dataset.webgl = "unavailable";
      const context = canvas.getContext("2d");
      if (!context) return () => undefined;
      let frame = 0, tick = 0;
      const draw = () => {
        frame = requestAnimationFrame(draw);
        const width = canvas.clientWidth, height = canvas.clientHeight;
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        if (canvas.width !== width * ratio || canvas.height !== height * ratio) {
          canvas.width = width * ratio; canvas.height = height * ratio;
        }
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        const gradient = context.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, "#124a32"); gradient.addColorStop(1, "#061a13");
        context.fillStyle = gradient; context.fillRect(0, 0, width, height);
        context.fillStyle = "#6b482a"; context.fillRect(width * .08, height * .18, width * .84, height * .64);
        context.fillStyle = "#0e6340"; context.fillRect(width * .11, height * .21, width * .78, height * .58);
        context.strokeStyle = "#ddb75e"; context.lineWidth = 3; context.strokeRect(width * .11, height * .21, width * .78, height * .58);
        context.strokeStyle = "#9ce5b5"; context.globalAlpha = .5; context.beginPath(); context.moveTo(width / 2, height * .21); context.lineTo(width / 2, height * .79); context.stroke(); context.globalAlpha = 1;
        const pulse = Math.sin(tick++ * .025) * 0.04;
        context.fillStyle = "#f3d87c"; context.shadowColor = "#e3bd5a"; context.shadowBlur = 20;
        context.beginPath(); context.arc(width * (.5 + pulse), height * .5, Math.max(9, Math.min(width, height) * .035), 0, Math.PI * 2); context.fill(); context.shadowBlur = 0;
        context.fillStyle = "#37dba4"; context.beginPath(); context.arc(width * .5, height * .72, Math.max(14, Math.min(width, height) * .05), 0, Math.PI * 2); context.fill();
        context.fillStyle = "#f18f69"; context.beginPath(); context.arc(width * .5, height * .28, Math.max(14, Math.min(width, height) * .05), 0, Math.PI * 2); context.fill();
        context.fillStyle = "#d9f6e2"; context.font = "600 12px system-ui"; context.textAlign = "center"; context.fillText(`${game.title} · 3D fallback mode`, width / 2, height * .11);
      };
      frame = requestAnimationFrame(draw);
      return () => cancelAnimationFrame(frame);
    };
    const gl = canvas.getContext("webgl2", { antialias: true, powerPreference: "low-power" });
    if (!gl) return fallback();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: false, powerPreference: "low-power" });
    } catch (error) {
      console.warn("WebGL renderer could not be initialized; using the lightweight arena fallback.", error);
      return fallback();
    }
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#061b14");
    scene.fog = new THREE.Fog("#061b14", 12, 27);
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
    camera.position.set(0, 8.6, 12.5);
    camera.lookAt(0, 0, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    scene.add(new THREE.HemisphereLight("#b5f6d5", "#071b14", 2));
    const keyLight = new THREE.DirectionalLight("#f4ffdc", 3.2);
    keyLight.position.set(-5, 10, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    scene.add(keyLight);
    const fillLight = new THREE.PointLight("#14d69a", 26, 18);
    fillLight.position.set(4, 4, -3);
    scene.add(fillLight);

    const felt = makeTexture("felt"), wood = makeTexture("wood"), metal = makeTexture("metal");
    const asphalt = makeTexture("asphalt"), stone = makeTexture("stone");
    const material = (color: string, roughness = 0.48, metalness = 0.08, map?: THREE.Texture) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness, ...(map ? { map } : {}) });
    const floorMaterial = material("#ffffff", 0.94, 0, game.id === 10 ? asphalt : game.id === 5 || game.id === 6 ? stone : felt);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(13, 9), floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const trim = material("#6c432b", 0.32, 0.22, wood);
    const railGeo = new THREE.BoxGeometry(13.2, 0.34, 0.38);
    addBox(scene, railGeo, trim, 0, 0.18, -4.5);
    addBox(scene, railGeo, trim, 0, 0.18, 4.5);
    const sideRail = new THREE.BoxGeometry(0.38, 0.34, 9.3);
    addBox(scene, sideRail, trim, -6.5, 0.18, 0);
    addBox(scene, sideRail, trim, 6.5, 0.18, 0);
    const gold = material("#e4b85c", 0.22, 0.8, metal);
    const emerald = material("#18ce91", 0.24, 0.55, metal);
    const rose = material("#f28a64", 0.23, 0.6, metal);
    const dark = material("#11231d", 0.34, 0.5, metal);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(game.id === 7 ? 0.39 : 0.29, 32, 24), material("#f0fbeb", 0.19, 0.42));
    ball.position.set(0, 0.6, 0);
    ball.castShadow = true;
    scene.add(ball);
    const playerOne = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 0.24, 40), emerald);
    const playerTwo = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 0.24, 40), rose);
    playerOne.position.set(0, 0.52, 3.1);
    playerTwo.position.set(0, 0.52, -3.1);
    playerOne.castShadow = playerTwo.castShadow = true;
    scene.add(playerOne, playerTwo);

    const props: THREE.Object3D[] = [];
    for (let i = 0; i < 7; i++) {
      let object: THREE.Mesh;
      if (game.id === 9) {
        object = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.62, 20), material("#f1e7c7", 0.27, 0.08));
      } else if (game.id === 5) {
        object = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.68, 0.82), dark);
      } else if (game.id === 6 || game.id === 10 || game.id === 15) {
        object = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.36, 0.62), i % 2 ? emerald : rose);
      } else if (game.id === 12 || game.id === 14) {
        object = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.15, 20), i % 2 ? gold : dark);
      } else if (game.id === 4 || game.id === 11) {
        object = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.1, 32), i % 2 ? rose : gold);
      } else if (game.id === 3 || game.id === 8) {
        object = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), i % 2 ? rose : gold);
      } else {
        object = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.5), i % 2 ? gold : dark);
      }
      object.castShadow = true;
      object.receiveShadow = true;
      object.position.set((i - 3) * 1.35, game.id === 9 || game.id === 5 ? 0.62 : 0.34, game.id === 12 ? -1.65 : (i % 2 ? -0.75 : 0.75));
      scene.add(object);
      props.push(object);
    }

    const goalGlow = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.055, 10, 48),
      new THREE.MeshStandardMaterial({ color: "#b9e877", emissive: "#56cf85", emissiveIntensity: 1.6, metalness: 0.25, roughness: 0.25 }),
    );
    goalGlow.position.set(0, 0.23, -3.85);
    scene.add(goalGlow);

    const resize = () => {
      const width = Math.max(1, canvas.clientWidth), height = Math.max(1, canvas.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    let frame = 0, previous = 0, elapsed = 0, lastAction = actionRef.current;
    const animate = (time: number) => {
      frame = requestAnimationFrame(animate);
      const delta = Math.min(0.04, Math.max(0, (time - previous) / 1000));
      previous = time;
      elapsed += delta;
      ball.position.x = Math.sin(elapsed * 1.2) * 3.4;
      ball.position.z = Math.cos(elapsed * 0.9) * 1.05;
      ball.position.y = 0.52 + Math.abs(Math.sin(elapsed * 3.4)) * (game.id === 2 || game.id === 7 || game.id === 8 ? 1.4 : 0.2);
      ball.rotation.x += delta * 2;
      props.forEach((prop, index) => {
        prop.rotation.y += delta * (0.25 + (index % 3) * 0.1);
        if (game.id === 10) prop.position.x = Math.sin(elapsed * 0.6 + index) * 4.5;
      });
      playerOne.position.x = Math.sin(elapsed * 0.42) * 2.8;
      playerTwo.position.x = Math.sin(elapsed * 0.42 + Math.PI) * 2.8;
      goalGlow.rotation.z = Math.sin(elapsed * 0.35) * 0.08;
      if (actionRef.current !== lastAction) {
        lastAction = actionRef.current;
        ball.position.set(Math.sin(elapsed * 8) * 3, 0.8, (elapsed % 2 ? -2.7 : 2.7));
        pointsRef.current(playerRef.current);
      }
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((entry) => {
            if (entry.map) entry.map.dispose();
            entry.dispose();
          });
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [game]);

  return <canvas ref={canvasRef} className="arena-canvas three-canvas" aria-label={`${game.title} 3D game arena`} />;
}
