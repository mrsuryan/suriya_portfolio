import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  getContactAOTexture,
  getProjectPlaqueTexture,
  getSunbeamTexture,
  getWalnutTexture,
} from "../utils/textures";
import { PROJECTS } from "../../data/portfolioData";

function ShowroomDisplay({ project, position, rotationY, onOpenProject, aoTex, coneTex }) {
  const [hovered, setHovered] = useState(false);
  const accentBarRef = useRef(null);
  const screenMatRef = useRef(null);

  const tex = useTexture(project.image);
  const plaqueTex = useMemo(
    () => getProjectPlaqueTexture(project.number, project.shortTitle, project.accent),
    [project.number, project.shortTitle, project.accent]
  );

  useEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 2;
    tex.needsUpdate = true;
  }, [tex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-10 * dt);
    if (accentBarRef.current) {
      const tgt = hovered ? 2.1 : 0.85;
      accentBarRef.current.emissiveIntensity +=
        (tgt - accentBarRef.current.emissiveIntensity) * k;
    }
    if (screenMatRef.current) {
      const tgt = hovered ? 0.62 : 0.38;
      screenMatRef.current.emissiveIntensity +=
        (tgt - screenMatRef.current.emissiveIntensity) * k;
    }
  });

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onOpenProject?.(project);
      }}
    >
      {/* Faux soft museum spotlight cone (replaces dynamic pointLight!) */}
      <mesh position={[0, 0.35, 0.36]}>
        <planeGeometry args={[2.5, 2.7]} />
        <meshBasicMaterial
          map={coneTex}
          transparent
          opacity={0.34}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Brushed dark exhibition bezel */}
      <mesh>
        <boxGeometry args={[2.56, 1.58, 0.08]} />
        <meshStandardMaterial color="#12141a" metalness={0.78} roughness={0.26} />
      </mesh>
      <mesh position={[0, -0.81, 0.04]}>
        <boxGeometry args={[2.46, 0.025, 0.03]} />
        <meshStandardMaterial
          ref={accentBarRef}
          color={project.accent}
          emissive={project.accent}
          emissiveIntensity={0.85}
        />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[2.38, 1.38]} />
        <meshStandardMaterial
          ref={screenMatRef}
          map={tex}
          emissiveMap={tex}
          emissive="#ffffff"
          emissiveIntensity={0.38}
          roughness={0.2}
        />
      </mesh>

      {/* Floor Pedestal + Baked AO */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.835, 0.14]}>
        <planeGeometry args={[2.6, 0.9]} />
        <meshBasicMaterial map={aoTex} transparent opacity={0.62} depthWrite={false} />
      </mesh>
      <mesh position={[0, -1.35, 0.14]}>
        <boxGeometry args={[2.2, 0.72, 0.36]} />
        <meshStandardMaterial color="#191c22" roughness={0.48} metalness={0.28} />
      </mesh>

      {/* Zero-Lag Crisp 3D CanvasTexture Pedestal Plaque (replaces <Html transform>!) */}
      <mesh position={[0, -1.34, 0.326]}>
        <planeGeometry args={[1.92, 0.36]} />
        <meshStandardMaterial
          map={plaqueTex}
          emissiveMap={plaqueTex}
          emissive="#ffffff"
          emissiveIntensity={0.28}
        />
      </mesh>
    </group>
  );
}

/**
 * SCENE 04: PROJECT SHOWROOM — Digital Exhibition Gallery (ZERO pointLights, ZERO <Html>)
 */
export default function ProjectShowroom({ onOpenProject }) {
  const aoTex = useMemo(() => getContactAOTexture(0.75), []);
  const coneTex = useMemo(() => getSunbeamTexture(), []);
  const walnutMap = useMemo(() => getWalnutTexture(2, 1), []);

  // Ordered left-to-right (01 CineMatch → 02 EduHub → 03 E-Commerce) matching the HUD!
  const layout = [
    { pos: [7.0, 1.85, -10.82], rot: 0 },
    { pos: [10.82, 1.85, -7.85], rot: -Math.PI / 2 },
    { pos: [10.82, 1.85, -4.35], rot: -Math.PI / 2 },
  ];

  return (
    <group name="room-showroom">
      {/* Gallery ceiling track spotlight fixtures mounted cleanly via rods to ceiling (Y=3.5) */}
      {[
        [8.4, 3.28, -4.35],
        [8.4, 3.28, -7.85],
        [7.0, 3.28, -8.5],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.24, 6]} />
            <meshStandardMaterial color="#202630" metalness={0.85} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.07, 0.09, 0.22, 10]} />
            <meshStandardMaterial color="#1e222a" emissive="#ffe2b8" emissiveIntensity={0.75} metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Minimalist Museum Viewing Bench (gives realistic human gallery scale!) */}
      <group position={[6.8, 0, -6.2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 0]}>
          <planeGeometry args={[1.4, 2.8]} />
          <meshBasicMaterial map={aoTex} transparent opacity={0.58} depthWrite={false} />
        </mesh>
        <RoundedBox args={[0.64, 0.1, 2.1]} radius={0.025} smoothness={2} position={[0, 0.44, 0]}>
          <meshStandardMaterial map={walnutMap} roughness={0.45} />
        </RoundedBox>
        <mesh position={[0, 0.21, -0.82]}>
          <boxGeometry args={[0.52, 0.42, 0.06]} />
          <meshStandardMaterial color="#171a20" metalness={0.82} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.21, 0.82]}>
          <boxGeometry args={[0.52, 0.42, 0.06]} />
          <meshStandardMaterial color="#171a20" metalness={0.82} roughness={0.32} />
        </mesh>
      </group>

      {PROJECTS.slice(0, 3).map((project, i) => (
        <ShowroomDisplay
          key={project.id}
          project={project}
          position={layout[i].pos}
          rotationY={layout[i].rot}
          onOpenProject={onOpenProject}
          aoTex={aoTex}
          coneTex={coneTex}
        />
      ))}
    </group>
  );
}
