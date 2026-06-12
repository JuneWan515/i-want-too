"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { mockNodes } from "@/data/mockNodes";
import type { CosmicNode } from "@/types/cosmic";

type ScreenNode = CosmicNode & {
  screenX: number;
  screenY: number;
  radius: number;
};

function projectNode(node: CosmicNode, width: number, height: number, time: number): ScreenNode {
  const depth = Math.max(1, Math.abs(node.position[2]));
  const driftX = Math.sin(time * 0.00034 + node.position[0]) * 14;
  const driftY = Math.cos(time * 0.00029 + node.position[1]) * 10;
  const scale = 1 / (depth * 0.14);

  return {
    ...node,
    screenX: width / 2 + node.position[0] * 92 * scale + driftX,
    screenY: height / 2 - node.position[1] * 88 * scale + driftY,
    radius: Math.max(13, 25 * scale)
  };
}

function hashString(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash);
}

function hashRange(value: string, min: number, max: number, salt: number) {
  const hash = hashString(`${value}:${salt}`);
  return min + (hash % 1000) / 1000 * (max - min);
}

function buildPosition(id: string): [number, number, number] {
  return [
    hashRange(id, -4.8, 4.8, 1),
    hashRange(id, -2.4, 2.4, 2),
    hashRange(id, -7.6, -2.8, 3)
  ];
}

function buildColor(id: string, type: CosmicNode["type"]) {
  const colors = type === "life" ? ["#8fd7ff", "#8d7cff", "#f6d88f"] : ["#56f0d6", "#ffffff", "#8fd7ff"];
  return colors[hashString(id) % colors.length];
}

function drawGlow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius * 4.2);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.2, `${color}cc`);
  gradient.addColorStop(0.48, `${color}2a`);
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius * 4.2, 0, Math.PI * 2);
  ctx.fill();
}

function RevealPanel({
  node,
  onClose
}: {
  node: CosmicNode;
  onClose: () => void;
}) {
  return (
    <div className="reveal-layer" role="dialog" aria-label="星球内容">
      <p className="node-type">{node.type === "life" ? "平行世界" : "穿越未来"}</p>
      <h1 className="reveal-title">{node.title}</h1>
      <p className="reveal-subtitle">{node.subtitle}</p>
      <p className="reveal-note">{node.code ?? node.note}</p>
      <div className="reveal-actions">
        {node.type === "wish" ? (
          <>
            <button type="button" className="ghost-button">
              收藏到马上
            </button>
            <button type="button" className="ghost-button">
              收藏到以后
            </button>
          </>
        ) : (
          <button type="button" className="ghost-button">
            下一个平行世界
          </button>
        )}
        <button type="button" className="ghost-button" onClick={onClose}>
          收起
        </button>
      </div>
    </div>
  );
}

export function CosmicExplore() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<ScreenNode[]>([]);
  const nodes = mockNodes;
  const [selectedNode, setSelectedNode] = useState<CosmicNode | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const stars = useMemo(
    () =>
      Array.from({ length: 1200 }, () => ({
        x: Math.random(),
        y: Math.random(),
        z: Math.random(),
        alpha: 0.25 + Math.random() * 0.75,
        size: 0.45 + Math.random() * 1.25
      })),
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animationId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      frame += 1;
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      const bg = ctx.createRadialGradient(width * 0.5, height * 0.46, 0, width * 0.5, height * 0.46, width);
      bg.addColorStop(0, "#101b42");
      bg.addColorStop(0.45, "#050812");
      bg.addColorStop(1, "#02030a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (const star of stars) {
        const x = (star.x * width + time * 0.006 * (0.2 + star.z)) % width;
        const y = (star.y * height + Math.sin(time * 0.0002 + star.x * 10) * 14) % height;
        ctx.globalAlpha = star.alpha * (0.45 + star.z * 0.55);
        ctx.fillStyle = star.z > 0.72 ? "#b8ecff" : "#ffffff";
        ctx.beginPath();
        ctx.arc(x, y, star.size * (0.7 + star.z), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(Math.sin(time * 0.00008) * 0.22 - 0.36);
      const galaxy = ctx.createLinearGradient(-width * 0.5, 0, width * 0.5, 0);
      galaxy.addColorStop(0, "rgba(86, 240, 214, 0)");
      galaxy.addColorStop(0.42, "rgba(86, 240, 214, 0.16)");
      galaxy.addColorStop(0.58, "rgba(143, 215, 255, 0.18)");
      galaxy.addColorStop(1, "rgba(141, 124, 255, 0)");
      ctx.fillStyle = galaxy;
      ctx.filter = "blur(18px)";
      ctx.fillRect(-width * 0.56, -34, width * 1.12, 68);
      ctx.restore();
      ctx.filter = "none";

      const screenNodes = nodes.map((node) => projectNode(node, width, height, time));
      nodesRef.current = screenNodes;

      for (const node of screenNodes) {
        const isHovered = hoveredNodeId === node.id;
        const isSelected = selectedNode?.id === node.id;
        const radius = node.radius * (isHovered ? 1.12 : 1) * (isSelected ? 1.18 : 1);

        drawGlow(ctx, node.screenX, node.screenY, radius, node.color);

        ctx.strokeStyle = isHovered || isSelected ? `${node.color}dd` : `${node.color}66`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(node.screenX, node.screenY, radius * 1.9, radius * 0.58, -0.35, 0, Math.PI * 2);
        ctx.stroke();

        const body = ctx.createRadialGradient(
          node.screenX - radius * 0.35,
          node.screenY - radius * 0.4,
          0,
          node.screenX,
          node.screenY,
          radius * 1.25
        );
        body.addColorStop(0, "#ffffff");
        body.addColorStop(0.18, node.color);
        body.addColorStop(1, "rgba(3, 5, 13, 0.2)");

        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(node.screenX, node.screenY, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (frame % 480 < 80) {
        const progress = (frame % 480) / 80;
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.38 * (1 - progress)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(width * (0.15 + progress * 0.32), height * 0.22);
        ctx.lineTo(width * (0.24 + progress * 0.32), height * 0.16);
        ctx.stroke();
      }

      animationId = requestAnimationFrame(draw);
    };

    resize();
    animationId = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [hoveredNodeId, nodes, selectedNode?.id, stars]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleMove = (event: PointerEvent) => {
      const found = nodesRef.current.find((node) => {
        const distance = Math.hypot(event.clientX - node.screenX, event.clientY - node.screenY);
        return distance <= node.radius * 1.8;
      });

      setHoveredNodeId(found?.id ?? null);
      canvas.style.cursor = found ? "pointer" : "default";
    };

    const handleClick = (event: PointerEvent) => {
      const found = nodesRef.current.find((node) => {
        const distance = Math.hypot(event.clientX - node.screenX, event.clientY - node.screenY);
        return distance <= node.radius * 1.8;
      });

      if (found) {
        setSelectedNode(found);
      }
    };

    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("click", handleClick);

    return () => {
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <section className="cosmic-explore" aria-label="宇宙探索">
      <canvas
        ref={canvasRef}
        className={selectedNode ? "cosmic-canvas is-revealing" : "cosmic-canvas"}
        aria-label="宇宙探索画布"
      />

      <div className="explore-hint">
        <p>点击一颗星球</p>
        <span>发现一段人生或一个愿望</span>
      </div>

      {selectedNode ? <RevealPanel node={selectedNode} onClose={() => setSelectedNode(null)} /> : null}
    </section>
  );
}
