import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../../styles/digitalHome.css";

import { getActiveRoom, ROOMS } from "../../data/houseLayout";
import { detectWebGLSupport, getDeviceTier } from "../../three/utils/deviceTier";
import { walkthroughAudio } from "../../three/utils/footstepAudio";
import HomeLoader from "./HomeLoader";
import RoomHUD from "./RoomHUD";
import SkillTooltip from "./SkillTooltip";
import CertificateModal from "./CertificateModal";
import ContactDrawer from "./ContactDrawer";
import ProjectDetailModal from "./ProjectDetailModal";

const DigitalHomeCanvas = lazy(() => import("../../three/DigitalHomeCanvas"));

gsap.registerPlugin(ScrollTrigger);

/**
 * Primary 3D Digital Home experience.
 * Native scroll is never hijacked — GSAP ScrollTrigger scrubs the camera rail cleanly.
 */
export default function DigitalHomeApp({ onSwitchToClassic }) {
  const spacerRef = useRef(null);
  const progressRef = useRef(0);

  const [webglOk] = useState(() => detectWebGLSupport());
  const [qualityMode, setQualityMode] = useState(
    () => window.localStorage.getItem("dh_quality_mode") || "auto"
  );
  const [viewMode, setViewMode] = useState("3p");
  const device = useMemo(() => getDeviceTier(qualityMode), [qualityMode]);
  const [soundOn, setSoundOn] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeRoom, setActiveRoom] = useState(ROOMS[0]);

  // Interactive modals & tooltips
  const [activeSkill, setActiveSkill] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeCert, setActiveCert] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);

  const cycleQuality = useCallback(() => {
    setQualityMode((prev) => {
      const order = ["auto", "high", "balanced", "lite"];
      const next = order[(order.indexOf(prev) + 1) % order.length];
      window.localStorage.setItem("dh_quality_mode", next);
      return next;
    });
  }, []);

  const toggleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === "3p" ? "1p" : "3p"));
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      walkthroughAudio.toggle(next);
      return next;
    });
  }, []);

  useEffect(() => () => walkthroughAudio.dispose(), []);

  // Immediately fall back if WebGL is unsupported
  useEffect(() => {
    if (!webglOk) onSwitchToClassic?.();
  }, [webglOk, onSwitchToClassic]);

  // Safety timeout so loader never blocks indefinitely on very slow devices
  useEffect(() => {
    const t = window.setTimeout(() => setSceneReady(true), 4200);
    return () => window.clearTimeout(t);
  }, []);

  // GSAP ScrollTrigger bound strictly to native scroll on the spacer element
  useEffect(() => {
    const el = spacerRef.current;
    if (!el) return;

    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);

    let lastRoomId = ROOMS[0].id;
    let lastProgressUpdate = 0;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      scrub: device.reducedMotion ? true : 0.85,
      onUpdate: (self) => {
        const p = self.progress;
        progressRef.current = p;

        // Throttle React HUD state updates so 60 FPS WebGL never drops frames
        const now = performance.now();
        if (now - lastProgressUpdate > 45 || p === 0 || p === 1) {
          setProgress(p);
          lastProgressUpdate = now;
        }

        const room = getActiveRoom(p);
        if (room.id !== lastRoomId) {
          lastRoomId = room.id;
          setActiveRoom(room);
          // Dismiss floating skill popover when leaving Tech Room
          if (room.id !== "tech") setActiveSkill(null);
        }
      },
    });

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      trigger.kill();
    };
  }, [device.reducedMotion]);

  // Lock background scroll only when a full-screen modal is open
  useEffect(() => {
    const modalOpen = Boolean(selectedProject) || Boolean(activeCert) || contactOpen;
    document.body.style.overflow = modalOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedProject, activeCert, contactOpen]);

  const jumpToRoom = useCallback((room) => {
    const el = spacerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.offsetHeight - window.innerHeight);
    const top = Math.round(maxScroll * room.progress);
    window.scrollTo({ top, behavior: "smooth" });
  }, []);

  // Keyboard shortcuts: Escape closes active popover/modal
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setActiveSkill(null);
        setSelectedProject(null);
        setActiveCert(null);
        setContactOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleOpenProject = useCallback((project) => {
    setSelectedProject(project);
  }, []);

  if (!webglOk) return null;

  return (
    <div className="dh-root">
      <HomeLoader visible={!sceneReady} onSkip={onSwitchToClassic} />

      <Suspense fallback={null}>
        <DigitalHomeCanvas
          progressRef={progressRef}
          device={device}
          viewMode={viewMode}
          onSelectSkill={setActiveSkill}
          activeSkill={activeSkill}
          onOpenProject={handleOpenProject}
          onOpenCertificate={setActiveCert}
          onReady={() => setSceneReady(true)}
          onFallback={onSwitchToClassic}
          onAutoDowngrade={() => {
            if (qualityMode === "auto") setQualityMode("balanced");
          }}
        />
      </Suspense>

      <RoomHUD
        activeRoom={activeRoom}
        progress={progress}
        qualityMode={qualityMode}
        activeTier={device.tier}
        onCycleQuality={cycleQuality}
        viewMode={viewMode}
        onToggleViewMode={toggleViewMode}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        onJumpToRoom={jumpToRoom}
        onSkipToClassic={onSwitchToClassic}
        onOpenProject={handleOpenProject}
        onOpenCertificate={setActiveCert}
        onSelectSkill={setActiveSkill}
        onOpenContact={() => setContactOpen(true)}
      />

      <SkillTooltip skill={activeSkill} onClose={() => setActiveSkill(null)} />

      <CertificateModal certificate={activeCert} onClose={() => setActiveCert(null)} />

      <ContactDrawer open={contactOpen} onClose={() => setContactOpen(false)} />

      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      {/* Transparent scroll track driving the entire 3D home tour */}
      <div ref={spacerRef} className="dh-scroll-spacer" aria-hidden="true" />
    </div>
  );
}
