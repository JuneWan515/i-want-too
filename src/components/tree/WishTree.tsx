"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { OrbitControls } from "@react-three/drei";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import {
  type CosmicMode,
  type CosmicNodeData,
  type DreamBucket,
  lifeVersions,
  modeCopy,
  wishNodes,
} from "@/lib/iwt-data";

type PlacedNode = CosmicNodeData & {
  color: string;
  orbit: number;
  position: THREE.Vector3;
  phase: number;
  radius: number;
  speed: number;
};

interface CosmicContextValue {
  mode: CosmicMode;
  selectedNode: PlacedNode | null;
  burst: { id: number; origin: THREE.Vector3; color: string } | null;
  selectNode: (node: PlacedNode) => void;
}

const CosmicContext = createContext<CosmicContextValue | null>(null);

function useCosmic() {
  const value = useContext(CosmicContext);
  if (!value) {
    throw new Error("CosmicContext is missing");
  }
  return value;
}

function createSoftParticleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.Texture();

  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.25, "rgba(180,235,255,0.8)");
  gradient.addColorStop(0.6, "rgba(94,240,216,0.24)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function mulberry32(seed: number) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function DepthParticleField() {
  const texture = useMemo(createSoftParticleTexture, []);
  const isMobile = typeof navigator !== "undefined" && /iPhone|iPad|Android/i.test(navigator.userAgent);
  const count = isMobile ? 12000 : 36000;

  const { positions, colors } = useMemo(() => {
    const rng = mulberry32(20260612);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#7fcfff"),
      new THREE.Color("#57f0d5"),
      new THREE.Color("#7c78ff"),
      new THREE.Color("#ffffff"),
    ];

    for (let i = 0; i < count; i += 1) {
      const radius = 18 + rng() * 84;
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(rng() * 2 - 1);
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      pos[i * 3 + 1] = Math.cos(phi) * radius * 0.52 + (rng() - 0.5) * 10;
      pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;

      const color = palette[Math.floor(rng() * palette.length)].clone();
      const dim = 0.18 + rng() * 0.42;
      col[i * 3] = color.r * dim;
      col[i * 3 + 1] = color.g * dim;
      col[i * 3 + 2] = color.b * dim;
    }

    return { positions: pos, colors: col };
  }, [count]);

  const ref = useRef<THREE.Points>(null);

  useFrame((_state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.006;
    ref.current.rotation.x = Math.sin(_state.clock.elapsedTime * 0.05) * 0.025;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={0.035}
        vertexColors
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function GalaxyLayer() {
  const texture = useMemo(createSoftParticleTexture, []);
  const count = 6500;
  const positions = useMemo(() => {
    const rng = mulberry32(118);
    const pos = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      const arm = i % 3;
      const t = rng() * Math.PI * 2.5 + arm * 2.1;
      const radius = 1.4 + rng() * 8.8;
      const turbulence = (rng() - 0.5) * 1.8;
      pos[i * 3] = Math.cos(t) * radius + turbulence;
      pos[i * 3 + 1] = (rng() - 0.5) * 1.2 + Math.sin(t * 0.7) * 0.25;
      pos[i * 3 + 2] = Math.sin(t) * radius * 0.72 + (rng() - 0.5) * 1.4;
    }

    return pos;
  }, []);

  const ref = useRef<THREE.Points>(null);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.018;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.08;
  });

  return (
    <points ref={ref} rotation={[0.22, 0, -0.08]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={0.07}
        color="#78d8ff"
        transparent
        opacity={0.28}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function NearFieldGlow() {
  const texture = useMemo(createSoftParticleTexture, []);
  const count = 170;
  const positions = useMemo(() => {
    const rng = mulberry32(233);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (rng() - 0.5) * 13;
      pos[i * 3 + 1] = (rng() - 0.5) * 7;
      pos[i * 3 + 2] = 1.2 + rng() * 6;
    }
    return pos;
  }, []);

  const ref = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.x = Math.sin(state.clock.elapsedTime * 0.08) * 0.18;
    ref.current.position.y = Math.cos(state.clock.elapsedTime * 0.06) * 0.12;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={0.38}
        color="#d9f5ff"
        transparent
        opacity={0.12}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function MeteorLayer() {
  const ref = useRef<THREE.LineSegments>(null);
  const materialRef = useRef<THREE.LineBasicMaterial>(null);
  const resetAt = useRef(0);

  useFrame((state) => {
    if (!ref.current || !materialRef.current) return;
    const elapsed = state.clock.elapsedTime;
    if (elapsed > resetAt.current) {
      resetAt.current = elapsed + 18 + Math.random() * 18;
      ref.current.position.set(-7 + Math.random() * 5, 3 + Math.random() * 2, -5 - Math.random() * 5);
      ref.current.visible = true;
    }

    if (!ref.current.visible) return;
    ref.current.position.x += 0.16;
    ref.current.position.y -= 0.045;
    materialRef.current.opacity = Math.max(0, 1 - Math.abs(resetAt.current - elapsed - 16) / 2);
    if (ref.current.position.x > 8) {
      ref.current.visible = false;
    }
  });

  const geometry = useMemo(() => {
    const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(1.8, 0.55, 0)];
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  return (
    <lineSegments ref={ref} geometry={geometry} visible={false}>
      <lineBasicMaterial ref={materialRef} color="#c7fbff" transparent opacity={0} />
    </lineSegments>
  );
}

function buildNodes(mode: CosmicMode): PlacedNode[] {
  const source = mode === "life" ? lifeVersions : wishNodes;
  const colors = ["#8fd7ff", "#56f0d6", "#8d7cff", "#ffffff", "#f6d88f"];
  const rng = mulberry32(mode === "life" ? 42027 : 88041);

  return Array.from({ length: mode === "life" ? 28 : 34 }, (_, index) => {
    const data = source[index % source.length];
    const lane = index % 7;
    const depth = -5.5 + (index % 5) * 1.8 + (rng() - 0.5) * 1.2;
    const x = Math.cos(index * 1.48) * (2.3 + lane * 0.28) + (rng() - 0.5) * 1.4;
    const y = Math.sin(index * 0.82) * 1.75 + (rng() - 0.5) * 1.2;

    return {
      ...data,
      color: colors[index % colors.length],
      orbit: 0.12 + rng() * 0.34,
      phase: rng() * Math.PI * 2,
      position: new THREE.Vector3(x, y, depth),
      radius: 0.12 + rng() * 0.08,
      speed: 0.08 + rng() * 0.08,
    };
  });
}

function CosmicNode({ node }: { node: PlacedNode }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { selectNode, selectedNode } = useCosmic();
  const isSelected = selectedNode?.id === node.id;

  useFrame((state) => {
    if (!groupRef.current || !coreRef.current || !glowRef.current) return;
    const time = state.clock.elapsedTime;
    groupRef.current.position.x = node.position.x + Math.sin(time * node.speed + node.phase) * node.orbit;
    groupRef.current.position.y = node.position.y + Math.cos(time * node.speed * 0.85 + node.phase) * node.orbit * 0.7;
    groupRef.current.rotation.y += 0.004;

    const pulse = 1 + Math.sin(time * 1.1 + node.phase) * 0.055;
    const target = hovered ? 1.08 : isSelected ? 0.35 : pulse;
    coreRef.current.scale.setScalar(target);
    glowRef.current.scale.setScalar((hovered ? 2.35 : 1.75) * pulse);
  });

  return (
    <group
      ref={groupRef}
      position={node.position}
      onClick={(event) => {
        event.stopPropagation();
        if (selectedNode && selectedNode.id !== node.id) return;
        selectNode(node);
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <mesh ref={glowRef}>
        <sphereGeometry args={[node.radius * 1.9, 24, 24]} />
        <meshBasicMaterial
          color={node.color}
          transparent
          opacity={hovered ? 0.24 : 0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={coreRef}>
        <sphereGeometry args={[node.radius, 32, 32]} />
        <meshBasicMaterial color={node.color} transparent opacity={isSelected ? 0.15 : 0.9} />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0, node.phase]}>
        <torusGeometry args={[node.radius * 1.85, 0.004, 8, 44]} />
        <meshBasicMaterial
          color={node.color}
          transparent
          opacity={hovered ? 0.48 : 0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function CosmicNodeField() {
  const { mode } = useCosmic();
  const nodes = useMemo(() => buildNodes(mode), [mode]);

  return (
    <group>
      {nodes.map((node) => (
        <CosmicNode key={`${mode}-${node.id}-${node.phase}`} node={node} />
      ))}
    </group>
  );
}

function BurstParticles() {
  const { burst } = useCosmic();
  const texture = useMemo(createSoftParticleTexture, []);
  const groupRef = useRef<THREE.Points>(null);
  const startedAt = useRef(0);
  const progressRef = useRef(0);
  const velocities = useMemo(() => {
    const rng = mulberry32(764);
    return Array.from({ length: 520 }, () => {
      const v = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();
      return v.multiplyScalar(0.7 + rng() * 1.9);
    });
  }, []);
  const positions = useMemo(() => new Float32Array(velocities.length * 3), [velocities.length]);

  useFrame((_state, delta) => {
    if (!burst || !groupRef.current) return;
    if (startedAt.current !== burst.id) {
      startedAt.current = burst.id;
      progressRef.current = 0;
      positions.fill(0);
    }

    progressRef.current = Math.min(progressRef.current + delta / 0.85, 1);
    const elapsed = progressRef.current;
    const pos = groupRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < velocities.length; i += 1) {
      pos[i * 3] = velocities[i].x * elapsed;
      pos[i * 3 + 1] = velocities[i].y * elapsed;
      pos[i * 3 + 2] = velocities[i].z * elapsed;
    }
    groupRef.current.geometry.attributes.position.needsUpdate = true;
    (groupRef.current.material as THREE.PointsMaterial).opacity = Math.max(0, 0.85 - elapsed * 0.85);
  });

  if (!burst) return null;

  return (
    <points ref={groupRef} position={burst.origin}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        color={burst.color}
        size={0.065}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function CameraRig() {
  const { selectedNode } = useCosmic();
  const { camera } = useThree();
  const home = useMemo(() => new THREE.Vector3(0, 0.3, 8.2), []);
  const reveal = useMemo(() => new THREE.Vector3(0, 0.15, 6.5), []);

  useFrame(() => {
    camera.position.lerp(selectedNode ? reveal : home, 0.035);
    camera.lookAt(0, 0, -2.6);
  });

  return null;
}

function SceneContent() {
  return (
    <>
      <color attach="background" args={["#03050d"]} />
      <fog attach="fog" args={["#03050d", 8, 34]} />
      <ambientLight intensity={0.16} />
      <pointLight position={[0, 2, 4]} intensity={0.7} color="#8fd7ff" />
      <DepthParticleField />
      <GalaxyLayer />
      <NearFieldGlow />
      <MeteorLayer />
      <CosmicNodeField />
      <BurstParticles />
      <CameraRig />
      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        maxDistance={11}
        minDistance={4.8}
        enableZoom
        zoomSpeed={0.4}
        autoRotate
        autoRotateSpeed={0.12}
      />
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.08} luminanceSmoothing={0.86} intensity={1.12} mipmapBlur />
      </EffectComposer>
    </>
  );
}

function RevealOverlay({
  node,
  onRestart,
  onSeed,
  onCollectLife,
}: {
  node: PlacedNode;
  onRestart: () => void;
  onSeed: (bucket: DreamBucket) => void;
  onCollectLife: () => void;
}) {
  const [choosing, setChoosing] = useState(false);
  const [copied, setCopied] = useState(false);
  const isWish = node.type === "wish";
  const copyWishCode = async () => {
    if (!isWish) return;
    try {
      await navigator.clipboard.writeText(node.code);
    } catch {
      const input = document.createElement("textarea");
      input.value = node.code;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="reveal-layer" role="dialog" aria-label={isWish ? "愿望节点" : "人生节点"}>
      <p className="node-type">{isWish ? "穿越未来" : "平行世界"}</p>
      <h1 className="reveal-title">{isWish ? node.wish : `${node.region}｜${node.job}`}</h1>
      <p className="reveal-subtitle">
        {isWish ? node.source : node.thought}
      </p>
      {isWish ? (
        <button type="button" className="reveal-note reveal-code" onClick={copyWishCode}>
          寻找灵魂共鸣之人的暗号 · {copied ? "已复制暗号" : node.code}
        </button>
      ) : (
        <p className="reveal-note">{node.futureLine} · 发布于 {node.publishedAt}</p>
      )}
      <div className="reveal-actions">
        {isWish && !choosing ? (
          <button type="button" className="ghost-button primary action-want" onClick={() => setChoosing(true)}>
            我也想
          </button>
        ) : null}
        {isWish && choosing ? (
          <>
            <button type="button" className="ghost-button primary action-soon" onClick={() => onSeed("soon")}>
              放入近期
            </button>
            <button type="button" className="ghost-button action-later" onClick={() => onSeed("later")}>
              放入远方
            </button>
          </>
        ) : null}
        {!isWish ? (
          <button type="button" className="ghost-button primary action-want" onClick={onCollectLife}>
            我也想
          </button>
        ) : null}
        <button type="button" className="ghost-button action-restart" onClick={onRestart}>
          重启人生
        </button>
        <button type="button" className="ghost-button action-report">
          举报
        </button>
      </div>
    </div>
  );
}

function PocketFlightOverlay({
  label,
  onDone,
}: {
  label: string;
  onDone: () => void;
}) {
  return (
    <div
      className="seed-flight"
      onAnimationEnd={onDone}
      aria-live="polite"
    >
      <span>{label}</span>
    </div>
  );
}

export function WishTree() {
  const [mode, setMode] = useState<CosmicMode>("life");
  const [selectedNode, setSelectedNode] = useState<PlacedNode | null>(null);
  const [burst, setBurst] = useState<CosmicContextValue["burst"]>(null);
  const [pocketFlightLabel, setPocketFlightLabel] = useState<string | null>(null);
  const [pocketFlash, setPocketFlash] = useState(0);

  const selectNode = useCallback((node: PlacedNode) => {
    setSelectedNode(node);
    setBurst({ id: Date.now(), origin: node.position.clone(), color: node.color });
  }, []);

  const restart = useCallback(() => {
    setSelectedNode(null);
    setBurst(null);
  }, []);

  const sendSeed = useCallback((bucket: DreamBucket) => {
    setPocketFlightLabel(bucket === "soon" ? "不久后见。" : "总有一天。");
    setPocketFlash((value) => value + 1);
    window.setTimeout(() => {
      setSelectedNode(null);
      setBurst(null);
    }, 740);
  }, []);

  const collectLife = useCallback(() => {
    if (!selectedNode || selectedNode.type !== "life") return;
    const key = "iwt-other-me-ids";
    const current = JSON.parse(window.localStorage.getItem(key) ?? "[]") as string[];
    const next = Array.from(new Set([selectedNode.id, ...current]));
    window.localStorage.setItem(key, JSON.stringify(next));
    setPocketFlightLabel("已收入另一个我");
    setPocketFlash((value) => value + 1);
    window.setTimeout(() => {
      setSelectedNode(null);
      setBurst(null);
    }, 740);
  }, [selectedNode]);

  const contextValue = useMemo(
    () => ({ mode, selectedNode, burst, selectNode }),
    [mode, selectedNode, burst, selectNode],
  );

  return (
    <CosmicContext.Provider value={contextValue}>
      <section className={`cosmic-explore ${selectedNode ? "is-revealing" : ""}`} aria-label="宇宙探索">
        <div className="cosmic-mode-switch" aria-label="探索模式">
          <button
            type="button"
            className={`mode-life ${mode === "life" ? "active" : ""}`}
            onClick={() => {
              restart();
              setMode("life");
            }}
          >
            平行世界
          </button>
          <button
            type="button"
            className={`mode-wish ${mode === "wish" ? "active" : ""}`}
            onClick={() => {
              restart();
              setMode("wish");
            }}
          >
            穿越未来
          </button>
        </div>

        <Canvas
          className="cosmic-canvas"
          camera={{ position: [0, 0.3, 8.2], fov: 54, near: 0.1, far: 120 }}
          dpr={typeof window !== "undefined" && window.innerWidth < 760 ? 1 : [1, 1.6]}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          onDoubleClick={restart}
        >
          <SceneContent />
        </Canvas>

        <div className="explore-hint">
          {modeCopy[mode].hint.split("\n").map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>

        {selectedNode ? (
          <RevealOverlay
            node={selectedNode}
            onRestart={restart}
            onSeed={sendSeed}
            onCollectLife={collectLife}
          />
        ) : null}

        {pocketFlightLabel ? (
          <PocketFlightOverlay label={pocketFlightLabel} onDone={() => setPocketFlightLabel(null)} />
        ) : null}

        {pocketFlash > 0 ? (
          <>
            <div key={`dot-${pocketFlash}`} className="pocket-flash" />
            <div key={`frame-${pocketFlash}`} className="pocket-frame-flash" />
          </>
        ) : null}
      </section>
    </CosmicContext.Provider>
  );
}
