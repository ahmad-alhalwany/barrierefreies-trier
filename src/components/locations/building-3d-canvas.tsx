"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Accessibility,
  ArrowDownToLine,
  Eye,
  Moon,
  RotateCcw,
  RotateCw,
  Sun,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useAccessibility } from "@/context/accessibility-context";
import { useLocale } from "@/context/locale-context";
import type { EntranceHotspot, TrierLocation } from "@/domain/models/location";
import { POWER_FEATURES_COPY } from "@/i18n/power-features-dict";

type CameraPreset = "overview" | "wheelchair" | "top";

interface ProjectedPin {
  hotspot: EntranceHotspot;
  index: number;
  x: number;
  y: number;
  visible: boolean;
}

interface Building3DCanvasProps {
  location: TrierLocation;
  selectedHotspotId?: string | null;
  onSelectHotspot: (hotspot: EntranceHotspot) => void;
  dragHint: string;
}

/* ---------------- Procedural Architectural Textures ---------------- */

function createStoneMasonryTexture(
  baseHex: string,
  mortarHex: string,
  darkening = 0.14
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = mortarHex;
    ctx.fillRect(0, 0, 256, 256);

    const rows = 8;
    const cols = 4;
    const rowH = 256 / rows;
    const colW = 256 / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW / 2);
      for (let c = -1; c <= cols; c++) {
        const x = c * colW + offset + 2;
        const y = r * rowH + 2;
        const w = colW - 4;
        const h = rowH - 4;

        ctx.fillStyle = baseHex;
        ctx.fillRect(x, y, w, h);

        // Subtle weathering per stone block
        const seed = Math.abs(Math.sin(r * 19.3 + c * 7.1));
        ctx.fillStyle =
          seed > 0.5
            ? `rgba(0,0,0,${(seed - 0.5) * darkening * 2})`
            : `rgba(255,248,235,${(0.5 - seed) * 0.14})`;
        ctx.fillRect(x, y, w, h);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSlateRoofTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#2b3648";
    ctx.fillRect(0, 0, 256, 256);
    const rows = 12;
    const cols = 8;
    const rh = 256 / rows;
    const cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw / 2);
      for (let c = -1; c <= cols; c++) {
        const shade = 44 + ((r * 5 + c * 11) % 14);
        ctx.fillStyle = `rgb(${shade}, ${shade + 10}, ${shade + 24})`;
        ctx.fillRect(c * cw + shift + 1, r * rh + 1, cw - 2, rh - 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlazaTileTexture(isCobblestone: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = isCobblestone ? "#9e978e" : "#cbd5e1";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = isCobblestone ? "#6b655e" : "#94a3b8";
    ctx.lineWidth = 2;
    const step = isCobblestone ? 32 : 64;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const shade = ((x * 3 + y * 7) % 18) - 9;
        ctx.fillStyle = isCobblestone
          ? `rgb(${155 + shade}, ${148 + shade}, ${139 + shade})`
          : `rgb(${214 + shade}, ${220 + shade}, ${228 + shade})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        ctx.strokeRect(x, y, step, step);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRomanBrickTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#c9b8a3"; // lime mortar
    ctx.fillRect(0, 0, 256, 256);
    const rows = 16;
    const cols = 6;
    const rh = 256 / rows;
    const cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw / 2);
      for (let c = -1; c <= cols; c++) {
        const seed = Math.abs(Math.sin(r * 13.7 + c * 9.3));
        const red = Math.round(156 + seed * 32);
        const green = Math.round(74 + seed * 22);
        const blue = Math.round(52 + seed * 16);
        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
        ctx.fillRect(c * cw + shift + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOpusMixtumTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#b8ab96";
    ctx.fillRect(0, 0, 256, 256);
    const rows = 16;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      // Classic Roman Trier alternating limestone & red brick courses
      const isBrickBand = r % 5 === 2 || r % 5 === 3;
      const cols = isBrickBand ? 8 : 5;
      const cw = 256 / cols;
      const shift = (r % 2) * (cw / 2);
      for (let c = -1; c <= cols; c++) {
        const seed = Math.abs(Math.sin(r * 17.1 + c * 8.3));
        if (isBrickBand) {
          ctx.fillStyle = `rgb(${Math.round(162 + seed * 24)}, ${Math.round(72 + seed * 16)}, ${Math.round(54 + seed * 14)})`;
        } else {
          const base = Math.round(192 + seed * 24);
          ctx.fillStyle = `rgb(${base}, ${base - 8}, ${base - 22})`;
        }
        ctx.fillRect(c * cw + shift + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyDome(isDusk: boolean): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    if (isDusk) {
      grad.addColorStop(0, "#0b132b");
      grad.addColorStop(0.45, "#1c2d4f");
      grad.addColorStop(0.75, "#4a4e69");
      grad.addColorStop(1, "#c98b63");
    } else {
      grad.addColorStop(0, "#3b82c4");
      grad.addColorStop(0.42, "#7ab8eb");
      grad.addColorStop(0.76, "#cfe6f7");
      grad.addColorStop(1, "#f4efe6");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(52, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
  );
  return dome;
}

function buildBench(x: number, z: number, rotY = 0): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.8 });
  const steel = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.7,
    roughness: 0.35,
  });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.45), wood);
  seat.position.y = 0.46;
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 0.07), wood);
  back.position.set(0, 0.72, -0.2);
  back.rotation.x = -0.15;
  back.castShadow = true;
  for (const lx of [-0.6, 0.6]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.42), steel);
    leg.position.set(lx, 0.23, 0);
    leg.castShadow = true;
    g.add(leg);
  }
  g.add(seat, back);
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return g;
}

function buildPlanter(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.38, 0.55, 10),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })
  );
  pot.position.y = 0.275;
  pot.castShadow = true;
  const bush = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.48, 1),
    new THREE.MeshStandardMaterial({ color: 0x3f7d4e, roughness: 0.88 })
  );
  bush.position.y = 0.72;
  bush.castShadow = true;
  const flower = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.7 })
  );
  flower.position.set(0.18, 0.92, 0.16);
  g.add(pot, bush, flower);
  g.position.set(x, 0, z);
  return g;
}

/* ---------------- Reusable Architectural Helpers ---------------- */

function createFramedWindow(
  width: number,
  height: number,
  frameColor = 0xf8fafc,
  glassColor = 0x38bdf8,
  sillColor = 0xcbd5e1
): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: frameColor,
    roughness: 0.45,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: glassColor,
    roughness: 0.12,
    metalness: 0.25,
    reflectivity: 0.85,
  });

  // Outer frame
  const outer = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.14),
    frameMat
  );
  g.add(outer);

  // Recessed glass pane
  const pane = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.12, height - 0.12, 0.16),
    glassMat
  );
  pane.position.z = 0.01;
  g.add(pane);

  // Mullion crossbars
  const vBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, height - 0.1, 0.18),
    frameMat
  );
  const hBar = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.1, 0.05, 0.18),
    frameMat
  );
  hBar.position.y = height * 0.12;
  g.add(vBar, hBar);

  // Sandstone sill
  const sill = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.14, 0.09, 0.24),
    new THREE.MeshStandardMaterial({ color: sillColor, roughness: 0.8 })
  );
  sill.position.set(0, -height / 2 - 0.04, 0.05);
  g.add(sill);

  return g;
}

function buildTree(x: number, z: number, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11 * scale, 0.16 * scale, 1.3 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.9 })
  );
  trunk.position.y = 0.65 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  const leafMat1 = new THREE.MeshStandardMaterial({
    color: 0x3f7d4e,
    roughness: 0.85,
  });
  const leafMat2 = new THREE.MeshStandardMaterial({
    color: 0x4d925d,
    roughness: 0.85,
  });

  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 * scale, 1), leafMat1);
  c1.position.set(0, 1.85 * scale, 0);
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65 * scale, 1), leafMat2);
  c2.position.set(0.42 * scale, 1.65 * scale, 0.22 * scale);
  c2.castShadow = true;
  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 * scale, 1), leafMat2);
  c3.position.set(-0.38 * scale, 1.72 * scale, -0.18 * scale);
  c3.castShadow = true;

  g.add(c1, c2, c3);
  g.position.set(x, 0, z);
  return g;
}

function buildStreetLamp(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.6,
    roughness: 0.4,
  });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 3.1, 8), metal);
  pole.position.y = 1.55;
  pole.castShadow = true;
  g.add(pole);

  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.12, 0.36, 6),
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfde68a,
      emissiveIntensity: 0.35,
    })
  );
  lantern.position.y = 3.25;
  g.add(lantern);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 6), metal);
  cap.position.y = 3.52;
  g.add(cap);

  g.position.set(x, 0, z);
  return g;
}

function buildBackgroundContext(scene: THREE.Scene, isDusk: boolean) {
  const contextGroup = new THREE.Group();
  const slateTex = createSlateRoofTexture();
  const roofMat = new THREE.MeshStandardMaterial({
    map: slateTex,
    roughness: 0.72,
  });
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x8b8579,
    roughness: 0.88,
  });
  const winGlass = new THREE.MeshStandardMaterial({
    color: isDusk ? 0xfde68a : 0x2a4365,
    emissive: isDusk ? 0xf59e0b : 0x000000,
    emissiveIntensity: isDusk ? 0.55 : 0,
    metalness: 0.45,
    roughness: 0.18,
  });
  const winFrame = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.65,
  });

  // Distant green Mosel Valley hills ring so horizon feels grounded & real
  const hillMat = new THREE.MeshStandardMaterial({
    color: isDusk ? 0x1f363d : 0x7da67d,
    roughness: 0.95,
  });
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const hill = new THREE.Mesh(
      new THREE.ConeGeometry(13 + (i % 3) * 4, 5.5 + (i % 2) * 2.5, 7),
      hillMat
    );
    hill.position.set(Math.cos(angle) * 34, 2.2, Math.sin(angle) * 34);
    contextGroup.add(hill);
  }

  // Soft stylized daytime clouds
  if (!isDusk) {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
    });
    for (const [cx, cy, cz] of [
      [-14, 15, -18],
      [12, 17, -20],
      [0, 16, -24],
    ]) {
      const cGroup = new THREE.Group();
      for (const [ox, oy, r] of [
        [-1.3, 0, 1.1],
        [0, 0.35, 1.45],
        [1.4, -0.05, 1.05],
      ]) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cloudMat);
        puff.position.set(ox, oy, 0);
        cGroup.add(puff);
      }
      cGroup.position.set(cx, cy, cz);
      contextGroup.add(cGroup);
    }
  }

  // Realistic neighboring Trier historic townhouses with windows, plinths & chimneys
  const houseSpecs = [
    { x: -11.5, z: -5.5, w: 4.5, h: 4.8, d: 3.5, color: 0xe7d8c5 },
    { x: -7.5, z: -7.2, w: 4.2, h: 5.4, d: 3.4, color: 0xdbe2ea },
    { x: 10.8, z: -5.8, w: 4.6, h: 5.0, d: 3.5, color: 0xe5d3be },
    { x: 7.4, z: -7.5, w: 3.9, h: 4.3, d: 3.2, color: 0xd8e0e8 },
  ];

  for (const h of houseSpecs) {
    const mat = new THREE.MeshStandardMaterial({
      color: h.color,
      roughness: 0.86,
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(h.w, h.h, h.d), mat);
    box.position.set(h.x, h.h / 2, h.z);
    box.castShadow = true;
    box.receiveShadow = true;
    contextGroup.add(box);

    // Stone base plinth
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(h.w + 0.08, 0.65, h.d + 0.08),
      plinthMat
    );
    plinth.position.set(h.x, 0.325, h.z);
    contextGroup.add(plinth);

    // Framed facade windows
    for (const wy of [1.8, 3.3]) {
      if (wy > h.h - 0.6) continue;
      for (const wx of [-h.w * 0.28, 0, h.w * 0.28]) {
        const wf = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.9, 0.08), winFrame);
        wf.position.set(h.x + wx, wy, h.z + h.d / 2 + 0.02);
        const wp = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.76, 0.1), winGlass);
        wp.position.set(h.x + wx, wy, h.z + h.d / 2 + 0.03);
        contextGroup.add(wf, wp);
      }
    }

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(h.w * 0.72, 1.75, 4),
      roofMat
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.set(h.x, h.h + 0.87, h.z);
    roof.castShadow = true;
    contextGroup.add(roof);
  }

  // Granite kerb border framing the civic plaza
  const kerbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
  const frontKerb = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.1, 0.24), kerbMat);
  frontKerb.position.set(0, 0.05, 6.95);
  contextGroup.add(frontKerb);

  // Human-scale civic furniture: benches, planters, bollards, trees & lamps
  contextGroup.add(buildBench(-4.8, 5.6, 0.25));
  contextGroup.add(buildBench(4.8, 5.6, -0.25));
  contextGroup.add(buildPlanter(-5.6, 2.2));
  contextGroup.add(buildPlanter(5.6, 2.2));

  const bollardMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.75,
    roughness: 0.3,
  });
  for (const bx of [-4.2, -2.1, 2.1, 4.2]) {
    const bollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.07, 0.78, 10),
      bollardMat
    );
    bollard.position.set(bx, 0.39, 6.6);
    bollard.castShadow = true;
    contextGroup.add(bollard);
  }

  contextGroup.add(buildTree(-6.8, 3.2, 1.08));
  contextGroup.add(buildTree(6.9, 2.8, 0.98));
  contextGroup.add(buildStreetLamp(-5.3, 4.9));
  contextGroup.add(buildStreetLamp(5.3, 4.9));

  scene.add(contextGroup);
}

/* ---------------- Accessibility Infrastructure Builders ---------------- */

function buildCobblestones(group: THREE.Group) {
  const stoneGeo = new THREE.BoxGeometry(0.4, 0.08, 0.32);
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x9c9489,
    roughness: 0.9,
  });

  const rows = 9;
  const cols = 18;
  const instanced = new THREE.InstancedMesh(stoneGeo, stoneMat, rows * cols);
  instanced.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let idx = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offsetX = (r % 2) * 0.21;
      const x = -4.1 + c * 0.46 + offsetX;
      const z = 2.05 + r * 0.39;
      const jitterY = Math.sin(r * 3.1 + c * 1.7) * 0.016;
      dummy.position.set(x, 0.04 + jitterY, z);
      dummy.rotation.set(
        Math.sin(c * 2.3) * 0.035,
        Math.cos(r * 1.9) * 0.045,
        0
      );
      dummy.updateMatrix();
      instanced.setMatrixAt(idx, dummy.matrix);

      const shade = 0.5 + ((r * 7 + c * 13) % 5) * 0.038;
      color.setRGB(shade, shade * 0.95, shade * 0.89);
      instanced.setColorAt(idx, color);
      idx++;
    }
  }
  instanced.instanceMatrix.needsUpdate = true;
  if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  group.add(instanced);
}

function buildTactileStrip(group: THREE.Group, startZ = 6.2, endZ = 2.1) {
  const len = startZ - endZ;
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.045, len),
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.65 })
  );
  base.position.set(0, 0.03, endZ + len / 2);
  base.receiveShadow = true;
  group.add(base);

  const ribMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.45,
  });
  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.032, len - 0.1),
      ribMat
    );
    rib.position.set(i * 0.12, 0.058, endZ + len / 2);
    group.add(rib);
  }
}

function buildWheelchairRamp(
  group: THREE.Group,
  x: number,
  z: number,
  height = 0.56
) {
  const rampGroup = new THREE.Group();
  const length = 2.9;
  const width = 1.5;
  const slopeAngle = Math.atan2(height, length);

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.14, Math.hypot(length, height)),
    new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.55 })
  );
  deck.position.set(0, height / 2, 0);
  deck.rotation.x = slopeAngle;
  deck.castShadow = true;
  deck.receiveShadow = true;
  rampGroup.add(deck);

  // Side curb walls
  const curbMat = new THREE.MeshStandardMaterial({
    color: 0x0f2942,
    roughness: 0.6,
  });
  for (const side of [-1, 1]) {
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.18, Math.hypot(length, height)),
      curbMat
    );
    curb.position.set(side * (width / 2), height / 2 + 0.05, 0);
    curb.rotation.x = slopeAngle;
    rampGroup.add(curb);
  }

  // Twin brushed steel handrails (upper + lower rail)
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.72,
    roughness: 0.22,
  });
  for (const side of [-1, 1]) {
    const rx = side * (width / 2 - 0.05);
    for (const railOffset of [0.88, 0.56]) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, Math.hypot(length, height), 10),
        railMat
      );
      bar.rotation.x = Math.PI / 2 + slopeAngle;
      bar.position.set(rx, height / 2 + railOffset, 0);
      bar.castShadow = true;
      rampGroup.add(bar);
    }
    for (const pz of [-length / 2 + 0.18, 0, length / 2 - 0.18]) {
      const progress = (length / 2 - pz) / length;
      const py = progress * height;
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.92, 8),
        railMat
      );
      post.position.set(rx, py + 0.46, pz);
      post.castShadow = true;
      rampGroup.add(post);
    }
  }

  rampGroup.position.set(x, 0, z);
  group.add(rampGroup);
}

function buildSteps(
  group: THREE.Group,
  stepCount: number,
  x = 0,
  z = 1.65,
  width = 2.7
) {
  const visualSteps = Math.min(Math.max(stepCount, 1), 6);
  const stepMat = new THREE.MeshStandardMaterial({
    color: 0xa8a29e,
    roughness: 0.85,
  });
  const warnMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.45,
  });

  for (let i = 0; i < visualSteps; i++) {
    const h = 0.16;
    const d = 0.34;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(width, h * (i + 1), d),
      stepMat
    );
    step.position.set(x, (h * (i + 1)) / 2, z + (visualSteps - i) * d * 0.85);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);

    const nosing = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.026, 0.05),
      warnMat
    );
    nosing.position.set(
      x,
      h * (i + 1) + 0.01,
      z + (visualSteps - i) * d * 0.85 + d / 2 - 0.025
    );
    group.add(nosing);
  }
}

function buildGlassElevator(
  group: THREE.Group,
  x: number,
  z: number,
  height = 4.7
) {
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x0f2942,
    metalness: 0.55,
    roughness: 0.3,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.38,
    roughness: 0.08,
    metalness: 0.15,
  });

  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, height, 1.6),
    glassMat
  );
  shaft.position.set(x, height / 2, z);
  group.add(shaft);

  for (const cx of [-0.78, 0.78]) {
    for (const cz of [-0.78, 0.78]) {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, height, 0.12),
        frameMat
      );
      col.position.set(x + cx, height / 2, z + cz);
      col.castShadow = true;
      group.add(col);
    }
  }

  // Horizontal steel rings
  for (const ry of [1.6, 3.2, height]) {
    const ring = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.14, 1.72),
      frameMat
    );
    ring.position.set(x, ry, z);
    group.add(ring);
  }

  // Illuminated elevator cabin inside
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 1.7, 1.22),
    new THREE.MeshStandardMaterial({
      color: 0x008080,
      roughness: 0.35,
      emissive: 0x004d4d,
      emissiveIntensity: 0.25,
    })
  );
  cabin.position.set(x, 1.45, z);
  group.add(cabin);
}

/* ---------------- Iconic Trier Landmark 3D Builders ---------------- */

function buildPortaNigra(group: THREE.Group) {
  const romanTex = createStoneMasonryTexture("#6b635a", "#3a3530", 0.24);
  const darkStone = new THREE.MeshStandardMaterial({
    map: romanTex,
    roughness: 0.92,
  });
  const trimStone = new THREE.MeshStandardMaterial({
    color: 0x575049,
    roughness: 0.88,
  });
  const archShadow = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.95,
  });
  const slateMat = new THREE.MeshStandardMaterial({
    map: createSlateRoofTexture(),
    roughness: 0.72,
  });

  // Stepped Roman plinth foundation
  const plinthBase = new THREE.Mesh(
    new THREE.BoxGeometry(8.9, 0.35, 3.6),
    trimStone
  );
  plinthBase.position.set(0, 0.175, 0.15);
  plinthBase.receiveShadow = true;
  group.add(plinthBase);

  // Central 3-story gatehouse block
  const centerBlock = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 4.45, 2.85),
    darkStone
  );
  centerBlock.position.set(0, 2.4, 0);
  centerBlock.castShadow = true;
  centerBlock.receiveShadow = true;
  group.add(centerBlock);

  // Horizontal Roman entablature ledges on central block
  for (const ly of [1.85, 3.25, 4.62]) {
    const ledge = new THREE.Mesh(
      new THREE.BoxGeometry(4.65, 0.18, 3.08),
      trimStone
    );
    ledge.position.set(0, ly, 0);
    ledge.castShadow = true;
    group.add(ledge);
  }

  // Twin grand Roman semicircular portals
  for (const px of [-1.02, 1.02]) {
    const opening = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.35, 2.95),
      archShadow
    );
    opening.position.set(px, 0.85, 0);
    group.add(opening);

    const archVault = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 2.95, 20),
      archShadow
    );
    archVault.rotation.x = Math.PI / 2;
    archVault.position.set(px, 1.5, 0);
    group.add(archVault);

    // Carved stone voussoir arch ring
    const archRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.09, 10, 20, Math.PI),
      trimStone
    );
    archRing.position.set(px, 1.5, 1.44);
    group.add(archRing);
  }

  // Upper Roman arched colonnade windows + engaged half-columns
  for (const storyY of [2.42, 3.82]) {
    for (const ax of [-1.5, -0.5, 0.5, 1.5]) {
      const recess = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.72, 0.22),
        archShadow
      );
      recess.position.set(ax, storyY, 1.38);
      group.add(recess);

      const miniArch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.23, 0.23, 0.22, 14),
        archShadow
      );
      miniArch.rotation.x = Math.PI / 2;
      miniArch.position.set(ax, storyY + 0.36, 1.38);
      group.add(miniArch);
    }
    // Engaged Roman half-columns between arches
    for (const colX of [-2.0, -1.0, 0, 1.0, 2.0]) {
      const pilaster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.12, 1.15, 10),
        trimStone
      );
      pilaster.position.set(colX, storyY + 0.08, 1.47);
      pilaster.castShadow = true;
      group.add(pilaster);
    }
  }

  // Twin flanking semicircular Roman towers (West 4-story + slate cone, East 3-story)
  const towers = [
    { x: -3.05, height: 5.85, hasRoof: true },
    { x: 3.05, height: 4.6, hasRoof: false },
  ];

  for (const t of towers) {
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(1.52, 1.58, t.height, 24),
      darkStone
    );
    drum.position.set(t.x, t.height / 2 + 0.15, 0.38);
    drum.castShadow = true;
    drum.receiveShadow = true;
    group.add(drum);

    // Molded horizontal cornices around tower
    for (const ry of [1.85, 3.25, 4.62, 5.95]) {
      if (ry > t.height + 0.2) continue;
      const cornice = new THREE.Mesh(
        new THREE.CylinderGeometry(1.66, 1.64, 0.18, 24),
        trimStone
      );
      cornice.position.set(t.x, ry, 0.38);
      cornice.castShadow = true;
      group.add(cornice);
    }

    // Arched Roman alcoves + engaged half-columns wrapping around each story
    for (const sy of [2.42, 3.82, 5.18]) {
      if (sy > t.height - 0.35) continue;
      for (const angle of [-1.05, -0.35, 0.35, 1.05]) {
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, 0.68, 0.22),
          archShadow
        );
        win.position.set(
          t.x + Math.sin(angle) * 1.48,
          sy,
          0.38 + Math.cos(angle) * 1.48
        );
        win.rotation.y = angle;
        group.add(win);

        const capArch = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.19, 0.22, 12),
          archShadow
        );
        capArch.rotation.set(Math.PI / 2, 0, -angle);
        capArch.position.set(
          t.x + Math.sin(angle) * 1.48,
          sy + 0.34,
          0.38 + Math.cos(angle) * 1.48
        );
        group.add(capArch);
      }

      // Engaged vertical columns between tower arches
      for (const colA of [-1.4, -0.7, 0, 0.7, 1.4]) {
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.1, 1.12, 8),
          trimStone
        );
        col.position.set(
          t.x + Math.sin(colA) * 1.56,
          sy + 0.08,
          0.38 + Math.cos(colA) * 1.56
        );
        col.castShadow = true;
        group.add(col);
      }
    }

    if (t.hasRoof) {
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.7, 1.45, 24),
        slateMat
      );
      roof.position.set(t.x, t.height + 0.85, 0.38);
      roof.castShadow = true;
      group.add(roof);
    }
  }

  // Tactile bronze city model on carved stone pedestal (right forecourt)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.86, 0.96),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.72 })
  );
  plinth.position.set(3.85, 0.43, 3.6);
  plinth.castShadow = true;
  group.add(plinth);

  const bronze = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.16, 0.82),
    new THREE.MeshStandardMaterial({
      color: 0xb45309,
      metalness: 0.78,
      roughness: 0.28,
    })
  );
  bronze.position.set(3.85, 0.94, 3.6);
  group.add(bronze);
}

function buildRathausTrier(group: THREE.Group) {
  // Distinctive U-shaped Baroque Trier City Hall with terracotta-ochre stucco,
  // twin forward wings, slate cupola spire, and civic flagpoles.
  const wallMat = new THREE.MeshStandardMaterial({
    map: createStoneMasonryTexture("#e9c996", "#c9a56e", 0.1),
    roughness: 0.8,
  });
  const sandstoneTrim = new THREE.MeshStandardMaterial({
    color: 0xa45d49, // Classic Trier red sandstone quoins/trim
    roughness: 0.85,
  });
  const slateMat = new THREE.MeshStandardMaterial({
    map: createSlateRoofTexture(),
    roughness: 0.68,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.1,
    metalness: 0.25,
  });

  // Central main Baroque hall
  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.9, 2.8), wallMat);
  mainHall.position.set(0, 1.95, -0.5);
  mainHall.castShadow = true;
  mainHall.receiveShadow = true;
  group.add(mainHall);

  // Two forward-projecting U-wings framing the Augustinerhof courtyard
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.6, 3.8), wallMat);
    wing.position.set(side * 3.45, 1.8, 0.7);
    wing.castShadow = true;
    wing.receiveShadow = true;
    group.add(wing);

    const wingRoof = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 1.6, 4),
      slateMat
    );
    wingRoof.rotation.y = Math.PI / 4;
    wingRoof.scale.set(0.76, 1, 1.3);
    wingRoof.position.set(side * 3.45, 4.4, 0.7);
    wingRoof.castShadow = true;
    group.add(wingRoof);

    // Wing front windows
    for (const wy of [1.25, 2.75]) {
      const win = createFramedWindow(0.75, 0.98, 0xffffff, 0x38bdf8, 0xa45d49);
      win.position.set(side * 3.45, wy, 2.62);
      group.add(win);
    }
  }

  // Main pitched slate roof + central Baroque cupola bell-spire
  const mainRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 3.8, 1.65, 4),
    slateMat
  );
  mainRoof.rotation.y = Math.PI / 4;
  mainRoof.scale.set(1.15, 1, 0.62);
  mainRoof.position.set(0, 4.72, -0.5);
  mainRoof.castShadow = true;
  group.add(mainRoof);

  const cupolaBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.62, 1.15, 8),
    sandstoneTrim
  );
  cupolaBase.position.set(0, 5.8, -0.5);
  cupolaBase.castShadow = true;
  group.add(cupolaBase);

  const cupolaSpire = new THREE.Mesh(
    new THREE.ConeGeometry(0.65, 1.4, 8),
    slateMat
  );
  cupolaSpire.position.set(0, 7.05, -0.5);
  cupolaSpire.castShadow = true;
  group.add(cupolaSpire);

  // Red sandstone arched portico & automatic sliding glass doors
  const portico = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.35, 0.65),
    sandstoneTrim
  );
  portico.position.set(0, 1.18, 1.1);
  portico.castShadow = true;
  group.add(portico);

  const slidingGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 1.98, 0.72),
    glassMat
  );
  slidingGlass.position.set(0, 1.0, 1.12);
  group.add(slidingGlass);

  // Central upper windows
  for (const wx of [-1.45, 0, 1.45]) {
    const w = createFramedWindow(0.68, 1.0, 0xffffff, 0x38bdf8, 0xa45d49);
    w.position.set(wx, 3.05, 0.92);
    group.add(w);
  }

  // Two civic flagpoles in front of the courtyard
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.7,
  });
  const flagColors = [0xdc2626, 0x0f2942];
  [-2.0, 2.0].forEach((fx, idx) => {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, 3.6, 8),
      poleMat
    );
    pole.position.set(fx, 1.8, 3.4);
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.5, 0.04),
      new THREE.MeshStandardMaterial({ color: flagColors[idx] })
    );
    flag.position.set(fx + 0.44, 3.25, 3.4);
    group.add(pole, flag);
  });
}

function buildHauptbahnhof(group: THREE.Group) {
  // Distinctive European Train Station: giant arched steel-and-glass barrel vault,
  // twin clock towers, illuminated clock, and a visible regional train at the platform!
  const stoneMat = new THREE.MeshStandardMaterial({
    map: createStoneMasonryTexture("#e4d2b4", "#bfa989", 0.14),
    roughness: 0.8,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    metalness: 0.65,
    roughness: 0.35,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.72,
    roughness: 0.1,
    metalness: 0.25,
  });

  // Giant curved steel-and-glass barrel-vault concourse hall
  const vault = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 2.7, 4.2, 24, 1, false, 0, Math.PI),
    glassMat
  );
  vault.rotation.z = Math.PI / 2;
  vault.rotation.y = Math.PI / 2;
  vault.position.set(0, 2.4, -0.2);
  group.add(vault);

  // Steel structural ribs along the barrel vault
  for (const rz of [-2.0, -0.7, 0.6, 1.9]) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(2.74, 0.1, 8, 24, Math.PI),
      steelMat
    );
    rib.position.set(0, 2.4, rz);
    group.add(rib);
  }

  // Lower concourse walls under vault
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.4, 4.2), stoneMat);
    wall.position.set(side * 2.55, 1.2, -0.2);
    wall.castShadow = true;
    group.add(wall);
  }

  // Twin flanking historic station towers
  for (const side of [-1, 1]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.85, 5.2, 2.4), stoneMat);
    tower.position.set(side * 3.55, 2.6, 0.9);
    tower.castShadow = true;
    group.add(tower);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.7, 4), steelMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.set(side * 3.55, 6.05, 0.9);
    spire.castShadow = true;
    group.add(spire);

    const win = createFramedWindow(0.75, 1.4, 0xffffff, 0x38bdf8);
    win.position.set(side * 3.55, 3.2, 2.12);
    group.add(win);
  }

  // Prominent illuminated station clock centered in the glass arch
  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 0.16, 24),
    new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.7 })
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(0, 3.9, 1.95);
  const clockFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 0.18, 24),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, 3.9, 1.97);
  group.add(clockRim, clockFace);

  // Red regional train visible along the rear platform behind the station!
  const trainBody = new THREE.Mesh(
    new THREE.BoxGeometry(9.5, 1.45, 1.35),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
  );
  trainBody.position.set(0, 0.9, -3.2);
  trainBody.castShadow = true;
  const trainStripe = new THREE.Mesh(
    new THREE.BoxGeometry(9.55, 0.42, 1.38),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc })
  );
  trainStripe.position.set(0, 1.15, -3.2);
  group.add(trainBody, trainStripe);
}

function buildKlinikum(group: THREE.Group) {
  // Unmistakable Modern Hospital: tall stepped white/glass medical tower,
  // curved glass atrium, rooftop H-Helipad, glowing red cross, and ambulance bay!
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.42,
  });
  const blueGlass = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.3,
  });
  const navyMat = new THREE.MeshStandardMaterial({
    color: 0x0f2942,
    roughness: 0.35,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x991b1b,
    emissiveIntensity: 0.25,
  });

  // Tall 5-story clinical bed tower (left-center)
  const tallTower = new THREE.Mesh(new THREE.BoxGeometry(4.8, 6.2, 3.4), whiteMat);
  tallTower.position.set(-1.6, 3.1, -0.4);
  tallTower.castShadow = true;
  tallTower.receiveShadow = true;
  group.add(tallTower);

  // Clean horizontal hospital window bands on 4 upper floors
  for (const wy of [2.4, 3.5, 4.6, 5.6]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.62, 0.16), blueGlass);
    band.position.set(-1.6, wy, 1.28);
    group.add(band);
  }

  // Rooftop Helipad deck with painted "H" circle!
  const helipad = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.55, 0.16, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })
  );
  helipad.position.set(-1.6, 6.3, -0.4);
  const heliRing = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.32, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  heliRing.rotation.x = -Math.PI / 2;
  heliRing.position.set(-1.6, 6.4, -0.4);
  group.add(helipad, heliRing);

  // Curved glass entrance atrium (right-center)
  const atrium = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.15, 3.4, 20, 1, false, -Math.PI / 2, Math.PI),
    blueGlass
  );
  atrium.position.set(2.1, 1.7, 0.8);
  group.add(atrium);

  const atriumRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(2.25, 2.25, 0.22, 20),
    whiteMat
  );
  atriumRoof.position.set(2.1, 3.45, 0.8);
  atriumRoof.castShadow = true;
  group.add(atriumRoof);

  // Large glowing red medical cross mounted high on the tower facade
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.36, 0.18), redMat);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.25, 0.18), redMat);
  c1.position.set(2.1, 4.35, 1.1);
  c2.position.set(2.1, 4.35, 1.1);
  group.add(c1, c2);

  // Deep cantilevered ambulance/drop-off canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 2.6), navyMat);
  canopy.position.set(-0.2, 2.25, 2.75);
  canopy.castShadow = true;
  group.add(canopy);

  for (const px of [-2.1, 1.7]) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 2.25, 12),
      navyMat
    );
    col.position.set(px, 1.12, 3.75);
    group.add(col);
  }

  // Stylized 3D Ambulance parked in the drop-off bay (instant visual cue!)
  const ambBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 1.05, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  ambBody.position.set(-2.9, 0.65, 4.65);
  ambBody.castShadow = true;
  const ambStripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.22, 0.98),
    redMat
  );
  ambStripe.position.set(-2.9, 0.65, 4.65);
  const ambLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.14, 0.5),
    new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.8,
    })
  );
  ambLight.position.set(-2.2, 1.24, 4.65);
  group.add(ambBody, ambStripe, ambLight);

  // Blue accessible parking bay painted on the smooth asphalt forecourt
  const parkBay = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 2.3),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.85 })
  );
  parkBay.rotation.x = -Math.PI / 2;
  parkBay.position.set(2.8, 0.08, 4.5);
  group.add(parkBay);
}

function buildUniversitaet(group: THREE.Group) {
  // Distinctive Tarforst Campus: TWO modern concrete-and-glass blocks joined by
  // an elevated enclosed glass skybridge (Verbindungsbrücke) + sawtooth skylight roof!
  const concreteMat = new THREE.MeshStandardMaterial({
    map: createStoneMasonryTexture("#cbd5e1", "#94a3b8", 0.08),
    roughness: 0.75,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.1,
    metalness: 0.3,
  });
  const woodAccent = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    roughness: 0.65,
  });

  // Left Campus Building A (with sawtooth skylights)
  const blockA = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.2, 3.2), concreteMat);
  blockA.position.set(-2.6, 2.1, 0);
  blockA.castShadow = true;
  group.add(blockA);

  for (const sx of [-3.4, -2.5, -1.6]) {
    const saw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 2.8, 3),
      glassMat
    );
    saw.rotation.x = Math.PI / 2;
    saw.position.set(sx, 4.45, 0);
    group.add(saw);
  }

  // Right Campus Building B (taller library/mensa block with warm wood louvers)
  const blockB = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.0, 3.4), concreteMat);
  blockB.position.set(2.7, 2.5, -0.2);
  blockB.castShadow = true;
  group.add(blockB);

  const curtainB = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.4, 0.2), glassMat);
  curtainB.position.set(2.7, 2.6, 1.48);
  group.add(curtainB);

  for (let lx = 1.6; lx <= 3.8; lx += 0.55) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.5, 0.34), woodAccent);
    louver.position.set(lx, 2.6, 1.56);
    group.add(louver);
  }

  // Iconic elevated glass Skybridge connecting Campus Block A & Block B!
  const skybridgeFloor = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.25, 1.8),
    concreteMat
  );
  skybridgeFloor.position.set(0.05, 2.6, 0.2);
  skybridgeFloor.castShadow = true;
  const skybridgeGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.35, 1.65),
    glassMat
  );
  skybridgeGlass.position.set(0.05, 3.35, 0.2);
  const skybridgeRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.2, 1.85),
    concreteMat
  );
  skybridgeRoof.position.set(0.05, 4.1, 0.2);
  group.add(skybridgeFloor, skybridgeGlass, skybridgeRoof);

  // Automatic door push-button bollard in the central open forum
  const pushPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 1.05, 10),
    new THREE.MeshStandardMaterial({ color: 0x008080 })
  );
  pushPost.position.set(0.9, 0.52, 2.3);
  group.add(pushPost);
}

function buildCivicOffice(group: THREE.Group, doorWidthCm: number) {
  // Distinctive L-shaped Modern-Brick Municipal Office (Ausländerbehörde style):
  // warm red-brick ground floor, crisp light-grey upper floors, flat modern roof,
  // and bold side entrance portico with assistance bell bollard.
  const brickMat = new THREE.MeshStandardMaterial({
    map: createStoneMasonryTexture("#a84a3b", "#6e2e24", 0.18),
    roughness: 0.85,
  });
  const upperMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.72,
  });
  const parapetMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.5,
  });

  // L-shaped ground floor in distinctive German red brick
  const mainLower = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.1, 2.8), brickMat);
  mainLower.position.set(0.6, 1.05, -0.3);
  mainLower.castShadow = true;
  mainLower.receiveShadow = true;
  group.add(mainLower);

  const cornerWingLower = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 2.1, 2.4),
    brickMat
  );
  cornerWingLower.position.set(-2.3, 1.05, 1.6);
  cornerWingLower.castShadow = true;
  group.add(cornerWingLower);

  // Upper 2 stories in crisp light grey with dark modern flat roof parapet
  const mainUpper = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.4, 2.8), upperMat);
  mainUpper.position.set(0.6, 3.3, -0.3);
  mainUpper.castShadow = true;
  group.add(mainUpper);

  const wingUpper = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), upperMat);
  wingUpper.position.set(-2.3, 3.3, 1.6);
  wingUpper.castShadow = true;
  group.add(wingUpper);

  const roofCap1 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.2, 3.0), parapetMat);
  roofCap1.position.set(0.6, 4.6, -0.3);
  const roofCap2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 2.6), parapetMat);
  roofCap2.position.set(-2.3, 4.6, 1.6);
  group.add(roofCap1, roofCap2);

  // Modern rectangular windows on upper floors
  for (const wx of [-0.6, 0.9, 2.4]) {
    const w = createFramedWindow(1.05, 1.15, 0x334155, 0x7dd3fc, 0x94a3b8);
    w.position.set(wx, 3.35, 1.12);
    group.add(w);
  }
  const wingWin = createFramedWindow(1.2, 1.15, 0x334155, 0x7dd3fc, 0x94a3b8);
  wingWin.position.set(-2.3, 3.35, 2.82);
  group.add(wingWin);

  // Entrance door tucked into the L-corner with yellow-teal signage canopy
  const doorW = Math.max(1.05, Math.min(2.2, doorWidthCm / 90));
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, 2.0, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.4 })
  );
  door.position.set(0.5, 1.0, 1.12);
  group.add(door);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(doorW + 1.1, 0.18, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x008080, roughness: 0.4 })
  );
  canopy.position.set(0.5, 2.15, 1.65);
  canopy.castShadow = true;
  group.add(canopy);

  // Assistance bell bollard at wheelchair height
  const bollard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 1.05, 10),
    new THREE.MeshStandardMaterial({ color: 0xd97706 })
  );
  bollard.position.set(1.6, 0.52, 1.9);
  group.add(bollard);
}

function getHotspotWorldPositions(location: TrierLocation): THREE.Vector3[] {
  switch (location.id) {
    case "porta-nigra":
      return [
        new THREE.Vector3(-2.6, 0.4, 4.3),
        new THREE.Vector3(0.0, 1.6, 1.9),
        new THREE.Vector3(3.85, 1.3, 3.6),
      ];
    case "rathaus-trier":
      return [
        new THREE.Vector3(0.0, 1.8, 2.5),
        new THREE.Vector3(-0.3, 0.35, 4.8),
        new THREE.Vector3(4.35, 2.3, 1.6),
      ];
    case "auslaenderbehoerde-trier":
      return [
        new THREE.Vector3(-2.8, 0.8, 3.2),
        new THREE.Vector3(0.5, 1.6, 2.3),
        new THREE.Vector3(3.0, 0.45, 3.8),
      ];
    case "trier-hauptbahnhof":
      return [
        new THREE.Vector3(-1.3, 0.35, 4.7),
        new THREE.Vector3(4.35, 2.5, 1.6),
        new THREE.Vector3(0.0, 2.7, 2.4),
      ];
    case "universitaet-trier":
      return [
        new THREE.Vector3(0.0, 1.6, 2.5),
        new THREE.Vector3(-2.9, 0.8, 3.3),
        new THREE.Vector3(4.35, 2.3, 1.6),
      ];
    case "klinikum-mutterhaus":
      return [
        new THREE.Vector3(0.0, 1.8, 2.6),
        new THREE.Vector3(-3.0, 1.0, 3.7),
        new THREE.Vector3(4.35, 2.5, 1.6),
      ];
    case "dom-trier":
      return [
        new THREE.Vector3(-2.6, 0.85, 3.2),
        new THREE.Vector3(0.0, 1.55, 2.5),
        new THREE.Vector3(3.1, 1.0, 3.4),
      ];
    case "konstantinbasilika-trier":
      return [
        new THREE.Vector3(0.0, 1.75, 2.3),
        new THREE.Vector3(-2.4, 0.45, 4.0),
        new THREE.Vector3(3.2, 1.4, 2.8),
      ];
    case "hauptmarkt-trier":
      return [
        new THREE.Vector3(-3.0, 0.45, 4.1),
        new THREE.Vector3(0.2, 1.9, 3.7),
        new THREE.Vector3(2.8, 1.5, 2.1),
      ];
    case "kaiserthermen-trier":
      return [
        new THREE.Vector3(-2.6, 0.6, 3.6),
        new THREE.Vector3(0.0, 2.8, 1.4),
        new THREE.Vector3(3.1, 1.1, 2.4),
      ];
    case "kurfuerstliches-palais-trier":
      return [
        new THREE.Vector3(-2.6, 0.45, 4.2),
        new THREE.Vector3(0.0, 2.5, 1.8),
        new THREE.Vector3(3.0, 0.85, 4.1),
      ];
    case "roemerbruecke-trier":
      return [
        new THREE.Vector3(-3.2, 1.9, 1.8),
        new THREE.Vector3(0.0, 1.2, 1.4),
        new THREE.Vector3(3.6, 1.9, 1.8),
      ];
    default:
      return [
        new THREE.Vector3(0.0, 1.6, 2.4),
        new THREE.Vector3(-2.4, 0.45, 3.8),
        new THREE.Vector3(3.4, 1.8, 2.0),
      ];
  }
}

/* ---------------- New Realistic Trier 3D Landmarks ---------------- */

function buildTriererDom(group: THREE.Group) {
  const stoneTex = createStoneMasonryTexture("#cfc4b0", "#8e8474", 0.16);
  const slateTex = createSlateRoofTexture();
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: stoneTex,
    bumpScale: 0.035,
    roughness: 0.86,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xb7aa95,
    roughness: 0.82,
  });
  const slateMat = new THREE.MeshStandardMaterial({
    map: slateTex,
    roughness: 0.65,
    metalness: 0.12,
  });
  const archDarkMat = new THREE.MeshStandardMaterial({
    color: 0x26211c,
    roughness: 0.9,
  });

  // Main Romanesque Westwork body
  const nave = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.2, 4.0), stoneMat);
  nave.position.set(0, 2.6, -0.4);
  nave.castShadow = true;
  nave.receiveShadow = true;
  group.add(nave);

  // Projecting central Romanesque semi-circular apse
  const apse = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.85, 4.6, 20, 1, false, -Math.PI / 2, Math.PI),
    stoneMat
  );
  apse.position.set(0, 2.3, 1.5);
  apse.castShadow = true;
  apse.receiveShadow = true;
  group.add(apse);

  const apseRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.9, 1.25, 20),
    slateMat
  );
  apseRoof.position.set(0, 5.2, 1.5);
  apseRoof.castShadow = true;
  group.add(apseRoof);

  // Twin tall square Romanesque towers
  for (const x of [-2.45, 2.45]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.85, 7.6, 1.85), stoneMat);
    tower.position.set(x, 3.8, 0.55);
    tower.castShadow = true;
    tower.receiveShadow = true;
    group.add(tower);

    // Romanesque horizontal cornice bands
    for (const cy of [3.2, 5.4, 7.5]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.14, 2.02), trimMat);
      band.position.set(x, cy, 0.55);
      group.add(band);
    }

    // Twin arched belfry windows
    for (const wx of [-0.36, 0.36]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.15), archDarkMat);
      win.position.set(x + wx, 6.4, 1.46);
      group.add(win);
    }

    // Tall pointed slate spire
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.28, 3.1, 4), slateMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.set(x, 9.15, 0.55);
    spire.castShadow = true;
    group.add(spire);
  }

  // Twin slender outer round stair turrets (signature Trierer Dom silhouette!)
  for (const x of [-3.75, 3.75]) {
    const turret = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 6.2, 16),
      stoneMat
    );
    turret.position.set(x, 3.1, 0.45);
    turret.castShadow = true;
    group.add(turret);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.9, 16), slateMat);
    cap.position.set(x, 7.15, 0.45);
    cap.castShadow = true;
    group.add(cap);
  }

  // Carved Romanesque central entrance portal
  const portal = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 0.35), archDarkMat);
  portal.position.set(0, 1.2, 1.68);
  group.add(portal);

  // Tactile bronze model pedestal on Domfreihof (right foreground)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.85, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75 })
  );
  plinth.position.set(3.1, 0.425, 3.4);
  plinth.castShadow = true;
  group.add(plinth);

  const bronzeModel = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.28, 0.5),
    new THREE.MeshStandardMaterial({
      color: 0x8b6b3e,
      metalness: 0.65,
      roughness: 0.35,
    })
  );
  bronzeModel.position.set(3.1, 0.98, 3.4);
  group.add(bronzeModel);
}

function buildKonstantinbasilika(group: THREE.Group) {
  const brickTex = createRomanBrickTexture();
  const brickMat = new THREE.MeshStandardMaterial({
    map: brickTex,
    bumpMap: brickTex,
    bumpScale: 0.04,
    roughness: 0.85,
  });
  const pilasterMat = new THREE.MeshStandardMaterial({
    color: 0xa44e39,
    roughness: 0.82,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.55,
    roughness: 0.14,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x8c3b2b,
    roughness: 0.78,
  });

  // Colossal Roman hall body (Aula Palatina)
  const hall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 6.8, 4.6), brickMat);
  hall.position.set(0, 3.4, -0.5);
  hall.castShadow = true;
  hall.receiveShadow = true;
  group.add(hall);

  // Classic Roman vertical brick pilasters (Lisenen) + two tiers of round-arched windows
  const colXs = [-3.0, -1.5, 0.0, 1.5, 3.0];
  for (const x of colXs) {
    const pilaster = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 6.8, 0.24),
      pilasterMat
    );
    pilaster.position.set(x, 3.4, 1.85);
    pilaster.castShadow = true;
    group.add(pilaster);
  }

  const bayXs = [-2.25, -0.75, 0.75, 2.25];
  for (const bx of bayXs) {
    for (const wy of [2.4, 4.7]) {
      const winRect = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 1.45, 0.14),
        glassMat
      );
      winRect.position.set(bx, wy, 1.8);
      group.add(winRect);

      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.39, 0.39, 0.16, 14),
        glassMat
      );
      arch.rotation.x = Math.PI / 2;
      arch.position.set(bx, wy + 0.72, 1.8);
      group.add(arch);
    }
  }

  // Gabled terracotta Roman roof (triangular pediment)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-3.8, 0);
  gableShape.lineTo(3.8, 0);
  gableShape.lineTo(0, 2.15);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: 4.9,
    bevelEnabled: false,
  });
  const gableMesh = new THREE.Mesh(gableGeo, roofMat);
  gableMesh.position.set(0, 6.8, -2.95);
  gableMesh.castShadow = true;
  group.add(gableMesh);

  // Wide step-free entrance portal at Konstantinplatz
  const doorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 2.45, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x451a14, roughness: 0.7 })
  );
  doorFrame.position.set(0, 1.225, 1.86);
  group.add(doorFrame);

  const doorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 2.15, 0.12),
    glassMat
  );
  doorGlass.position.set(0, 1.15, 1.97);
  group.add(doorGlass);
}

function buildHauptmarktSteipe(group: THREE.Group) {
  const plasterTex = createStoneMasonryTexture("#b84b39", "#943b2c", 0.08);
  const slateTex = createSlateRoofTexture();
  const facadeMat = new THREE.MeshStandardMaterial({
    map: plasterTex,
    roughness: 0.78,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({
    color: 0xd9cbb6,
    roughness: 0.82,
  });
  const slateMat = new THREE.MeshStandardMaterial({
    map: slateTex,
    roughness: 0.62,
  });
  const darkArcadeMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    roughness: 0.9,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    metalness: 0.5,
    roughness: 0.15,
  });

  // Historic Gothic Steipe building
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.4, 5.4, 3.6), facadeMat);
  body.position.set(0, 2.7, -0.5);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Ground-floor sandstone Gothic arcade (3 arches)
  const arcadeBacking = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 2.0, 0.3),
    darkArcadeMat
  );
  arcadeBacking.position.set(0, 1.0, 1.25);
  group.add(arcadeBacking);

  for (const px of [-2.75, -0.92, 0.92, 2.75]) {
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 2.2, 0.55),
      sandstoneMat
    );
    pillar.position.set(px, 1.1, 1.38);
    pillar.castShadow = true;
    group.add(pillar);
  }

  // Ornate upper mullioned Gothic windows
  for (const wx of [-2.0, -0.68, 0.68, 2.0]) {
    for (const wy of [3.2, 4.55]) {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 1.05, 0.16),
        sandstoneMat
      );
      frame.position.set(wx, wy, 1.32);
      group.add(frame);

      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(0.74, 0.88, 0.12),
        glassMat
      );
      pane.position.set(wx, wy, 1.38);
      group.add(pane);
    }
  }

  // Steep historic Trier slate roof + corner bartizan turrets
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 3.2, 4), slateMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.05, 1.0, 0.65);
  roof.position.set(0, 7.0, -0.5);
  roof.castShadow = true;
  group.add(roof);

  for (const tx of [-3.2, 3.2]) {
    const turret = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.38, 1.7, 12),
      sandstoneMat
    );
    turret.position.set(tx, 5.2, 1.25);
    group.add(turret);

    const turretCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.52, 1.35, 12),
      slateMat
    );
    turretCap.position.set(tx, 6.7, 1.25);
    group.add(turretCap);
  }

  // Iconic Marktkreuz (historic stone column + cross on stepped plinth in Hauptmarkt foreground)
  const step1 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.25, 0.24, 8),
    sandstoneMat
  );
  step1.position.set(0.2, 0.12, 3.7);
  step1.castShadow = true;
  group.add(step1);

  const step2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.92, 0.24, 8),
    sandstoneMat
  );
  step2.position.set(0.2, 0.36, 3.7);
  step2.castShadow = true;
  group.add(step2);

  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.2, 2.35, 14),
    sandstoneMat
  );
  column.position.set(0.2, 1.65, 3.7);
  column.castShadow = true;
  group.add(column);

  const crossV = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.72, 0.12),
    sandstoneMat
  );
  crossV.position.set(0.2, 3.12, 3.7);
  group.add(crossV);

  const crossH = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.16, 0.12),
    sandstoneMat
  );
  crossH.position.set(0.2, 3.18, 3.7);
  group.add(crossH);
}

function buildKaiserthermen(group: THREE.Group) {
  const mixTex = createOpusMixtumTexture();
  const ruinMat = new THREE.MeshStandardMaterial({
    map: mixTex,
    bumpMap: mixTex,
    bumpScale: 0.05,
    roughness: 0.88,
  });
  const archShadow = new THREE.MeshStandardMaterial({
    color: 0x2b2620,
    roughness: 0.92,
  });
  const lawnMat = new THREE.MeshStandardMaterial({
    color: 0x5c8d4c,
    roughness: 0.94,
  });

  // Lush park lawn framing the Imperial Baths
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.08, 6.2), lawnMat);
  lawn.position.set(0, 0.05, 0.4);
  lawn.receiveShadow = true;
  group.add(lawn);

  // Monumental semicircular Caldarium apse wall (open-top Roman ruin!)
  const apseWall = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.3, 6.2, 24, 1, true, -Math.PI * 0.72, Math.PI * 1.44),
    new THREE.MeshStandardMaterial({
      map: mixTex,
      bumpMap: mixTex,
      bumpScale: 0.05,
      roughness: 0.88,
      side: THREE.DoubleSide,
    })
  );
  apseWall.position.set(0, 3.1, -0.4);
  apseWall.castShadow = true;
  apseWall.receiveShadow = true;
  group.add(apseWall);

  // Flanking weathered Roman masonry buttress walls
  for (const wx of [-3.6, 3.6]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.2, 2.8), ruinMat);
    wing.position.set(wx, 2.6, 0.6);
    wing.castShadow = true;
    wing.receiveShadow = true;
    group.add(wing);
  }

  // Iconic double-tier Roman arched window openings in the apse
  for (const angle of [-0.65, 0, 0.65]) {
    for (const wy of [2.0, 4.3]) {
      const opening = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.35, 0.35),
        archShadow
      );
      opening.position.set(Math.sin(angle) * 3.18, wy, -0.4 + Math.cos(angle) * 3.18);
      opening.rotation.y = angle;
      group.add(opening);
    }
  }
}

function buildKurfuerstlichesPalais(group: THREE.Group) {
  const pinkMat = new THREE.MeshStandardMaterial({
    color: 0xd98a93, // iconic Trier Rococo rose-pink plaster
    roughness: 0.76,
  });
  const creamTrim = new THREE.MeshStandardMaterial({
    color: 0xf8f5ee,
    roughness: 0.72,
  });
  const slateTex = createSlateRoofTexture();
  const mansardMat = new THREE.MeshStandardMaterial({
    map: slateTex,
    roughness: 0.6,
    metalness: 0.14,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.75,
    roughness: 0.28,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    metalness: 0.6,
    roughness: 0.12,
  });

  // Wide Rococo South Wing
  const wing = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.4, 3.2), pinkMat);
  wing.position.set(0, 2.2, -1.0);
  wing.castShadow = true;
  wing.receiveShadow = true;
  group.add(wing);

  // Projecting central Rococo pavilion (Risalit)
  const center = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.9, 3.7), pinkMat);
  center.position.set(0, 2.45, -0.8);
  center.castShadow = true;
  group.add(center);

  // White Rococo pilasters & cornice
  for (const px of [-4.2, -2.8, -1.55, 1.55, 2.8, 4.2]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.45, 0.18), creamTrim);
    pil.position.set(px, 2.22, Math.abs(px) < 1.8 ? 1.08 : 0.65);
    group.add(pil);
  }
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.2, 3.5), creamTrim);
  cornice.position.set(0, 4.45, -1.0);
  group.add(cornice);

  // Triangular Baroque pediment with gold crest
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-1.7, 0);
  pedShape.lineTo(1.7, 0);
  pedShape.lineTo(0, 0.95);
  pedShape.closePath();
  const ped = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pedShape, { depth: 0.28, bevelEnabled: false }),
    creamTrim
  );
  ped.position.set(0, 4.88, 0.92);
  group.add(ped);

  const crest = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), goldMat);
  crest.position.set(0, 5.28, 1.24);
  group.add(crest);

  // Tall Rococo arched windows
  for (const wx of [-3.5, -2.15, -0.75, 0.75, 2.15, 3.5]) {
    const zPos = Math.abs(wx) < 1.2 ? 1.07 : 0.63;
    for (const wy of [1.45, 3.2]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.25, 0.1), creamTrim);
      frame.position.set(wx, wy, zPos);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.08, 0.12), glassMat);
      pane.position.set(wx, wy, zPos + 0.02);
      group.add(frame, pane);
    }
  }

  // Curved Baroque Mansard slate roof
  const mansard = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.35, 3.0), mansardMat);
  mansard.position.set(0, 5.15, -1.0);
  mansard.castShadow = true;
  group.add(mansard);

  // Iconic Palastgarten reflecting water pool in foreground!
  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.24, 2.5), creamTrim);
  poolRim.position.set(0, 0.12, 3.8);
  group.add(poolRim);

  const water = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.16, 2.1),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.55,
      roughness: 0.08,
    })
  );
  water.position.set(0, 0.19, 3.8);
  group.add(water);
}

function buildRoemerbruecke(group: THREE.Group) {
  const basaltTex = createStoneMasonryTexture("#474440", "#292524", 0.22);
  const basaltMat = new THREE.MeshStandardMaterial({
    map: basaltTex,
    bumpMap: basaltTex,
    bumpScale: 0.05,
    roughness: 0.88,
  });
  const archStoneMat = new THREE.MeshStandardMaterial({
    color: 0x9c8f7e,
    roughness: 0.84,
  });
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.82,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.78,
    roughness: 0.26,
  });

  // Shimmering reflective Mosel River spanning under the bridge
  const mosel = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.14, 9.2),
    new THREE.MeshStandardMaterial({
      color: 0x1d6fa5,
      metalness: 0.45,
      roughness: 0.1,
    })
  );
  mosel.position.set(0, 0.07, 1.2);
  mosel.receiveShadow = true;
  group.add(mosel);

  // 4 Ancient Roman basalt stone bridge piers with triangular cutwaters
  for (const px of [-3.9, -1.3, 1.3, 3.9]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.2, 3.4), basaltMat);
    pier.position.set(px, 1.1, 0.5);
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);

    // Pointed Roman upstream cutwater nose
    const cutwater = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 2.1, 3),
      basaltMat
    );
    cutwater.position.set(px, 1.05, 2.25);
    group.add(cutwater);
  }

  // Semicircular masonry bridge arches between piers
  for (const ax of [-2.6, 0, 2.6]) {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.24, 10, 18, Math.PI),
      archStoneMat
    );
    arch.position.set(ax, 1.25, 1.85);
    group.add(arch);
  }

  // Wide, smooth accessible asphalt bridge deck & pedestrian walkway
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.36, 3.6), asphaltMat);
  deck.position.set(0, 2.35, 0.5);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Stainless steel safety railings on both sides
  for (const rz of [-1.22, 2.22]) {
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.08, 0.08), railMat);
    topRail.position.set(0, 3.32, rz);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.05, 0.05), railMat);
    midRail.position.set(0, 2.92, rz);
    group.add(topRail, midRail);

    for (let rx = -5.4; rx <= 5.4; rx += 1.35) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.88, 0.07), railMat);
      post.position.set(rx, 2.9, rz);
      group.add(post);
    }
  }
}

export function Building3DCanvas({
  location,
  selectedHotspotId,
  onSelectHotspot,
  dragHint,
}: Building3DCanvasProps) {
  const { locale, t } = useLocale();
  const powerCopy = POWER_FEATURES_COPY[locale];
  const { prefersReducedMotion } = useAccessibility();
  const containerRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [preset, setPreset] = useState<CameraPreset>("overview");
  const [lightingMode, setLightingMode] = useState<"day" | "dusk">("day");
  const [pins, setPins] = useState<ProjectedPin[]>([]);

  const applyCameraPreset = (next: CameraPreset) => {
    setPreset(next);
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    if (next === "overview") {
      cam.position.set(8.6, 5.8, 11.2);
      ctrl.target.set(0, 2.2, 0.6);
    } else if (next === "wheelchair") {
      cam.position.set(-0.6, 1.18, 6.8);
      ctrl.target.set(0, 1.35, 1.2);
    } else {
      cam.position.set(0, 13.0, 4.6);
      ctrl.target.set(0, 0.6, 1.5);
    }
    ctrl.update();
  };

  const rotateBy = (deltaAzimuth: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), deltaAzimuth);
    cam.position.copy(ctrl.target).add(offset);
    ctrl.update();
  };

  const zoomBy = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target).multiplyScalar(factor);
    if (offset.length() >= 3.8 && offset.length() <= 21) {
      cam.position.copy(ctrl.target).add(offset);
      ctrl.update();
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isDusk = lightingMode === "dusk";
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDusk ? 0x162238 : 0xcce4f7);
    scene.fog = new THREE.Fog(isDusk ? 0x1e293b : 0xdbeafe, 20, 48);
    scene.add(createSkyDome(isDusk));

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 440;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 90);
    camera.position.set(8.6, 5.8, 11.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    // Realistic PBR environment reflections for glass, steel, bronze & water
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !prefersReducedMotion;
    controls.autoRotate = false;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 3.8;
    controls.maxDistance = 21;
    controls.target.set(0, 2.2, 0.6);
    controls.update();
    controlsRef.current = controls;

    // Realistic Daylight OR Dusk (evening illumination preview for low-vision users)
    const hemi = new THREE.HemisphereLight(
      isDusk ? 0x3b4f73 : 0xf0f9ff,
      isDusk ? 0x1e293b : 0x94a3b8,
      isDusk ? 0.52 : 0.95
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(
      isDusk ? 0x93c5fd : 0xfff7e6,
      isDusk ? 0.45 : 1.45
    );
    sun.position.set(10, 16, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 40;
    sun.shadow.camera.left = -12;
    sun.shadow.camera.right = 12;
    sun.shadow.camera.top = 12;
    sun.shadow.camera.bottom = -12;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xdbeafe, isDusk ? 0.2 : 0.4);
    fill.position.set(-8, 6, -6);
    scene.add(fill);

    // Warm foyer & streetlamp illumination (brightens automatically in Dusk mode)
    const entranceGlow = new THREE.PointLight(
      0xffd28a,
      isDusk ? 3.2 : 0.9,
      isDusk ? 12 : 8
    );
    entranceGlow.position.set(0, 2.2, 2.6);
    scene.add(entranceGlow);

    if (isDusk) {
      for (const lx of [-5.3, 5.3]) {
        const lampLight = new THREE.PointLight(0xffd79a, 2.4, 11);
        lampLight.position.set(lx, 3.3, 4.9);
        scene.add(lampLight);
      }
    }

    // Textured ground & civic plaza
    const isCobblestone = location.pavementType
      .toLowerCase()
      .includes("kopfsteinpflaster");

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(55, 55),
      new THREE.MeshStandardMaterial({
        color: 0xb8c4d0,
        roughness: 0.95,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const plazaTex = createPlazaTileTexture(isCobblestone);
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.06, 9.4),
      new THREE.MeshStandardMaterial({
        map: plazaTex,
        bumpMap: plazaTex,
        bumpScale: isCobblestone ? 0.045 : 0.015,
        roughness: 0.86,
      })
    );
    plaza.position.set(0, 0.03, 2.2);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Realistic urban Trier backdrop (detailed houses, hills, clouds, benches, planters, trees, lamps)
    buildBackgroundContext(scene, isDusk);

    // Landmark-specific detailed 3D architecture
    const architectureGroup = new THREE.Group();
    if (location.id === "porta-nigra") {
      buildPortaNigra(architectureGroup);
    } else if (location.id === "rathaus-trier") {
      buildRathausTrier(architectureGroup);
    } else if (location.id === "trier-hauptbahnhof") {
      buildHauptbahnhof(architectureGroup);
    } else if (location.id === "klinikum-mutterhaus") {
      buildKlinikum(architectureGroup);
    } else if (location.id === "universitaet-trier") {
      buildUniversitaet(architectureGroup);
    } else if (location.id === "dom-trier") {
      buildTriererDom(architectureGroup);
    } else if (location.id === "konstantinbasilika-trier") {
      buildKonstantinbasilika(architectureGroup);
    } else if (location.id === "hauptmarkt-trier") {
      buildHauptmarktSteipe(architectureGroup);
    } else if (location.id === "kaiserthermen-trier") {
      buildKaiserthermen(architectureGroup);
    } else if (location.id === "kurfuerstliches-palais-trier") {
      buildKurfuerstlichesPalais(architectureGroup);
    } else if (location.id === "roemerbruecke-trier") {
      buildRoemerbruecke(architectureGroup);
    } else {
      buildCivicOffice(
        architectureGroup,
        location.entrancePreview?.doorWidthCm ?? 110
      );
    }

    // Accessibility features in real 3D
    if (isCobblestone) {
      buildCobblestones(architectureGroup);
    }
    if (location.hasTactileGuidance) {
      buildTactileStrip(architectureGroup);
    }
    if (
      location.hasWheelchairRamp &&
      !["rathaus-trier", "klinikum-mutterhaus", "trier-hauptbahnhof"].includes(
        location.id
      )
    ) {
      const rampX =
        location.id === "auslaenderbehoerde-trier"
          ? -0.95
          : location.id === "universitaet-trier"
            ? -2.85
            : -2.5;
      buildWheelchairRamp(architectureGroup, rampX, 3.15);
    }
    if ((location.entrancePreview?.stepCount ?? 0) > 0) {
      buildSteps(
        architectureGroup,
        location.entrancePreview?.stepCount ?? 0,
        0,
        1.65,
        2.7
      );
    }
    if (location.hasElevator) {
      buildGlassElevator(architectureGroup, 4.5, 1.35);
    }

    scene.add(architectureGroup);

    // Optional real LiDAR / photogrammetry .glb model loader (when model3dUrl is configured)
    const glbUrl = location.entrancePreview?.model3dUrl;
    if (glbUrl) {
      const loader = new GLTFLoader();
      loader.load(
        glbUrl,
        (gltf) => {
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const scale = 6.5 / maxDim;
          model.scale.setScalar(scale);
          const scaledBox = new THREE.Box3().setFromObject(model);
          const center = scaledBox.getCenter(new THREE.Vector3());
          model.position.set(-center.x, -scaledBox.min.y, -center.z);
          model.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });
          architectureGroup.clear();
          architectureGroup.add(model);
        },
        undefined,
        () => {
          // Keep procedural fallback model if .glb cannot be loaded
        }
      );
    }

    // Real-time 3D hotspot projection
    const worldAnchors = getHotspotWorldPositions(location);
    const tempVec = new THREE.Vector3();
    let frameId = 0;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);

      const cw = container.clientWidth || width;
      const ch = container.clientHeight || height;

      const nextPins: ProjectedPin[] = (
        location.entrancePreview?.hotspots ?? []
      ).map(
        (hotspot, index) => {
          const anchor =
            worldAnchors[index] ??
            new THREE.Vector3((index - 1) * 2.5, 1.5, 2.6);
          tempVec.copy(anchor).project(camera);
          const x = (tempVec.x * 0.5 + 0.5) * cw;
          const y = (-tempVec.y * 0.5 + 0.5) * ch;
          const visible =
            tempVec.z < 1 && x >= 16 && x <= cw - 16 && y >= 16 && y <= ch - 16;
          return { hotspot, index, x, y, visible };
        }
      );

      setPins(nextPins);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (!nw || !nh) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      envRT.dispose();
      controls.dispose();
      renderer.dispose();
    };
  }, [location, prefersReducedMotion, lightingMode]);

  const pinColor = (status: EntranceHotspot["status"]) => {
    if (status === "good") return "bg-emerald-700 border-white text-white";
    if (status === "warning") return "bg-amber-600 border-white text-white";
    return "bg-red-700 border-white text-white";
  };

  return (
    <div className="space-y-3">
      {/* Camera View Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="3D-Kameraperspektive"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            onClick={() => applyCameraPreset("overview")}
            aria-pressed={preset === "overview"}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-3.5 text-xs font-extrabold transition ${
              preset === "overview"
                ? "border-[#0F2942] bg-[#0F2942] text-white"
                : "border-slate-300 bg-white text-[#0F2942] hover:border-[#008080]"
            }`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>{t.detail.camOverview}</span>
          </button>

          <button
            type="button"
            onClick={() => applyCameraPreset("wheelchair")}
            aria-pressed={preset === "wheelchair"}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-3.5 text-xs font-extrabold transition ${
              preset === "wheelchair"
                ? "border-[#008080] bg-[#008080] text-white"
                : "border-slate-300 bg-white text-[#0F2942] hover:border-[#008080]"
            }`}
          >
            <Accessibility className="h-4 w-4" aria-hidden="true" />
            <span>{t.detail.camWheelchair}</span>
          </button>

          <button
            type="button"
            onClick={() => applyCameraPreset("top")}
            aria-pressed={preset === "top"}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-3.5 text-xs font-extrabold transition ${
              preset === "top"
                ? "border-[#0F2942] bg-[#0F2942] text-white"
                : "border-slate-300 bg-white text-[#0F2942] hover:border-[#008080]"
            }`}
          >
            <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
            <span>{t.detail.camTop}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setLightingMode((m) => (m === "day" ? "dusk" : "day"))
            }
            aria-pressed={lightingMode === "dusk"}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-3.5 text-xs font-extrabold transition ${
              lightingMode === "dusk"
                ? "border-amber-400 bg-slate-900 text-amber-200"
                : "border-slate-300 bg-white text-[#0F2942] hover:border-[#008080]"
            }`}
          >
            {lightingMode === "dusk" ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {lightingMode === "dusk"
                ? powerCopy.duskModeBtn
                : powerCopy.dayModeBtn}
            </span>
          </button>
        </div>

        {/* Accessible Rotation & Zoom Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => rotateBy(-0.4)}
            aria-label="Nach links drehen"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white text-[#0F2942] hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => rotateBy(0.4)}
            aria-label="Nach rechts drehen"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white text-[#0F2942] hover:bg-slate-100"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(0.82)}
            aria-label="Vergrößern"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white text-[#0F2942] hover:bg-slate-100"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1.22)}
            aria-label="Verkleinern"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white text-[#0F2942] hover:bg-slate-100"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Real WebGL 3D Architectural Canvas + Projected 3D Hotspot Pins */}
      <div className="relative h-80 w-full overflow-hidden rounded-2xl border-2 border-[#0F2942] bg-sky-100 shadow-inner sm:h-[460px]">
        <div
          ref={containerRef}
          role="img"
          className="h-full w-full cursor-grab active:cursor-grabbing"
          aria-label={`Interaktives 3D-Gebäudemodell von ${location.name}`}
        />

        {pins.map((pin) => {
          if (!pin.visible) return null;
          const active = selectedHotspotId === pin.hotspot.id;
          return (
            <button
              key={pin.hotspot.id}
              type="button"
              onClick={() => onSelectHotspot(pin.hotspot)}
              aria-label={`Punkt ${pin.index + 1}: ${pin.hotspot.label}`}
              aria-pressed={active}
              style={{
                left: `${pin.x}px`,
                top: `${pin.y}px`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border-2 text-xs font-extrabold shadow-lg transition sm:text-sm ${pinColor(
                pin.hotspot.status
              )} ${active ? "scale-115 ring-4 ring-yellow-300" : "hover:scale-105"}`}
            >
              {pin.index + 1}
            </button>
          );
        })}

        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-center justify-between gap-1.5 sm:inset-x-3 sm:bottom-3 sm:gap-2">
          <span className="max-w-full rounded-lg bg-[#0F2942]/90 px-2.5 py-1 text-[11px] font-bold leading-snug text-white shadow sm:px-3 sm:py-1.5 sm:text-xs">
            {dragHint}
          </span>
          <span className="hidden rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-[#0F2942] shadow sm:inline-block">
            WebGL 3D • {location.name}
          </span>
        </div>
      </div>
    </div>
  );
}
