import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { motionLevel, useStore } from "../state/store";

const Scene3D = lazy(() => import("./Scene3D"));

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

let webgl: boolean | null = null;
function hasWebGL() {
  if (webgl == null) {
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

let introPlayed = false;

/** The floating 3D scene, lazily loaded. Nothing shows if WebGL is missing or 3D is off. */
export function Hero3D({ compact = false }: { compact?: boolean }) {
  const { settings } = useStore();
  const [ready, setReady] = useState(false);
  const [intro] = useState(() => !introPlayed);
  useEffect(() => {
    introPlayed = true;
    const id = requestAnimationFrame(() => setReady(hasWebGL()));
    return () => cancelAnimationFrame(id);
  }, []);
  const level = motionLevel(settings);
  if (!ready || !settings.scene3d || level === "off") return null;
  return (
    <Boundary>
      <Suspense fallback={null}>
        <Scene3D intro={intro} still={level !== "full"} compact={compact} />
      </Suspense>
    </Boundary>
  );
}
