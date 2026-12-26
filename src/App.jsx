import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { detectWebGLSupport } from "./three/utils/deviceTier";

const DigitalHomeApp = lazy(() => import("./components/home/DigitalHomeApp"));
const ClassicPortfolio = lazy(() => import("./components/ClassicPortfolio"));

/**
 * Root switcher:
 * - Launches visitors directly inside Suriya's 3D Digital Home when WebGL is available.
 * - Offers instant Skip 3D / Classic 2D View switching with session persistence.
 */
export default function App() {
  const [webglSupported] = useState(() => detectWebGLSupport());
  const [mode, setMode] = useState(() => {
    if (!detectWebGLSupport()) return "classic";
    const saved = window.localStorage.getItem("portfolio_view_mode");
    return saved === "classic" ? "classic" : "3d";
  });

  useEffect(() => {
    // Ensure clean top scroll & remove leftover classic cursor hiding while inside 3D Home
    if (mode === "3d") {
      document.body.className = "dh-body-mode";
    }
    window.scrollTo(0, 0);
  }, [mode]);

  const switchToClassic = useCallback(() => {
    window.localStorage.setItem("portfolio_view_mode", "classic");
    setMode("classic");
  }, []);

  const switchTo3D = useCallback(() => {
    window.localStorage.setItem("portfolio_view_mode", "3d");
    setMode("3d");
  }, []);

  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#090d13",
            color: "#d4af7a",
            fontFamily: "JetBrains Mono, monospace",
            letterSpacing: "0.2em",
            fontSize: "0.78rem",
          }}
        >
          LOADING SURIYA&apos;S DIGITAL HOME...
        </div>
      }
    >
      {mode === "3d" && webglSupported ? (
        <DigitalHomeApp onSwitchToClassic={switchToClassic} />
      ) : (
        <ClassicPortfolio onEnter3D={switchTo3D} canEnter3D={webglSupported} />
      )}
    </Suspense>
  );
}
