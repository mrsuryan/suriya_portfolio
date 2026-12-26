import React, { useMemo, useState } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import {
  getWalnutTexture,
  getCertificateCanvasTexture,
  getCodeScreenTexture,
  getContactAOTexture,
  getLightPoolTexture,
  getSunbeamTexture,
} from "../utils/textures";
import { CERTIFICATES } from "../../data/portfolioData";

/**
 * SCENE 05: PROFESSIONAL WORKSPACE — Office & Certificate Wall
 * ZERO pointLights, ZERO <Html transform> CSS3D lag!
 */
export default function OfficeRoom({ onOpenCertificate }) {
  const [certHover, setCertHover] = useState(false);

  const walnutMap = useMemo(() => getWalnutTexture(2, 1), []);
  const primaryCert = CERTIFICATES[0];
  const certTex = useMemo(
    () => getCertificateCanvasTexture(primaryCert.title, primaryCert.issuer, primaryCert.period),
    [primaryCert.title, primaryCert.issuer, primaryCert.period]
  );
  const screenTex = useMemo(() => getCodeScreenTexture("react"), []);
  const aoTex = useMemo(() => getContactAOTexture(0.75), []);
  const warmGlow = useMemo(() => getLightPoolTexture("#ffdca8"), []);
  const coneTex = useMemo(() => getSunbeamTexture(), []);

  return (
    <group name="room-office">
      {/* Baked Contact AO under desk & chair */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.4, 0.011, -14.5]}>
        <planeGeometry args={[2.9, 2.5]} />
        <meshBasicMaterial map={aoTex} transparent opacity={0.6} depthWrite={false} />
      </mesh>

      {/* Executive Walnut Desk */}
      <group position={[-1.4, 0, -14.2]}>
        <RoundedBox args={[2.1, 0.06, 0.96]} radius={0.02} smoothness={2} position={[0, 0.74, 0]}>
          <meshStandardMaterial map={walnutMap} roughness={0.38} metalness={0.05} />
        </RoundedBox>
        {[-0.92, 0.92].map((lx, i) => (
          <mesh key={i} position={[lx, 0.37, 0]}>
            <boxGeometry args={[0.06, 0.74, 0.8]} />
            <meshStandardMaterial color="#181b20" metalness={0.82} roughness={0.32} />
          </mesh>
        ))}
        {/* Sleek Laptop */}
        <group position={[-0.25, 0.78, 0.05]}>
          <mesh>
            <boxGeometry args={[0.42, 0.018, 0.28]} />
            <meshStandardMaterial color="#2a2f3a" metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.14, -0.14]} rotation={[-0.2, 0, 0]}>
            <boxGeometry args={[0.42, 0.28, 0.014]} />
            <meshStandardMaterial map={screenTex} emissiveMap={screenTex} emissive="#ffffff" emissiveIntensity={0.48} />
          </mesh>
        </group>
        {/* Brass Desk Lamp */}
        <mesh position={[0.72, 0.98, -0.18]}>
          <cylinderGeometry args={[0.02, 0.02, 0.42, 10]} />
          <meshStandardMaterial color="#d4af7a" metalness={0.88} roughness={0.25} />
        </mesh>
        <mesh position={[0.72, 1.18, -0.18]}>
          <coneGeometry args={[0.14, 0.16, 14, 1, true]} />
          <meshStandardMaterial color="#d4af7a" emissive="#ffd696" emissiveIntensity={1.15} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Leather Executive Chair w/ Armrests */}
      <group position={[-1.4, 0, -15.1]}>
        <RoundedBox args={[0.58, 0.09, 0.56]} radius={0.03} smoothness={2} position={[0, 0.48, 0]}>
          <meshStandardMaterial color="#2a2420" roughness={0.62} />
        </RoundedBox>
        <RoundedBox args={[0.54, 0.76, 0.08]} radius={0.03} smoothness={2} position={[0, 0.88, -0.26]}>
          <meshStandardMaterial color="#2a2420" roughness={0.62} />
        </RoundedBox>
        <mesh position={[-0.31, 0.66, -0.02]}>
          <boxGeometry args={[0.05, 0.04, 0.3]} />
          <meshStandardMaterial color="#181b20" metalness={0.7} />
        </mesh>
        <mesh position={[0.31, 0.66, -0.02]}>
          <boxGeometry args={[0.05, 0.04, 0.3]} />
          <meshStandardMaterial color="#181b20" metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.036, 0.04, 0.48, 10]} />
          <meshStandardMaterial color="#16181c" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.04, 5]} />
          <meshStandardMaterial color="#16181c" metalness={0.85} roughness={0.35} />
        </mesh>
      </group>

      {/* Architectural Wall Bookshelf */}
      <group position={[4.62, 0, -13.6]}>
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[0.38, 2.5, 2.4]} />
          <meshStandardMaterial color="#1d2026" roughness={0.65} />
        </mesh>
        {[0.55, 1.15, 1.75, 2.35].map((y, i) => (
          <mesh key={i} position={[-0.08, y, 0]}>
            <boxGeometry args={[0.36, 0.04, 2.32]} />
            <meshStandardMaterial map={walnutMap} roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[-0.08, 1.32, -0.6]}>
          <boxGeometry args={[0.2, 0.3, 0.34]} />
          <meshStandardMaterial color="#2f4156" roughness={0.8} />
        </mesh>
        <mesh position={[-0.08, 1.92, 0.55]}>
          <cylinderGeometry args={[0.09, 0.11, 0.28, 12]} />
          <meshStandardMaterial color="#dfd8cf" roughness={0.4} />
        </mesh>
      </group>

      {/* Illuminated Clickable Digital Certificate Display */}
      <group
        position={[-4.04, 1.76, -13.8]}
        rotation={[0, Math.PI / 2, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setCertHover(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setCertHover(false);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onOpenCertificate?.(primaryCert);
        }}
      >
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[2.3, 1.8]} />
          <meshBasicMaterial
            map={warmGlow}
            transparent
            opacity={certHover ? 0.65 : 0.42}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[1.64, 1.18, 0.06]} />
          <meshStandardMaterial
            color={certHover ? "#e5c58e" : "#b8955c"}
            metalness={0.82}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0, 0, 0.034]}>
          <planeGeometry args={[1.5, 1.04]} />
          <meshStandardMaterial
            map={certTex}
            emissiveMap={certTex}
            emissive="#fff6e6"
            emissiveIntensity={certHover ? 0.48 : 0.28}
            roughness={0.38}
          />
        </mesh>
        <mesh position={[0, 0.68, 0.14]}>
          <boxGeometry args={[0.85, 0.03, 0.05]} />
          <meshStandardMaterial color="#d4af7a" emissive="#ffdfa8" emissiveIntensity={1.8} />
        </mesh>
      </group>

      {/* Pendant Lamp + Soft Volumetric Cone */}
      <group position={[-1.4, 2.85, -14.2]}>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.7, 6]} />
          <meshStandardMaterial color="#181b20" metalness={0.8} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.18, 0.28, 0.14, 16]} />
          <meshStandardMaterial color="#20242c" emissive="#ffdfa8" emissiveIntensity={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.95, 0]}>
          <planeGeometry args={[1.8, 1.9]} />
          <meshBasicMaterial
            map={coneTex}
            transparent
            opacity={0.24}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
