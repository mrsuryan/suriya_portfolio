import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uBottomColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  varying vec3 vWorldPosition;

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y, -0.1, 1.0);
    vec3 col = mix(uBottomColor, uMidColor, smoothstep(-0.05, 0.25, h));
    col = mix(col, uTopColor, smoothstep(0.18, 0.85, h));

    float sunAmount = max(dot(dir, normalize(uSunDir)), 0.0);
    col += uSunColor * pow(sunAmount, 22.0) * 0.55;
    col += uSunColor * pow(sunAmount, 220.0) * 0.85;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Lightweight procedural GLSL sky dome that smoothly transitions
 * from bright golden afternoon (Exterior) to dramatic sunset (Balcony).
 */
export default function SunsetSkyDome({ progressRef }) {
  const matRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color("#2c6296") },
      uMidColor: { value: new THREE.Color("#a8cbe0") },
      uBottomColor: { value: new THREE.Color("#f6d9b8") },
      uSunDir: { value: new THREE.Vector3(0.35, 0.42, -0.82).normalize() },
      uSunColor: { value: new THREE.Color("#ffe5be") },
    }),
    []
  );

  // Pre-allocated colors (zero GC per frame)
  const dayTop = useMemo(() => new THREE.Color("#2a5e94"), []);
  const dayMid = useMemo(() => new THREE.Color("#a6cae0"), []);
  const dayBot = useMemo(() => new THREE.Color("#f5d9b5"), []);
  const daySun = useMemo(() => new THREE.Color("#ffe4b8"), []);

  const sunsetTop = useMemo(() => new THREE.Color("#1f2247"), []);
  const sunsetMid = useMemo(() => new THREE.Color("#c0585e"), []);
  const sunsetBot = useMemo(() => new THREE.Color("#f7a461"), []);
  const sunsetSun = useMemo(() => new THREE.Color("#ffbf7a"), []);

  useFrame(() => {
    if (!matRef.current) return;
    // Shift toward golden sunset mainly during the second half of the walk
    const t = THREE.MathUtils.clamp((progressRef.current - 0.55) / 0.42, 0, 1);
    const e = t * t * (3 - 2 * t);

    matRef.current.uniforms.uTopColor.value.copy(dayTop).lerp(sunsetTop, e);
    matRef.current.uniforms.uMidColor.value.copy(dayMid).lerp(sunsetMid, e);
    matRef.current.uniforms.uBottomColor.value.copy(dayBot).lerp(sunsetBot, e);
    matRef.current.uniforms.uSunColor.value.copy(daySun).lerp(sunsetSun, e);
    matRef.current.uniforms.uSunDir.value
      .set(THREE.MathUtils.lerp(0.35, -0.05, e), THREE.MathUtils.lerp(0.42, 0.08, e), -0.88)
      .normalize();
  });

  return (
    <mesh name="sky-dome" scale={[95, 95, 95]}>
      <sphereGeometry args={[1, 24, 16]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
