import { useEffect, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { CanvasTexture, SRGBColorSpace } from "three";
import { SEVERITY_COLOUR, DIMENSION_LABELS, type ClubMetrics } from "@/lib/metrics";

/**
 * Interactive 3D scenes (React Three Fiber). Every shape is derived from ClubMetrics,
 * which is calculated from the live records store — nothing here is hardcoded.
 * Labels are native sprites (no DOM portals) and hover details are reported to the
 * parent through onHover, so the scenes stay light and unmount cleanly.
 * Loaded lazily by AnalyticsWorkbench so the 3D bundle never blocks first paint.
 */

const COL = { revenue: "#22966B", expenditure: "#1D3A59", liabilities: "#E9A23B", gold: "#D5A441" };
type V3 = [number, number, number];

function Stage({ children, camera, target = [0, 0, 0] }: { children: React.ReactNode; camera: V3; target?: V3 }) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: camera, fov: 38 }}
      gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: "low-power" }}
      aria-label="Interactive 3D chart. Drag to rotate, scroll to zoom, click a marker to select a club."
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[6, 10, 6]} intensity={1.1} />
      {children}
      <OrbitControls target={target} enablePan={false} minDistance={8} maxDistance={30} maxPolarAngle={Math.PI / 2.05} />
    </Canvas>
  );
}

/** Text label drawn to a canvas texture and shown as a sprite. First line is emphasised. */
function Label({ lines, position, highlight = false, size = 1 }: { lines: string[]; position: V3; highlight?: boolean; size?: number }) {
  const made = useMemo(() => {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d")!;
    const font = (w: number, s: number) => `${w} ${s}px "IBM Plex Sans", system-ui, sans-serif`;
    const sizes = lines.map((_, i) => (i === 0 ? 40 : 30));
    ctx.font = font(600, 40);
    const textW = Math.max(...lines.map((l, i) => { ctx.font = font(i === 0 ? 600 : 500, sizes[i]!); return ctx.measureText(l).width; }));
    const w = Math.ceil(textW) + 24;
    const h = sizes.reduce((a, s) => a + s + 8, 0) + 8;
    c.width = w;
    c.height = h;
    ctx.fillStyle = highlight ? COL.gold : "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 8);
    ctx.fill();
    ctx.fillStyle = "#142B45";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    let y = 8;
    lines.forEach((l, i) => {
      ctx.font = font(i === 0 ? 600 : 500, sizes[i]!);
      ctx.fillText(l, w / 2, y);
      y += sizes[i]! + 8;
    });
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return { tex, w, h };
  }, [lines.join("|"), highlight]);
  useEffect(() => () => made.tex.dispose(), [made]);
  const k = 0.0072 * size;
  return (
    <sprite position={position} scale={[made.w * k, made.h * k, 1]} renderOrder={10}>
      <spriteMaterial map={made.tex} transparent depthTest={false} />
    </sprite>
  );
}

function setCursor(pointer: boolean) {
  document.body.style.cursor = pointer ? "pointer" : "auto";
}

interface PickProps {
  metrics: ClubMetrics[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

/* ---------- A. Club financial comparison ---------- */
export function ClubColumns3D({ metrics, selectedId, onSelect, onHover }: PickProps) {
  const max = useMemo(() => Math.max(1, ...metrics.flatMap((m) => [m.revenue, m.expenditure, m.liabilities])), [metrics]);
  const cols = Math.ceil(Math.sqrt(metrics.length));
  const gap = 2.7;
  const h = (v: number) => Math.max(0.03, (v / max) * 3.4);

  return (
    <Stage camera={[12, 10, 14]}>
      <gridHelper args={[cols * gap + 2, cols + 1, "#C9D3DC", "#DDE4EA"]} />
      {metrics.map((m, i) => {
        const x = (i % cols) * gap - ((cols - 1) * gap) / 2;
        const z = Math.floor(i / cols) * gap - ((Math.ceil(metrics.length / cols) - 1) * gap) / 2;
        const sel = selectedId === m.clubId;
        return (
          <group
            key={m.clubId}
            position={[x, 0, z]}
            onClick={(e) => { e.stopPropagation(); onSelect(m.clubId); }}
            onPointerOver={(e) => { e.stopPropagation(); onHover(m.clubId); setCursor(true); }}
            onPointerOut={() => { onHover(null); setCursor(false); }}
          >
            {sel && (
              <mesh position={[0, 0.005, 0]}>
                <boxGeometry args={[2.25, 0.04, 2.25]} />
                <meshStandardMaterial color={COL.gold} />
              </mesh>
            )}
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[2.1, 0.08, 2.1]} />
              <meshStandardMaterial color={SEVERITY_COLOUR[m.severity]} opacity={sel ? 0.95 : 0.6} transparent />
            </mesh>
            {([[-0.65, m.revenue, COL.revenue], [0, m.expenditure, COL.expenditure], [0.65, m.liabilities, COL.liabilities]] as const).map(([dx, v, c]) => (
              <mesh key={c} position={[dx, h(v) / 2 + 0.08, 0]}>
                <boxGeometry args={[0.46, h(v), 0.46]} />
                <meshStandardMaterial color={c} roughness={0.5} />
              </mesh>
            ))}
            <Label lines={[m.short]} position={[0, 0.25, 1.4]} highlight={sel} size={1.1} />
          </group>
        );
      })}
    </Stage>
  );
}

/* ---------- B. Sustainability profile for one club ---------- */
export function DimensionRing3D({ metric }: { metric: ClubMetrics }) {
  const dims = Object.entries(metric.dims) as [keyof ClubMetrics["dims"], number][];
  const R = 3;
  const colour = (v: number) => (v >= 70 ? "#22966B" : v >= 50 ? "#E9A23B" : "#DC4545");
  return (
    <Stage camera={[8.5, 6, 9.5]} target={[0, 1.4, 0]}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[4.2, 4.2, 0.06, 48]} />
        <meshStandardMaterial color="#E7ECF1" />
      </mesh>
      <mesh position={[0, 0.7 * 3.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[R, 0.012, 8, 72]} />
        <meshBasicMaterial color={COL.gold} />
      </mesh>
      <Label lines={["Benchmark 70"]} position={[R + 1.9, 0.7 * 3.2, 0]} highlight size={0.9} />
      {dims.map(([k, v], i) => {
        const a = (i / dims.length) * Math.PI * 2;
        const hgt = Math.max(0.05, (v / 100) * 3.2);
        return (
          <group key={k} position={[Math.cos(a) * R, 0, Math.sin(a) * R]}>
            <mesh position={[0, hgt / 2 + 0.06, 0]}>
              <cylinderGeometry args={[0.45, 0.45, hgt, 24]} />
              <meshStandardMaterial color={colour(v)} roughness={0.5} />
            </mesh>
            <Label lines={[String(v), DIMENSION_LABELS[k]]} position={[0, hgt + 0.8, 0]} size={0.9} />
          </group>
        );
      })}
    </Stage>
  );
}

/* ---------- C. Risk landscape ---------- */
export function RiskLandscape3D({ metrics, selectedId, onSelect, onHover }: PickProps) {
  const maxObl = Math.max(1, ...metrics.map((m) => m.overdue + m.liabilities * 0.1));
  return (
    <Stage camera={[11, 8, 12]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#EEF2F5" />
      </mesh>
      <mesh position={[2.5, 0.01, 2.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, 5]} />
        <meshStandardMaterial color="#DC4545" transparent opacity={0.1} />
      </mesh>
      <gridHelper args={[10, 10, "#C9D3DC", "#DDE4EA"]} position={[0, 0.02, 0]} />
      <Label lines={["Financial risk →"]} position={[6.2, 0.1, 0]} size={1.1} />
      <Label lines={["Compliance risk →"]} position={[0, 0.1, 6.3]} size={1.1} />
      <Label lines={["↑ Outstanding obligations"]} position={[-5, 4.6, -5]} size={1.1} />
      {metrics.map((m) => {
        const x = (m.financialRisk / 100) * 10 - 5;
        const z = (m.complianceRisk / 100) * 10 - 5;
        const y = 0.35 + ((m.overdue + m.liabilities * 0.1) / maxObl) * 3.6;
        const r = 0.11 + Math.min(m.irregularities, 8) * 0.02;
        const sel = selectedId === m.clubId;
        return (
          <group key={m.clubId} position={[x, 0, z]}>
            <mesh position={[0, y / 2, 0]}>
              <cylinderGeometry args={[0.015, 0.015, y, 6]} />
              <meshBasicMaterial color="#9AA8B6" />
            </mesh>
            <mesh
              position={[0, y, 0]}
              scale={sel ? 1.35 : 1}
              onClick={(e) => { e.stopPropagation(); onSelect(m.clubId); }}
              onPointerOver={(e) => { e.stopPropagation(); onHover(m.clubId); setCursor(true); }}
              onPointerOut={() => { onHover(null); setCursor(false); }}
            >
              <sphereGeometry args={[r, 20, 20]} />
              <meshStandardMaterial color={SEVERITY_COLOUR[m.severity]} emissive={sel ? COL.gold : "#000000"} emissiveIntensity={sel ? 0.6 : 0} />
            </mesh>
            <Label lines={[m.short]} position={[0, y + r + 0.3, 0]} highlight={sel} size={0.95} />
          </group>
        );
      })}
    </Stage>
  );
}
