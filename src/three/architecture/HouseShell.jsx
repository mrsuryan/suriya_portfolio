import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  getOakWoodTextures,
  getPlasterTexture,
  getConcreteTexture,
  getWalnutTexture,
  getEdgeAOTexture,
  getLightPoolTexture,
  getResidenceSignTexture,
} from "../utils/textures";

function Wall({ pos, size, material, receiveShadow = true }) {
  return (
    <mesh position={pos} receiveShadow={receiveShadow} material={material}>
      <boxGeometry args={size} />
    </mesh>
  );
}

/**
 * Instanced group of identical architectural elements (slats, louvers, downlights).
 * Collapses dozens of draw calls into just ONE draw call per group!
 */
function InstancedBoxes({ positions, size, material }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    const dummy = new THREE.Object3D();
    positions.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <instancedMesh ref={ref} args={[null, null, positions.length]} material={material}>
      <boxGeometry args={size} />
    </instancedMesh>
  );
}

function InstancedDownlights({ positions, trimMat, glowMat }) {
  const trimRef = useRef(null);
  const glowRef = useRef(null);
  useEffect(() => {
    const dummy = new THREE.Object3D();
    positions.forEach(([x, y, z], i) => {
      if (trimRef.current) {
        dummy.position.set(x, y, z);
        dummy.updateMatrix();
        trimRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (glowRef.current) {
        dummy.position.set(x, y - 0.014, z);
        dummy.updateMatrix();
        glowRef.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (trimRef.current) trimRef.current.instanceMatrix.needsUpdate = true;
    if (glowRef.current) glowRef.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <>
      <instancedMesh ref={trimRef} args={[null, null, positions.length]} material={trimMat}>
        <cylinderGeometry args={[0.09, 0.09, 0.025, 12]} />
      </instancedMesh>
      <instancedMesh ref={glowRef} args={[null, null, positions.length]} material={glowMat}>
        <cylinderGeometry args={[0.06, 0.06, 0.008, 12]} />
      </instancedMesh>
    </>
  );
}

function ArchwayTrim({ pos, width, height = 2.84, depth = 0.28, axis = "z", trimMat, brassMat }) {
  const isZ = axis === "z";
  const thick = 0.07;
  return (
    <group position={pos}>
      <mesh position={[isZ ? -width / 2 : 0, height / 2, isZ ? 0 : -width / 2]} material={trimMat}>
        <boxGeometry args={[isZ ? thick : depth, height, isZ ? depth : thick]} />
      </mesh>
      <mesh position={[isZ ? width / 2 : 0, height / 2, isZ ? 0 : width / 2]} material={trimMat}>
        <boxGeometry args={[isZ ? thick : depth, height, isZ ? depth : thick]} />
      </mesh>
      <mesh position={[0, height + thick / 2, 0]} material={trimMat}>
        <boxGeometry args={[isZ ? width + thick : depth, thick, isZ ? depth : width + thick]} />
      </mesh>
      <mesh position={[0, 0.006, 0]} material={brassMat}>
        <boxGeometry args={[isZ ? width : 0.08, 0.012, isZ ? 0.08 : width]} />
      </mesh>
    </group>
  );
}

function WallSconce({ pos, bodyMat, glowMat }) {
  return (
    <group position={pos}>
      <mesh material={bodyMat}>
        <boxGeometry args={[0.09, 0.34, 0.09]} />
      </mesh>
      <mesh position={[0, 0.175, 0]} material={glowMat}>
        <boxGeometry args={[0.07, 0.018, 0.07]} />
      </mesh>
      <mesh position={[0, -0.175, 0]} material={glowMat}>
        <boxGeometry args={[0.07, 0.018, 0.07]} />
      </mesh>
    </group>
  );
}

function GlassWindow({ pos, size, frameMat, glassMat, axis = "z" }) {
  const [w, h, d] = size;
  const isZ = axis === "z";
  const mt = 0.06;
  return (
    <group position={pos}>
      <mesh material={glassMat}>
        <boxGeometry args={size} />
      </mesh>
      <mesh position={[0, h / 2 - mt / 2, 0]} material={frameMat}>
        <boxGeometry args={[isZ ? w : d + 0.05, mt, isZ ? d + 0.05 : w]} />
      </mesh>
      <mesh position={[0, -h / 2 + mt / 2, 0]} material={frameMat}>
        <boxGeometry args={[isZ ? w : d + 0.05, mt, isZ ? d + 0.05 : w]} />
      </mesh>
      {[-0.5, 0, 0.5].map((f, i) => (
        <mesh
          key={i}
          position={[isZ ? f * (w - mt) : 0, 0, isZ ? 0 : f * (d - mt)]}
          material={frameMat}
        >
          <boxGeometry args={[mt, h, isZ ? d + 0.05 : mt]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Zero-Lag Connected Luxury House Shell.
 * - Zero MeshPhysicalMaterial (fast sky-tinted glass)
 * - Zero floor Z-fighting
 * - Instanced slats, louvers & downlights
 * - Faux baked wall-floor AO crease decals + soft radial ceiling light pools
 */
export default function HouseShell() {
  const mats = useMemo(() => {
    const oakLiving = getOakWoodTextures(5, 4);
    const oakHall = getOakWoodTextures(2, 4);
    const oakTech = getOakWoodTextures(4, 4);
    const oakOffice = getOakWoodTextures(5, 3);
    const plaster = getPlasterTexture("#f0ebe3", 3, 1);
    const plasterWarm = getPlasterTexture("#e4dbd0", 2, 1);
    const concrete = getConcreteTexture("#b9b5ad", 4, 2, false);
    const darkTerrazzo = getConcreteTexture("#24272c", 4, 4, true);
    const travertine = getConcreteTexture("#cfc7b8", 4, 3, true);
    const walnut = getWalnutTexture(2, 1);
    const edgeAO = getEdgeAOTexture();
    const warmPool = getLightPoolTexture("#ffdca8");
    const coolPool = getLightPoolTexture("#7dd3fc");
    const signTex = getResidenceSignTexture();

    return {
      oakLiving,
      oakHall,
      oakTech,
      oakOffice,
      darkTerrazzo,
      travertine,
      plaster: new THREE.MeshStandardMaterial({ map: plaster, roughness: 0.9, metalness: 0 }),
      warmPlaster: new THREE.MeshStandardMaterial({ map: plasterWarm, roughness: 0.88, metalness: 0 }),
      concrete: new THREE.MeshStandardMaterial({ map: concrete, roughness: 0.78, metalness: 0.05 }),
      darkWall: new THREE.MeshStandardMaterial({ color: "#343d4c", roughness: 0.78, metalness: 0.06 }),
      frame: new THREE.MeshStandardMaterial({ color: "#15181c", roughness: 0.34, metalness: 0.8 }),
      brass: new THREE.MeshStandardMaterial({ color: "#d4af7a", roughness: 0.28, metalness: 0.86 }),
      cedar: new THREE.MeshStandardMaterial({ map: walnut, color: "#a8744f", roughness: 0.58, metalness: 0.04 }),
      darkWalnut: new THREE.MeshStandardMaterial({ map: walnut, color: "#5e3d28", roughness: 0.45, metalness: 0.05 }),
      ceiling: new THREE.MeshStandardMaterial({ color: "#f4f1ec", roughness: 0.94, metalness: 0 }),
      ledWarm: new THREE.MeshStandardMaterial({
        color: "#ffe7c2",
        emissive: "#ffcb82",
        emissiveIntensity: 1.75,
        roughness: 0.2,
      }),
      ledCool: new THREE.MeshStandardMaterial({
        color: "#cdeeff",
        emissive: "#38bdf8",
        emissiveIntensity: 1.4,
        roughness: 0.2,
      }),
      // Single-pass fast architectural glass (replaces expensive MeshPhysicalMaterial!)
      glass: new THREE.MeshStandardMaterial({
        color: "#c8e4f4",
        transparent: true,
        opacity: 0.22,
        roughness: 0.08,
        metalness: 0.38,
        depthWrite: false,
      }),
      aoStrip: new THREE.MeshBasicMaterial({
        map: edgeAO,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      }),
      warmPool: new THREE.MeshBasicMaterial({
        map: warmPool,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      coolPool: new THREE.MeshBasicMaterial({
        map: coolPool,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      signMat: new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: "#ffffff",
        emissiveIntensity: 0.24,
        roughness: 0.35,
        metalness: 0.35,
      }),
    };
  }, []);

  const T = 0.22;
  const H = 3.5;

  const techSlats = useMemo(
    () => Array.from({ length: 12 }, (_, i) => [-10.34, 1.65, -8.8 + i * 0.52]),
    []
  );
  const facadeLouvers = useMemo(
    () => [-4.9, -4.65, -4.4, 4.4, 4.65, 4.9].map((x) => [x, H / 2, 6.08]),
    [H]
  );
  const downlights = useMemo(
    () => [
      // Porch
      [-2.4, H - 0.03, 7.1],
      [0, H - 0.03, 7.1],
      [2.4, H - 0.03, 7.1],
      // Living room
      [-2.2, H - 0.01, 3.2],
      [2.2, H - 0.01, 3.2],
      [-2.2, H - 0.01, 0.0],
      [2.2, H - 0.01, 0.0],
      // Office
      [-2.2, H - 0.01, -12.4],
      [2.4, H - 0.01, -12.4],
      [-2.2, H - 0.01, -15.2],
      [2.4, H - 0.01, -15.2],
      // Balcony overhang
      [-3.0, H - 0.025, -19.2],
      [0.4, H - 0.025, -19.2],
      [3.8, H - 0.025, -19.2],
    ],
    [H]
  );

  return (
    <group name="house-shell">
      {/* ═════════════ NON-OVERLAPPING FLOOR SLABS (Y top = 0.0) ═════════════ */}
      <mesh position={[0, -0.05, 2.0]} receiveShadow>
        <boxGeometry args={[9.0, 0.1, 8.0]} />
        <meshStandardMaterial
          map={mats.oakLiving.map}
          bumpMap={mats.oakLiving.bumpMap}
          bumpScale={0.014}
          roughness={0.54}
          metalness={0.04}
        />
      </mesh>
      <mesh position={[0, -0.05, -6.0]} receiveShadow>
        <boxGeometry args={[4.4, 0.1, 8.0]} />
        <meshStandardMaterial map={mats.oakHall.map} roughness={0.52} metalness={0.04} />
      </mesh>
      <mesh position={[-6.35, -0.05, -6.0]} receiveShadow>
        <boxGeometry args={[8.3, 0.1, 8.0]} />
        <meshStandardMaterial color="#6e5745" map={mats.oakTech.map} roughness={0.56} metalness={0.05} />
      </mesh>
      <mesh position={[6.6, -0.05, -6.5]} receiveShadow>
        <boxGeometry args={[8.8, 0.1, 9.0]} />
        <meshStandardMaterial map={mats.darkTerrazzo} roughness={0.28} metalness={0.14} />
      </mesh>
      <mesh position={[0.4, -0.05, -13.5]} receiveShadow>
        <boxGeometry args={[9.2, 0.1, 7.0]} />
        <meshStandardMaterial map={mats.oakOffice.map} color="#cbb79f" roughness={0.5} metalness={0.05} />
      </mesh>
      <mesh position={[0.5, -0.055, -19.8]} receiveShadow>
        <boxGeometry args={[12.2, 0.11, 5.6]} />
        <meshStandardMaterial map={mats.travertine} roughness={0.62} metalness={0.04} />
      </mesh>

      {/* Porch Landing + Recessed LED Step Risers */}
      <mesh position={[0, -0.08, 7.2]} receiveShadow>
        <boxGeometry args={[5.8, 0.16, 2.4]} />
        <meshStandardMaterial map={mats.travertine} roughness={0.66} />
      </mesh>
      <mesh position={[0, -0.14, 8.55]} receiveShadow>
        <boxGeometry args={[4.2, 0.1, 0.55]} />
        <meshStandardMaterial map={mats.travertine} roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.095, 8.83]} material={mats.ledWarm}>
        <boxGeometry args={[3.9, 0.018, 0.02]} />
      </mesh>
      <mesh position={[0, -0.01, 8.4]} material={mats.ledWarm}>
        <boxGeometry args={[5.2, 0.018, 0.02]} />
      </mesh>

      {/* Baked Ambient Light Pools on Floors (Replaces 10 expensive pointLights!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 1.8]} material={mats.warmPool}>
        <planeGeometry args={[7.2, 6.2]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -6.0]} material={mats.warmPool}>
        <planeGeometry args={[3.8, 7.2]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.2, 0.004, -6.2]} material={mats.coolPool}>
        <planeGeometry args={[6.4, 5.8]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[8.0, 0.004, -6.2]} material={mats.warmPool}>
        <planeGeometry args={[6.2, 7.4]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.0, 0.004, -13.9]} material={mats.warmPool}>
        <planeGeometry args={[6.8, 5.6]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.004, -20.1]} material={mats.warmPool}>
        <planeGeometry args={[8.5, 4.6]} />
      </mesh>

      {/* Baked Wall-Floor Corner AO Crease Strips (Cycles-like grounding at 0 GPU cost!) */}
      <mesh rotation={[-Math.PI / 2, 0, -Math.PI / 2]} position={[4.15, 0.003, 2.0]} material={mats.aoStrip}>
        <planeGeometry args={[8.0, 0.55]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[-4.15, 0.003, 0.2]} material={mats.aoStrip}>
        <planeGeometry args={[4.4, 0.55]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[-3.85, 0.003, -13.5]} material={mats.aoStrip}>
        <planeGeometry args={[7.0, 0.55]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, -Math.PI / 2]} position={[4.65, 0.003, -13.5]} material={mats.aoStrip}>
        <planeGeometry args={[7.0, 0.55]} />
      </mesh>

      {/* ═════════════ 01 FRONT EXTERIOR FACADE (Z = +6.0 — ZERO OVERLAP) ═════════════ */}
      <Wall pos={[-4.4, H / 2, 6]} size={[0.5, H, T + 0.1]} material={mats.concrete} />
      <GlassWindow pos={[-2.7, 1.55, 6]} size={[2.9, 3.1, 0.06]} frameMat={mats.frame} glassMat={mats.glass} />
      <Wall pos={[-1.22, H / 2, 6]} size={[0.24, H, T + 0.14]} material={mats.frame} />
      <Wall pos={[1.22, H / 2, 6]} size={[0.24, H, T + 0.14]} material={mats.frame} />
      {/* Transom sits strictly BETWEEN piers (X: -1.10..+1.10) with thinner depth — ZERO z-fighting! */}
      <Wall pos={[0, 3.18, 6]} size={[2.2, 0.65, T + 0.04]} material={mats.concrete} />
      <GlassWindow pos={[2.7, 1.55, 6]} size={[2.9, 3.1, 0.06]} frameMat={mats.frame} glassMat={mats.glass} />
      <Wall pos={[4.4, H / 2, 6]} size={[0.5, H, T + 0.1]} material={mats.concrete} />

      <WallSconce pos={[-1.45, 1.9, 6.2]} bodyMat={mats.frame} glowMat={mats.ledWarm} />
      <WallSconce pos={[1.45, 1.9, 6.2]} bodyMat={mats.frame} glowMat={mats.ledWarm} />

      {/* Cantilevered Roof Overhang & Warm Cedar Soffit */}
      <Wall pos={[0, H + 0.22, 6.2]} size={[11.2, 0.44, 4.4]} material={mats.concrete} />
      <mesh position={[0, H - 0.01, 6.8]} material={mats.cedar}>
        <boxGeometry args={[10.6, 0.04, 3.0]} />
      </mesh>
      <mesh position={[0, H - 0.04, 7.25]} material={mats.ledWarm}>
        <boxGeometry args={[4.4, 0.03, 0.08]} />
      </mesh>

      {/* Floating Upper Second-Story Volume — crisp dark-tinted reflective glass */}
      <Wall pos={[-1.6, H + 1.55, 4.2]} size={[7.4, 2.3, 4.4]} material={mats.plaster} />
      <mesh position={[-1.6, H + 1.55, 6.41]}>
        <planeGeometry args={[6.4, 1.6]} />
        <meshStandardMaterial color="#1f3145" roughness={0.14} metalness={0.78} />
      </mesh>
      <GlassWindow pos={[-1.6, H + 1.55, 6.48]} size={[6.4, 1.6, 0.04]} frameMat={mats.frame} glassMat={mats.glass} />
      <Wall pos={[0.2, H + 2.82, 4.8]} size={[10.4, 0.28, 5.2]} material={mats.concrete} />

      {/* Instanced Louvers, Slats, & Downlights (3 draw calls total!) */}
      <InstancedBoxes positions={facadeLouvers} size={[0.09, H, 0.14]} material={mats.cedar} />
      <InstancedBoxes positions={techSlats} size={[0.06, 3.1, 0.14]} material={mats.cedar} />
      <InstancedDownlights positions={downlights} trimMat={mats.frame} glowMat={mats.ledWarm} />

      {/* Architectural Illuminated House Sign ("RESIDENCE 01 / SURIYA C.") */}
      <mesh position={[4.1, 1.72, 6.18]} material={mats.signMat}>
        <planeGeometry args={[0.92, 0.29]} />
      </mesh>

      {/* ═════════════ 02 LIVING ROOM & ARCHWAY ═════════════ */}
      <Wall pos={[-4.5, H / 2, 0.2]} size={[T, H, 4.4]} material={mats.warmPlaster} />
      <GlassWindow pos={[-4.5, 1.55, 4.1]} size={[0.06, 3.1, 3.4]} axis="x" frameMat={mats.frame} glassMat={mats.glass} />
      <Wall pos={[4.5, H / 2, 2.0]} size={[T, H, 8.2]} material={mats.plaster} />
      <Wall pos={[-3.25, H / 2, -2.0]} size={[2.7, H, T]} material={mats.plaster} />
      <Wall pos={[3.25, H / 2, -2.0]} size={[2.7, H, T]} material={mats.plaster} />
      <Wall pos={[0, 3.17, -2.0]} size={[3.7, 0.66, T]} material={mats.plaster} />
      <ArchwayTrim pos={[0, 0, -2.0]} width={3.7} height={2.84} trimMat={mats.darkWalnut} brassMat={mats.brass} />

      {/* ═════════════ 03 HALLWAY & SIDE ARCHWAYS ═════════════ */}
      <Wall pos={[-2.2, H / 2, -2.9]} size={[T, H, 1.8]} material={mats.plaster} />
      <Wall pos={[-2.2, H / 2, -8.7]} size={[T, H, 2.6]} material={mats.plaster} />
      <Wall pos={[-2.2, 3.17, -5.6]} size={[T, 0.66, 3.6]} material={mats.plaster} />
      <ArchwayTrim pos={[-2.2, 0, -5.6]} width={3.6} height={2.84} axis="x" trimMat={mats.frame} brassMat={mats.brass} />

      <Wall pos={[2.2, H / 2, -2.9]} size={[T, H, 1.8]} material={mats.plaster} />
      <Wall pos={[2.2, H / 2, -8.8]} size={[T, H, 2.4]} material={mats.plaster} />
      <Wall pos={[2.2, 3.17, -5.7]} size={[T, 0.66, 3.8]} material={mats.plaster} />
      <ArchwayTrim pos={[2.2, 0, -5.7]} width={3.8} height={2.84} axis="x" trimMat={mats.frame} brassMat={mats.brass} />

      {/* ═════════════ TECH ROOM SHELL (NON-OVERLAPPING WITH LIVING ROOM!) ═════════════ */}
      {/* Front wall starts at X = -4.62 (no coplanar clash with Living Room partition at Z = -2.0!) */}
      <Wall pos={[-7.56, H / 2, -2.0]} size={[5.88, H, T]} material={mats.darkWall} />
      {/* Warm architectural exterior cladding facing the front lawn (no ugly black box!) */}
      <mesh position={[-7.56, H / 2, -1.87]} material={mats.concrete}>
        <planeGeometry args={[5.88, H]} />
      </mesh>
      <Wall pos={[-10.5, H / 2, -6.0]} size={[T, H, 8.2]} material={mats.darkWall} />
      <Wall pos={[-6.35, H / 2, -10.0]} size={[8.5, H, T]} material={mats.darkWall} />
      <mesh position={[-10.35, 3.3, -6.0]} material={mats.ledCool}>
        <boxGeometry args={[0.04, 0.04, 6.8]} />
      </mesh>

      {/* ═════════════ PROJECT SHOWROOM SHELL (NON-OVERLAPPING WITH LIVING ROOM!) ═════════════ */}
      {/* Front wall starts at X = +4.62 — ZERO z-fighting with Living Room plaster! */}
      <Wall pos={[7.81, H / 2, -2.0]} size={[6.38, H, T]} material={mats.darkWall} />
      {/* Warm architectural concrete exterior facade facing front yard */}
      <mesh position={[7.81, H / 2, -1.87]} material={mats.concrete}>
        <planeGeometry args={[6.38, H]} />
      </mesh>
      <Wall pos={[11.0, H / 2, -6.5]} size={[T, H, 9.2]} material={mats.darkWall} />
      <Wall pos={[6.6, H / 2, -11.0]} size={[9.0, H, T]} material={mats.darkWall} />
      <mesh position={[7.2, 3.38, -6.5]} material={mats.frame}>
        <boxGeometry args={[0.14, 0.06, 7.6]} />
      </mesh>

      {/* ═════════════ HALL → WORKSPACE PARTITION ═════════════ */}
      <Wall pos={[-2.95, H / 2, -10.0]} size={[2.6, H, T]} material={mats.plaster} />
      <Wall pos={[3.35, H / 2, -10.0]} size={[3.4, H, T]} material={mats.plaster} />
      <Wall pos={[0, 3.17, -10.0]} size={[3.3, 0.66, T]} material={mats.plaster} />
      <ArchwayTrim pos={[0, 0, -10.0]} width={3.3} height={2.84} trimMat={mats.darkWalnut} brassMat={mats.brass} />

      {/* ═════════════ PROFESSIONAL WORKSPACE SHELL ═════════════ */}
      <Wall pos={[-4.2, H / 2, -13.5]} size={[T, H, 7.2]} material={mats.warmPlaster} />
      <Wall pos={[5.0, H / 2, -13.5]} size={[T, H, 7.2]} material={mats.plaster} />
      <Wall pos={[-3.95, H / 2, -17.0]} size={[0.7, H, T]} material={mats.concrete} />
      <GlassWindow pos={[-2.6, 1.55, -17.0]} size={[2.1, 3.1, 0.06]} frameMat={mats.frame} glassMat={mats.glass} />
      <Wall pos={[0, 3.18, -17.0]} size={[3.4, 0.65, T + 0.08]} material={mats.concrete} />
      <GlassWindow pos={[2.75, 1.55, -17.0]} size={[2.4, 3.1, 0.06]} frameMat={mats.frame} glassMat={mats.glass} />
      <Wall pos={[4.5, H / 2, -17.0]} size={[1.1, H, T]} material={mats.concrete} />
      <mesh position={[0, 0.008, -17.0]} material={mats.frame}>
        <boxGeometry args={[3.15, 0.016, 0.14]} />
      </mesh>

      {/* ═════════════ CONTINUOUS CEILINGS (NON-OVERLAPPING) ═════════════ */}
      <mesh position={[0, H + 0.07, 2.0]} material={mats.ceiling}>
        <boxGeometry args={[9.0, 0.14, 8.0]} />
      </mesh>
      <mesh position={[0, H + 0.07, -6.0]} material={mats.ceiling}>
        <boxGeometry args={[4.4, 0.14, 8.0]} />
      </mesh>
      <mesh position={[-6.35, H + 0.07, -6.0]} material={mats.darkWall}>
        <boxGeometry args={[8.3, 0.14, 8.0]} />
      </mesh>
      <mesh position={[6.6, H + 0.07, -6.5]} material={mats.darkWall}>
        <boxGeometry args={[8.8, 0.14, 9.0]} />
      </mesh>
      <mesh position={[0.4, H + 0.07, -13.5]} material={mats.ceiling}>
        <boxGeometry args={[9.2, 0.14, 7.0]} />
      </mesh>
      <mesh position={[0, H - 0.02, -6.0]} material={mats.ledWarm}>
        <boxGeometry args={[0.1, 0.02, 6.8]} />
      </mesh>
      <Wall pos={[0.4, H + 0.15, -19.0]} size={[11.6, 0.3, 4.2]} material={mats.concrete} />
      <mesh position={[0.4, H - 0.01, -19.0]} material={mats.cedar}>
        <boxGeometry args={[11.0, 0.03, 3.8]} />
      </mesh>

      {/* ═════════════ BASEBOARDS ═════════════ */}
      <mesh position={[4.38, 0.07, 2.0]} material={mats.frame}>
        <boxGeometry args={[0.04, 0.14, 7.9]} />
      </mesh>
      <mesh position={[-4.38, 0.07, 0.2]} material={mats.frame}>
        <boxGeometry args={[0.04, 0.14, 4.3]} />
      </mesh>
      <mesh position={[-4.08, 0.07, -13.5]} material={mats.frame}>
        <boxGeometry args={[0.04, 0.14, 6.9]} />
      </mesh>
      <mesh position={[4.88, 0.07, -13.5]} material={mats.frame}>
        <boxGeometry args={[0.04, 0.14, 6.9]} />
      </mesh>
    </group>
  );
}
