import React, { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { getContactAOTexture, getLightPoolTexture } from "../utils/textures";

/**
 * SCENE 06: SUNSET BALCONY — Contact (ZERO pointLights, ZERO MeshPhysicalMaterial)
 */
export default function Balcony() {
  const aoTex = useMemo(() => getContactAOTexture(0.75), []);
  const warmGlow = useMemo(() => getLightPoolTexture("#ffb876"), []);

  const glassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffd9be",
        transparent: true,
        opacity: 0.2,
        roughness: 0.08,
        metalness: 0.35,
        depthWrite: false,
      }),
    []
  );

  const steelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#22262e",
        metalness: 0.86,
        roughness: 0.28,
      }),
    []
  );

  return (
    <group name="room-balcony">
      {/* Rear frameless glass balustrade */}
      <mesh position={[0.5, 0.56, -22.55]} material={glassMat}>
        <boxGeometry args={[12.1, 1.12, 0.04]} />
      </mesh>
      <mesh position={[0.5, 1.13, -22.55]} material={steelMat}>
        <boxGeometry args={[12.2, 0.04, 0.08]} />
      </mesh>

      {/* Side glass balustrades */}
      <mesh position={[-5.55, 0.56, -19.8]} material={glassMat}>
        <boxGeometry args={[0.04, 1.12, 5.5]} />
      </mesh>
      <mesh position={[6.55, 0.56, -19.8]} material={glassMat}>
        <boxGeometry args={[0.04, 1.12, 5.5]} />
      </mesh>

      {/* Posts & Glass Base Spigots */}
      {[-5.55, -2.5, 0.5, 3.5, 6.55].map((x, i) => (
        <mesh key={i} position={[x, 0.56, -22.55]} material={steelMat}>
          <boxGeometry args={[0.05, 1.12, 0.05]} />
        </mesh>
      ))}
      {[-4.2, -1.0, 2.0, 5.0].map((x, i) => (
        <mesh key={`sp-${i}`} position={[x, 0.09, -22.55]} material={steelMat}>
          <boxGeometry args={[0.06, 0.18, 0.09]} />
        </mesh>
      ))}

      {/* Warm LED edge strip */}
      <mesh position={[0.5, 0.02, -22.42]}>
        <boxGeometry args={[11.8, 0.025, 0.04]} />
        <meshStandardMaterial color="#ffb97a" emissive="#ff9c54" emissiveIntensity={2.0} />
      </mesh>

      {/* Outdoor Lounge Chairs w/ Rounded Cushions & Baked AO */}
      {[
        [-1.85, -19.9, 0.25],
        [2.25, -20.2, -0.32],
      ].map(([x, z, rot], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 0]}>
            <planeGeometry args={[1.25, 1.25]} />
            <meshBasicMaterial map={aoTex} transparent opacity={0.58} depthWrite={false} />
          </mesh>
          <RoundedBox args={[0.84, 0.14, 0.82]} radius={0.04} smoothness={2} position={[0, 0.34, 0]}>
            <meshStandardMaterial color="#d4cbc0" roughness={0.9} />
          </RoundedBox>
          <RoundedBox args={[0.84, 0.48, 0.14]} radius={0.04} smoothness={2} position={[0, 0.58, 0.34]} rotation={[-0.18, 0, 0]}>
            <meshStandardMaterial color="#c4bab0" roughness={0.9} />
          </RoundedBox>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.76, 0.22, 0.74]} />
            <meshStandardMaterial color="#3c332c" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Stone Side Table + Glowing Outdoor Lantern */}
      <mesh position={[-1.05, 0.28, -20.4]}>
        <cylinderGeometry args={[0.26, 0.28, 0.56, 14]} />
        <meshStandardMaterial color="#d2c9bc" roughness={0.62} />
      </mesh>
      <group position={[-1.05, 0.66, -20.4]}>
        <mesh>
          <cylinderGeometry args={[0.08, 0.08, 0.2, 12]} />
          <meshStandardMaterial color="#1c2026" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.055, 0.055, 0.13, 10]} />
          <meshStandardMaterial color="#ffe4b8" emissive="#ffac52" emissiveIntensity={1.9} />
        </mesh>
        <mesh position={[0, 0.02, 0.09]}>
          <planeGeometry args={[1.2, 1.2]} />
          <meshBasicMaterial map={warmGlow} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      {/* Potted Balcony Olive Tree Accent */}
      <group position={[4.5, 0, -20.8]}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.26, 0.2, 0.6, 12]} />
          <meshStandardMaterial color="#cbbda9" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.92, 0]}>
          <cylinderGeometry args={[0.032, 0.042, 0.85, 6]} />
          <meshStandardMaterial color="#594230" roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.38, 0]}>
          <icosahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial color="#4e6b4c" roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
}
