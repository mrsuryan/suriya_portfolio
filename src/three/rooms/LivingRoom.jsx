import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  getWalnutTexture,
  getContactAOTexture,
  getSunbeamTexture,
  getLightPoolTexture,
} from "../utils/textures";
import { PERSONAL } from "../../data/portfolioData";

/**
 * SCENE 02: LIVING ROOM — ABOUT ME (Zero pointLights, Cycles-style baked AO)
 * Rounded plush L-sofa, walnut coffee table, throw blanket, art books,
 * diagonal sunlit window god-rays, floating dust motes, linear fireplace,
 * framed portrait of Suriya C., sheer linen drapes.
 */
export default function LivingRoom({ showGodRays = true, showDust = false }) {
  const flameRef = useRef(null);
  const dustRef = useRef(null);

  const walnutMap = useMemo(() => getWalnutTexture(1, 1), []);
  const aoTex = useMemo(() => getContactAOTexture(0.75), []);
  const sunbeamTex = useMemo(() => getSunbeamTexture(), []);
  const warmGlowTex = useMemo(() => getLightPoolTexture("#ffcf8a"), []);
  const portraitTex = useTexture(PERSONAL.portrait);

  useEffect(() => {
    portraitTex.colorSpace = THREE.SRGBColorSpace;
    portraitTex.anisotropy = 2;
    portraitTex.needsUpdate = true;
  }, [portraitTex]);

  // Subtle floating dust positions (High tier only)
  const dustPositions = useMemo(() => {
    if (!showDust) return null;
    const count = 48;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = -3.8 + Math.random() * 5.2;
      arr[i * 3 + 1] = 0.5 + Math.random() * 2.4;
      arr[i * 3 + 2] = -0.8 + Math.random() * 5.0;
    }
    return arr;
  }, [showDust]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (flameRef.current) {
      flameRef.current.emissiveIntensity = 1.6 + Math.sin(t * 5.2) * 0.25;
    }
    if (dustRef.current) {
      dustRef.current.position.y = Math.sin(t * 0.3) * 0.08;
    }
  });

  return (
    <group name="room-living">
      {/* Woven neutral area rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.4, 0.008, 1.3]}>
        <planeGeometry args={[4.4, 3.6]} />
        <meshStandardMaterial color="#d9d1c5" roughness={0.96} />
      </mesh>

      {/* Baked Contact AO puddles beneath sofa, coffee table & planter */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.9, 0.011, 1.3]}>
        <planeGeometry args={[2.9, 3.5]} />
        <meshBasicMaterial map={aoTex} transparent opacity={0.62} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.55, 0.012, 0.8]}>
        <planeGeometry args={[1.6, 2.1]} />
        <meshBasicMaterial map={aoTex} transparent opacity={0.55} depthWrite={false} />
      </mesh>

      {/* Rounded Plush Linen L-Shaped Sofa */}
      <group position={[-2.1, 0, 1.3]}>
        <RoundedBox args={[1.02, 0.36, 2.88]} radius={0.07} smoothness={3} position={[0, 0.25, 0]}>
          <meshStandardMaterial color="#d4cdc3" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.26, 0.52, 2.88]} radius={0.07} smoothness={3} position={[-0.4, 0.58, 0]}>
          <meshStandardMaterial color="#c8c0b5" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[1.02, 0.34, 0.2]} radius={0.06} smoothness={3} position={[0, 0.46, -1.36]}>
          <meshStandardMaterial color="#c2bab0" roughness={0.9} />
        </RoundedBox>
        {/* Chaise lounge extension */}
        <RoundedBox args={[1.38, 0.36, 1.02]} radius={0.07} smoothness={3} position={[0.66, 0.25, 0.94]}>
          <meshStandardMaterial color="#d4cdc3" roughness={0.92} />
        </RoundedBox>
        {/* Draped warm cashmere throw blanket */}
        <RoundedBox args={[0.62, 0.05, 0.52]} radius={0.02} smoothness={2} position={[0.75, 0.45, 0.95]}>
          <meshStandardMaterial color="#8f6f56" roughness={0.95} />
        </RoundedBox>
        {/* Plush accent throw pillows */}
        <RoundedBox args={[0.16, 0.34, 0.38]} radius={0.04} smoothness={2} position={[-0.2, 0.58, -0.72]} rotation={[0.1, 0.2, -0.22]}>
          <meshStandardMaterial color="#2f4156" roughness={0.88} />
        </RoundedBox>
        <RoundedBox args={[0.16, 0.34, 0.38]} radius={0.04} smoothness={2} position={[-0.2, 0.58, 0.62]} rotation={[-0.08, -0.15, -0.2]}>
          <meshStandardMaterial color="#a67b5b" roughness={0.88} />
        </RoundedBox>
      </group>

      {/* Walnut Coffee Table + Sculpted Props */}
      <group position={[-0.55, 0, 0.8]}>
        <RoundedBox args={[0.92, 0.06, 1.46]} radius={0.02} smoothness={2} position={[0, 0.38, 0]}>
          <meshStandardMaterial map={walnutMap} roughness={0.38} metalness={0.05} />
        </RoundedBox>
        {[
          [-0.36, -0.58],
          [0.36, -0.58],
          [-0.36, 0.58],
          [0.36, 0.58],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.19, lz]}>
            <boxGeometry args={[0.048, 0.38, 0.048]} />
            <meshStandardMaterial color="#181a1f" metalness={0.8} roughness={0.32} />
          </mesh>
        ))}
        {/* Stacked design books */}
        <mesh position={[0.14, 0.43, -0.28]}>
          <boxGeometry args={[0.3, 0.045, 0.38]} />
          <meshStandardMaterial color="#1e293b" roughness={0.55} />
        </mesh>
        <mesh position={[0.14, 0.47, -0.28]} rotation={[0, 0.14, 0]}>
          <boxGeometry args={[0.26, 0.036, 0.33]} />
          <meshStandardMaterial color="#ebe4da" roughness={0.65} />
        </mesh>
        {/* Minimal ceramic vase */}
        <mesh position={[-0.14, 0.51, 0.25]}>
          <cylinderGeometry args={[0.058, 0.085, 0.2, 14]} />
          <meshStandardMaterial color="#e8e1d7" roughness={0.35} />
        </mesh>
      </group>

      {/* Framed Portrait of Suriya C. with Warm Backlit Glow */}
      <group position={[-4.34, 1.72, 0.15]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[1.9, 1.9]} />
          <meshBasicMaterial map={warmGlowTex} transparent opacity={0.48} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <mesh>
          <boxGeometry args={[1.28, 1.28, 0.06]} />
          <meshStandardMaterial color="#16181c" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[1.18, 1.18]} />
          <meshStandardMaterial color="#f5f2eb" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[1.0, 1.0]} />
          <meshStandardMaterial map={portraitTex} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.72, 0.12]}>
          <boxGeometry args={[0.72, 0.03, 0.05]} />
          <meshStandardMaterial color="#d4af7a" emissive="#ffdfa8" emissiveIntensity={1.6} metalness={0.7} />
        </mesh>
      </group>

      {/* Minimalist Limestone Fireplace Feature Wall */}
      <group position={[4.2, 0, 1.8]}>
        <mesh position={[0.04, 1.72, 0]}>
          <boxGeometry args={[0.34, 3.44, 2.3]} />
          <meshStandardMaterial color="#dfd8cf" roughness={0.88} />
        </mesh>
        <RoundedBox args={[0.56, 0.14, 2.65]} radius={0.025} smoothness={2} position={[-0.18, 0.42, 0]}>
          <meshStandardMaterial map={walnutMap} roughness={0.42} />
        </RoundedBox>
        <mesh position={[-0.12, 0.86, 0]}>
          <boxGeometry args={[0.06, 0.28, 1.56]} />
          <meshStandardMaterial color="#121418" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[-0.155, 0.83, 0]}>
          <boxGeometry args={[0.02, 0.09, 1.32]} />
          <meshStandardMaterial ref={flameRef} color="#ffba6b" emissive="#ff7f2a" emissiveIntensity={1.6} />
        </mesh>
        {/* Soft fireplace ambient glow on hearth (replaces pointLight!) */}
        <mesh position={[-0.22, 0.86, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.2, 1.4]} />
          <meshBasicMaterial map={warmGlowTex} transparent opacity={0.42} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      {/* Floor-to-Ceiling Sheer Linen Drapes */}
      <mesh position={[-4.22, 1.68, 2.52]}>
        <boxGeometry args={[0.14, 3.3, 0.34]} />
        <meshStandardMaterial color="#ece7df" roughness={0.94} />
      </mesh>
      <mesh position={[-4.22, 1.68, 5.65]}>
        <boxGeometry args={[0.14, 3.3, 0.34]} />
        <meshStandardMaterial color="#ece7df" roughness={0.94} />
      </mesh>

      {/* Sculptural Floor Lamp w/ Soft Halo */}
      <group position={[-3.6, 0, -1.25]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.04, 14]} />
          <meshStandardMaterial color="#1a1d22" metalness={0.8} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.86, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 1.7, 8]} />
          <meshStandardMaterial color="#d4af7a" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.74, 0]}>
          <sphereGeometry args={[0.14, 14, 10]} />
          <meshStandardMaterial color="#fff4df" emissive="#ffcf88" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0.08, 1.74, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.4, 1.4]} />
          <meshBasicMaterial map={warmGlowTex} transparent opacity={0.48} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      {/* Minimalist Potted Indoor Plant + AO */}
      <group position={[3.55, 0, -1.1]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <planeGeometry args={[0.9, 0.9]} />
          <meshBasicMaterial map={aoTex} transparent opacity={0.6} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.24, 0.19, 0.56, 14]} />
          <meshStandardMaterial color="#dfd8cf" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 0.9, 7]} />
          <meshStandardMaterial color="#57412e" roughness={0.95} />
        </mesh>
        {[
          [0, 1.32, 0, 0.34],
          [0.2, 1.15, 0.12, 0.24],
          [-0.18, 1.18, -0.1, 0.26],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]}>
            <icosahedronGeometry args={[r, 1]} />
            <meshStandardMaterial color="#3c6e41" roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Diagonal Sunlit Window God-Rays (High/Balanced tiers — ultra-cheap additive planes!) */}
      {showGodRays && (
        <group position={[-2.9, 1.55, 3.85]} rotation={[0.05, 0.18, -0.62]}>
          <mesh>
            <planeGeometry args={[2.2, 4.4]} />
            <meshBasicMaterial
              map={sunbeamTex}
              transparent
              opacity={0.48}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0.4, -0.2, -1.6]}>
            <planeGeometry args={[1.6, 4.0]} />
            <meshBasicMaterial
              map={sunbeamTex}
              transparent
              opacity={0.34}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Subtle Floating Sun Dust Motes (High tier only) */}
      {showDust && dustPositions && (
        <points ref={dustRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={dustPositions.length / 3}
              array={dustPositions}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial color="#ffe8be" size={0.028} transparent opacity={0.45} depthWrite={false} />
        </points>
      )}
    </group>
  );
}
