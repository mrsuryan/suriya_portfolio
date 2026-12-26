/* ─────────────────────────────────────────────────────────────────
   4-Tier Device Capability & GPU Quality Detection
   Tiers:
     "high"  — Dedicated GPU / fast desktop (DPR up to 1.75, baked static shadow, god-rays, dust)
     "balanced" — Mid laptop / tablet (DPR up to 1.25, contact AO only, clean light pools)
     "lite"  — Low-end / Intel UHD / budget phone (DPR 1.0, 0 shadows, low poly, minimal trees)
     "ultra-lite" — Software WebGL (SwiftShader/llvmpipe) — recommends Classic 2D view
───────────────────────────────────────────────────────────────── */

export function detectWebGLSupport() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

function getGpuRendererName() {
  if (typeof window === "undefined") return "";
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return "";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "") : "";
  } catch {
    return "";
  }
}

export function buildTierProfile(tierName) {
  if (typeof window === "undefined") {
    return {
      tier: "balanced",
      isMobile: false,
      isTablet: false,
      isUltraWide: false,
      reducedMotion: false,
      lowEnd: false,
      softwareGL: false,
      dpr: [1, 1.25],
      fov: 46,
      shadowSize: 1024,
      shadowsEnabled: false,
      showGodRays: true,
      showDust: false,
      treeCount: 14,
      texScale: 1,
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const aspect = width / Math.max(1, height);
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const isMobile = width <= 768;
  const isTablet = width > 768 && width <= 1024;
  const isUltraWide = aspect > 2.05;
  const fov = isMobile ? (aspect < 0.7 ? 66 : 60) : isTablet ? 52 : isUltraWide ? 44 : 46;

  if (tierName === "high") {
    return {
      tier: "high",
      isMobile,
      isTablet,
      isUltraWide,
      reducedMotion,
      lowEnd: false,
      softwareGL: false,
      dpr: [1, Math.min(window.devicePixelRatio || 1, 1.75)],
      fov,
      shadowSize: 1024,
      shadowsEnabled: true,
      showGodRays: true,
      showDust: !reducedMotion,
      treeCount: 18,
      texScale: 1,
    };
  }

  if (tierName === "lite" || tierName === "ultra-lite") {
    return {
      tier: tierName,
      isMobile,
      isTablet,
      isUltraWide,
      reducedMotion,
      lowEnd: true,
      softwareGL: tierName === "ultra-lite",
      dpr: [0.85, 1.0],
      fov,
      shadowSize: 512,
      shadowsEnabled: false,
      showGodRays: false,
      showDust: false,
      treeCount: isMobile ? 8 : 10,
      texScale: 0.5,
    };
  }

  // Balanced default — crisp antialiasing enabled for clean architectural edges even on phones
  return {
    tier: "balanced",
    isMobile,
    isTablet,
    isUltraWide,
    reducedMotion,
    lowEnd: false,
    softwareGL: false,
    dpr: [1, isMobile ? Math.min(window.devicePixelRatio || 1, 1.35) : 1.35],
    fov,
    shadowSize: 512,
    shadowsEnabled: false,
    showGodRays: true,
    showDust: false,
    treeCount: isMobile ? 10 : 14,
    texScale: isMobile ? 0.5 : 1,
  };
}

export function getDeviceTier(overrideMode = "auto") {
  if (overrideMode === "high" || overrideMode === "balanced" || overrideMode === "lite") {
    return buildTierProfile(overrideMode);
  }

  if (typeof window === "undefined") return buildTierProfile("balanced");

  const width = window.innerWidth;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const renderer = getGpuRendererName().toLowerCase();

  const softwareGL = /swiftshader|llvmpipe|software|mesa offscreen/.test(renderer);
  if (softwareGL) return buildTierProfile("ultra-lite");

  const integratedOrLow =
    /intel.*(uhd|hd\s|iris)|mali-|adreno\s*[1-6]|powervr|videocore/.test(renderer) ||
    cores <= 4 ||
    memory <= 4 ||
    width <= 768;

  if (integratedOrLow) {
    // Mid phones / Intel Iris get balanced; older 2-4GB phones/UHD get lite
    const veryLow = cores <= 4 && memory <= 4 && /uhd|hd\s|mali-[gt]?[1-7]|adreno\s*[1-5]/.test(renderer);
    return buildTierProfile(veryLow || width <= 430 ? "lite" : "balanced");
  }

  const strongGpu = /nvidia|geforce|rtx|gtx|radeon\s*rx|apple\s*m[1-4]|apple\s*gpu/.test(renderer);
  return buildTierProfile(strongGpu && width > 1024 ? "high" : "balanced");
}
