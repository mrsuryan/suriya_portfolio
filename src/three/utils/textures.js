/* ─────────────────────────────────────────────────────────────────
   Ultra-Fast Procedural PBR & Baked Lighting Texture Library
   Includes:
     • Wood / Concrete / Terrazzo / Plaster / Grass textures
     • Faux Baked Contact AO decals (soft shadow puddles = 0 GPU shadow cost!)
     • Additive Radial Light Pool glows (replaces 10 runtime pointLights!)
     • Diagonal Sunbeam God-Ray gradient texture
     • Crisp 3D CanvasTexture Plaques (replaces heavy <Html transform>!)
     • Full GPU disposal helper
───────────────────────────────────────────────────────────────── */
import * as THREE from "three";

const textureCache = new Map();

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function finalize(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 2; // Balanced sharpness vs bandwidth on low-end GPUs
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function cached(key, factory) {
  if (!textureCache.has(key)) textureCache.set(key, factory());
  return textureCache.get(key);
}

/**
 * Soft radial contact AO shadow decal (used under sofas, desks, tables, pedestals).
 */
export function getContactAOTexture(edgeSoftness = 0.72) {
  const key = `ao_${edgeSoftness}`;
  return cached(key, () => {
    const size = 128;
    const c = makeCanvas(size, size);
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size * 0.5);
    g.addColorStop(0, "rgba(0,0,0,0.62)");
    g.addColorStop(edgeSoftness * 0.7, "rgba(0,0,0,0.34)");
    g.addColorStop(1, "rgba(0,0,0,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Soft additive light pool (replaces expensive dynamic <pointLight>s!).
 */
export function getLightPoolTexture(hexColor = "#ffe2b8") {
  const key = `lightpool_${hexColor}`;
  return cached(key, () => {
    const size = 128;
    const c = makeCanvas(size, size);
    const ctx = c.getContext("2d");
    const col = new THREE.Color(hexColor);
    const r = Math.round(col.r * 255);
    const g = Math.round(col.g * 255);
    const b = Math.round(col.b * 255);
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, `rgba(${r},${g},${b},0.48)`);
    grad.addColorStop(0.45, `rgba(${r},${g},${b},0.18)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0.0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Soft volumetric diagonal sunbeam god-ray gradient.
 */
export function getSunbeamTexture() {
  return cached("sunbeam_grad", () => {
    const w = 128;
    const h = 256;
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255,232,190,0.22)");
    g.addColorStop(0.55, "rgba(255,220,165,0.08)");
    g.addColorStop(1, "rgba(255,220,165,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Feather left & right edges
    ctx.globalCompositeOperation = "destination-in";
    const hg = ctx.createLinearGradient(0, 0, w, 0);
    hg.addColorStop(0, "rgba(0,0,0,0)");
    hg.addColorStop(0.28, "rgba(0,0,0,1)");
    hg.addColorStop(0.72, "rgba(0,0,0,1)");
    hg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Subtle linear gradient crease AO for wall-floor & ceiling junctions.
 */
export function getEdgeAOTexture() {
  return cached("edge_ao", () => {
    const c = makeCanvas(32, 64);
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, "rgba(0,0,0,0.34)");
    g.addColorStop(0.5, "rgba(0,0,0,0.1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  });
}

export function getOakWoodTextures(repeatX = 4, repeatY = 4) {
  const key = `oak_${repeatX}_${repeatY}`;
  return cached(key, () => {
    const size = 256; // Fast upload & low VRAM, still crisp with grain & seams
    const rand = seededRandom(42);
    const colC = makeCanvas(size, size);
    const bumpC = makeCanvas(size, size);
    const ctx = colC.getContext("2d");
    const bctx = bumpC.getContext("2d");

    ctx.fillStyle = "#b78d62";
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#888888";
    bctx.fillRect(0, 0, size, size);

    const rows = 6;
    const plankH = size / rows;

    for (let r = 0; r < rows; r++) {
      const y = r * plankH;
      const offset = (r % 2) * (size * 0.44) + rand() * 20;
      const tone = 166 + Math.floor(rand() * 26);
      ctx.fillStyle = `rgb(${tone + 18},${Math.floor(tone * 0.78)},${Math.floor(tone * 0.54)})`;
      ctx.fillRect(0, y, size, plankH - 1);

      for (let g = 0; g < 16; g++) {
        const gy = y + rand() * plankH;
        const alpha = 0.05 + rand() * 0.09;
        ctx.strokeStyle = rand() > 0.5 ? `rgba(72,44,20,${alpha})` : `rgba(235,205,168,${alpha})`;
        ctx.lineWidth = 1 + rand() * 1.2;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(size, gy + (rand() - 0.5) * 4);
        ctx.stroke();

        bctx.strokeStyle = `rgba(110,110,110,${alpha})`;
        bctx.beginPath();
        bctx.moveTo(0, gy);
        bctx.lineTo(size, gy);
        bctx.stroke();
      }

      ctx.fillStyle = "rgba(54,34,18,0.46)";
      ctx.fillRect(0, y + plankH - 1.5, size, 1.5);
      bctx.fillStyle = "#222";
      bctx.fillRect(0, y + plankH - 1.5, size, 1.5);
      ctx.fillRect(offset % size, y, 1.5, plankH);
      bctx.fillRect(offset % size, y, 1.5, plankH);
    }

    return {
      map: finalize(colC, repeatX, repeatY, true),
      bumpMap: finalize(bumpC, repeatX, repeatY, false),
    };
  });
}

export function getWalnutTexture(repeatX = 1, repeatY = 1) {
  const key = `walnut_${repeatX}_${repeatY}`;
  return cached(key, () => {
    const size = 256;
    const rand = seededRandom(101);
    const c = makeCanvas(size, size);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#4d3221";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 95; i++) {
      ctx.fillStyle =
        rand() > 0.45
          ? `rgba(24,14,8,${0.08 + rand() * 0.14})`
          : `rgba(132,88,56,${0.05 + rand() * 0.1})`;
      ctx.fillRect(rand() * size, 0, 1 + rand() * 3, size);
    }
    return finalize(c, repeatX, repeatY, true);
  });
}

export function getConcreteTexture(baseHex = "#c7c4bd", repeatX = 3, repeatY = 3, tileGrid = false) {
  const key = `concrete_${baseHex}_${repeatX}_${repeatY}_${tileGrid}`;
  return cached(key, () => {
    const size = 256;
    const rand = seededRandom(tileGrid ? 77 : 19);
    const c = makeCanvas(size, size);
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle =
        rand() > 0.5
          ? `rgba(255,255,255,${0.015 + rand() * 0.03})`
          : `rgba(28,26,24,${0.018 + rand() * 0.03})`;
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 1 + rand() * 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (tileGrid) {
      const step = size / 4;
      ctx.strokeStyle = "rgba(38,36,32,0.24)";
      ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(i * step, 0);
        ctx.lineTo(i * step, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * step);
        ctx.lineTo(size, i * step);
        ctx.stroke();
      }
    }
    return finalize(c, repeatX, repeatY, true);
  });
}

export function getPlasterTexture(hex = "#efe9e0", repeatX = 2, repeatY = 1) {
  const key = `plaster_${hex}_${repeatX}_${repeatY}`;
  return cached(key, () => {
    const size = 128;
    const rand = seededRandom(55);
    const c = makeCanvas(size, size);
    const ctx = c.getContext("2d");
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle =
        rand() > 0.5
          ? `rgba(255,255,255,${0.02 + rand() * 0.02})`
          : `rgba(120,108,96,${0.014 + rand() * 0.02})`;
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 4 + rand() * 14, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalize(c, repeatX, repeatY, true);
  });
}

export function getGrassTexture(repeatX = 14, repeatY = 14) {
  const key = `grass_${repeatX}_${repeatY}`;
  return cached(key, () => {
    const size = 128;
    const rand = seededRandom(88);
    const c = makeCanvas(size, size);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#3c5a35";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 850; i++) {
      const g = 78 + Math.floor(rand() * 44);
      ctx.fillStyle = `rgba(${Math.floor(g * 0.62)},${g},${Math.floor(g * 0.45)},0.38)`;
      ctx.fillRect(rand() * size, rand() * size, 2, 3 + rand() * 3);
    }
    return finalize(c, repeatX, repeatY, true);
  });
}

export function getCodeScreenTexture(variant = "django") {
  const key = `code_${variant}`;
  return cached(key, () => {
    const c = makeCanvas(512, 288);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, 512, 288);
    ctx.fillStyle = "#111a2e";
    ctx.fillRect(0, 0, 512, 28);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(10, 25, 118, 3);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 11px monospace";
    ctx.fillText(
      variant === "django" ? "recommender/views.py" : variant === "react" ? "DigitalHome.jsx" : "terminal",
      16,
      18
    );

    const lines =
      variant === "django"
        ? [
            ["# CineMatch — AI API", "#64748b"],
            ["from sklearn.metrics.pairwise import cosine_similarity", "#c084fc"],
            ["import pandas as pd", "#38bdf8"],
            ["@api_view(['GET'])", "#fbbf24"],
            ["def recommend(request, title):", "#34d399"],
            ["  scores = cosine_similarity(tfidf[idx], tfidf)", "#38bdf8"],
            ["  return Response({'matches': top[1:11]})", "#34d399"],
          ]
        : variant === "react"
          ? [
            ["// Zero-Lag 3D Residence", "#64748b"],
            ["import { Canvas } from '@react-three/fiber'", "#c084fc"],
            ["export function DigitalHome() {", "#34d399"],
            ["  return <HouseScene quality='auto' />", "#fbbf24"],
            ["}", "#34d399"],
          ]
          : [
            ["$ python manage.py check", "#34d399"],
            ["System check identified no issues.", "#94a3b8"],
            ["$ npm run build", "#34d399"],
            ["✓ built — 60 FPS ready", "#38bdf8"],
          ];

    ctx.font = "12px monospace";
    lines.forEach(([text, color], idx) => {
      ctx.fillStyle = "#334155";
      ctx.fillText(String(idx + 1).padStart(2, " "), 12, 58 + idx * 24);
      ctx.fillStyle = color;
      ctx.fillText(text, 40, 58 + idx * 24);
    });

    ctx.fillStyle = "#0ea5e9";
    ctx.fillRect(0, 266, 512, 22);
    ctx.fillStyle = "#04111f";
    ctx.font = "600 10px monospace";
    ctx.fillText("Python • Django • React • MySQL • Ready", 12, 281);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Crisp 3D CanvasTexture plaque for Tech Room skill wall (zero <Html> lag!).
 */
export function getSkillWallCanvasTexture(skillGroups) {
  return cached("skill_wall_board", () => {
    const c = makeCanvas(768, 420);
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#0c121e";
    ctx.fillRect(0, 0, 768, 420);
    ctx.strokeStyle = "rgba(56,189,248,0.55)";
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 752, 404);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "700 18px monospace";
    ctx.fillText("TECHNOLOGY STACK", 34, 48);

    ctx.fillStyle = "rgba(248,250,252,0.45)";
    ctx.font = "14px sans-serif";
    ctx.fillText("Click any skill chip in the side panel or click board to inspect", 34, 72);

    const cols = 3;
    skillGroups.forEach((group, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = 34 + col * 240;
      const y = 116 + row * 145;

      ctx.fillStyle = group.accent;
      ctx.font = "700 15px monospace";
      ctx.fillText(group.label.toUpperCase(), x, y);

      let cy = y + 28;
      let cx = x;
      group.skills.forEach((s) => {
        ctx.font = "600 14px sans-serif";
        const tw = ctx.measureText(s.name).width + 20;
        if (cx + tw > x + 224) {
          cx = x;
          cy += 34;
        }
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(cx, cy - 19, tw, 26);
        ctx.strokeStyle = group.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(cx, cy - 19, tw, 26);
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(s.name, cx + 10, cy - 1);
        cx += tw + 8;
      });
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Crisp 3D pedestal label texture for Showroom projects (zero <Html> lag!).
 */
export function getProjectPlaqueTexture(num, title, accent) {
  const key = `plaque_${num}_${title}`;
  return cached(key, () => {
    const c = makeCanvas(512, 96);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#10151e";
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 88);

    ctx.fillStyle = accent;
    ctx.font = "700 28px monospace";
    ctx.fillText(num, 24, 58);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 26px sans-serif";
    ctx.fillText(title, 82, 58);

    ctx.fillStyle = "#d4af7a";
    ctx.font = "600 18px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("OPEN →", 484, 56);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Brushed architectural house-number / residence sign texture.
 */
export function getResidenceSignTexture() {
  return cached("residence_sign", () => {
    const c = makeCanvas(512, 160);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#171a20";
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = "#d4af7a";
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 500, 148);
    ctx.fillStyle = "#d4af7a";
    ctx.font = "700 24px monospace";
    ctx.textAlign = "center";
    ctx.fillText("RESIDENCE 01", 256, 66);
    ctx.fillStyle = "#f5efe6";
    ctx.font = "700 32px sans-serif";
    ctx.fillText("SURIYA C.", 256, 114);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

export function getCertificateCanvasTexture(title, issuer, period) {
  const key = `cert_${title}`;
  return cached(key, () => {
    const c = makeCanvas(640, 450);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f9f6ee";
    ctx.fillRect(0, 0, 640, 450);
    ctx.strokeStyle = "#b08d57";
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, 600, 410);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, 576, 386);

    ctx.fillStyle = "#b08d57";
    ctx.font = "700 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CERTIFICATE OF COMPLETION", 320, 96);

    ctx.fillStyle = "#0f172a";
    ctx.font = "700 28px serif";
    ctx.fillText("Suriya C.", 320, 162);

    ctx.fillStyle = "#475569";
    ctx.font = "15px sans-serif";
    ctx.fillText("has successfully completed training & internship work in", 320, 206);

    ctx.fillStyle = "#0f172a";
    ctx.font = "700 22px sans-serif";
    ctx.fillText(title, 320, 250);

    ctx.fillStyle = "#0284c7";
    ctx.font = "600 17px sans-serif";
    ctx.fillText(issuer, 320, 294);

    ctx.fillStyle = "#64748b";
    ctx.font = "14px monospace";
    ctx.fillText(period, 320, 328);

    ctx.beginPath();
    ctx.arc(320, 376, 22, 0, Math.PI * 2);
    ctx.strokeStyle = "#b08d57";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#b08d57";
    ctx.font = "700 12px sans-serif";
    ctx.fillText("SC", 320, 380);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

export function disposeAllCachedTextures() {
  textureCache.forEach((entry) => {
    if (entry && typeof entry.dispose === "function") {
      entry.dispose();
    } else if (entry && typeof entry === "object") {
      Object.values(entry).forEach((t) => t?.dispose?.());
    }
  });
  textureCache.clear();
}

