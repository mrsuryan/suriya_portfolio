import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

import CameraController from "./CameraController";
import SunsetSkyDome from "./effects/SunsetSkyDome";
import HouseShell from "./architecture/HouseShell";
import EntranceDoor from "./architecture/EntranceDoor";
import Landscaping from "./architecture/Landscaping";
import LivingRoom from "./rooms/LivingRoom";
import TechRoom from "./rooms/TechRoom";
import ProjectShowroom from "./rooms/ProjectShowroom";
import OfficeRoom from "./rooms/OfficeRoom";
import Balcony from "./rooms/Balcony";
import VisitorCharacter from "./character/VisitorCharacter";
import { disposeAllCachedTextures } from "./utils/textures";

/**
 * ZERO-LAG Master House Scene (V2):
 *  • 0 dynamic <pointLight>s → ZERO doorway shader recompiles!
 *  • 1 STATIC directionalLight → shadow map renders once (never every frame!)
 *  • 1 smooth mood-shifting hemisphereLight + fog
 *  • ALL rooms mounted seamlessly for uninterrupted real-world sightlines
 */
export default function HouseScene({
  progressRef,
  device,
  viewMode = "3p",
  onSelectSkill,
  activeSkill,
  onOpenProject,
  onOpenCertificate,
  onReady,
}) {
  const hemiLightRef = useRef(null);
  const fogRef = useRef(null);

  const dayHemiSky = useMemo(() => new THREE.Color("#dcebff"), []);
  const techHemiSky = useMemo(() => new THREE.Color("#9bd6ff"), []);
  const sunsetHemiSky = useMemo(() => new THREE.Color("#f0a285"), []);
  const dayFog = useMemo(() => new THREE.Color("#d9cbba"), []);
  const sunsetFog = useMemo(() => new THREE.Color("#b47a72"), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    const id = requestAnimationFrame(() => onReady?.());
    return () => {
      cancelAnimationFrame(id);
      disposeAllCachedTextures();
    };
  }, [onReady]);

  // Lightweight mood shift ONLY on single hemisphereLight & fog (zero shader recompiles!)
  useFrame(() => {
    const p = progressRef.current;

    if (hemiLightRef.current) {
      if (p < 0.56) {
        const techMix = THREE.MathUtils.clamp(
          Math.min((p - 0.32) / 0.12, (0.58 - p) / 0.12),
          0,
          1
        );
        tmpColor.copy(dayHemiSky).lerp(techHemiSky, techMix * 0.55);
        hemiLightRef.current.color.copy(tmpColor);
        hemiLightRef.current.intensity = THREE.MathUtils.lerp(1.12, 0.96, techMix);
      } else {
        const sunsetT = THREE.MathUtils.clamp((p - 0.62) / 0.35, 0, 1);
        tmpColor.copy(dayHemiSky).lerp(sunsetHemiSky, sunsetT);
        hemiLightRef.current.color.copy(tmpColor);
        hemiLightRef.current.intensity = THREE.MathUtils.lerp(1.12, 0.92, sunsetT);
      }
    }

    if (fogRef.current) {
      const sunsetT = THREE.MathUtils.clamp((p - 0.6) / 0.36, 0, 1);
      fogRef.current.color.copy(dayFog).lerp(sunsetFog, sunsetT);
    }
  });

  return (
    <>
      <fog ref={fogRef} attach="fog" args={["#d9cbba", 30, 88]} />

      <SunsetSkyDome progressRef={progressRef} />

      {/* Low-res baked once procedural reflections (0 network requests, 0 per-frame cost!) */}
      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#fff4e0"
          scale={[18, 6, 1]}
          position={[0, 12, 8]}
          rotation={[Math.PI / 2.2, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          color="#8ec5ff"
          scale={12}
          position={[-10, 8, -4]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ffaa70"
          scale={[22, 8, 1]}
          position={[0, 4, -26]}
          rotation={[0, 0, 0]}
        />
      </Environment>

      {/* Single lightweight global lighting rig (ONLY 2 lights total!) */}
      <hemisphereLight ref={hemiLightRef} args={["#dcebff", "#5e5042", 1.12]} />
      <directionalLight
        position={[12, 19, 14]}
        intensity={1.65}
        color="#fff0d8"
        castShadow={device.shadowsEnabled}
        shadow-mapSize={[device.shadowSize, device.shadowSize]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={4}
        shadow-camera-far={55}
        shadow-bias={-0.0005}
      />

      {/* Real-human walking camera rail (3P follows character, 1P is eye-level) */}
      <CameraController progressRef={progressRef} device={device} viewMode={viewMode} />

      {/* Third-person walking visitor character */}
      <VisitorCharacter
        progressRef={progressRef}
        visible={viewMode === "3p"}
        reducedMotion={device.reducedMotion}
      />

      {/* Connected luxury residence & grounds */}
      <HouseShell />
      <EntranceDoor progressRef={progressRef} />
      <Landscaping device={device} />

      {/* All 5 furnished rooms always ready for zero-freeze sightlines */}
      <LivingRoom showGodRays={device.showGodRays} showDust={device.showDust} />
      <TechRoom onSelectSkill={onSelectSkill} activeSkill={activeSkill} />
      <ProjectShowroom onOpenProject={onOpenProject} />
      <OfficeRoom onOpenCertificate={onOpenCertificate} />
      <Balcony />
    </>
  );
}
