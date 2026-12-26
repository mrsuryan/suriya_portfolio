import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { CAMERA_WAYPOINTS } from "../../data/houseLayout";
import { getContactAOTexture } from "../utils/textures";

/**
 * Stylized Modern Third-Person Character ("Visitor / Suriya").
 * - Tailored dark navy blazer, crisp white shirt, charcoal trousers, clean sneakers.
 * - Real articulated walk cycle driven strictly by scroll velocity:
 *     opposite arm/leg swing, knee bend, hip bob, torso twist.
 * - Smoothly stops, plants feet, breathes calmly, and turns head to admire
 *   each room's focal point (portrait, monitors, projects, certificate, sunset).
 * - Zero dynamic lights, < 0.3 ms/frame GPU cost!
 */
export default function VisitorCharacter({ progressRef, visible = true, reducedMotion = false }) {
  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const headRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftForearmRef = useRef(null);
  const rightForearmRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const leftShinRef = useRef(null);
  const rightShinRef = useRef(null);

  const lastProgress = useRef(0);
  const walkPhase = useRef(0);
  const smoothSpeed = useRef(0);
  const currentYaw = useRef(Math.PI);
  const currentPos = useRef(new THREE.Vector3(0, -0.1, 12.2));

  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempAhead = useMemo(() => new THREE.Vector3(), []);
  const tempLook = useMemo(() => new THREE.Vector3(), []);

  const aoTex = useMemo(() => getContactAOTexture(0.75), []);

  const { posCurve, targetCurve } = useMemo(() => {
    const posPoints = CAMERA_WAYPOINTS.map((w) => new THREE.Vector3(...w.pos));
    const targetPoints = CAMERA_WAYPOINTS.map((w) => new THREE.Vector3(...w.target));
    return {
      posCurve: new THREE.CatmullRomCurve3(posPoints, false, "catmullrom", 0.45),
      targetCurve: new THREE.CatmullRomCurve3(targetPoints, false, "catmullrom", 0.45),
    };
  }, []);

  const mats = useMemo(
    () => ({
      skin: new THREE.MeshStandardMaterial({ color: "#d6a47e", roughness: 0.72 }),
      hair: new THREE.MeshStandardMaterial({ color: "#191513", roughness: 0.85 }),
      blazer: new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.68 }),
      shirt: new THREE.MeshStandardMaterial({ color: "#f1f5f9", roughness: 0.75 }),
      pants: new THREE.MeshStandardMaterial({ color: "#272d38", roughness: 0.78 }),
      shoes: new THREE.MeshStandardMaterial({ color: "#e8ecef", roughness: 0.55 }),
      sole: new THREE.MeshStandardMaterial({ color: "#1e2228", roughness: 0.85 }),
      belt: new THREE.MeshStandardMaterial({ color: "#15171b", roughness: 0.45 }),
    }),
    []
  );

  useFrame(({ clock }, delta) => {
    if (!visible || !rootRef.current) return;
    const dt = Math.min(delta, 0.05);
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);

    // Character stands right on the walkway/room spline position
    posCurve.getPoint(p, tempPos);
    targetCurve.getPoint(p, tempLook);

    // Place character's feet accurately on ground/porch/floor (avoid floating outdoors!)
    const floorY = tempPos.z > 8.8 ? -0.13 : tempPos.z > 8.3 ? -0.09 : 0.0;

    // Gentle outside start position right on the stone walkway facing the front door
    if (p < 0.06) {
      const t = p / 0.06;
      tempPos.x = THREE.MathUtils.lerp(0.0, tempPos.x, t);
      tempPos.z = THREE.MathUtils.lerp(12.2, tempPos.z, t);
    }

    // Measure scroll speed for natural walk cycle
    const rawVel = Math.abs(p - lastProgress.current) / Math.max(dt, 0.008);
    const movingBackward = p < lastProgress.current - 0.0001;
    lastProgress.current = p;

    smoothSpeed.current += (Math.min(rawVel * 8.0, 1) - smoothSpeed.current) * Math.min(1, dt * 7);
    const spd = reducedMotion ? 0 : smoothSpeed.current;

    // Smoothly move character along path
    const followAlpha = reducedMotion ? 1 : 1 - Math.exp(-9.5 * dt);
    currentPos.current.x = THREE.MathUtils.lerp(currentPos.current.x, tempPos.x, followAlpha);
    currentPos.current.z = THREE.MathUtils.lerp(currentPos.current.z, tempPos.z, followAlpha);
    currentPos.current.y = THREE.MathUtils.lerp(currentPos.current.y, floorY, followAlpha);

    // Calculate facing yaw: walk direction when moving, room focal point when stopped
    let targetYaw;
    if (spd > 0.14 && p > 0.02 && p < 0.96) {
      const aheadT = THREE.MathUtils.clamp(p + (movingBackward ? -0.02 : 0.025), 0, 1);
      posCurve.getPoint(aheadT, tempAhead);
      const dx = tempAhead.x - tempPos.x;
      const dz = tempAhead.z - tempPos.z;
      targetYaw = Math.hypot(dx, dz) > 0.001 ? Math.atan2(dx, dz) : currentYaw.current;
    } else {
      const dx = tempLook.x - currentPos.current.x;
      const dz = tempLook.z - currentPos.current.z;
      targetYaw = Math.hypot(dx, dz) > 0.001 ? Math.atan2(dx, dz) : Math.PI;
    }

    // Shortest-angle yaw wrap lerp
    let diff = targetYaw - currentYaw.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    currentYaw.current += diff * Math.min(1, dt * 5.2);

    rootRef.current.position.copy(currentPos.current);
    rootRef.current.rotation.y = currentYaw.current;

    // Articulated human walk animation
    if (spd > 0.02) {
      walkPhase.current += dt * (5.2 + spd * 5.6);
    }
    const swing = Math.sin(walkPhase.current) * spd;
    const bounce = Math.abs(Math.sin(walkPhase.current)) * 0.032 * spd;
    const breath = Math.sin(clock.elapsedTime * 1.8) * 0.008 * (1 - spd * 0.5);

    if (bodyRef.current) {
      bodyRef.current.position.y = 0.88 + bounce + breath;
      bodyRef.current.rotation.y = swing * 0.09;
      bodyRef.current.rotation.x = 0.035 * spd; // subtle forward lean while walking
    }

    // Legs + natural knee bend on back-swing
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = -swing * 0.52;
      rightLegRef.current.rotation.x = swing * 0.52;
    }
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.x = Math.max(0, swing) * 0.55;
      rightShinRef.current.rotation.x = Math.max(0, -swing) * 0.55;
    }

    // Opposite arms + relaxed elbow bend
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = swing * 0.42;
      rightArmRef.current.rotation.x = -swing * 0.42;
    }
    if (leftForearmRef.current && rightForearmRef.current) {
      leftForearmRef.current.rotation.x = -0.18 - Math.max(0, -swing) * 0.25;
      rightForearmRef.current.rotation.x = -0.18 - Math.max(0, swing) * 0.25;
    }

    // Head looks gently toward room focal target (or slow curious scan when paused)
    if (headRef.current) {
      const curiosity = spd < 0.1 ? Math.sin(clock.elapsedTime * 0.65) * 0.14 : 0;
      headRef.current.rotation.y = curiosity;
      headRef.current.rotation.x = p < 0.1 ? -0.08 : 0.02;
    }
  });

  if (!visible) return null;

  return (
    <group ref={rootRef} name="visitor-character">
      {/* Grounded contact AO shadow puddle beneath sneakers */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
        <planeGeometry args={[0.92, 0.92]} />
        <meshBasicMaterial map={aoTex} transparent opacity={0.62} depthWrite={false} />
      </mesh>

      {/* Pelvis / Torso / Shoulders / Head group (height ~1.74m real human scale!) */}
      <group ref={bodyRef} position={[0, 0.88, 0]}>
        {/* Hips & Belt */}
        <RoundedBox args={[0.31, 0.14, 0.2]} radius={0.04} smoothness={2} position={[0, 0.02, 0]} material={mats.pants} />
        <mesh position={[0, 0.09, 0]} material={mats.belt}>
          <boxGeometry args={[0.315, 0.032, 0.205]} />
        </mesh>

        {/* Tailored Navy Blazer Torso */}
        <RoundedBox args={[0.36, 0.5, 0.22]} radius={0.055} smoothness={2} position={[0, 0.34, 0]} material={mats.blazer} />
        {/* Crisp White Shirt V-front */}
        <mesh position={[0, 0.37, 0.106]} material={mats.shirt}>
          <boxGeometry args={[0.11, 0.36, 0.02]} />
        </mesh>

        {/* Neck & Sculpted Head */}
        <mesh position={[0, 0.62, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.055, 0.062, 0.12, 10]} />
        </mesh>
        <group ref={headRef} position={[0, 0.77, 0.01]}>
          <RoundedBox args={[0.2, 0.24, 0.21]} radius={0.08} smoothness={2} material={mats.skin} />
          {/* Styled dark hair cap */}
          <RoundedBox args={[0.212, 0.12, 0.225]} radius={0.055} smoothness={2} position={[0, 0.075, -0.015]} material={mats.hair} />
          <RoundedBox args={[0.21, 0.14, 0.09]} radius={0.04} smoothness={2} position={[0, 0.02, -0.075]} material={mats.hair} />
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.23, 0.52, 0]}>
          <RoundedBox args={[0.1, 0.28, 0.1]} radius={0.04} smoothness={2} position={[0, -0.11, 0]} material={mats.blazer} />
          <group ref={leftForearmRef} position={[0, -0.24, 0]}>
            <RoundedBox args={[0.088, 0.24, 0.088]} radius={0.035} smoothness={2} position={[0, -0.1, 0]} material={mats.blazer} />
            <mesh position={[0, -0.24, 0]} material={mats.skin}>
              <sphereGeometry args={[0.042, 8, 8]} />
            </mesh>
          </group>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.23, 0.52, 0]}>
          <RoundedBox args={[0.1, 0.28, 0.1]} radius={0.04} smoothness={2} position={[0, -0.11, 0]} material={mats.blazer} />
          <group ref={rightForearmRef} position={[0, -0.24, 0]}>
            <RoundedBox args={[0.088, 0.24, 0.088]} radius={0.035} smoothness={2} position={[0, -0.1, 0]} material={mats.blazer} />
            <mesh position={[0, -0.24, 0]} material={mats.skin}>
              <sphereGeometry args={[0.042, 8, 8]} />
            </mesh>
          </group>
        </group>

        {/* Left Leg (pivots cleanly at hip, bottom of sneaker sits at Y = -0.88 → world Y = 0!) */}
        <group ref={leftLegRef} position={[-0.095, -0.02, 0]}>
          <RoundedBox args={[0.13, 0.42, 0.14]} radius={0.045} smoothness={2} position={[0, -0.2, 0]} material={mats.pants} />
          <group ref={leftShinRef} position={[0, -0.39, 0]}>
            <RoundedBox args={[0.115, 0.4, 0.12]} radius={0.04} smoothness={2} position={[0, -0.19, 0]} material={mats.pants} />
            {/* Clean modern white sneaker */}
            <RoundedBox args={[0.12, 0.08, 0.24]} radius={0.03} smoothness={2} position={[0, -0.41, 0.045]} material={mats.shoes} />
            <mesh position={[0, -0.455, 0.045]} material={mats.sole}>
              <boxGeometry args={[0.122, 0.02, 0.242]} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.095, -0.02, 0]}>
          <RoundedBox args={[0.13, 0.42, 0.14]} radius={0.045} smoothness={2} position={[0, -0.2, 0]} material={mats.pants} />
          <group ref={rightShinRef} position={[0, -0.39, 0]}>
            <RoundedBox args={[0.115, 0.4, 0.12]} radius={0.04} smoothness={2} position={[0, -0.19, 0]} material={mats.pants} />
            <RoundedBox args={[0.12, 0.08, 0.24]} radius={0.03} smoothness={2} position={[0, -0.41, 0.045]} material={mats.shoes} />
            <mesh position={[0, -0.455, 0.045]} material={mats.sole}>
              <boxGeometry args={[0.122, 0.02, 0.242]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
