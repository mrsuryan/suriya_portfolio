/* ─────────────────────────────────────────────────────────────────
   SURIYA'S DIGITAL HOME — Architectural Layout & Camera Rail
   Real-world scale: 1 Three.js unit = 1 meter.
   Connected continuous house from Z=+16 (driveway) to Z=-23 (balcony).
───────────────────────────────────────────────────────────────── */

export const ROOMS = [
  {
    id: "exterior",
    index: "01",
    label: "Exterior",
    title: "Welcome Home",
    subtitle: "Suriya's Digital Residence",
    progress: 0.0,
    range: [0.0, 0.17],
  },
  {
    id: "living",
    index: "02",
    label: "Living Room",
    title: "About Me",
    subtitle: "Foundation & Vision",
    progress: 0.27,
    range: [0.17, 0.36],
  },
  {
    id: "tech",
    index: "03",
    label: "Tech Room",
    title: "Skills & Stack",
    subtitle: "Interactive Developer Setup",
    progress: 0.47,
    range: [0.36, 0.56],
  },
  {
    id: "showroom",
    index: "04",
    label: "Showroom",
    title: "Featured Projects",
    subtitle: "Digital Exhibition",
    progress: 0.67,
    range: [0.56, 0.76],
  },
  {
    id: "office",
    index: "05",
    label: "Workspace",
    title: "Experience & Certs",
    subtitle: "Pydun Technology Pvt. Ltd.",
    progress: 0.84,
    range: [0.76, 0.91],
  },
  {
    id: "balcony",
    index: "06",
    label: "Balcony",
    title: "Contact",
    subtitle: "Let's Build Together",
    progress: 1.0,
    range: [0.91, 1.01],
  },
];

/**
 * Architectural floor / room dimensions (meters).
 * All walls meet seamlessly — no gaps or disconnected scenes.
 */
export const HOUSE = {
  floorY: 0,
  wallHeight: 3.5,
  wallThickness: 0.22,
  exteriorZ: 6.0,
  livingBackZ: -2.0,
  hallBackZ: -10.0,
  officeBackZ: -17.0,
  balconyBackZ: -22.6,
};

/**
 * Keyframed camera spline points — carefully routed through doorways
 * so the camera NEVER clips through any wall, pillar, or furniture piece.
 * t = normalized scroll progress [0..1]
 */
export const CAMERA_WAYPOINTS = [
  // 01 Exterior establishing shot
  { t: 0.0, pos: [3.6, 2.25, 16.4], target: [0.0, 1.85, 5.5] },
  // Approach along stone walkway as front door begins opening
  { t: 0.1, pos: [0.5, 1.72, 9.6], target: [0.0, 1.65, 5.5] },
  // Pass cleanly through the open double-height walnut pivot front door
  { t: 0.18, pos: [0.0, 1.64, 5.0], target: [0.0, 1.52, 0.5] },
  // 02 Living Room — looking toward sofa, oak floor, sunlit glass wall & portrait
  { t: 0.27, pos: [2.15, 1.62, 2.55], target: [-2.1, 1.38, -0.35] },
  // Glide into central gallery hallway
  { t: 0.36, pos: [0.0, 1.62, -2.9], target: [-2.4, 1.48, -5.8] },
  // Enter left archway into Tech Room
  { t: 0.42, pos: [-2.6, 1.60, -5.1], target: [-6.9, 1.32, -6.2] },
  // 03 Tech Room — angled nicely across multi-monitor setup & skill wall
  { t: 0.47, pos: [-4.15, 1.54, -4.45], target: [-7.95, 1.32, -7.1] },
  // Pull back smoothly across the gallery hallway toward Showroom
  { t: 0.54, pos: [-1.4, 1.62, -5.3], target: [3.2, 1.52, -5.6] },
  { t: 0.59, pos: [1.6, 1.62, -5.4], target: [6.8, 1.55, -6.3] },
  // 04 Project Showroom — facing framed wall displays cleanly
  { t: 0.67, pos: [4.25, 1.62, -5.2], target: [8.6, 1.62, -6.8] },
  // Smooth turn toward rear archway leading into Professional Workspace
  { t: 0.75, pos: [1.65, 1.62, -9.8], target: [0.0, 1.45, -13.8] },
  // 05 Professional Workspace — Pydun office desk & illuminated certificate wall
  { t: 0.84, pos: [1.8, 1.58, -12.35], target: [-1.2, 1.42, -15.3] },
  // Slide straight through the open rear glass sliding door
  { t: 0.92, pos: [0.0, 1.62, -16.8], target: [0.0, 1.48, -28.0] },
  // 06 Sunset Balcony — panoramic horizon & outdoor lounge
  { t: 1.0, pos: [1.45, 1.62, -19.55], target: [-0.25, 1.35, -34.0] },
];

/**
 * Helper: find active room metadata for normalized scroll progress.
 */
export function getActiveRoom(progress) {
  const p = Math.max(0, Math.min(1, progress));
  for (let i = ROOMS.length - 1; i >= 0; i--) {
    if (p >= ROOMS[i].range[0]) return ROOMS[i];
  }
  return ROOMS[0];
}
