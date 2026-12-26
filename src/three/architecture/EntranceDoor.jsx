import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getWalnutTexture } from "../utils/textures";

/**
 * Animated entrance walnut pivot door (opens 0° → 85° on scroll)
 * and rear sliding glass balcony door (glides open seamlessly).
 */
export default function EntranceDoor({ progressRef, isMobile = false }) {
  const pivotRef = useRef(null);
  const slideLeftRef = useRef(null);
  const slideRightRef = useRef(null);

  const walnutMap = useMemo(() => getWalnutTexture(1, 2), []);

  const doorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: walnutMap,
        roughness: 0.42,
        metalness: 0.06,
      }),
    [walnutMap]
  );

  const metalMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#15171b",
        roughness: 0.28,
        metalness: 0.88,
      }),
    []
  );

  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d4af7a",
        roughness: 0.26,
        metalness: 0.85,
      }),
    []
  );

  // Fast single-pass glass (no expensive MeshPhysicalMaterial clearcoat!)
  const glassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d4ecfa",
        transparent: true,
        opacity: 0.24,
        roughness: 0.08,
        metalness: 0.36,
        depthWrite: false,
      }),
    []
  );

  useFrame(() => {
    const p = progressRef.current;

    // Front pivot door smoothly opens as camera approaches (0.04 → 0.14)
    if (pivotRef.current) {
      const t = THREE.MathUtils.clamp((p - 0.04) / 0.1, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      // Swings inward cleanly out of the camera's centerline
      pivotRef.current.rotation.y = eased * (Math.PI * 0.47);
    }

    // Rear sliding balcony glass doors glide open (0.86 → 0.92)
    if (slideLeftRef.current && slideRightRef.current) {
      const st = THREE.MathUtils.clamp((p - 0.84) / 0.08, 0, 1);
      const se = st * st * (3 - 2 * st);
      slideLeftRef.current.position.x = -0.78 - se * 1.15;
      slideRightRef.current.position.x = 0.78 + se * 1.15;
    }
  });

  return (
    <group name="animated-doors">
      {/* Front Pivoting Walnut Door — hinged on left jamb (X = -1.08, Z = 6.0) */}
      <group ref={pivotRef} position={[-1.08, 0, 6.0]}>
        <mesh position={[1.08, 1.42, 0]} castShadow receiveShadow material={doorMat}>
          <boxGeometry args={[2.16, 2.84, 0.1]} />
        </mesh>
        {/* Minimal vertical glass inlay */}
        <mesh position={[0.42, 1.42, 0]} material={glassMat}>
          <boxGeometry args={[0.14, 2.2, 0.115]} />
        </mesh>
        {/* Slim horizontal shadow grooves on BOTH exterior and interior faces */}
        {[0.75, 1.42, 2.1].map((y, i) => (
          <React.Fragment key={i}>
            <mesh position={[1.25, y, 0.056]} material={metalMat}>
              <boxGeometry args={[1.3, 0.025, 0.01]} />
            </mesh>
            <mesh position={[1.25, y, -0.056]} material={metalMat}>
              <boxGeometry args={[1.3, 0.025, 0.01]} />
            </mesh>
          </React.Fragment>
        ))}
        {/* Architectural brushed-brass vertical pull handle (exterior & interior) */}
        <mesh position={[1.82, 1.32, 0.11]} material={brassMat}>
          <cylinderGeometry args={[0.022, 0.022, 1.25, 12]} />
        </mesh>
        <mesh position={[1.82, 1.32, -0.11]} material={brassMat}>
          <cylinderGeometry args={[0.022, 0.022, 1.25, 12]} />
        </mesh>
      </group>

      {/* Rear Sliding Glass Doors (Z = -17.0) */}
      <group ref={slideLeftRef} position={[-0.78, 1.42, -17.0]}>
        <mesh material={glassMat}>
          <boxGeometry args={[1.55, 2.82, 0.04]} />
        </mesh>
        <mesh position={[0.76, 0, 0]} material={metalMat}>
          <boxGeometry args={[0.06, 2.84, 0.08]} />
        </mesh>
        <mesh position={[-0.76, 0, 0]} material={metalMat}>
          <boxGeometry args={[0.06, 2.84, 0.08]} />
        </mesh>
        <mesh position={[0.62, 0, 0.06]} material={metalMat}>
          <boxGeometry args={[0.03, 0.72, 0.04]} />
        </mesh>
      </group>

      <group ref={slideRightRef} position={[0.78, 1.42, -17.0]}>
        <mesh material={glassMat}>
          <boxGeometry args={[1.55, 2.82, 0.04]} />
        </mesh>
        <mesh position={[-0.76, 0, 0]} material={metalMat}>
          <boxGeometry args={[0.06, 2.84, 0.08]} />
        </mesh>
        <mesh position={[0.76, 0, 0]} material={metalMat}>
          <boxGeometry args={[0.06, 2.84, 0.08]} />
        </mesh>
        <mesh position={[-0.62, 0, 0.06]} material={metalMat}>
          <boxGeometry args={[0.03, 0.72, 0.04]} />
        </mesh>
      </group>
    </group>
  );
}
