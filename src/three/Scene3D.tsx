/*
  The 3D hero: a chrome fishing hook baited with a scam text, surrounded by
  the other kinds of bait Unbait checks (an e-mail, a link, a QR code, a
  missed call), each stamped with a verdict. Every texture is drawn on a 2D
  canvas, so nothing is downloaded. Lazy-loaded, still when motion is reduced,
  hidden from screen readers.
*/
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";

type Verdict = "SCAM" | "CAREFUL" | "LOOKS OK";
const STAMP: Record<Verdict, string> = { SCAM: "#c8102e", CAREFUL: "#a15c00", "LOOKS OK": "#17734a" };

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    const t = line ? `${line} ${w}` : w;
    if (g.measureText(t).width > max && line) {
      out.push(line);
      line = w;
    } else line = t;
  }
  if (line) out.push(line);
  return out;
}

function stamp(g: CanvasRenderingContext2D, v: Verdict, x: number, y: number, rot: number, scale = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(scale, scale);
  g.globalAlpha = 0.92;
  g.strokeStyle = STAMP[v];
  g.fillStyle = STAMP[v];
  g.lineWidth = 7;
  const w = v === "LOOKS OK" ? 300 : v === "CAREFUL" ? 290 : 220;
  roundRect(g, -w / 2, -46, w, 84, 10);
  g.stroke();
  g.font = "900 52px 'Bricolage Grotesque Variable', system-ui, sans-serif";
  g.textAlign = "center";
  g.fillText(v, 0, 14);
  g.restore();
}

function tex(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w = 640, h = 420) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A chat bubble card: sender, message, verdict stamp. */
function bubbleTexture(from: string, body: string, v: Verdict) {
  return tex((g, w, h) => {
    g.fillStyle = "#ffffff";
    roundRect(g, 0, 0, w, h, 46);
    g.fill();
    g.fillStyle = "#e4e4fb";
    roundRect(g, 0, 0, w, 92, 46);
    g.fill();
    g.fillRect(0, 50, w, 42);
    g.fillStyle = "#3d3bbf";
    g.beginPath();
    g.arc(56, 46, 24, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#14213d";
    g.font = "700 30px system-ui, sans-serif";
    g.fillText(from, 96, 57);
    g.font = "400 31px system-ui, sans-serif";
    g.fillStyle = "#14213d";
    wrap(g, body, w - 80)
      .slice(0, 5)
      .forEach((l, i) => g.fillText(l, 40, 150 + i * 44));
    stamp(g, v, w - 170, h - 80, -0.18, 0.85);
  });
}

function emailTexture() {
  return tex((g, w, h) => {
    g.fillStyle = "#fbfbf8";
    g.fillRect(0, 0, w, h);
    // Envelope flap
    g.fillStyle = "#e9ecf3";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(w / 2, 150);
    g.lineTo(w, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = "#cfd5e3";
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = "#14213d";
    g.font = "700 28px system-ui, sans-serif";
    g.fillText("From: PayPal Service", 36, 200);
    g.fillStyle = "#c8102e";
    g.font = "500 25px ui-monospace, monospace";
    g.fillText("service@paypa1-resolve.com", 36, 240);
    g.fillStyle = "#4a5574";
    g.font = "400 26px system-ui, sans-serif";
    g.fillText("Your account has been limited.", 36, 290);
    g.fillText("Verify within 24 hours…", 36, 326);
    stamp(g, "SCAM", w - 150, h - 64, 0.14, 0.75);
  }, 640, 420);
}

function linkTexture() {
  return tex((g, w, h) => {
    g.fillStyle = "#ffffff";
    roundRect(g, 0, 0, w, h, h / 2);
    g.fill();
    g.fillStyle = "#fde8eb";
    g.beginPath();
    g.arc(h / 2, h / 2, h / 2 - 18, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#c8102e";
    g.lineWidth = 10;
    g.beginPath();
    g.arc(h / 2 - 10, h / 2, 22, Math.PI * 0.25, Math.PI * 1.75);
    g.stroke();
    g.beginPath();
    g.arc(h / 2 + 12, h / 2, 22, Math.PI * 1.25, Math.PI * 0.75);
    g.stroke();
    g.fillStyle = "#14213d";
    g.font = "600 40px ui-monospace, monospace";
    g.fillText("usps.com-track.top", h + 6, h / 2 + 14);
  }, 760, 150);
}

function qrTexture() {
  return tex((g, w) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, w, w);
    const n = 25;
    const s = (w - 60) / n;
    let x = 77;
    const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
    g.fillStyle = "#14213d";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (rnd() > 0.52) g.fillRect(30 + i * s, 30 + j * s, s, s);
    const finder = (cx: number, cy: number) => {
      g.fillStyle = "#ffffff";
      g.fillRect(cx - s, cy - s, 9 * s, 9 * s);
      g.fillStyle = "#14213d";
      g.fillRect(cx, cy, 7 * s, 7 * s);
      g.fillStyle = "#ffffff";
      g.fillRect(cx + s, cy + s, 5 * s, 5 * s);
      g.fillStyle = "#14213d";
      g.fillRect(cx + 2 * s, cy + 2 * s, 3 * s, 3 * s);
    };
    finder(30, 30);
    finder(30 + (n - 7) * s, 30);
    finder(30, 30 + (n - 7) * s);
    stamp(g, "CAREFUL", w / 2 + 40, w - 90, -0.12, 0.8);
  }, 420, 420);
}

/** Chrome J-hook with a barb, made from a tube along a curve. */
function hookCurve() {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector3(0, 1.6 - i * 0.14, 0));
  for (let i = 1; i <= 20; i++) {
    const a = Math.PI + (i / 20) * Math.PI;
    pts.push(new THREE.Vector3(0.42 + Math.cos(a) * 0.42, -0.08 + Math.sin(a) * 0.42 - 0.0, 0));
  }
  for (let i = 1; i <= 6; i++) pts.push(new THREE.Vector3(0.84 - i * 0.012, -0.08 + i * 0.09, 0));
  return new THREE.CatmullRomCurve3(pts);
}

function Hook({ still }: { still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const geo = useMemo(() => new THREE.TubeGeometry(hookCurve(), 140, 0.045, 14, false), []);
  const barb = useMemo(() => new THREE.ConeGeometry(0.06, 0.24, 12), []);
  const chrome = useMemo(() => new THREE.MeshStandardMaterial({ color: "#dfe4ee", metalness: 1, roughness: 0.18 }), []);
  const line = useMemo(() => new THREE.MeshBasicMaterial({ color: "#8f97ad", transparent: true, opacity: 0.8 }), []);
  const bait = useMemo(() => bubbleTexture("+1 (213) 555-0148", "Your account is locked. Verify now or it will be closed: bank-secure-login.top", "SCAM"), []);
  useFrame(({ clock }) => {
    if (!ref.current || still) return;
    const t = clock.elapsedTime;
    ref.current.rotation.z = Math.sin(t * 0.9) * 0.06;
    ref.current.rotation.y = Math.sin(t * 0.45) * 0.35;
  });
  return (
    <group ref={ref} position={[0.2, 2.6, 0.6]}>
      {/* line up to the top of the frame */}
      <mesh material={line} position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 5, 6]} />
      </mesh>
      <group position={[0, -1.6, 0]}>
        <mesh geometry={geo} material={chrome} />
        <mesh material={chrome} position={[0, 1.66, 0]}>
          <torusGeometry args={[0.1, 0.03, 10, 24]} />
        </mesh>
        <mesh geometry={barb} material={chrome} position={[0.79, 0.43, 0]} rotation={[0, 0, 0.15]} />
        {/* the bait: a scam text pierced by the hook */}
        <group position={[0.42, -0.95, -0.05]} rotation={[0, 0, -0.08]}>
          <Card texture={bait} w={2.3} h={1.5} />
        </group>
      </group>
    </group>
  );
}

function Card({ texture, w, h, depth = 0.03 }: { texture: THREE.Texture; w: number; h: number; depth?: number }) {
  const mats = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: "#e4e7f0", roughness: 0.8 });
    const face = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.6, transparent: true });
    const back = new THREE.MeshStandardMaterial({ color: "#f1f2f6", roughness: 0.9 });
    return [edge, edge, edge, edge, face, back];
  }, [texture]);
  return (
    <mesh material={mats}>
      <boxGeometry args={[w, h, depth]} />
    </mesh>
  );
}

/** Red-and-white fishing float. */
function Bobber() {
  const red = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d7263d", roughness: 0.35, metalness: 0.1 }), []);
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f6f6f2", roughness: 0.4 }), []);
  return (
    <group rotation={[0.2, 0, 0.35]}>
      <mesh material={red}>
        <sphereGeometry args={[0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh material={white}>
        <sphereGeometry args={[0.42, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      <mesh material={white} position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.35, 10]} />
      </mesh>
      <mesh material={red} position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.2, 10]} />
      </mesh>
    </group>
  );
}

/** Flies a child in from deep space to its place, once. */
function Arrive({ to, delay, intro, children }: { to: [number, number, number]; delay: number; intro: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const t = useRef(intro ? -delay : 1);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g || t.current >= 1) return;
    t.current = Math.min(1, t.current + dt / 1.3);
    const p = Math.max(0, t.current);
    const e = 1 - Math.pow(1 - p, 4);
    g.position.set(to[0] * e, to[1] * e - (1 - e) * 1.2, to[2] - (1 - e) * 12);
    g.scale.setScalar(0.25 + 0.75 * e);
    g.rotation.y = (1 - e) * 2.2;
  });
  return (
    <group ref={ref} position={intro ? [0, -1.2, to[2] - 12] : to} scale={intro ? 0.25 : 1}>
      {children}
    </group>
  );
}

/** Gentle bob and sway. */
function Float({ speed = 1, rot = 1, lift = 1, seed = 0, children }: { speed?: number; rot?: number; lift?: number; seed?: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const offset = seed * 137.5;
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g || !speed) return;
    const t = offset + clock.elapsedTime * speed;
    g.rotation.x = (Math.cos(t / 4) / 8) * rot;
    g.rotation.y = (Math.sin(t / 4) / 8) * rot;
    g.rotation.z = (Math.sin(t / 4) / 20) * rot;
    g.position.y = (Math.sin(t / 4) / 9) * lift;
  });
  return <group ref={ref}>{children}</group>;
}

function Parallax({ strength }: { strength: number }) {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * strength - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * strength * 0.6 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function Scene3D({ intro = false, still = false, compact = false }: { intro?: boolean; still?: boolean; compact?: boolean }) {
  const email = useMemo(() => emailTexture(), []);
  const link = useMemo(() => linkTexture(), []);
  const qr = useMemo(() => qrTexture(), []);
  const call = useMemo(() => bubbleTexture("Missed call", "+222 45 12 34 56 rang once at 3:12 am. Don't call back: one-ring scam.", "SCAM"), []);
  const ok = useMemo(() => bubbleTexture("HDFC Bank", "482910 is your OTP for Rs 1,250 at Swiggy. Do not share this OTP with anyone.", "LOOKS OK"), []);
  const s = still ? 0 : 1;
  const items: Array<{ key: string; pos: [number, number, number]; rot: [number, number, number]; node: ReactNode }> = [
    { key: "email", pos: [-3.1, 0.9, -0.8], rot: [0.06, 0.45, -0.07], node: <Card texture={email} w={2.2} h={1.45} /> },
    { key: "ok", pos: [3.3, 1.15, -1.3], rot: [0.05, -0.5, 0.08], node: <Card texture={ok} w={2.2} h={1.45} /> },
    { key: "qr", pos: [-2.2, -1.7, -0.2], rot: [0.12, 0.35, 0.1], node: <Card texture={qr} w={1.25} h={1.25} /> },
    { key: "call", pos: [2.9, -1.55, -0.6], rot: [-0.08, -0.38, -0.05], node: <Card texture={call} w={2.1} h={1.38} /> },
    { key: "link", pos: [-0.6, -2.55, 0.9], rot: [0.1, 0.1, 0.03], node: <Card texture={link} w={2.4} h={0.47} depth={0.06} /> },
    { key: "bobber", pos: [-1.65, 2.05, 0.9], rot: [0, 0, 0], node: <Bobber /> },
  ];
  return (
    <Canvas
      className="scene3d"
      dpr={[1, 1.75]}
      frameloop={still ? "demand" : "always"}
      camera={{ position: [0, 0, compact ? 8.6 : 9.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 5, 6]} intensity={1.7} />
      <directionalLight position={[-5, -2, 3]} intensity={0.6} color="#a9a8ff" />
      <pointLight position={[0, 1, 4]} intensity={7} distance={12} color="#fff1d6" />
      <Arrive to={[0, 0, 0]} delay={0} intro={intro && !still}>
        <Hook still={still} />
      </Arrive>
      {items.map((it, i) => (
        <Float key={it.key} seed={i} speed={s * (1.1 + i * 0.13)} rot={s * 0.4} lift={s * 0.7}>
          <Arrive to={it.pos} delay={0.12 + i * 0.08} intro={intro && !still}>
            <group rotation={it.rot}>{it.node}</group>
          </Arrive>
        </Float>
      ))}
      {!still && <Parallax strength={0.55} />}
    </Canvas>
  );
}
