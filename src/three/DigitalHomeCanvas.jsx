import React, { Component, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import HouseScene from "./HouseScene";

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onFallback?.();
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function DigitalHomeCanvas({
  progressRef,
  device,
  viewMode = "3p",
  onSelectSkill,
  activeSkill,
  onOpenProject,
  onOpenCertificate,
  onReady,
  onFallback,
  onAutoDowngrade,
}) {
  const [dpr, setDpr] = useState(device.dpr[1]);
  const [tabActive, setTabActive] = useState(true);

  useEffect(() => {
    setDpr(device.dpr[1]);
  }, [device.dpr]);

  useEffect(() => {
    const onVis = () => setTabActive(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div className="dh-canvas-layer" aria-hidden="true">
      <WebGLErrorBoundary onFallback={onFallback}>
        <Canvas
          shadows={device.shadowsEnabled}
          dpr={dpr}
          frameloop={tabActive ? "always" : "demand"}
          camera={{ position: [3.6, 2.25, 16.4], fov: device.fov, near: 0.1, far: 150 }}
          gl={{
            antialias: !device.lowEnd,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
            stencil: false,
          }}
          onCreated={({ gl }) => {
            // Static baked shadows on High tier (never re-rendered every frame!)
            if (device.shadowsEnabled) {
              gl.shadowMap.autoUpdate = false;
              gl.shadowMap.needsUpdate = true;
            }
            const canvas = gl.domElement;
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              onFallback?.();
            });
          }}
        >
          <PerformanceMonitor
            onDecline={() => {
              setDpr((prev) => {
                const next = Math.max(device.dpr[0], Number((prev - 0.15).toFixed(2)));
                if (next <= device.dpr[0] && device.tier === "high") {
                  onAutoDowngrade?.();
                }
                return next;
              });
            }}
            onIncline={() =>
              setDpr((prev) => Math.min(device.dpr[1], Number((prev + 0.1).toFixed(2))))
            }
          />
          <HouseScene
            progressRef={progressRef}
            device={device}
            viewMode={viewMode}
            onSelectSkill={onSelectSkill}
            activeSkill={activeSkill}
            onOpenProject={onOpenProject}
            onOpenCertificate={onOpenCertificate}
            onReady={onReady}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
