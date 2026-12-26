import React, { useMemo, useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getGrassTexture, getConcreteTexture } from "../utils/textures";

/**
 * Exterior driveway, stone stepping walkway, luxury reflecting pool,
 * warm architectural bollard lights, multi-cluster natural trees,
 * and distant sunset landscape hills + lake.
 */
export default function Landscaping({ device }) {
  const trunkRef = useRef(null);
  const foliageMainRef = useRef(null);
  const foliageTopRef = useRef(null);

  const grassMap = useMemo(() => getGrassTexture(18, 18), []);
  const drivewayMap = useMemo(() => getConcreteTexture("#6e7278", 3, 6, true), []);
  const stoneMap = useMemo(() => getConcreteTexture("#b8b2a6", 2, 2, false), []);

  const trees = useMemo(() => {
    const spots = [
      [-8.5, 11.5, 1.1],
      [-7.2, 8.2, 0.85],
      [7.8, 10.2, 1.2],
      [9.4, 14.0, 1.0],
      [-10.2, 15.2, 1.3],
      [-13.5, 4.0, 1.15],
      [13.5, 3.0, 1.05],
      [-14.0, -9.0, 1.2],
      [14.5, -10.5, 1.15],
      [-10.5, -24.5, 1.35],
      [-6.5, -27.0, 0.95],
      [8.2, -25.0, 1.25],
      [12.5, -28.0, 1.1],
      [-15.5, -19.0, 1.4],
      [16.0, -18.5, 1.3],
      [-3.5, -31.0, 1.15],
      [4.5, -32.0, 1.05],
      [-11.5, 1.5, 0.95],
      [11.2, 1.2, 0.9],
      [-6.8, 18.0, 1.1],
      [6.5, 18.5, 1.05],
      [12.0, 9.0, 0.95],
    ];
    return spots.slice(0, device.treeCount);
  }, [device.treeCount]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    trees.forEach(([x, z, scale], i) => {
      if (trunkRef.current) {
        dummy.position.set(x, 1.18 * scale, z);
        dummy.scale.set(scale, scale, scale);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.updateMatrix();
        trunkRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (foliageMainRef.current) {
        dummy.position.set(x, 2.75 * scale, z);
        dummy.scale.set(scale * 1.3, scale * 0.95, scale * 1.22);
        dummy.rotation.set(0, i * 1.1, 0);
        dummy.updateMatrix();
        foliageMainRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (foliageTopRef.current) {
        dummy.position.set(x + 0.35 * scale, 3.45 * scale, z - 0.2 * scale);
        dummy.scale.set(scale * 0.9, scale * 0.85, scale * 0.88);
        dummy.rotation.set(0.15, i * 1.7, 0.1);
        dummy.updateMatrix();
        foliageTopRef.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (foliageMainRef.current) foliageMainRef.current.instanceMatrix.needsUpdate = true;
    if (foliageTopRef.current) foliageTopRef.current.instanceMatrix.needsUpdate = true;
  }, [trees]);

  const lakeRef = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!device.reducedMotion) {
      const sway = Math.sin(t * 0.22) * 0.004;
      if (foliageMainRef.current) foliageMainRef.current.rotation.y = sway;
      if (foliageTopRef.current) foliageTopRef.current.rotation.y = -sway * 1.2;
      if (lakeRef.current) {
        lakeRef.current.roughness = 0.1 + Math.sin(t * 1.4) * 0.025;
      }
    }
  });

  return (
    <group name="landscaping">
      {/* Main landscaped ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.17, -6]} receiveShadow>
        <planeGeometry args={[124, 124]} />
        <meshStandardMaterial map={grassMap} roughness={0.95} metalness={0} />
      </mesh>

      {/* Modern concrete driveway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.155, 17.5]} receiveShadow>
        <planeGeometry args={[5.4, 14]} />
        <meshStandardMaterial map={drivewayMap} roughness={0.82} />
      </mesh>

      {/* Luxury dark-stone reflecting water feature beside front porch */}
      <group position={[-4.55, 0, 9.6]}>
        <mesh position={[0, -0.12, 0]} receiveShadow>
          <boxGeometry args={[3.4, 0.12, 4.6]} />
          <meshStandardMaterial color="#25282e" roughness={0.55} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.055, 0]}>
          <planeGeometry args={[3.05, 4.25]} />
          <meshStandardMaterial color="#1f4156" roughness={0.08} metalness={0.72} />
        </mesh>
      </group>

      {/* Floating limestone stepping stones leading to front porch */}
      {[9.4, 10.8, 12.2, 13.6, 15.0].map((z, i) => (
        <mesh key={i} position={[0, -0.125, z]} receiveShadow>
          <boxGeometry args={[2.4, 0.06, 0.88]} />
          <meshStandardMaterial map={stoneMap} roughness={0.74} />
        </mesh>
      ))}

      {/* Warm low architectural bollard lights flanking walkway */}
      {[
        [-1.85, 9.5],
        [1.85, 9.5],
        [-1.85, 13.0],
        [1.85, 13.0],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.1, 0.58, 0.1]} />
            <meshStandardMaterial color="#181b20" roughness={0.4} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <boxGeometry args={[0.11, 0.08, 0.11]} />
            <meshStandardMaterial color="#ffe5be" emissive="#ffbd6b" emissiveIntensity={2.0} />
          </mesh>
        </group>
      ))}

      {/* Front planter beds with low sculptural shrubs */}
      {[-3.3, 3.3].map((x, idx) => (
        <group key={idx} position={[x, 0, 7.25]}>
          <mesh position={[0, 0.12, 0]} receiveShadow>
            <boxGeometry args={[2.6, 0.3, 0.85]} />
            <meshStandardMaterial color="#3c3a36" roughness={0.85} />
          </mesh>
          {[-0.8, 0, 0.8].map((ox, j) => (
            <mesh key={j} position={[ox, 0.38, 0]}>
              <dodecahedronGeometry args={[0.28 + (j % 2) * 0.06, 1]} />
              <meshStandardMaterial color={j % 2 === 0 ? "#2c5430" : "#3a6939"} roughness={0.86} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Instanced Tree Trunks */}
      <instancedMesh ref={trunkRef} args={[null, null, trees.length]} castShadow={!device.isMobile}>
        <cylinderGeometry args={[0.12, 0.22, 2.35, 8]} />
        <meshStandardMaterial color="#4a3525" roughness={0.95} />
      </instancedMesh>

      {/* Multi-Cluster Layered Foliage (natural architectural silhouettes) */}
      <instancedMesh ref={foliageMainRef} args={[null, null, trees.length]} castShadow={!device.isMobile}>
        <icosahedronGeometry args={[1.18, 2]} />
        <meshStandardMaterial color="#2f5932" roughness={0.84} />
      </instancedMesh>
      <instancedMesh ref={foliageTopRef} args={[null, null, trees.length]}>
        <icosahedronGeometry args={[0.92, 1]} />
        <meshStandardMaterial color="#3e6e3f" roughness={0.8} />
      </instancedMesh>

      {/* Low scenic coastal silhouette hills — kept LOW so 85% of the sunset sky shines above the balcony! */}
      <group position={[0, -3.2, -62]}>
        <mesh position={[-22, 1.4, 0]} scale={[26, 4.4, 12]}>
          <sphereGeometry args={[1, 20, 12]} />
          <meshStandardMaterial color="#343850" roughness={1} />
        </mesh>
        <mesh position={[18, 2.0, -4]} scale={[30, 5.2, 14]}>
          <sphereGeometry args={[1, 20, 12]} />
          <meshStandardMaterial color="#2a2f46" roughness={1} />
        </mesh>
        <mesh position={[-2, 0.9, 6]} scale={[28, 3.2, 10]}>
          <sphereGeometry args={[1, 20, 12]} />
          <meshStandardMaterial color="#3d3f56" roughness={1} />
        </mesh>
      </group>

      {/* Reflective calm horizon lake beyond the balcony */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, -39]}>
        <planeGeometry args={[144, 30]} />
        <meshStandardMaterial ref={lakeRef} color="#2a4563" roughness={0.1} metalness={0.62} />
      </mesh>
    </group>
  );
}
