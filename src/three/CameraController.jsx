import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CAMERA_WAYPOINTS } from "../data/houseLayout";
import { walkthroughAudio } from "./utils/footstepAudio";

/**
 * Human-Walkthrough Camera Engine (V2).
 * Feels like a real visitor physically walking through a modern home:
 *  • Scroll-velocity head-bob & subtle lateral shoulder sway
 *  • Calm breathing idle motion when paused inside any room
 *  • Anticipatory doorway gaze (eyes lead the shoulders slightly)
 *  • Optional synthesized footstep sound synced to step cycle
 */
export default function CameraController({ progressRef, device, viewMode = "3p" }) {
  const { camera, size } = useThree();
  const currentPos = useRef(new THREE.Vector3(...CAMERA_WAYPOINTS[0].pos));
  const currentTarget = useRef(new THREE.Vector3(...CAMERA_WAYPOINTS[0].target));
  const pointer = useRef({ x: 0, y: 0 });
  const lastProgress = useRef(0);
  const walkPhase = useRef(0);
  const lastStepSide = useRef(1);
  const smoothSpeed = useRef(0);

  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempTarget = useMemo(() => new THREE.Vector3(), []);
  const aheadTarget = useMemo(() => new THREE.Vector3(), []);

  const { posCurve, targetCurve } = useMemo(() => {
    const posPoints = CAMERA_WAYPOINTS.map((w) => new THREE.Vector3(...w.pos));
    const targetPoints = CAMERA_WAYPOINTS.map((w) => new THREE.Vector3(...w.target));
    return {
      posCurve: new THREE.CatmullRomCurve3(posPoints, false, "catmullrom", 0.45),
      targetCurve: new THREE.CatmullRomCurve3(targetPoints, false, "catmullrom", 0.45),
    };
  }, []);

  // Aspect-compensated FOV: Three.js uses vertical FOV, so narrow portrait phones
  // need a wider vFOV to keep horizontal framing natural (no keyhole cropping!).
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    let nextFov = 46;
    if (aspect < 0.62) {
      nextFov = 82; // Narrow portrait phones (320px–430px)
    } else if (aspect < 0.85) {
      nextFov = 74; // Tall phones / portrait foldables
    } else if (aspect < 1.15) {
      nextFov = 62; // Portrait tablets / square screens
    } else if (size.width <= 1024) {
      nextFov = 52; // Landscape tablets
    } else if (aspect > 2.05) {
      nextFov = 44; // Ultrawide
    }
    if (camera.fov !== nextFov) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  useEffect(() => {
    if (device.isMobile || device.reducedMotion) return;
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [device.isMobile, device.reducedMotion]);

  useEffect(() => {
    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);
  }, [camera]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);

    // Measure scroll walking velocity
    const rawVel = Math.abs(p - lastProgress.current) / Math.max(dt, 0.008);
    lastProgress.current = p;
    smoothSpeed.current += (Math.min(rawVel * 7.5, 1) - smoothSpeed.current) * Math.min(1, dt * 6);
    const walkAmt = device.reducedMotion ? 0 : smoothSpeed.current;

    if (viewMode === "3p") {
      // Third-person over-the-shoulder cinematic follow behind the walking character!
      const camT = p < 0.06 ? 0 : Math.max(0, p - 0.048);
      posCurve.getPoint(camT, tempPos);
      targetCurve.getPoint(p, tempTarget);

      // Gentle elevated chase view so the character + entire room sit cleanly in frame
      const backScale = p < 0.14 ? 0.0 : 1.0;
      tempPos.y += p < 0.14 ? 0.35 : 0.42 * backScale;
      if (p < 0.06) {
        tempPos.set(2.4, 2.35, 17.8);
        tempTarget.set(0.0, 1.35, 8.2);
      } else {
        // Keep eyes angled slightly downward through the character toward the room focal point
        tempTarget.y = THREE.MathUtils.lerp(tempTarget.y, 1.25, 0.35);
      }
    } else {
      // First-person walkthrough mode — slight extra pullback inside Living Room so portrait & sofa fit cleanly
      posCurve.getPoint(p, tempPos);
      targetCurve.getPoint(p, tempTarget);
      if (p >= 0.21 && p <= 0.33) {
        tempPos.x += 0.65;
        tempPos.z += 0.7;
      }

      if (walkAmt > 0.05) {
        const lookAheadT = THREE.MathUtils.clamp(p + 0.025 * walkAmt, 0, 1);
        targetCurve.getPoint(lookAheadT, aheadTarget);
        tempTarget.lerp(aheadTarget, 0.35 * walkAmt);
      }
    }

    // Portrait / small-screen framing: gently pull back along sightline & lower gaze
    // slightly so the full room stays visible above the compact bottom HUD pill.
    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 1.0) {
      const portraitT = THREE.MathUtils.clamp((1.0 - aspect) / 0.52, 0, 1);
      if (p < 0.16) {
        // Exterior: pull back generously so the entire mansion facade fits width-wise
        tempPos.z += 3.4 * portraitT;
        tempPos.y += 0.45 * portraitT;
        tempTarget.y -= 0.15 * portraitT;
      } else if (p < 0.36) {
        // Living Room: step back slightly toward center-right corner (safe inside X=±4.2, Z=+5.6)
        tempPos.x += 0.75 * portraitT;
        tempPos.z += 0.9 * portraitT;
        tempTarget.y -= 0.18 * portraitT;
      } else if (p < 0.54) {
        // Tech Room: pull slightly back (safe inside room) to show all 3 monitors & board
        tempPos.x += 0.65 * portraitT;
        tempPos.z += 0.35 * portraitT;
        tempTarget.y -= 0.15 * portraitT;
      } else if (p < 0.75) {
        // Showroom: step slightly back to show multiple displays + bench
        tempPos.x -= 0.75 * portraitT;
        tempPos.z += 0.25 * portraitT;
        tempTarget.y -= 0.12 * portraitT;
      } else if (p < 0.9) {
        // Office: pull slightly back to frame executive desk + certificate wall
        tempPos.x += 0.55 * portraitT;
        tempPos.z += 0.55 * portraitT;
        tempTarget.y -= 0.12 * portraitT;
      } else {
        // Balcony: show full railing + chairs + panoramic sunset horizon
        tempPos.z += 0.9 * portraitT;
        tempPos.y += 0.18 * portraitT;
      }
    }

    // Natural human walking gait (bob + shoulder sway + synced footstep audio)
    if (!device.reducedMotion) {
      if (walkAmt > 0.03) {
        walkPhase.current += dt * (4.8 + walkAmt * 4.2);
        const bobY = Math.sin(walkPhase.current * 2) * 0.024 * walkAmt;
        const swayX = Math.cos(walkPhase.current) * 0.015 * walkAmt;
        tempPos.y += bobY;
        tempPos.x += swayX;

        // Trigger soft footstep right at lowest point of stride
        const side = Math.sin(walkPhase.current) >= 0 ? 1 : -1;
        if (side !== lastStepSide.current && walkAmt > 0.16) {
          lastStepSide.current = side;
          const surface = p < 0.15 || p > 0.88 ? "stone" : p >= 0.56 && p < 0.76 ? "terrazzo" : "wood";
          walkthroughAudio.playStep(surface);
        }
      }

      // Calm breathing idle drift when standing inside a room
      const breath = Math.sin(clock.elapsedTime * 1.45) * 0.0045 * (1 - walkAmt * 0.6);
      tempPos.y += breath;

      // Gentle desktop look-around parallax
      if (!device.isMobile) {
        tempPos.x += pointer.current.x * 0.13;
        tempPos.y -= pointer.current.y * 0.07;
        tempTarget.x += pointer.current.x * 0.22;
        tempTarget.y -= pointer.current.y * 0.11;
      }
    }

    walkthroughAudio.updateAmbience(p);

    const alpha = device.reducedMotion ? 1 : 1 - Math.exp(-6.2 * dt);
    currentPos.current.lerp(tempPos, alpha);
    currentTarget.current.lerp(tempTarget, alpha);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);
  });

  return null;
}
