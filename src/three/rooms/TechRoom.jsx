import React, { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import {
  getWalnutTexture,
  getCodeScreenTexture,
  getSkillWallCanvasTexture,
  getContactAOTexture,
  getLightPoolTexture,
} from "../utils/textures";
import { SKILL_GROUPS } from "../../data/portfolioData";

/**
 * SCENE 03: TECHNOLOGY ROOM — SKILLS
 * ZERO <pointLight>, ZERO <Html transform> CSS3D lag!
 * High-DPI clickable 3D CanvasTexture skill board, triple monitors,
 * mechanical keyboard, ergonomic chair, coffee mug & baked AO decals.
 */
export default function TechRoom({ onSelectSkill }) {
  const walnutMap = useMemo(() => getWalnutTexture(2, 1), []);
  const screenDjango = useMemo(() => getCodeScreenTexture("django"), []);
  const screenReact = useMemo(() => getCodeScreenTexture("react"), []);
  const screenTerm = useMemo(() => getCodeScreenTexture("terminal"), []);
  const skillWallTex = useMemo(() => getSkillWallCanvasTexture(SKILL_GROUPS), []);
  const aoTex = useMemo(() => getContactAOTexture(0.75), []);
  const cyanGlow = useMemo(() => getLightPoolTexture("#38bdf8"), []);

  return (
    <group name="room-tech">
      {/* Baked Contact AO under desk & chair */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8.3, 0.011, -6.2]}>
        <planeGeometry args={[2.8, 4.4]} />
        <meshBasicMaterial map={aoTex} transparent opacity={0.62} depthWrite={false} />
      </mesh>

      {/* L-Shaped Modern Developer Desk */}
      <group position={[-8.85, 0, -6.2]}>
        <RoundedBox args={[1.0, 0.055, 3.8]} radius={0.018} smoothness={2} position={[0, 0.74, 0]}>
          <meshStandardMaterial map={walnutMap} roughness={0.36} metalness={0.05} />
        </RoundedBox>
        {/* Bias ambient cyan wall halo behind desk (replaces pointLight!) */}
        <mesh position={[-0.58, 1.35, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.4, 2.2]} />
          <meshBasicMaterial map={cyanGlow} transparent opacity={0.48} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        {/* Rear desk LED bar */}
        <mesh position={[-0.48, 0.7, 0]}>
          <boxGeometry args={[0.02, 0.02, 3.4]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.0} />
        </mesh>
        {/* Steel frame legs */}
        {[-1.7, 1.7].map((lz, i) => (
          <mesh key={i} position={[0, 0.37, lz]}>
            <boxGeometry args={[0.84, 0.74, 0.06]} />
            <meshStandardMaterial color="#14171c" metalness={0.82} roughness={0.32} />
          </mesh>
        ))}

        {/* Ultrawide Center Monitor (Django / AI API) */}
        <group position={[-0.18, 1.18, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[1.48, 0.78, 0.04]} />
            <meshStandardMaterial color="#0f131a" metalness={0.72} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[1.42, 0.72]} />
            <meshStandardMaterial
              map={screenDjango}
              emissiveMap={screenDjango}
              emissive="#ffffff"
              emissiveIntensity={0.72}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[0, -0.38, -0.05]}>
            <boxGeometry args={[0.08, 0.38, 0.06]} />
            <meshStandardMaterial color="#171b22" metalness={0.82} roughness={0.3} />
          </mesh>
        </group>

        {/* Left Angled Monitor (React R3F) + stand */}
        <group position={[0.04, 1.14, -1.12]} rotation={[0, Math.PI / 2 + 0.34, 0]}>
          <mesh>
            <boxGeometry args={[0.92, 0.56, 0.036]} />
            <meshStandardMaterial color="#0f131a" metalness={0.72} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.86, 0.5]} />
            <meshStandardMaterial map={screenReact} emissiveMap={screenReact} emissive="#ffffff" emissiveIntensity={0.65} />
          </mesh>
          <mesh position={[0, -0.34, -0.04]}>
            <boxGeometry args={[0.06, 0.32, 0.05]} />
            <meshStandardMaterial color="#1b2029" metalness={0.82} roughness={0.3} />
          </mesh>
        </group>

        {/* Right Vertical Terminal Monitor + stand */}
        <group position={[0.04, 1.18, 1.08]} rotation={[0, Math.PI / 2 - 0.32, 0]}>
          <mesh>
            <boxGeometry args={[0.62, 0.88, 0.036]} />
            <meshStandardMaterial color="#0f131a" metalness={0.72} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.56, 0.82]} />
            <meshStandardMaterial map={screenTerm} emissiveMap={screenTerm} emissive="#ffffff" emissiveIntensity={0.65} />
          </mesh>
          <mesh position={[0, -0.44, -0.04]}>
            <boxGeometry args={[0.06, 0.24, 0.05]} />
            <meshStandardMaterial color="#1b2029" metalness={0.82} roughness={0.3} />
          </mesh>
        </group>

        {/* Desk Mat + Mechanical Keyboard + Mouse + Coffee Mug */}
        <mesh position={[0.24, 0.772, 0]}>
          <boxGeometry args={[0.42, 0.008, 1.05]} />
          <meshStandardMaterial color="#1e222b" roughness={0.95} />
        </mesh>
        <group position={[0.26, 0.785, -0.06]}>
          <mesh>
            <boxGeometry args={[0.16, 0.024, 0.44]} />
            <meshStandardMaterial color="#272c38" roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.015, 0]}>
            <boxGeometry args={[0.12, 0.008, 0.38]} />
            <meshStandardMaterial color="#e2e8f0" emissive="#38bdf8" emissiveIntensity={0.35} />
          </mesh>
        </group>
        <mesh position={[0.26, 0.786, 0.32]}>
          <boxGeometry args={[0.068, 0.026, 0.11]} />
          <meshStandardMaterial color="#1e2430" roughness={0.4} />
        </mesh>
        <mesh position={[0.24, 0.82, -0.82]}>
          <cylinderGeometry args={[0.042, 0.038, 0.095, 12]} />
          <meshStandardMaterial color="#e6dfd6" roughness={0.38} />
        </mesh>
        {/* Minimal monitor lightbar */}
        <mesh position={[-0.14, 1.56, 0]}>
          <boxGeometry args={[0.04, 0.025, 0.65]} />
          <meshStandardMaterial color="#fff3df" emissive="#ffd9a0" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* Ergonomic Chair with Armrests */}
      <group position={[-7.65, 0, -6.2]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox args={[0.56, 0.08, 0.54]} radius={0.025} smoothness={2} position={[0, 0.48, 0]}>
          <meshStandardMaterial color="#232833" roughness={0.85} />
        </RoundedBox>
        <RoundedBox args={[0.5, 0.72, 0.07]} radius={0.025} smoothness={2} position={[0, 0.86, -0.25]}>
          <meshStandardMaterial color="#1c202a" roughness={0.8} />
        </RoundedBox>
        <mesh position={[-0.31, 0.66, -0.02]}>
          <boxGeometry args={[0.05, 0.04, 0.28]} />
          <meshStandardMaterial color="#181b22" roughness={0.5} />
        </mesh>
        <mesh position={[0.31, 0.66, -0.02]}>
          <boxGeometry args={[0.05, 0.04, 0.28]} />
          <meshStandardMaterial color="#181b22" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.035, 0.04, 0.48, 10]} />
          <meshStandardMaterial color="#14171d" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.04, 5]} />
          <meshStandardMaterial color="#14171d" metalness={0.85} roughness={0.35} />
        </mesh>
      </group>

      {/* Crisp Zero-Lag 3D CanvasTexture Skill Display Wall (replaces <Html transform>!) */}
      <group
        position={[-6.15, 1.82, -9.83]}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          const first = SKILL_GROUPS[0].skills[0];
          onSelectSkill?.({ ...first, group: SKILL_GROUPS[0].label, accent: SKILL_GROUPS[0].accent });
        }}
      >
        <mesh>
          <boxGeometry args={[3.56, 1.98, 0.07]} />
          <meshStandardMaterial color="#0e131d" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[3.42, 1.86]} />
          <meshStandardMaterial
            map={skillWallTex}
            emissiveMap={skillWallTex}
            emissive="#ffffff"
            emissiveIntensity={0.42}
            roughness={0.28}
          />
        </mesh>
      </group>
    </group>
  );
}
