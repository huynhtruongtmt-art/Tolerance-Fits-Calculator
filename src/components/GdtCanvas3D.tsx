import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  ALL_GDT_SYMBOLS,
  circularRunoutOffsetMm,
  concentricityMedianOffsetMm,
  isPointOutOfZone,
  normalizedCircularityShape,
  normalizeFieldToUnit,
  positionRadialOffsetMm,
  rawAngularityShape,
  rawCylindricityShape,
  rawFlatnessShape,
  rawParallelismShape,
  rawPerpendicularityShape,
  rawProfileLineError,
  rawProfileSurfaceError,
  rawStraightnessShape,
  symmetryMedianOffsetMm,
  totalRunoutOffsetMm,
  trueProfileLineNormal,
  trueProfileLineY,
  trueProfileSurfaceNormal,
  trueProfileSurfaceY,
  type GdtFormType,
} from '../utils/gdtFormMath';

export interface RunoutLiveReading {
  instantMm: number;
  angleDeg: number;
  axialNorm: number;
}

interface GdtCanvas3DProps {
  formType: GdtFormType;
  toleranceMm: number;
  errorMm: number;
  useDatumA: boolean;
  spinActive: boolean;
  autoRotate: boolean;
  resetSignal: number;
  isDark: boolean;
  webglFallbackText: string;
  onRunoutReading?: (reading: RunoutLiveReading) => void;
}

interface FormSceneController {
  group: THREE.Group;
  update: (toleranceMm: number, errorMm: number, useDatumA: boolean) => void;
  tick?: (dtSec: number, spinActive: boolean) => RunoutLiveReading | null;
}

// Exaggerated visual scale (world units per mm) for crystal-clear 3D comprehension
const VISUAL_SCALE = 1.25;

// Reusable color constants
const COL_RED = new THREE.Color('#ef4444');
const COL_EMERALD = new THREE.Color('#10b981');
const COL_STEEL_BASE = new THREE.Color('#b8c7d9');
const COL_STEEL_TINT = new THREE.Color('#34d399');
const COL_CYAN = 0x00d4ff;

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const disposeMat = (m: THREE.Material) => {
        const anyMat = m as THREE.MeshBasicMaterial | THREE.SpriteMaterial;
        if (anyMat.map) {
          anyMat.map.dispose();
        }
        m.dispose();
      };
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(disposeMat);
      } else {
        disposeMat(mesh.material);
      }
    }
  });
}

function createCanvasLabelSprite(
  text: string,
  borderColor: string,
  textColor: string,
  scaleW: number,
  scaleH: number,
  isBasicBox = false,
): THREE.Sprite | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = isBasicBox ? 8 : 6;
  ctx.beginPath();
  if (isBasicBox) {
    ctx.rect(8, 8, 240, 68);
  } else {
    ctx.roundRect(6, 6, 244, 72, 12);
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 36px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 43);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(scaleW, scaleH, 1);
  return sprite;
}

function createDatumABaseGroup(
  width: number,
  depth: number,
  yBase: number,
  lockLineTargets: Array<[number, number, number]>,
): THREE.Group {
  const g = new THREE.Group();
  const pw = width + 0.65;
  const pd = depth + 0.65;

  // Translucent glowing amber/gold Datum A reference plane
  const planeGeo = new THREE.PlaneGeometry(pw, pd);
  planeGeo.rotateX(-Math.PI / 2);
  const planeMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const plane = new THREE.Mesh(planeGeo, planeMat);
  plane.position.y = yBase;
  g.add(plane);

  // Crisp gold perimeter frame
  const hw = pw / 2;
  const hd = pd / 2;
  const borderPts = [
    new THREE.Vector3(-hw, yBase, -hd),
    new THREE.Vector3(hw, yBase, -hd),
    new THREE.Vector3(hw, yBase, hd),
    new THREE.Vector3(-hw, yBase, hd),
    new THREE.Vector3(-hw, yBase, -hd),
  ];
  const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPts);
  const borderMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95 });
  g.add(new THREE.Line(borderGeo, borderMat));

  // Subtle gold datum grid
  const gridPts: THREE.Vector3[] = [];
  for (let i = 1; i < 6; i++) {
    const x = -hw + (pw * i) / 6;
    gridPts.push(new THREE.Vector3(x, yBase, -hd), new THREE.Vector3(x, yBase, hd));
  }
  for (let j = 1; j < 4; j++) {
    const z = -hd + (pd * j) / 4;
    gridPts.push(new THREE.Vector3(-hw, yBase, z), new THREE.Vector3(hw, yBase, z));
  }
  const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPts);
  const gridMat = new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.35 });
  g.add(new THREE.LineSegments(gridGeo, gridMat));

  // Vertical golden datum-lock lines rising from Datum A base up to the tolerance zone
  if (lockLineTargets.length > 0) {
    const lockPts: THREE.Vector3[] = [];
    for (const [tx, ty, tz] of lockLineTargets) {
      lockPts.push(new THREE.Vector3(tx, yBase, tz), new THREE.Vector3(tx, ty, tz));
    }
    const lockGeo = new THREE.BufferGeometry().setFromPoints(lockPts);
    const lockMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72 });
    g.add(new THREE.LineSegments(lockGeo, lockMat));
  }

  // Crisp 3D CanvasTexture "DATUM A" sprite badge at the front-right edge
  const badge = createCanvasLabelSprite('DATUM A', '#fbbf24', '#fbbf24', 1.18, 0.38);
  if (badge) {
    badge.position.set(hw + 0.16, yBase + 0.18, hd + 0.12);
    g.add(badge);
  }

  return g;
}

function createCyanZonePlane(width: number, depth: number): THREE.Group {
  const g = new THREE.Group();
  const planeGeo = new THREE.PlaneGeometry(width, depth);
  planeGeo.rotateX(-Math.PI / 2);
  const planeMat = new THREE.MeshBasicMaterial({
    color: COL_CYAN,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  g.add(new THREE.Mesh(planeGeo, planeMat));

  // Crisp glowing perimeter border
  const hw = width / 2;
  const hd = depth / 2;
  const borderPts = [
    new THREE.Vector3(-hw, 0, -hd),
    new THREE.Vector3(hw, 0, -hd),
    new THREE.Vector3(hw, 0, hd),
    new THREE.Vector3(-hw, 0, hd),
    new THREE.Vector3(-hw, 0, -hd),
  ];
  const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPts);
  const borderMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.92,
  });
  g.add(new THREE.Line(borderGeo, borderMat));

  // Subtle interior grid lines
  const gridPts: THREE.Vector3[] = [];
  const divX = 8;
  const divZ = 6;
  for (let i = 1; i < divX; i++) {
    const x = -hw + (width * i) / divX;
    gridPts.push(new THREE.Vector3(x, 0, -hd), new THREE.Vector3(x, 0, hd));
  }
  for (let j = 1; j < divZ; j++) {
    const z = -hd + (depth * j) / divZ;
    gridPts.push(new THREE.Vector3(-hw, 0, z), new THREE.Vector3(hw, 0, z));
  }
  const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPts);
  const gridMat = new THREE.LineBasicMaterial({
    color: COL_CYAN,
    transparent: true,
    opacity: 0.32,
  });
  g.add(new THREE.LineSegments(gridGeo, gridMat));

  return g;
}

/**
 * 1. FLATNESS (⏥): Machined billet with recessed front pocket + high-res deformed top surface
 *    bracketed by two parallel translucent cyan gridded planes separated by t.
 */
function buildFlatnessScene(): FormSceneController {
  const group = new THREE.Group();
  const blockW = 4.0;
  const blockD = 2.8;
  const blockH = 1.0;
  const yTop = 0.5;
  const yBot = yTop - blockH;

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x7a8a9e,
    metalness: 0.65,
    roughness: 0.34,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.55,
    roughness: 0.45,
  });

  // Solid base body slightly recessed below top edge so skirt joins cleanly
  const bodyGeo = new THREE.BoxGeometry(blockW, blockH - 0.16, blockD);
  const bodyMesh = new THREE.Mesh(bodyGeo, steelMat);
  bodyMesh.position.y = yBot + (blockH - 0.16) / 2;
  group.add(bodyMesh);

  // Machined chamfered plinth base
  const plinthGeo = new THREE.BoxGeometry(blockW + 0.14, 0.14, blockD + 0.14);
  const plinthMesh = new THREE.Mesh(plinthGeo, darkTrimMat);
  plinthMesh.position.y = yBot - 0.07;
  group.add(plinthMesh);

  // Subtle recessed milled pocket on the front vertical face for industrial look
  const pocketFrameGeo = new THREE.BoxGeometry(2.3, 0.38, 0.06);
  const pocketMesh = new THREE.Mesh(pocketFrameGeo, darkTrimMat);
  pocketMesh.position.set(0, yBot + 0.36, blockD / 2 + 0.01);
  group.add(pocketMesh);

  // High-resolution deformable top surface (vertex-colored)
  const segX = 68;
  const segZ = 48;
  const topGeo = new THREE.PlaneGeometry(blockW, blockD, segX, segZ);
  topGeo.rotateX(-Math.PI / 2);

  const posAttr = topGeo.attributes.position as THREE.BufferAttribute;
  const vCount = posAttr.count;
  const rawField = new Float32Array(vCount);
  for (let i = 0; i < vCount; i++) {
    const u = posAttr.getX(i) / (blockW / 2);
    const v = posAttr.getZ(i) / (blockD / 2);
    rawField[i] = rawFlatnessShape(u, v);
  }
  const unitField = normalizeFieldToUnit(rawField);

  const colorArr = new Float32Array(vCount * 3);
  const colorAttr = new THREE.BufferAttribute(colorArr, 3);
  topGeo.setAttribute('color', colorAttr);

  const topMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.38,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });
  const topMesh = new THREE.Mesh(topGeo, topMat);
  group.add(topMesh);

  // Watertight perimeter skirt connecting top surface edges down to solid body
  const buildSkirt = (count: number) => {
    const positions = new Float32Array(count * 2 * 3);
    const indices: number[] = [];
    for (let i = 0; i < count - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x7a8a9e,
      metalness: 0.65,
      roughness: 0.34,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);
    return geo;
  };

  const frontSkirtGeo = buildSkirt(segX + 1);
  const backSkirtGeo = buildSkirt(segX + 1);
  const leftSkirtGeo = buildSkirt(segZ + 1);
  const rightSkirtGeo = buildSkirt(segZ + 1);
  const skirtBottomY = yBot + 0.1;

  // Tolerance Zone: two parallel cyan gridded planes + 4 corner thickness posts
  const zoneW = blockW + 0.45;
  const zoneD = blockD + 0.45;
  const upperPlane = createCyanZonePlane(zoneW, zoneD);
  const lowerPlane = createCyanZonePlane(zoneW, zoneD);
  group.add(upperPlane, lowerPlane);

  const postGeo = new THREE.BufferGeometry();
  const postPositions = new Float32Array(4 * 2 * 3);
  postGeo.setAttribute('position', new THREE.BufferAttribute(postPositions, 3));
  const postMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.75,
  });
  const posts = new THREE.LineSegments(postGeo, postMat);
  group.add(posts);

  const tmpColor = new THREE.Color();

  const update = (toleranceMm: number, errorMm: number) => {
    const halfE = errorMm / 2;
    const halfT = toleranceMm / 2;

    for (let i = 0; i < vCount; i++) {
      const signedMm = halfE * unitField[i];
      posAttr.setY(i, yTop + signedMm * VISUAL_SCALE);

      if (isPointOutOfZone(signedMm, toleranceMm)) {
        colorAttr.setXYZ(i, COL_RED.r, COL_RED.g, COL_RED.b);
      } else {
        const proximity = halfT > 0 ? Math.min(1, Math.abs(signedMm) / halfT) : 0;
        tmpColor.copy(COL_STEEL_BASE).lerp(COL_STEEL_TINT, 0.18 + 0.32 * proximity);
        colorAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }
    }
    posAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;
    topGeo.computeVertexNormals();

    // Sync perimeter skirts to top edge vertices
    const cols = segX + 1;
    const syncSkirt = (geo: THREE.BufferGeometry, getIdx: (k: number) => number, n: number) => {
      const arr = geo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < n; k++) {
        const vi = getIdx(k);
        const x = posAttr.getX(vi);
        const y = posAttr.getY(vi);
        const z = posAttr.getZ(vi);
        arr.setXYZ(k * 2, x, y, z);
        arr.setXYZ(k * 2 + 1, x, skirtBottomY, z);
      }
      arr.needsUpdate = true;
      geo.computeVertexNormals();
    };
    syncSkirt(frontSkirtGeo, (k) => segZ * cols + k, cols);
    syncSkirt(backSkirtGeo, (k) => k, cols);
    syncSkirt(leftSkirtGeo, (k) => k * cols, segZ + 1);
    syncSkirt(rightSkirtGeo, (k) => k * cols + segX, segZ + 1);

    // Position tolerance zone planes & corner posts
    const halfZoneWorld = halfT * VISUAL_SCALE;
    upperPlane.position.y = yTop + halfZoneWorld;
    lowerPlane.position.y = yTop - halfZoneWorld;

    const hw = zoneW / 2;
    const hd = zoneD / 2;
    const corners: Array<[number, number]> = [
      [-hw, -hd],
      [hw, -hd],
      [hw, hd],
      [-hw, hd],
    ];
    const pAttr = postGeo.attributes.position as THREE.BufferAttribute;
    corners.forEach(([cx, cz], idx) => {
      pAttr.setXYZ(idx * 2, cx, yTop - halfZoneWorld, cz);
      pAttr.setXYZ(idx * 2 + 1, cx, yTop + halfZoneWorld, cz);
    });
    pAttr.needsUpdate = true;
  };

  return { group, update };
}

/**
 * 2. STRAIGHTNESS (⎯): Machined horizontal cylindrical shaft with an axial surface
 *    line element along the top generator bracketed by two parallel cyan bounding ribbons.
 */
function buildStraightnessScene(): FormSceneController {
  const group = new THREE.Group();
  const shaftR = 1.0;
  const shaftL = 4.6;

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x7a8a9e,
    metalness: 0.68,
    roughness: 0.3,
  });
  const grooveMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.55,
    roughness: 0.42,
  });

  // Main shaft aligned along X-axis
  const cylGeo = new THREE.CylinderGeometry(shaftR, shaftR, shaftL, 64);
  cylGeo.rotateZ(Math.PI / 2);
  group.add(new THREE.Mesh(cylGeo, steelMat));

  // Chamfered steel end shoulders
  for (const dir of [-1, 1]) {
    const capGeo = new THREE.CylinderGeometry(shaftR * 0.88, shaftR, 0.14, 64);
    capGeo.rotateZ(dir === 1 ? -Math.PI / 2 : Math.PI / 2);
    const cap = new THREE.Mesh(capGeo, grooveMat);
    cap.position.x = dir * (shaftL / 2 + 0.07);
    group.add(cap);
  }

  // Dynamic high-res 3D tubular surface line element along top generator (y = shaftR, z = 0)
  const segX = 140;
  const radialSegs = 12;
  const tubeRadius = 0.052;
  const rawField = new Float32Array(segX + 1);
  for (let i = 0; i <= segX; i++) {
    const xNorm = (i / segX) * 2 - 1;
    rawField[i] = rawStraightnessShape(xNorm);
  }
  const unitField = normalizeFieldToUnit(rawField);

  const vertCount = (segX + 1) * radialSegs;
  const positions = new Float32Array(vertCount * 3);
  const colors = new Float32Array(vertCount * 3);
  const indices: number[] = [];

  for (let i = 0; i < segX; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const nextJ = (j + 1) % radialSegs;
      const a = i * radialSegs + j;
      const b = (i + 1) * radialSegs + j;
      const c = (i + 1) * radialSegs + nextJ;
      const d = i * radialSegs + nextJ;
      indices.push(a, b, d, b, c, d);
    }
  }

  const tubeGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const colAttr = new THREE.BufferAttribute(colors, 3);
  tubeGeo.setAttribute('position', posAttr);
  tubeGeo.setAttribute('color', colAttr);
  tubeGeo.setIndex(indices);

  const tubeMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.25,
    roughness: 0.35,
  });
  group.add(new THREE.Mesh(tubeGeo, tubeMat));

  // Tolerance Zone: two parallel translucent cyan ribbons + glowing edge lines
  const ribbonL = shaftL + 0.3;
  const ribbonW = 0.44;
  const upperRibbon = createCyanZonePlane(ribbonL, ribbonW);
  const lowerRibbon = createCyanZonePlane(ribbonL, ribbonW);
  group.add(upperRibbon, lowerRibbon);

  // Vertical end bracket ticks linking upper and lower ribbons
  const tickGeo = new THREE.BufferGeometry();
  const tickArr = new Float32Array(4 * 2 * 3);
  tickGeo.setAttribute('position', new THREE.BufferAttribute(tickArr, 3));
  const tickMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
  group.add(new THREE.LineSegments(tickGeo, tickMat));

  const nominalY = shaftR + 0.08; // Slight visual elevation right along the top generator crest

  const update = (toleranceMm: number, errorMm: number) => {
    const halfE = errorMm / 2;
    const halfT = toleranceMm / 2;

    for (let i = 0; i <= segX; i++) {
      const x = -shaftL / 2 + (shaftL * i) / segX;
      const signedMm = halfE * unitField[i];
      const cy = nominalY + signedMm * VISUAL_SCALE;
      const out = isPointOutOfZone(signedMm, toleranceMm);
      const col = out ? COL_RED : COL_EMERALD;

      for (let j = 0; j < radialSegs; j++) {
        const angle = (j / radialSegs) * Math.PI * 2;
        const idx = i * radialSegs + j;
        posAttr.setXYZ(idx, x, cy + Math.sin(angle) * tubeRadius, Math.cos(angle) * tubeRadius);
        colAttr.setXYZ(idx, col.r, col.g, col.b);
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    tubeGeo.computeVertexNormals();

    const halfZoneWorld = halfT * VISUAL_SCALE;
    upperRibbon.position.y = nominalY + halfZoneWorld;
    lowerRibbon.position.y = nominalY - halfZoneWorld;

    const hl = ribbonL / 2;
    const hw = ribbonW / 2;
    const tAttr = tickGeo.attributes.position as THREE.BufferAttribute;
    const pts: Array<[number, number]> = [
      [-hl, -hw],
      [-hl, hw],
      [hl, -hw],
      [hl, hw],
    ];
    pts.forEach(([px, pz], idx) => {
      tAttr.setXYZ(idx * 2, px, nominalY - halfZoneWorld, pz);
      tAttr.setXYZ(idx * 2 + 1, px, nominalY + halfZoneWorld, pz);
    });
    tAttr.needsUpdate = true;
  };

  return { group, update };
}

/**
 * 3. CIRCULARITY / ROUNDNESS (○): Machined cylindrical shaft with a highlighted 2D
 *    cross-section plane showing a 3-lobed profile inside two concentric cyan circles.
 */
function buildCircularityScene(): FormSceneController {
  const group = new THREE.Group();
  const baseR = 1.22;
  const halfLen = 1.65;

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.65,
    roughness: 0.34,
    transparent: true,
    opacity: 0.52,
  });

  // Translucent rear & front shaft halves flanking the z = 0 inspection cross-section
  const rearCyl = new THREE.CylinderGeometry(baseR, baseR, halfLen, 64);
  rearCyl.rotateX(Math.PI / 2);
  const rearMesh = new THREE.Mesh(rearCyl, steelMat);
  rearMesh.position.z = -halfLen / 2 - 0.14;
  group.add(rearMesh);

  const frontCyl = new THREE.CylinderGeometry(baseR, baseR, halfLen * 0.55, 64);
  frontCyl.rotateX(Math.PI / 2);
  const frontMesh = new THREE.Mesh(frontCyl, steelMat);
  frontMesh.position.z = (halfLen * 0.55) / 2 + 0.14;
  group.add(frontMesh);

  // Subtle inspection plane backing frame at z = 0
  const sliceFrameGeo = new THREE.PlaneGeometry(3.8, 3.8);
  const sliceFrameMat = new THREE.MeshBasicMaterial({
    color: 0x0ea5e9,
    transparent: true,
    opacity: 0.05,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  group.add(new THREE.Mesh(sliceFrameGeo, sliceFrameMat));

  // Crosshair axis lines on inspection plane
  const crossPts = [
    new THREE.Vector3(-1.85, 0, 0),
    new THREE.Vector3(1.85, 0, 0),
    new THREE.Vector3(0, -1.85, 0),
    new THREE.Vector3(0, 1.85, 0),
  ];
  const crossGeo = new THREE.BufferGeometry().setFromPoints(crossPts);
  const crossMat = new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.55 });
  group.add(new THREE.LineSegments(crossGeo, crossMat));

  // High-res 3D closed tubular ring at z = 0 representing the deformed 3-lobed profile
  const segTheta = 180;
  const segTube = 12;
  const tubeR = 0.052;
  const vCount = segTheta * segTube;
  const positions = new Float32Array(vCount * 3);
  const colors = new Float32Array(vCount * 3);
  const indices: number[] = [];

  for (let i = 0; i < segTheta; i++) {
    const nextI = (i + 1) % segTheta;
    for (let j = 0; j < segTube; j++) {
      const nextJ = (j + 1) % segTube;
      const a = i * segTube + j;
      const b = nextI * segTube + j;
      const c = nextI * segTube + nextJ;
      const d = i * segTube + nextJ;
      indices.push(a, b, d, b, c, d);
    }
  }

  const profileGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const colAttr = new THREE.BufferAttribute(colors, 3);
  profileGeo.setAttribute('position', posAttr);
  profileGeo.setAttribute('color', colAttr);
  profileGeo.setIndex(indices);

  const profileMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.25,
    roughness: 0.3,
  });
  group.add(new THREE.Mesh(profileGeo, profileMat));

  // Tolerance Zone: Dynamic annular ring + inner & outer bright cyan concentric circles
  const ringSegs = 128;
  const annPositions = new Float32Array((ringSegs + 1) * 2 * 3);
  const annIndices: number[] = [];
  for (let i = 0; i < ringSegs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    annIndices.push(a, b, c, b, d, c);
  }
  const annGeo = new THREE.BufferGeometry();
  const annPosAttr = new THREE.BufferAttribute(annPositions, 3);
  annGeo.setAttribute('position', annPosAttr);
  annGeo.setIndex(annIndices);
  const annMat = new THREE.MeshBasicMaterial({
    color: COL_CYAN,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  group.add(new THREE.Mesh(annGeo, annMat));

  const createUnitCircleLine = () => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= ringSegs; i++) {
      const theta = (i / ringSegs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(theta), Math.sin(theta), 0));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95 });
    return new THREE.Line(geo, mat);
  };

  const innerCircle = createUnitCircleLine();
  const outerCircle = createUnitCircleLine();
  group.add(innerCircle, outerCircle);

  const update = (toleranceMm: number, errorMm: number) => {
    const halfE = errorMm / 2;
    const halfT = toleranceMm / 2;

    for (let i = 0; i < segTheta; i++) {
      const theta = (i / segTheta) * Math.PI * 2;
      const signedMm = halfE * normalizedCircularityShape(theta);
      const r = baseR + signedMm * VISUAL_SCALE;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const out = isPointOutOfZone(signedMm, toleranceMm);
      const col = out ? COL_RED : COL_EMERALD;

      for (let j = 0; j < segTube; j++) {
        const phi = (j / segTube) * Math.PI * 2;
        const radialOffset = Math.cos(phi) * tubeR;
        const zOffset = Math.sin(phi) * tubeR;
        const idx = i * segTube + j;
        posAttr.setXYZ(idx, (r + radialOffset) * cosT, (r + radialOffset) * sinT, zOffset);
        colAttr.setXYZ(idx, col.r, col.g, col.b);
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    profileGeo.computeVertexNormals();

    // Update concentric cyan circles & annular ring
    const halfZoneWorld = halfT * VISUAL_SCALE;
    const rIn = Math.max(0.2, baseR - halfZoneWorld);
    const rOut = baseR + halfZoneWorld;

    innerCircle.scale.set(rIn, rIn, 1);
    outerCircle.scale.set(rOut, rOut, 1);

    for (let i = 0; i <= ringSegs; i++) {
      const theta = (i / ringSegs) * Math.PI * 2;
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      annPosAttr.setXYZ(i * 2, rIn * c, rIn * s, 0);
      annPosAttr.setXYZ(i * 2 + 1, rOut * c, rOut * s, 0);
    }
    annPosAttr.needsUpdate = true;
  };

  return { group, update };
}

/**
 * 4. CYLINDRICITY (⌭): Full 3D shaft deforming simultaneously in 3-lobe roundness
 *    and axial wave/taper inside two coaxial translucent cyan cylindrical shells.
 */
function buildCylindricityScene(): FormSceneController {
  const group = new THREE.Group();
  const baseR = 1.12;
  const length = 3.6;
  const segRadial = 96;
  const segAxial = 52;

  // Build deformable cylindrical side surface along Z-axis
  const cols = segRadial + 1;
  const rows = segAxial + 1;
  const vCount = cols * rows;
  const positions = new Float32Array(vCount * 3);
  const colors = new Float32Array(vCount * 3);
  const rawField = new Float32Array(vCount);
  const indices: number[] = [];

  for (let iz = 0; iz < rows; iz++) {
    const zNorm = (iz / segAxial) * 2 - 1;
    for (let ir = 0; ir < cols; ir++) {
      const theta = (ir / segRadial) * Math.PI * 2;
      const idx = iz * cols + ir;
      rawField[idx] = rawCylindricityShape(theta, zNorm);
    }
  }
  const unitField = normalizeFieldToUnit(rawField);

  for (let iz = 0; iz < segAxial; iz++) {
    for (let ir = 0; ir < segRadial; ir++) {
      const a = iz * cols + ir;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const cylGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const colAttr = new THREE.BufferAttribute(colors, 3);
  cylGeo.setAttribute('position', posAttr);
  cylGeo.setAttribute('color', colAttr);
  cylGeo.setIndex(indices);

  const cylMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.42,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });
  group.add(new THREE.Mesh(cylGeo, cylMat));

  // Front & back solid end-cap fans tracking deformed perimeter
  const buildEndCap = (zSign: number) => {
    const capPos = new Float32Array((segRadial + 2) * 3);
    const capIndices: number[] = [];
    for (let ir = 0; ir < segRadial; ir++) {
      if (zSign > 0) {
        capIndices.push(0, ir + 1, ir + 2);
      } else {
        capIndices.push(0, ir + 2, ir + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(capPos, 3));
    geo.setIndex(capIndices);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.58,
      roughness: 0.38,
      side: THREE.DoubleSide,
    });
    group.add(new THREE.Mesh(geo, mat));
    return geo;
  };

  const backCapGeo = buildEndCap(-1);
  const frontCapGeo = buildEndCap(1);

  // Coaxial Translucent Cyan Tolerance Shells (Unit radius = 1, scaled dynamically)
  const buildCoaxialShell = (opacity: number) => {
    const shellGroup = new THREE.Group();
    const shellGeo = new THREE.CylinderGeometry(1, 1, length + 0.16, 72, 1, true);
    shellGeo.rotateX(Math.PI / 2);
    const shellMat = new THREE.MeshBasicMaterial({
      color: COL_CYAN,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    shellGroup.add(new THREE.Mesh(shellGeo, shellMat));

    // Glowing circular rings at both ends + 8 axial generator wire lines
    const ringSegs = 72;
    const halfL = (length + 0.16) / 2;
    for (const zPos of [-halfL, halfL]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= ringSegs; i++) {
        const theta = (i / ringSegs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(theta), Math.sin(theta), zPos));
      }
      const rGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const rMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });
      shellGroup.add(new THREE.Line(rGeo, rMat));
    }

    const genPts: THREE.Vector3[] = [];
    for (let i = 0; i < 8; i++) {
      const theta = (i / 8) * Math.PI * 2;
      const x = Math.cos(theta);
      const y = Math.sin(theta);
      genPts.push(new THREE.Vector3(x, y, -halfL), new THREE.Vector3(x, y, halfL));
    }
    const genGeo = new THREE.BufferGeometry().setFromPoints(genPts);
    const genMat = new THREE.LineBasicMaterial({ color: COL_CYAN, transparent: true, opacity: 0.35 });
    shellGroup.add(new THREE.LineSegments(genGeo, genMat));

    return shellGroup;
  };

  const innerShell = buildCoaxialShell(0.11);
  const outerShell = buildCoaxialShell(0.15);
  group.add(innerShell, outerShell);

  const tmpColor = new THREE.Color();

  const update = (toleranceMm: number, errorMm: number) => {
    const halfE = errorMm / 2;
    const halfT = toleranceMm / 2;

    for (let iz = 0; iz < rows; iz++) {
      const z = -length / 2 + (length * iz) / segAxial;
      for (let ir = 0; ir < cols; ir++) {
        const theta = (ir / segRadial) * Math.PI * 2;
        const idx = iz * cols + ir;
        const signedMm = halfE * unitField[idx];
        const r = baseR + signedMm * VISUAL_SCALE;
        posAttr.setXYZ(idx, r * Math.cos(theta), r * Math.sin(theta), z);

        if (isPointOutOfZone(signedMm, toleranceMm)) {
          colAttr.setXYZ(idx, COL_RED.r, COL_RED.g, COL_RED.b);
        } else {
          const proximity = halfT > 0 ? Math.min(1, Math.abs(signedMm) / halfT) : 0;
          tmpColor.copy(COL_STEEL_BASE).lerp(COL_STEEL_TINT, 0.16 + 0.3 * proximity);
          colAttr.setXYZ(idx, tmpColor.r, tmpColor.g, tmpColor.b);
        }
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    cylGeo.computeVertexNormals();

    // Update end caps to match cylinder ends
    const syncCap = (geo: THREE.BufferGeometry, rowIdx: number, zVal: number) => {
      const arr = geo.attributes.position as THREE.BufferAttribute;
      arr.setXYZ(0, 0, 0, zVal);
      for (let ir = 0; ir <= segRadial; ir++) {
        const vi = rowIdx * cols + ir;
        arr.setXYZ(ir + 1, posAttr.getX(vi), posAttr.getY(vi), zVal);
      }
      arr.needsUpdate = true;
      geo.computeVertexNormals();
    };
    syncCap(backCapGeo, 0, -length / 2);
    syncCap(frontCapGeo, segAxial, length / 2);

    // Scale inner & outer coaxial cyan shells
    const halfZoneWorld = halfT * VISUAL_SCALE;
    const rIn = Math.max(0.25, baseR - halfZoneWorld);
    const rOut = baseR + halfZoneWorld;
    innerShell.scale.set(rIn, rIn, 1);
    outerShell.scale.set(rOut, rOut, 1);
  };

  return { group, update };
}

/**
 * 5. PROFILE OF A LINE (⌒): Extruded S-curve cam billet with a highlighted 2D cross-section
 *    slice line deformed along exact curve normals inside two parallel cyan offset curves (±t/2),
 *    plus optional glowing gold Datum A base plane.
 */
function buildProfileLineScene(): FormSceneController {
  const group = new THREE.Group();
  const blockW = 4.2;
  const halfW = blockW / 2;
  const blockD = 2.4;
  const yBot = -0.68;

  // Build extruded cam-like S-curve block along Z-axis
  const shape = new THREE.Shape();
  const shapeSegs = 84;
  shape.moveTo(-halfW, yBot);
  for (let i = 0; i <= shapeSegs; i++) {
    const x = -halfW + (blockW * i) / shapeSegs;
    shape.lineTo(x, trueProfileLineY(x, halfW));
  }
  shape.lineTo(halfW, yBot);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: blockD,
    bevelEnabled: false,
    curveSegments: 1,
  });
  extrudeGeo.translate(0, 0, -blockD / 2);

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x7a8a9e,
    metalness: 0.62,
    roughness: 0.35,
    transparent: true,
    opacity: 0.68,
  });
  group.add(new THREE.Mesh(extrudeGeo, steelMat));

  // Subtle inspection slice plane frame at z = 0
  const slicePlaneGeo = new THREE.PlaneGeometry(blockW + 0.6, 2.35);
  const slicePlaneMat = new THREE.MeshBasicMaterial({
    color: 0x0ea5e9,
    transparent: true,
    opacity: 0.055,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const slicePlane = new THREE.Mesh(slicePlaneGeo, slicePlaneMat);
  slicePlane.position.y = 0.35;
  group.add(slicePlane);

  // Theoretical CAD true profile centerline along z = 0
  const segX = 140;
  const truePts: THREE.Vector3[] = [];
  const rawField = new Float32Array(segX + 1);
  for (let i = 0; i <= segX; i++) {
    const x = -halfW + (blockW * i) / segX;
    const u = x / halfW;
    truePts.push(new THREE.Vector3(x, trueProfileLineY(x, halfW), 0));
    rawField[i] = rawProfileLineError(u);
  }
  const unitField = normalizeFieldToUnit(rawField);

  const trueLineGeo = new THREE.BufferGeometry().setFromPoints(truePts);
  const trueLineMat = new THREE.LineBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.55,
  });
  group.add(new THREE.Line(trueLineGeo, trueLineMat));

  // Deformed 3D tubular cross-section profile curve along z = 0 (vertex-colored)
  const radialSegs = 12;
  const tubeR = 0.048;
  const vCount = (segX + 1) * radialSegs;
  const tubePos = new Float32Array(vCount * 3);
  const tubeCol = new Float32Array(vCount * 3);
  const tubeIdx: number[] = [];

  for (let i = 0; i < segX; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const nextJ = (j + 1) % radialSegs;
      const a = i * radialSegs + j;
      const b = (i + 1) * radialSegs + j;
      const c = (i + 1) * radialSegs + nextJ;
      const d = i * radialSegs + nextJ;
      tubeIdx.push(a, b, d, b, c, d);
    }
  }

  const tubeGeo = new THREE.BufferGeometry();
  const tubePosAttr = new THREE.BufferAttribute(tubePos, 3);
  const tubeColAttr = new THREE.BufferAttribute(tubeCol, 3);
  tubeGeo.setAttribute('position', tubePosAttr);
  tubeGeo.setAttribute('color', tubeColAttr);
  tubeGeo.setIndex(tubeIdx);
  const tubeMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.25,
    roughness: 0.32,
  });
  group.add(new THREE.Mesh(tubeGeo, tubeMat));

  // Tolerance Zone: Translucent cyan offset ribbon band (±t/2 along curve normal) + upper/lower lines
  const bandPos = new Float32Array((segX + 1) * 2 * 3);
  const bandIdx: number[] = [];
  for (let i = 0; i < segX; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    bandIdx.push(a, b, c, b, d, c);
  }
  const bandGeo = new THREE.BufferGeometry();
  const bandPosAttr = new THREE.BufferAttribute(bandPos, 3);
  bandGeo.setAttribute('position', bandPosAttr);
  bandGeo.setIndex(bandIdx);
  const bandMat = new THREE.MeshBasicMaterial({
    color: COL_CYAN,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  group.add(new THREE.Mesh(bandGeo, bandMat));

  const upperLineGeo = new THREE.BufferGeometry();
  const upperLineAttr = new THREE.BufferAttribute(new Float32Array((segX + 1) * 3), 3);
  upperLineGeo.setAttribute('position', upperLineAttr);

  const lowerLineGeo = new THREE.BufferGeometry();
  const lowerLineAttr = new THREE.BufferAttribute(new Float32Array((segX + 1) * 3), 3);
  lowerLineGeo.setAttribute('position', lowerLineAttr);

  const cyanLineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.96 });
  group.add(new THREE.Line(upperLineGeo, cyanLineMat), new THREE.Line(lowerLineGeo, cyanLineMat));

  // End-cap normal ticks linking upper & lower offset curves
  const endTickGeo = new THREE.BufferGeometry();
  const endTickAttr = new THREE.BufferAttribute(new Float32Array(2 * 2 * 3), 3);
  endTickGeo.setAttribute('position', endTickAttr);
  group.add(new THREE.LineSegments(endTickGeo, cyanLineMat));

  // Optional Datum A gold base plane
  const datumGroup = createDatumABaseGroup(blockW, blockD, yBot - 0.01, [
    [-halfW, trueProfileLineY(-halfW, halfW), 0],
    [halfW, trueProfileLineY(halfW, halfW), 0],
  ]);
  group.add(datumGroup);

  const update = (toleranceMm: number, errorMm: number, useDatumA: boolean) => {
    const halfE = errorMm / 2;
    const halfT = toleranceMm / 2;
    const halfZoneWorld = halfT * VISUAL_SCALE;

    for (let i = 0; i <= segX; i++) {
      const x = -halfW + (blockW * i) / segX;
      const y0 = trueProfileLineY(x, halfW);
      const [nx, ny] = trueProfileLineNormal(x, halfW);

      // Update cyan normal-offset tolerance band & boundary curves
      const ux = x + nx * halfZoneWorld;
      const uy = y0 + ny * halfZoneWorld;
      const lx = x - nx * halfZoneWorld;
      const ly = y0 - ny * halfZoneWorld;

      upperLineAttr.setXYZ(i, ux, uy, 0);
      lowerLineAttr.setXYZ(i, lx, ly, 0);
      bandPosAttr.setXYZ(i * 2, lx, ly, 0);
      bandPosAttr.setXYZ(i * 2 + 1, ux, uy, 0);

      if (i === 0) {
        endTickAttr.setXYZ(0, lx, ly, 0);
        endTickAttr.setXYZ(1, ux, uy, 0);
      } else if (i === segX) {
        endTickAttr.setXYZ(2, lx, ly, 0);
        endTickAttr.setXYZ(3, ux, uy, 0);
      }

      // Update deformed 3D profile tube along normal
      const signedMm = halfE * unitField[i];
      const offsetW = signedMm * VISUAL_SCALE;
      const cx = x + nx * offsetW;
      const cy = y0 + ny * offsetW;
      const out = isPointOutOfZone(signedMm, toleranceMm);
      const col = out ? COL_RED : COL_EMERALD;

      for (let j = 0; j < radialSegs; j++) {
        const phi = (j / radialSegs) * Math.PI * 2;
        const nRad = Math.cos(phi) * tubeR;
        const zRad = Math.sin(phi) * tubeR;
        const idx = i * radialSegs + j;
        tubePosAttr.setXYZ(idx, cx + nx * nRad, cy + ny * nRad, zRad);
        tubeColAttr.setXYZ(idx, col.r, col.g, col.b);
      }
    }

    upperLineAttr.needsUpdate = true;
    lowerLineAttr.needsUpdate = true;
    bandPosAttr.needsUpdate = true;
    endTickAttr.needsUpdate = true;
    tubePosAttr.needsUpdate = true;
    tubeColAttr.needsUpdate = true;
    tubeGeo.computeVertexNormals();

    datumGroup.visible = useDatumA;
  };

  return { group, update };
}

/**
 * 6. PROFILE OF A SURFACE (⌓): Full 3D doubly-curved sculpted billet deforming along
 *    exact 3D surface normals inside two parallel translucent cyan gridded 3D offset shells (±t/2),
 *    plus optional glowing gold Datum A base plane.
 */
function buildProfileSurfaceScene(): FormSceneController {
  const group = new THREE.Group();
  const blockW = 4.0;
  const blockD = 2.8;
  const halfW = blockW / 2;
  const halfD = blockD / 2;
  const yBot = -0.68;

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.55,
    roughness: 0.45,
  });

  // Machined chamfered base plinth
  const plinthGeo = new THREE.BoxGeometry(blockW + 0.14, 0.14, blockD + 0.14);
  const plinth = new THREE.Mesh(plinthGeo, darkTrimMat);
  plinth.position.y = yBot - 0.07;
  group.add(plinth);

  // High-resolution vertex-colored doubly-curved top surface
  const segX = 64;
  const segZ = 44;
  const topGeo = new THREE.PlaneGeometry(blockW, blockD, segX, segZ);
  topGeo.rotateX(-Math.PI / 2);

  const posAttr = topGeo.attributes.position as THREE.BufferAttribute;
  const vCount = posAttr.count;
  const baseX = new Float32Array(vCount);
  const baseY = new Float32Array(vCount);
  const baseZ = new Float32Array(vCount);
  const normX = new Float32Array(vCount);
  const normY = new Float32Array(vCount);
  const normZ = new Float32Array(vCount);
  const rawField = new Float32Array(vCount);

  for (let i = 0; i < vCount; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y0 = trueProfileSurfaceY(x, z, halfW, halfD);
    const [nx, ny, nz] = trueProfileSurfaceNormal(x, z, halfW, halfD);
    baseX[i] = x;
    baseY[i] = y0;
    baseZ[i] = z;
    normX[i] = nx;
    normY[i] = ny;
    normZ[i] = nz;
    rawField[i] = rawProfileSurfaceError(x / halfW, z / halfD);
  }
  const unitField = normalizeFieldToUnit(rawField);

  const colAttr = new THREE.BufferAttribute(new Float32Array(vCount * 3), 3);
  topGeo.setAttribute('color', colAttr);

  const topMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.4,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });
  group.add(new THREE.Mesh(topGeo, topMat));

  // Watertight dynamic side skirts connecting sculpted top perimeter to base plinth
  const buildSkirt = (count: number) => {
    const positions = new Float32Array(count * 2 * 3);
    const indices: number[] = [];
    for (let i = 0; i < count - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x7a8a9e,
      metalness: 0.62,
      roughness: 0.36,
      side: THREE.DoubleSide,
    });
    group.add(new THREE.Mesh(geo, mat));
    return geo;
  };

  const frontSkirtGeo = buildSkirt(segX + 1);
  const backSkirtGeo = buildSkirt(segX + 1);
  const leftSkirtGeo = buildSkirt(segZ + 1);
  const rightSkirtGeo = buildSkirt(segZ + 1);

  // Two parallel translucent cyan 3D offset shells + isoparametric cyan wire grids
  const sSegX = 28;
  const sSegZ = 20;
  const createOffsetShell = (opacity: number) => {
    const shellGeo = new THREE.PlaneGeometry(blockW, blockD, sSegX, sSegZ);
    shellGeo.rotateX(-Math.PI / 2);
    const shellPos = shellGeo.attributes.position as THREE.BufferAttribute;
    const sCount = shellPos.count;

    const sBaseX = new Float32Array(sCount);
    const sBaseY = new Float32Array(sCount);
    const sBaseZ = new Float32Array(sCount);
    const sNormX = new Float32Array(sCount);
    const sNormY = new Float32Array(sCount);
    const sNormZ = new Float32Array(sCount);

    for (let i = 0; i < sCount; i++) {
      const x = shellPos.getX(i);
      const z = shellPos.getZ(i);
      sBaseX[i] = x;
      sBaseY[i] = trueProfileSurfaceY(x, z, halfW, halfD);
      sBaseZ[i] = z;
      const [nx, ny, nz] = trueProfileSurfaceNormal(x, z, halfW, halfD);
      sNormX[i] = nx;
      sNormY[i] = ny;
      sNormZ[i] = nz;
    }

    const shellMat = new THREE.MeshBasicMaterial({
      color: COL_CYAN,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    group.add(new THREE.Mesh(shellGeo, shellMat));

    // Sparse isoparametric grid lines on the curved cyan shell
    const sCols = sSegX + 1;
    const lineIndices: number[] = [];
    for (let iz = 0; iz <= sSegZ; iz += 4) {
      for (let ix = 0; ix < sSegX; ix++) {
        lineIndices.push(iz * sCols + ix, iz * sCols + ix + 1);
      }
    }
    for (let ix = 0; ix <= sSegX; ix += 4) {
      for (let iz = 0; iz < sSegZ; iz++) {
        lineIndices.push(iz * sCols + ix, (iz + 1) * sCols + ix);
      }
    }
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute('position', shellPos); // share position attribute with shell mesh!
    gridGeo.setIndex(lineIndices);
    const gridMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55,
    });
    group.add(new THREE.LineSegments(gridGeo, gridMat));

    return {
      updateOffset: (signedWorldOffset: number) => {
        for (let i = 0; i < sCount; i++) {
          shellPos.setXYZ(
            i,
            sBaseX[i] + sNormX[i] * signedWorldOffset,
            sBaseY[i] + sNormY[i] * signedWorldOffset,
            sBaseZ[i] + sNormZ[i] * signedWorldOffset,
          );
        }
        shellPos.needsUpdate = true;
      },
    };
  };

  const upperShell = createOffsetShell(0.16);
  const lowerShell = createOffsetShell(0.12);

  // 4 corner normal posts connecting upper & lower curved shells
  const postGeo = new THREE.BufferGeometry();
  const postAttr = new THREE.BufferAttribute(new Float32Array(4 * 2 * 3), 3);
  postGeo.setAttribute('position', postAttr);
  const postMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
  group.add(new THREE.LineSegments(postGeo, postMat));

  const corners: Array<[number, number]> = [
    [-halfW, -halfD],
    [halfW, -halfD],
    [halfW, halfD],
    [-halfW, halfD],
  ];

  // Optional Datum A gold base plane
  const datumGroup = createDatumABaseGroup(
    blockW,
    blockD,
    yBot - 0.15,
    corners.map(([cx, cz]) => [cx, trueProfileSurfaceY(cx, cz, halfW, halfD), cz]),
  );
  group.add(datumGroup);

  const tmpColor = new THREE.Color();

  const update = (toleranceMm: number, errorMm: number, useDatumA: boolean) => {
    const halfE = errorMm / 2;
    const halfT = toleranceMm / 2;

    for (let i = 0; i < vCount; i++) {
      const signedMm = halfE * unitField[i];
      const offsetW = signedMm * VISUAL_SCALE;
      posAttr.setXYZ(
        i,
        baseX[i] + normX[i] * offsetW,
        baseY[i] + normY[i] * offsetW,
        baseZ[i] + normZ[i] * offsetW,
      );

      if (isPointOutOfZone(signedMm, toleranceMm)) {
        colAttr.setXYZ(i, COL_RED.r, COL_RED.g, COL_RED.b);
      } else {
        const proximity = halfT > 0 ? Math.min(1, Math.abs(signedMm) / halfT) : 0;
        tmpColor.copy(COL_STEEL_BASE).lerp(COL_STEEL_TINT, 0.16 + 0.32 * proximity);
        colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    topGeo.computeVertexNormals();

    // Sync watertight side skirts
    const cols = segX + 1;
    const syncSkirt = (geo: THREE.BufferGeometry, getIdx: (k: number) => number, n: number) => {
      const arr = geo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < n; k++) {
        const vi = getIdx(k);
        arr.setXYZ(k * 2, posAttr.getX(vi), posAttr.getY(vi), posAttr.getZ(vi));
        arr.setXYZ(k * 2 + 1, baseX[vi], yBot, baseZ[vi]);
      }
      arr.needsUpdate = true;
      geo.computeVertexNormals();
    };
    syncSkirt(frontSkirtGeo, (k) => segZ * cols + k, cols);
    syncSkirt(backSkirtGeo, (k) => k, cols);
    syncSkirt(leftSkirtGeo, (k) => k * cols, segZ + 1);
    syncSkirt(rightSkirtGeo, (k) => k * cols + segX, segZ + 1);

    // Update curved cyan offset shells & corner normal posts
    const halfZoneWorld = halfT * VISUAL_SCALE;
    upperShell.updateOffset(halfZoneWorld);
    lowerShell.updateOffset(-halfZoneWorld);

    corners.forEach(([cx, cz], idx) => {
      const cy = trueProfileSurfaceY(cx, cz, halfW, halfD);
      const [nx, ny, nz] = trueProfileSurfaceNormal(cx, cz, halfW, halfD);
      postAttr.setXYZ(
        idx * 2,
        cx - nx * halfZoneWorld,
        cy - ny * halfZoneWorld,
        cz - nz * halfZoneWorld,
      );
      postAttr.setXYZ(
        idx * 2 + 1,
        cx + nx * halfZoneWorld,
        cy + ny * halfZoneWorld,
        cz + nz * halfZoneWorld,
      );
    });
    postAttr.needsUpdate = true;

    datumGroup.visible = useDatumA;
  };

  return { group, update };
}

/**
 * 7. PARALLELISM (∥): Machined steel block resting on glowing gold Datum A base plane;
 *    top surface tilts/slopes (+ subtle wave) inside two horizontal cyan planes locked at 0° to Datum A.
 */
function buildParallelismScene(): FormSceneController {
  const group = new THREE.Group();
  const blockW = 4.0;
  const blockD = 2.8;
  const blockH = 1.05;
  const yTop = 0.45;
  const yBot = yTop - blockH;

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x7a8a9e,
    metalness: 0.65,
    roughness: 0.34,
  });

  // Solid base body
  const bodyGeo = new THREE.BoxGeometry(blockW, blockH - 0.18, blockD);
  const body = new THREE.Mesh(bodyGeo, steelMat);
  body.position.y = yBot + (blockH - 0.18) / 2;
  group.add(body);

  // High-res deformable sloped top surface
  const segX = 60;
  const segZ = 42;
  const topGeo = new THREE.PlaneGeometry(blockW, blockD, segX, segZ);
  topGeo.rotateX(-Math.PI / 2);
  const posAttr = topGeo.attributes.position as THREE.BufferAttribute;
  const vCount = posAttr.count;

  const rawField = new Float32Array(vCount);
  for (let i = 0; i < vCount; i++) {
    rawField[i] = rawParallelismShape(posAttr.getX(i) / (blockW / 2), posAttr.getZ(i) / (blockD / 2));
  }
  const unitField = normalizeFieldToUnit(rawField);

  const colAttr = new THREE.BufferAttribute(new Float32Array(vCount * 3), 3);
  topGeo.setAttribute('color', colAttr);

  const topMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.4,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });
  group.add(new THREE.Mesh(topGeo, topMat));

  // Watertight side skirts
  const buildSkirt = (count: number) => {
    const positions = new Float32Array(count * 2 * 3);
    const indices: number[] = [];
    for (let i = 0; i < count - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x7a8a9e,
      metalness: 0.65,
      roughness: 0.34,
      side: THREE.DoubleSide,
    });
    group.add(new THREE.Mesh(geo, mat));
    return geo;
  };
  const frontSkirtGeo = buildSkirt(segX + 1);
  const backSkirtGeo = buildSkirt(segX + 1);
  const leftSkirtGeo = buildSkirt(segZ + 1);
  const rightSkirtGeo = buildSkirt(segZ + 1);

  // Cyan Tolerance Zone locked strictly parallel (0°) to Datum A
  const zoneW = blockW + 0.45;
  const zoneD = blockD + 0.45;
  const upperPlane = createCyanZonePlane(zoneW, zoneD);
  const lowerPlane = createCyanZonePlane(zoneW, zoneD);
  group.add(upperPlane, lowerPlane);

  const postGeo = new THREE.BufferGeometry();
  const postAttr = new THREE.BufferAttribute(new Float32Array(4 * 2 * 3), 3);
  postGeo.setAttribute('position', postAttr);
  const postMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 });
  group.add(new THREE.LineSegments(postGeo, postMat));

  // Always-visible glowing gold Datum A base plane
  const datumGroup = createDatumABaseGroup(blockW, blockD, yBot - 0.01, [
    [-zoneW / 2, yTop, zoneD / 2],
    [zoneW / 2, yTop, zoneD / 2],
  ]);
  group.add(datumGroup);

  const tmpColor = new THREE.Color();

  const update = (toleranceMm: number, errorMm: number) => {
    const halfE = errorMm / 2;
    const halfT = toleranceMm / 2;

    for (let i = 0; i < vCount; i++) {
      const signedMm = halfE * unitField[i];
      posAttr.setY(i, yTop + signedMm * VISUAL_SCALE);
      if (isPointOutOfZone(signedMm, toleranceMm)) {
        colAttr.setXYZ(i, COL_RED.r, COL_RED.g, COL_RED.b);
      } else {
        const proximity = halfT > 0 ? Math.min(1, Math.abs(signedMm) / halfT) : 0;
        tmpColor.copy(COL_STEEL_BASE).lerp(COL_STEEL_TINT, 0.16 + 0.3 * proximity);
        colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    topGeo.computeVertexNormals();

    const cols = segX + 1;
    const syncSkirt = (geo: THREE.BufferGeometry, getIdx: (k: number) => number, n: number) => {
      const arr = geo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < n; k++) {
        const vi = getIdx(k);
        arr.setXYZ(k * 2, posAttr.getX(vi), posAttr.getY(vi), posAttr.getZ(vi));
        arr.setXYZ(k * 2 + 1, posAttr.getX(vi), yBot, posAttr.getZ(vi));
      }
      arr.needsUpdate = true;
      geo.computeVertexNormals();
    };
    syncSkirt(frontSkirtGeo, (k) => segZ * cols + k, cols);
    syncSkirt(backSkirtGeo, (k) => k, cols);
    syncSkirt(leftSkirtGeo, (k) => k * cols, segZ + 1);
    syncSkirt(rightSkirtGeo, (k) => k * cols + segX, segZ + 1);

    const halfZoneWorld = halfT * VISUAL_SCALE;
    upperPlane.position.y = yTop + halfZoneWorld;
    lowerPlane.position.y = yTop - halfZoneWorld;

    const hw = zoneW / 2;
    const hd = zoneD / 2;
    const corners: Array<[number, number]> = [
      [-hw, -hd],
      [hw, -hd],
      [hw, hd],
      [-hw, hd],
    ];
    corners.forEach(([cx, cz], idx) => {
      postAttr.setXYZ(idx * 2, cx, yTop - halfZoneWorld, cz);
      postAttr.setXYZ(idx * 2 + 1, cx, yTop + halfZoneWorld, cz);
    });
    postAttr.needsUpdate = true;
  };

  return { group, update };
}

/**
 * 8. PERPENDICULARITY (⊥): Machined steel L-bracket resting on glowing gold Datum A base;
 *    vertical controlled wall leans away from 90° inside two vertical cyan planes locked at 90° to Datum A,
 *    complete with a 90° right-angle indicator.
 */
function buildPerpendicularityScene(): FormSceneController {
  const group = new THREE.Group();
  const baseW = 3.6;
  const baseH = 0.46;
  const depth = 2.5;
  const yBot = -0.92;
  const yFlangeTop = yBot + baseH;

  const wallThick = 0.92;
  const wallH = 2.25;
  const xBack = -baseW / 2;
  const xWallNominal = xBack + wallThick;
  const yWallMid = yFlangeTop + wallH / 2;

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x7a8a9e,
    metalness: 0.65,
    roughness: 0.34,
  });

  // Horizontal base flange resting on Datum A
  const baseGeo = new THREE.BoxGeometry(baseW, baseH, depth);
  const baseMesh = new THREE.Mesh(baseGeo, steelMat);
  baseMesh.position.set(0, yBot + baseH / 2, 0);
  group.add(baseMesh);

  // Back vertical wall core (recessed slightly behind the controlled +X face)
  const coreThick = wallThick - 0.14;
  const wallCoreGeo = new THREE.BoxGeometry(coreThick, wallH, depth);
  const wallCore = new THREE.Mesh(wallCoreGeo, steelMat);
  wallCore.position.set(xBack + coreThick / 2, yWallMid, 0);
  group.add(wallCore);

  // High-res deformable controlled vertical face (+X face of vertical wall)
  const segY = 52;
  const segZ = 36;
  const faceGeo = new THREE.PlaneGeometry(depth, wallH, segZ, segY);
  faceGeo.rotateY(Math.PI / 2); // now lies in YZ plane, normal +X
  faceGeo.translate(xWallNominal, yWallMid, 0);

  const posAttr = faceGeo.attributes.position as THREE.BufferAttribute;
  const vCount = posAttr.count;
  const rawField = new Float32Array(vCount);
  for (let i = 0; i < vCount; i++) {
    const vNorm = (posAttr.getY(i) - yWallMid) / (wallH / 2); // [-1, 1] bottom->top
    const uNorm = posAttr.getZ(i) / (depth / 2);
    rawField[i] = rawPerpendicularityShape(vNorm, uNorm);
  }
  const unitField = normalizeFieldToUnit(rawField);

  const colAttr = new THREE.BufferAttribute(new Float32Array(vCount * 3), 3);
  faceGeo.setAttribute('color', colAttr);

  const faceMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.4,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });
  group.add(new THREE.Mesh(faceGeo, faceMat));

  // Watertight skirts connecting leaning vertical face back to vertical wall core
  const buildSkirt = (count: number) => {
    const positions = new Float32Array(count * 2 * 3);
    const indices: number[] = [];
    for (let i = 0; i < count - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x7a8a9e,
      metalness: 0.65,
      roughness: 0.34,
      side: THREE.DoubleSide,
    });
    group.add(new THREE.Mesh(geo, mat));
    return geo;
  };
  const topSkirtGeo = buildSkirt(segZ + 1);
  const frontSkirtGeo = buildSkirt(segY + 1);
  const backSkirtGeo = buildSkirt(segY + 1);

  // Two vertical translucent cyan gridded planes locked strictly at 90° to Datum A
  const zoneH = wallH + 0.36;
  const zoneD = depth + 0.42;
  const createVerticalCyanPlane = () => {
    const p = createCyanZonePlane(zoneH, zoneD);
    p.rotation.z = Math.PI / 2; // rotates XZ plane into YZ vertical plane!
    p.position.y = yWallMid;
    return p;
  };
  const leftZonePlane = createVerticalCyanPlane();
  const rightZonePlane = createVerticalCyanPlane();
  group.add(leftZonePlane, rightZonePlane);

  // 4 horizontal cyan thickness posts
  const postGeo = new THREE.BufferGeometry();
  const postAttr = new THREE.BufferAttribute(new Float32Array(4 * 2 * 3), 3);
  postGeo.setAttribute('position', postAttr);
  const postMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
  group.add(new THREE.LineSegments(postGeo, postMat));

  // Subtle 90° right-angle indicator seated at the front corner between base and vertical zone
  const sqSize = 0.42;
  const sqZ = depth / 2 + 0.14;
  const sqPts = [
    new THREE.Vector3(xWallNominal + sqSize, yFlangeTop, sqZ),
    new THREE.Vector3(xWallNominal + sqSize, yFlangeTop + sqSize, sqZ),
    new THREE.Vector3(xWallNominal, yFlangeTop + sqSize, sqZ),
  ];
  const sqGeo = new THREE.BufferGeometry().setFromPoints(sqPts);
  const sqMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95 });
  group.add(new THREE.Line(sqGeo, sqMat));

  const angleSprite = createCanvasLabelSprite('90°', '#38bdf8', '#38bdf8', 0.66, 0.28);
  if (angleSprite) {
    angleSprite.position.set(xWallNominal + 0.72, yFlangeTop + 0.34, sqZ + 0.05);
    group.add(angleSprite);
  }

  // Always-visible glowing gold Datum A base plane
  const datumGroup = createDatumABaseGroup(baseW, depth, yBot - 0.01, []);
  group.add(datumGroup);

  const tmpColor = new THREE.Color();

  const update = (toleranceMm: number, errorMm: number) => {
    const halfE = errorMm / 2;
    const halfT = toleranceMm / 2;

    for (let i = 0; i < vCount; i++) {
      const signedMm = halfE * unitField[i];
      posAttr.setX(i, xWallNominal + signedMm * VISUAL_SCALE);
      if (isPointOutOfZone(signedMm, toleranceMm)) {
        colAttr.setXYZ(i, COL_RED.r, COL_RED.g, COL_RED.b);
      } else {
        const proximity = halfT > 0 ? Math.min(1, Math.abs(signedMm) / halfT) : 0;
        tmpColor.copy(COL_STEEL_BASE).lerp(COL_STEEL_TINT, 0.16 + 0.3 * proximity);
        colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    faceGeo.computeVertexNormals();

    // Sync skirts back to xBack
    const cols = segZ + 1;
    const syncSkirt = (geo: THREE.BufferGeometry, getIdx: (k: number) => number, n: number) => {
      const arr = geo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < n; k++) {
        const vi = getIdx(k);
        arr.setXYZ(k * 2, posAttr.getX(vi), posAttr.getY(vi), posAttr.getZ(vi));
        arr.setXYZ(k * 2 + 1, xBack, posAttr.getY(vi), posAttr.getZ(vi));
      }
      arr.needsUpdate = true;
      geo.computeVertexNormals();
    };
    syncSkirt(topSkirtGeo, (k) => k, cols);
    syncSkirt(frontSkirtGeo, (k) => k * cols, segY + 1);
    syncSkirt(backSkirtGeo, (k) => k * cols + segZ, segY + 1);

    const halfZoneWorld = halfT * VISUAL_SCALE;
    leftZonePlane.position.x = xWallNominal - halfZoneWorld;
    rightZonePlane.position.x = xWallNominal + halfZoneWorld;

    const hh = zoneH / 2;
    const hd = zoneD / 2;
    const corners: Array<[number, number]> = [
      [yWallMid - hh, -hd],
      [yWallMid + hh, -hd],
      [yWallMid + hh, hd],
      [yWallMid - hh, hd],
    ];
    corners.forEach(([cy, cz], idx) => {
      postAttr.setXYZ(idx * 2, xWallNominal - halfZoneWorld, cy, cz);
      postAttr.setXYZ(idx * 2 + 1, xWallNominal + halfZoneWorld, cy, cz);
    });
    postAttr.needsUpdate = true;
  };

  return { group, update };
}

/**
 * 9. ANGULARITY (∠): Machined 45° steel wedge block resting on glowing gold Datum A base;
 *    inclined 45° face tilts away from basic 45° inside two parallel cyan planes locked at 45° to Datum A,
 *    with a basic [ 45° ] angle arc & boxed dimension callout.
 */
function buildAngularityScene(): FormSceneController {
  const group = new THREE.Group();
  const depth = 2.5;
  const yBot = -0.88;
  const xLeft = -1.75;
  const xCrownEnd = -0.85;
  const yCrown = 1.32;
  // Exact 45° slope from (-0.85, +1.32) down to (+1.35, -0.88): Δx = +2.20, Δy = -2.20
  const xToe = 1.35;
  const slopeSpan = 2.2;
  const slopeLen = slopeSpan * Math.SQRT2;
  const midX = (xCrownEnd + xToe) / 2; // 0.25
  const midY = (yCrown + yBot) / 2; // 0.22
  const invSqrt2 = Math.SQRT1_2; // cos(45°) = sin(45°)

  // Extruded wedge body recessed slightly inward along the 45° normal so dynamic face overlays cleanly
  const recess = 0.14;
  const wedgeShape = new THREE.Shape();
  wedgeShape.moveTo(xLeft, yBot);
  wedgeShape.lineTo(xToe - recess * Math.SQRT2, yBot);
  wedgeShape.lineTo(xCrownEnd - recess * Math.SQRT2, yCrown);
  wedgeShape.lineTo(xLeft, yCrown);
  wedgeShape.closePath();

  const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth, bevelEnabled: false });
  wedgeGeo.translate(0, 0, -depth / 2);
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x7a8a9e,
    metalness: 0.65,
    roughness: 0.34,
  });
  group.add(new THREE.Mesh(wedgeGeo, steelMat));

  // High-res deformable 45° inclined surface
  const segS = 54;
  const segZ = 36;
  const faceGeo = new THREE.PlaneGeometry(slopeLen, depth, segS, segZ);
  faceGeo.rotateX(-Math.PI / 2); // local X = along slope, local Y = normal (+up), local Z = depth

  const posAttr = faceGeo.attributes.position as THREE.BufferAttribute;
  const vCount = posAttr.count;
  const localS = new Float32Array(vCount);
  const localZ = new Float32Array(vCount);
  const rawField = new Float32Array(vCount);

  for (let i = 0; i < vCount; i++) {
    const s = posAttr.getX(i); // [-slopeLen/2, +slopeLen/2]
    const z = posAttr.getZ(i);
    localS[i] = s;
    localZ[i] = z;
    rawField[i] = rawAngularityShape(s / (slopeLen / 2), z / (depth / 2));
  }
  const unitField = normalizeFieldToUnit(rawField);

  const colAttr = new THREE.BufferAttribute(new Float32Array(vCount * 3), 3);
  faceGeo.setAttribute('color', colAttr);

  const faceMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.4,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });
  group.add(new THREE.Mesh(faceGeo, faceMat));

  // Watertight skirts connecting tilted 45° face back onto the wedge core
  const buildSkirt = (count: number) => {
    const positions = new Float32Array(count * 2 * 3);
    const indices: number[] = [];
    for (let i = 0; i < count - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x7a8a9e,
      metalness: 0.65,
      roughness: 0.34,
      side: THREE.DoubleSide,
    });
    group.add(new THREE.Mesh(geo, mat));
    return geo;
  };
  const frontSkirtGeo = buildSkirt(segS + 1);
  const backSkirtGeo = buildSkirt(segS + 1);
  const topSkirtGeo = buildSkirt(segZ + 1);
  const botSkirtGeo = buildSkirt(segZ + 1);

  // Two parallel translucent cyan gridded planes locked strictly at 45° to Datum A
  const zoneS = slopeLen + 0.42;
  const zoneD = depth + 0.42;
  const create45CyanPlane = () => {
    const p = createCyanZonePlane(zoneS, zoneD);
    p.rotation.z = -Math.PI / 4; // exact 45° incline matching the wedge!
    return p;
  };
  const upperPlane = create45CyanPlane();
  const lowerPlane = create45CyanPlane();
  group.add(upperPlane, lowerPlane);

  // 4 cyan corner normal posts connecting upper & lower 45° planes
  const postGeo = new THREE.BufferGeometry();
  const postAttr = new THREE.BufferAttribute(new Float32Array(4 * 2 * 3), 3);
  postGeo.setAttribute('position', postAttr);
  const postMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
  group.add(new THREE.LineSegments(postGeo, postMat));

  // Crisp 45° angle arc + horizontal ray + boxed basic dimension [ 45° ] at front-right toe
  const arcR = 0.85;
  const arcZ = depth / 2 + 0.12;
  const arcPts: THREE.Vector3[] = [];
  // Sweeps from 135° (up-left along the 45° incline) to 180° (left along Datum A horizontal base)
  for (let i = 0; i <= 24; i++) {
    const theta = (3 * Math.PI) / 4 + (Math.PI / 4) * (i / 24);
    arcPts.push(new THREE.Vector3(xToe + Math.cos(theta) * arcR, yBot + Math.sin(theta) * arcR, arcZ));
  }
  const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
  const arcMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95 });
  group.add(new THREE.Line(arcGeo, arcMat));

  const basic45Sprite = createCanvasLabelSprite('45°', '#38bdf8', '#f8fafc', 0.72, 0.3, true);
  if (basic45Sprite) {
    basic45Sprite.position.set(xToe - 1.05, yBot + 0.34, arcZ + 0.06);
    group.add(basic45Sprite);
  }

  // Always-visible glowing gold Datum A base plane
  const datumGroup = createDatumABaseGroup(3.5, depth, yBot - 0.01, []);
  datumGroup.position.x = -0.1;
  group.add(datumGroup);

  const tmpColor = new THREE.Color();

  // Helper mapping local slope coordinates (s, nOffset, z) to world (x, y, z)
  // Tangent along slope descending right: (+invSqrt2, -invSqrt2, 0)
  // Outward normal perpendicular to 45° face: (+invSqrt2, +invSqrt2, 0)
  const toWorld = (s: number, nOff: number, z: number): [number, number, number] => [
    midX + s * invSqrt2 + nOff * invSqrt2,
    midY - s * invSqrt2 + nOff * invSqrt2,
    z,
  ];

  const update = (toleranceMm: number, errorMm: number) => {
    const halfE = errorMm / 2;
    const halfT = toleranceMm / 2;

    for (let i = 0; i < vCount; i++) {
      const signedMm = halfE * unitField[i];
      const [wx, wy, wz] = toWorld(localS[i], signedMm * VISUAL_SCALE, localZ[i]);
      posAttr.setXYZ(i, wx, wy, wz);

      if (isPointOutOfZone(signedMm, toleranceMm)) {
        colAttr.setXYZ(i, COL_RED.r, COL_RED.g, COL_RED.b);
      } else {
        const proximity = halfT > 0 ? Math.min(1, Math.abs(signedMm) / halfT) : 0;
        tmpColor.copy(COL_STEEL_BASE).lerp(COL_STEEL_TINT, 0.16 + 0.3 * proximity);
        colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    faceGeo.computeVertexNormals();

    // Sync watertight side skirts back to recessed wedge perimeter
    const cols = segS + 1;
    const syncSkirt = (geo: THREE.BufferGeometry, getIdx: (k: number) => number, n: number) => {
      const arr = geo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < n; k++) {
        const vi = getIdx(k);
        const [bx, by, bz] = toWorld(localS[vi], -recess, localZ[vi]);
        arr.setXYZ(k * 2, posAttr.getX(vi), posAttr.getY(vi), posAttr.getZ(vi));
        arr.setXYZ(k * 2 + 1, bx, by, bz);
      }
      arr.needsUpdate = true;
      geo.computeVertexNormals();
    };
    syncSkirt(frontSkirtGeo, (k) => segZ * cols + k, cols);
    syncSkirt(backSkirtGeo, (k) => k, cols);
    syncSkirt(topSkirtGeo, (k) => k * cols, segZ + 1);
    syncSkirt(botSkirtGeo, (k) => k * cols + segS, segZ + 1);

    // Position upper & lower 45° cyan planes along exact 45° normal
    const halfZoneWorld = halfT * VISUAL_SCALE;
    const [ux, uy] = toWorld(0, halfZoneWorld, 0);
    const [lx, ly] = toWorld(0, -halfZoneWorld, 0);
    upperPlane.position.set(ux, uy, 0);
    lowerPlane.position.set(lx, ly, 0);

    const hs = zoneS / 2;
    const hd = zoneD / 2;
    const cornerParams: Array<[number, number]> = [
      [-hs, -hd],
      [hs, -hd],
      [hs, hd],
      [-hs, hd],
    ];
    cornerParams.forEach(([cs, cz], idx) => {
      const [p1x, p1y, p1z] = toWorld(cs, -halfZoneWorld, cz);
      const [p2x, p2y, p2z] = toWorld(cs, halfZoneWorld, cz);
      postAttr.setXYZ(idx * 2, p1x, p1y, p1z);
      postAttr.setXYZ(idx * 2 + 1, p2x, p2y, p2z);
    });
    postAttr.needsUpdate = true;
  };

  return { group, update };
}

/**
 * Helper to create a unit-radius translucent cyan cylindrical tolerance zone along Y or X axis.
 */
function createCyanCylindricalZone(
  length: number,
  axis: 'x' | 'y',
  opacity = 0.2,
): THREE.Group {
  const g = new THREE.Group();
  const cylGeo = new THREE.CylinderGeometry(1, 1, length, 64, 1, true);
  const cylMat = new THREE.MeshBasicMaterial({
    color: COL_CYAN,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  g.add(new THREE.Mesh(cylGeo, cylMat));

  const ringSegs = 64;
  const halfL = length / 2;
  const ringMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95 });
  for (const yPos of [-halfL, halfL]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= ringSegs; i++) {
      const theta = (i / ringSegs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(theta), yPos, Math.sin(theta)));
    }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat));
  }

  // 6 longitudinal cyan generator lines
  const genPts: THREE.Vector3[] = [];
  for (let i = 0; i < 6; i++) {
    const theta = (i / 6) * Math.PI * 2;
    genPts.push(
      new THREE.Vector3(Math.cos(theta), -halfL, Math.sin(theta)),
      new THREE.Vector3(Math.cos(theta), halfL, Math.sin(theta)),
    );
  }
  const genMat = new THREE.LineBasicMaterial({ color: COL_CYAN, transparent: true, opacity: 0.45 });
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(genPts), genMat));

  if (axis === 'x') {
    g.rotation.z = -Math.PI / 2;
  }
  return g;
}

/**
 * 10. POSITION (⌖): Machined plate with vertical through-hole referenced to Datum A | B | C,
 *     basic [X] and [Y] callouts, vertical translucent cyan cylindrical zone Øt centered on True Position,
 *     and a shifted/tilted actual hole axis turning bright red wherever r > t/2.
 */
function buildPositionScene(): FormSceneController {
  const group = new THREE.Group();
  const plateW = 3.8;
  const plateD = 3.0;
  const plateH = 0.88;
  const yBot = -0.58;
  const yTop = yBot + plateH;
  const xTrue = 0.25;
  const zTrue = 0.18;

  // Translucent machined plate with a bored hole centered at (xTrue, zTrue)
  const plateShape = new THREE.Shape();
  plateShape.moveTo(-plateW / 2, -plateD / 2);
  plateShape.lineTo(plateW / 2, -plateD / 2);
  plateShape.lineTo(plateW / 2, plateD / 2);
  plateShape.lineTo(-plateW / 2, plateD / 2);
  plateShape.closePath();

  const holePath = new THREE.Path();
  holePath.absarc(xTrue, -zTrue, 0.56, 0, Math.PI * 2, true);
  plateShape.holes.push(holePath);

  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: plateH,
    bevelEnabled: false,
    curveSegments: 48,
  });
  plateGeo.rotateX(-Math.PI / 2);
  plateGeo.translate(0, yBot, 0);

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x7a8a9e,
    metalness: 0.6,
    roughness: 0.35,
    transparent: true,
    opacity: 0.62,
  });
  group.add(new THREE.Mesh(plateGeo, steelMat));

  // Datum A (bottom plane), Datum B (back vertical edge z = -plateD/2), Datum C (left edge x = -plateW/2)
  const datumA = createDatumABaseGroup(plateW, plateD, yBot - 0.01, []);
  group.add(datumA);

  const goldPlaneMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const goldLineMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.92 });

  // Datum B back wall highlight (z = -plateD/2 - 0.02)
  const zB = -plateD / 2 - 0.02;
  const wallBGeo = new THREE.PlaneGeometry(plateW + 0.2, plateH + 0.25);
  const wallB = new THREE.Mesh(wallBGeo, goldPlaneMat);
  wallB.position.set(0, yBot + (plateH + 0.25) / 2, zB);
  group.add(wallB);
  const bBorder = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-(plateW + 0.2) / 2, yBot, zB),
    new THREE.Vector3((plateW + 0.2) / 2, yBot, zB),
    new THREE.Vector3((plateW + 0.2) / 2, yTop + 0.25, zB),
    new THREE.Vector3(-(plateW + 0.2) / 2, yTop + 0.25, zB),
    new THREE.Vector3(-(plateW + 0.2) / 2, yBot, zB),
  ]);
  group.add(new THREE.Line(bBorder, goldLineMat));
  const badgeB = createCanvasLabelSprite('DATUM B', '#fbbf24', '#fbbf24', 1.02, 0.33);
  if (badgeB) {
    badgeB.position.set(plateW / 2 - 0.25, yTop + 0.45, zB);
    group.add(badgeB);
  }

  // Datum C left wall highlight (x = -plateW/2 - 0.02)
  const xC = -plateW / 2 - 0.02;
  const wallCGeo = new THREE.PlaneGeometry(plateD + 0.2, plateH + 0.25);
  wallCGeo.rotateY(Math.PI / 2);
  const wallC = new THREE.Mesh(wallCGeo, goldPlaneMat);
  wallC.position.set(xC, yBot + (plateH + 0.25) / 2, 0);
  group.add(wallC);
  const cBorder = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(xC, yBot, -(plateD + 0.2) / 2),
    new THREE.Vector3(xC, yBot, (plateD + 0.2) / 2),
    new THREE.Vector3(xC, yTop + 0.25, (plateD + 0.2) / 2),
    new THREE.Vector3(xC, yTop + 0.25, -(plateD + 0.2) / 2),
    new THREE.Vector3(xC, yBot, -(plateD + 0.2) / 2),
  ]);
  group.add(new THREE.Line(cBorder, goldLineMat));
  const badgeC = createCanvasLabelSprite('DATUM C', '#fbbf24', '#fbbf24', 1.02, 0.33);
  if (badgeC) {
    badgeC.position.set(xC, yTop + 0.45, plateD / 2 - 0.15);
    group.add(badgeC);
  }

  // Basic dimension leaders [ X ] from Datum C and [ Y ] from Datum B to True Position
  const dimY = yTop + 0.05;
  const dimLineMat = new THREE.LineBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.8 });
  const xLeaderGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(xC, dimY, zTrue),
    new THREE.Vector3(xTrue, dimY, zTrue),
  ]);
  const yLeaderGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(xTrue, dimY, zB),
    new THREE.Vector3(xTrue, dimY, zTrue),
  ]);
  group.add(new THREE.Line(xLeaderGeo, dimLineMat), new THREE.Line(yLeaderGeo, dimLineMat));

  const basicX = createCanvasLabelSprite('X', '#38bdf8', '#f8fafc', 0.44, 0.28, true);
  if (basicX) {
    basicX.position.set((xC + xTrue) / 2, dimY + 0.22, zTrue);
    group.add(basicX);
  }
  const basicY = createCanvasLabelSprite('Y', '#38bdf8', '#f8fafc', 0.44, 0.28, true);
  if (basicY) {
    basicY.position.set(xTrue, dimY + 0.22, (zB + zTrue) / 2);
    group.add(basicY);
  }

  // Dashed True Position vertical theoretical axis
  const axisLen = 2.45;
  const axisYBot = yBot - 0.55;
  const axisYTop = axisYBot + axisLen;
  const trueAxisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(xTrue, axisYBot - 0.15, zTrue),
    new THREE.Vector3(xTrue, axisYTop + 0.18, zTrue),
  ]);
  const trueAxisMat = new THREE.LineDashedMaterial({
    color: 0xe2e8f0,
    dashSize: 0.12,
    gapSize: 0.08,
    transparent: true,
    opacity: 0.85,
  });
  const trueAxisLine = new THREE.Line(trueAxisGeo, trueAxisMat);
  trueAxisLine.computeLineDistances();
  group.add(trueAxisLine);

  // Translucent cyan vertical cylindrical tolerance zone Øt centered on True Position
  const zoneCyl = createCyanCylindricalZone(axisLen, 'y', 0.2);
  zoneCyl.position.set(xTrue, (axisYBot + axisYTop) / 2, zTrue);
  group.add(zoneCyl);

  // High-res vertex-colored actual shifted & slightly tilted pin/hole axis
  const segY = 72;
  const radialSegs = 12;
  const axisTubeR = 0.044;
  const vCount = (segY + 1) * radialSegs;
  const tubePos = new Float32Array(vCount * 3);
  const tubeCol = new Float32Array(vCount * 3);
  const tubeIdx: number[] = [];
  for (let i = 0; i < segY; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const nj = (j + 1) % radialSegs;
      const a = i * radialSegs + j;
      const b = (i + 1) * radialSegs + j;
      const c = (i + 1) * radialSegs + nj;
      const d = i * radialSegs + nj;
      tubeIdx.push(a, b, d, b, c, d);
    }
  }
  const axisGeo = new THREE.BufferGeometry();
  const axisPosAttr = new THREE.BufferAttribute(tubePos, 3);
  const axisColAttr = new THREE.BufferAttribute(tubeCol, 3);
  axisGeo.setAttribute('position', axisPosAttr);
  axisGeo.setAttribute('color', axisColAttr);
  axisGeo.setIndex(tubeIdx);
  const axisMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.25,
    roughness: 0.3,
  });
  group.add(new THREE.Mesh(axisGeo, axisMat));

  // Visual top indicator ring showing actual hole rim offset
  const pinSleeveGeo = new THREE.CylinderGeometry(0.55, 0.55, plateH + 0.04, 48, 1, true);
  const pinSleeveMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    metalness: 0.4,
    roughness: 0.3,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });
  const pinSleeve = new THREE.Mesh(pinSleeveGeo, pinSleeveMat);
  pinSleeve.position.set(xTrue, yBot + plateH / 2, zTrue);
  group.add(pinSleeve);

  const azimuth = Math.PI * 0.2; // shift toward front-right (+X, +Z) for clear 3D perspective
  const dirX = Math.cos(azimuth);
  const dirZ = Math.sin(azimuth);

  const update = (toleranceMm: number, errorMm: number) => {
    const zoneRadiusWorld = Math.max(0.03, (toleranceMm / 2) * VISUAL_SCALE);
    zoneCyl.scale.set(zoneRadiusWorld, 1, zoneRadiusWorld);

    for (let i = 0; i <= segY; i++) {
      const yNorm = (i / segY) * 2 - 1;
      const y = axisYBot + (axisLen * i) / segY;
      const radialMm = positionRadialOffsetMm(yNorm, errorMm);
      const rWorld = radialMm * VISUAL_SCALE;
      const cx = xTrue + dirX * rWorld;
      const cz = zTrue + dirZ * rWorld;

      const out = isPointOutOfZone(radialMm, toleranceMm);
      const col = out ? COL_RED : COL_EMERALD;

      for (let j = 0; j < radialSegs; j++) {
        const phi = (j / radialSegs) * Math.PI * 2;
        const idx = i * radialSegs + j;
        axisPosAttr.setXYZ(idx, cx + Math.cos(phi) * axisTubeR, y, cz + Math.sin(phi) * axisTubeR);
        axisColAttr.setXYZ(idx, col.r, col.g, col.b);
      }
    }
    axisPosAttr.needsUpdate = true;
    axisColAttr.needsUpdate = true;
    axisGeo.computeVertexNormals();

    // Shift translucent hole sleeve to match mid-height offset
    const midR = positionRadialOffsetMm(0, errorMm) * VISUAL_SCALE;
    pinSleeve.position.set(xTrue + dirX * midR, yBot + plateH / 2, zTrue + dirZ * midR);
    pinSleeveMat.color.setHex(errorMm > toleranceMm + 1e-6 ? 0xef4444 : 0x10b981);
  };

  return { group, update };
}

/**
 * 11. CONCENTRICITY (◎): Stepped shaft where larger base cylinder defines Datum Axis A (gold)
 *     and smaller journal shifts eccentrically with derived median points inside coaxial cyan zone Øt.
 */
function buildConcentricityScene(): FormSceneController {
  const group = new THREE.Group();
  const baseR = 1.12;
  const baseL = 2.1;
  const journalR = 0.72;
  const journalL = 2.25;
  const xStep = -0.1;

  // Base Datum Cylinder (x in [xStep - baseL, xStep]) highlighted in amber/gold steel
  const baseGeo = new THREE.CylinderGeometry(baseR, baseR, baseL, 64);
  baseGeo.rotateZ(Math.PI / 2);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xb47822,
    metalness: 0.62,
    roughness: 0.34,
    transparent: true,
    opacity: 0.58,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.x = xStep - baseL / 2;
  group.add(baseMesh);

  // Glowing gold end rings on Datum Cylinder A
  const goldLineMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95 });
  for (const xPos of [xStep - baseL, xStep]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
      const th = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(xPos, Math.cos(th) * baseR, Math.sin(th) * baseR));
    }
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), goldLineMat));
  }

  // Dashed Golden Datum Axis A extending across the entire stepped shaft
  const datumAxisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(xStep - baseL - 0.35, 0, 0),
    new THREE.Vector3(xStep + journalL + 0.45, 0, 0),
  ]);
  const datumAxisMat = new THREE.LineDashedMaterial({
    color: 0xfbbf24,
    dashSize: 0.14,
    gapSize: 0.08,
    transparent: true,
    opacity: 0.95,
  });
  const datumAxisLine = new THREE.Line(datumAxisGeo, datumAxisMat);
  datumAxisLine.computeLineDistances();
  group.add(datumAxisLine);

  const datumBadge = createCanvasLabelSprite('DATUM A', '#fbbf24', '#fbbf24', 1.12, 0.36);
  if (datumBadge) {
    datumBadge.position.set(xStep - baseL / 2, baseR + 0.38, 0);
    group.add(datumBadge);
  }

  // Smaller controlled journal cylinder (translucent steel so internal coaxial cyan zone & median points shine!)
  const journalGeo = new THREE.CylinderGeometry(journalR, journalR, journalL, 56);
  journalGeo.rotateZ(Math.PI / 2);
  const journalMat = new THREE.MeshStandardMaterial({
    color: 0x8fa0b5,
    metalness: 0.55,
    roughness: 0.34,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const journalMesh = new THREE.Mesh(journalGeo, journalMat);
  journalMesh.position.set(xStep + journalL / 2, 0, 0);
  group.add(journalMesh);

  // Coaxial translucent cyan cylindrical tolerance zone Øt around Datum Axis A
  const zoneCyl = createCyanCylindricalZone(journalL + 0.18, 'x', 0.22);
  zoneCyl.position.set(xStep + journalL / 2 + 0.06, 0, 0);
  group.add(zoneCyl);

  // Derived median axis spine (vertex-colored tube) + 9 derived median point spheres
  const segX = 64;
  const radialSegs = 10;
  const tubeR = 0.036;
  const vCount = (segX + 1) * radialSegs;
  const tubePos = new Float32Array(vCount * 3);
  const tubeCol = new Float32Array(vCount * 3);
  const tubeIdx: number[] = [];
  for (let i = 0; i < segX; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const nj = (j + 1) % radialSegs;
      const a = i * radialSegs + j;
      const b = (i + 1) * radialSegs + j;
      const c = (i + 1) * radialSegs + nj;
      const d = i * radialSegs + nj;
      tubeIdx.push(a, b, d, b, c, d);
    }
  }
  const medGeo = new THREE.BufferGeometry();
  const medPosAttr = new THREE.BufferAttribute(tubePos, 3);
  const medColAttr = new THREE.BufferAttribute(tubeCol, 3);
  medGeo.setAttribute('position', medPosAttr);
  medGeo.setAttribute('color', medColAttr);
  medGeo.setIndex(tubeIdx);
  const medMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.2,
    roughness: 0.3,
  });
  group.add(new THREE.Mesh(medGeo, medMat));

  const pointCount = 9;
  const pointSpheres: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; sNorm: number; x: number }> = [];
  for (let k = 0; k < pointCount; k++) {
    const sNorm = (k / (pointCount - 1)) * 2 - 1;
    const x = xStep + 0.18 + ((journalL - 0.36) * k) / (pointCount - 1);
    const sGeo = new THREE.SphereGeometry(0.068, 16, 16);
    const sMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x052e16,
      metalness: 0.2,
      roughness: 0.25,
    });
    const sMesh = new THREE.Mesh(sGeo, sMat);
    sMesh.position.set(x, 0, 0);
    group.add(sMesh);
    pointSpheres.push({ mesh: sMesh, mat: sMat, sNorm, x });
  }

  const update = (toleranceMm: number, errorMm: number) => {
    const zoneR = Math.max(0.03, (toleranceMm / 2) * VISUAL_SCALE);
    zoneCyl.scale.set(zoneR, 1, zoneR);

    for (let i = 0; i <= segX; i++) {
      const sNorm = (i / segX) * 2 - 1;
      const x = xStep + 0.08 + ((journalL - 0.16) * i) / segX;
      const { dyMm, dzMm, radialMm } = concentricityMedianOffsetMm(sNorm, errorMm);
      const cy = dyMm * VISUAL_SCALE;
      const cz = dzMm * VISUAL_SCALE;
      const out = isPointOutOfZone(radialMm, toleranceMm);
      const col = out ? COL_RED : COL_EMERALD;

      for (let j = 0; j < radialSegs; j++) {
        const phi = (j / radialSegs) * Math.PI * 2;
        const idx = i * radialSegs + j;
        medPosAttr.setXYZ(idx, x, cy + Math.cos(phi) * tubeR, cz + Math.sin(phi) * tubeR);
        medColAttr.setXYZ(idx, col.r, col.g, col.b);
      }
    }
    medPosAttr.needsUpdate = true;
    medColAttr.needsUpdate = true;
    medGeo.computeVertexNormals();

    for (const pt of pointSpheres) {
      const { dyMm, dzMm, radialMm } = concentricityMedianOffsetMm(pt.sNorm, errorMm);
      pt.mesh.position.set(pt.x, dyMm * VISUAL_SCALE, dzMm * VISUAL_SCALE);
      const out = isPointOutOfZone(radialMm, toleranceMm);
      pt.mat.color.setHex(out ? 0xef4444 : 0x10b981);
      pt.mat.emissive.setHex(out ? 0x450a0a : 0x052e16);
    }

    // Eccentrically shift the stepped journal cylinder to match mean derived median offset
    const midOff = concentricityMedianOffsetMm(0, errorMm);
    journalMesh.position.set(
      xStep + journalL / 2,
      midOff.dyMm * VISUAL_SCALE,
      midOff.dzMm * VISUAL_SCALE,
    );
  };

  return { group, update };
}

/**
 * 12. SYMMETRY (⌯): Slotted steel block where the two outer parallel side faces define
 *     Datum Center Plane A (gold); central slot shifts off-center and its derived median plane
 *     turns bright red wherever it pokes outside the ±t/2 cyan tolerance planes centered on Datum A.
 */
function buildSymmetryScene(): FormSceneController {
  const group = new THREE.Group();
  const outerW = 3.8;
  const halfOuter = outerW / 2;
  const blockH = 1.6;
  const depth = 2.6;
  const baseH = 0.62;
  const slotH = blockH - baseH;
  const slotW = 1.1;
  const yBot = -0.82;
  const ySlotFloor = yBot + baseH;
  const yTop = yBot + blockH;

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x7a8a9e,
    metalness: 0.62,
    roughness: 0.35,
    transparent: true,
    opacity: 0.66,
  });

  // Solid lower web of the slotted block
  const lowerGeo = new THREE.BoxGeometry(outerW, baseH, depth);
  const lowerMesh = new THREE.Mesh(lowerGeo, steelMat);
  lowerMesh.position.set(0, yBot + baseH / 2, 0);
  group.add(lowerMesh);

  // Dynamic Left & Right upper slot walls (unit width = 1, scaled/positioned in update so slot physically shifts!)
  const wallUnitGeo = new THREE.BoxGeometry(1, slotH, depth);
  const leftWall = new THREE.Mesh(wallUnitGeo, steelMat);
  const rightWall = new THREE.Mesh(wallUnitGeo, steelMat);
  leftWall.position.y = ySlotFloor + slotH / 2;
  rightWall.position.y = ySlotFloor + slotH / 2;
  group.add(leftWall, rightWall);

  // Highlight BOTH outer parallel side faces defining Datum Center Plane A in amber/gold
  const goldFaceMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const goldLineMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95 });

  for (const xSide of [-halfOuter - 0.015, halfOuter + 0.015]) {
    const fGeo = new THREE.PlaneGeometry(depth, blockH);
    fGeo.rotateY(Math.PI / 2);
    const fMesh = new THREE.Mesh(fGeo, goldFaceMat);
    fMesh.position.set(xSide, yBot + blockH / 2, 0);
    group.add(fMesh);

    const bPts = [
      new THREE.Vector3(xSide, yBot, -depth / 2),
      new THREE.Vector3(xSide, yBot, depth / 2),
      new THREE.Vector3(xSide, yTop, depth / 2),
      new THREE.Vector3(xSide, yTop, -depth / 2),
      new THREE.Vector3(xSide, yBot, -depth / 2),
    ];
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(bPts), goldLineMat));
  }

  // Theoretical Datum Center Plane A (x = 0) in translucent gold + dashed centerlines + DATUM A badge
  const datumPlaneH = blockH + 0.65;
  const datumPlaneD = depth + 0.5;
  const datumPlaneGeo = new THREE.PlaneGeometry(datumPlaneD, datumPlaneH);
  datumPlaneGeo.rotateY(Math.PI / 2);
  const datumPlaneMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const datumPlaneMesh = new THREE.Mesh(datumPlaneGeo, datumPlaneMat);
  datumPlaneMesh.position.set(0, yBot + blockH / 2 + 0.12, 0);
  group.add(datumPlaneMesh);

  const datumBorderGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, yBot - 0.2, -datumPlaneD / 2),
    new THREE.Vector3(0, yBot - 0.2, datumPlaneD / 2),
    new THREE.Vector3(0, yTop + 0.45, datumPlaneD / 2),
    new THREE.Vector3(0, yTop + 0.45, -datumPlaneD / 2),
    new THREE.Vector3(0, yBot - 0.2, -datumPlaneD / 2),
  ]);
  const datumBorderMat = new THREE.LineDashedMaterial({
    color: 0xfbbf24,
    dashSize: 0.14,
    gapSize: 0.08,
    transparent: true,
    opacity: 0.92,
  });
  const datumBorderLine = new THREE.Line(datumBorderGeo, datumBorderMat);
  datumBorderLine.computeLineDistances();
  group.add(datumBorderLine);

  const datumBadge = createCanvasLabelSprite('DATUM A', '#fbbf24', '#fbbf24', 1.12, 0.36);
  if (datumBadge) {
    datumBadge.position.set(0, yTop + 0.72, datumPlaneD / 2 - 0.1);
    group.add(datumBadge);
  }

  // Two parallel translucent cyan gridded vertical planes (±t/2) centered strictly on Datum Plane A
  const zoneH = slotH + 0.45;
  const zoneD = depth + 0.38;
  const zoneMidY = ySlotFloor + slotH / 2 + 0.06;
  const createVertCyan = () => {
    const p = createCyanZonePlane(zoneH, zoneD);
    p.rotation.z = Math.PI / 2;
    p.position.y = zoneMidY;
    return p;
  };
  const leftZonePlane = createVertCyan();
  const rightZonePlane = createVertCyan();
  group.add(leftZonePlane, rightZonePlane);

  const postGeo = new THREE.BufferGeometry();
  const postAttr = new THREE.BufferAttribute(new Float32Array(4 * 2 * 3), 3);
  postGeo.setAttribute('position', postAttr);
  const postMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
  group.add(new THREE.LineSegments(postGeo, postMat));

  // Vertex-colored Derived Median Plane of the shifted central slot
  const segY = 36;
  const segZ = 36;
  const medPlaneGeo = new THREE.PlaneGeometry(depth + 0.04, slotH + 0.16, segZ, segY);
  medPlaneGeo.rotateY(Math.PI / 2);
  medPlaneGeo.translate(0, ySlotFloor + slotH / 2 + 0.04, 0);

  const medPosAttr = medPlaneGeo.attributes.position as THREE.BufferAttribute;
  const vCount = medPosAttr.count;
  const medColAttr = new THREE.BufferAttribute(new Float32Array(vCount * 3), 3);
  medPlaneGeo.setAttribute('color', medColAttr);

  const medPlaneMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.2,
    roughness: 0.35,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });
  group.add(new THREE.Mesh(medPlaneGeo, medPlaneMat));

  const update = (toleranceMm: number, errorMm: number) => {
    // Physically shift central slot walls by mean lateral offset
    const meanOffsetWorld = symmetryMedianOffsetMm(0, 0, errorMm) * VISUAL_SCALE;
    const slotLeftX = Math.max(-halfOuter + 0.35, meanOffsetWorld - slotW / 2);
    const slotRightX = Math.min(halfOuter - 0.35, meanOffsetWorld + slotW / 2);

    const leftW = slotLeftX - -halfOuter;
    const rightW = halfOuter - slotRightX;
    leftWall.scale.x = leftW;
    leftWall.position.x = -halfOuter + leftW / 2;
    rightWall.scale.x = rightW;
    rightWall.position.x = slotRightX + rightW / 2;

    // Update vertex-colored Derived Median Plane inside slot
    for (let i = 0; i < vCount; i++) {
      const y = medPosAttr.getY(i);
      const z = medPosAttr.getZ(i);
      const uNorm = (y - (ySlotFloor + slotH / 2 + 0.04)) / ((slotH + 0.16) / 2);
      const vNorm = z / ((depth + 0.04) / 2);
      const signedMm = symmetryMedianOffsetMm(uNorm, vNorm, errorMm);
      medPosAttr.setX(i, signedMm * VISUAL_SCALE);

      const out = isPointOutOfZone(signedMm, toleranceMm);
      const col = out ? COL_RED : COL_EMERALD;
      medColAttr.setXYZ(i, col.r, col.g, col.b);
    }
    medPosAttr.needsUpdate = true;
    medColAttr.needsUpdate = true;
    medPlaneGeo.computeVertexNormals();

    // Update ±t/2 cyan tolerance planes & 4 horizontal thickness posts
    const halfZoneWorld = (toleranceMm / 2) * VISUAL_SCALE;
    leftZonePlane.position.x = -halfZoneWorld;
    rightZonePlane.position.x = halfZoneWorld;

    const hh = zoneH / 2;
    const hd = zoneD / 2;
    const corners: Array<[number, number]> = [
      [zoneMidY - hh, -hd],
      [zoneMidY + hh, -hd],
      [zoneMidY + hh, hd],
      [zoneMidY - hh, hd],
    ];
    corners.forEach(([cy, cz], idx) => {
      postAttr.setXYZ(idx * 2, -halfZoneWorld, cy, cz);
      postAttr.setXYZ(idx * 2 + 1, halfZoneWorld, cy, cz);
    });
    postAttr.needsUpdate = true;
  };

  return { group, update };
}

/**
 * Stylized 3D Mechanical Dial Indicator (Đồng hồ so) with metallic housing,
 * crisp CanvasTexture graduated face, live rotating red needle, and plunging contact probe.
 */
function createDialIndicatorAssembly() {
  const root = new THREE.Group();

  // Upper dial housing (fixed relative to indicator mount)
  const housingGroup = new THREE.Group();
  const housingY = 0.98;
  housingGroup.position.y = housingY;
  root.add(housingGroup);

  const bezelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.18, 48);
  bezelGeo.rotateX(Math.PI / 2);
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.72,
    roughness: 0.28,
  });
  housingGroup.add(new THREE.Mesh(bezelGeo, bezelMat));

  // Silver bezel rim ring
  const rimGeo = new THREE.TorusGeometry(0.41, 0.032, 12, 48);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.85,
    roughness: 0.2,
  });
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  rimMesh.position.z = 0.09;
  housingGroup.add(rimMesh);

  // Crisp graduated dial face using CanvasTexture
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(128, 128, 120, 0, Math.PI * 2);
      ctx.fill();

      // Graduated ticks
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2 - Math.PI / 2;
        const isMajor = i % 5 === 0;
        const r1 = isMajor ? 88 : 98;
        const r2 = 114;
        ctx.strokeStyle = isMajor ? '#0f172a' : '#64748b';
        ctx.lineWidth = isMajor ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
        ctx.lineTo(128 + Math.cos(a) * r2, 128 + Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.fillStyle = '#0284c7';
      ctx.font = 'bold 24px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('0.01', 128, 174);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const faceGeo = new THREE.CircleGeometry(0.38, 48);
      const faceMat = new THREE.MeshBasicMaterial({ map: tex });
      const faceMesh = new THREE.Mesh(faceGeo, faceMat);
      faceMesh.position.z = 0.095;
      housingGroup.add(faceMesh);
    }
  }

  // Live rotating red dial needle pivoted at face center
  const needlePivot = new THREE.Group();
  needlePivot.position.z = 0.11;
  const needleGeo = new THREE.BoxGeometry(0.028, 0.3, 0.012);
  needleGeo.translate(0, 0.12, 0);
  const needleMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  needlePivot.add(new THREE.Mesh(needleGeo, needleMat));
  const hubGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.025, 16);
  hubGeo.rotateX(Math.PI / 2);
  needlePivot.add(new THREE.Mesh(hubGeo, bezelMat));
  housingGroup.add(needlePivot);

  // Outer fixed guide sleeve below dial body
  const sleeveGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.42, 24);
  const sleeveMesh = new THREE.Mesh(sleeveGeo, rimMat);
  sleeveMesh.position.y = housingY - 0.56;
  root.add(sleeveMesh);

  // Moving plunger stem + contact ball tip (its local y = 0 is the exact bottom contact point!)
  const plungerGroup = new THREE.Group();
  const tipR = 0.055;
  const tipGeo = new THREE.SphereGeometry(tipR, 20, 20);
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0369a1,
    metalness: 0.4,
    roughness: 0.2,
  });
  const tipMesh = new THREE.Mesh(tipGeo, tipMat);
  tipMesh.position.y = tipR;
  plungerGroup.add(tipMesh);

  const stemH = 0.78;
  const stemGeo = new THREE.CylinderGeometry(0.042, 0.042, stemH, 20);
  const stemMesh = new THREE.Mesh(stemGeo, rimMat);
  stemMesh.position.y = tipR * 2 + stemH / 2;
  plungerGroup.add(stemMesh);
  root.add(plungerGroup);

  const setContactY = (worldContactY: number, signedReadingMm: number, outOfZone: boolean) => {
    plungerGroup.position.y = worldContactY;
    // Swing needle proportionally to signed surface displacement (full ±0.30 mm ≈ ±135°)
    needlePivot.rotation.z = -(signedReadingMm / 0.3) * (Math.PI * 0.72);
    tipMat.color.setHex(outOfZone ? 0xef4444 : 0x38bdf8);
    tipMat.emissive.setHex(outOfZone ? 0x7f1d1d : 0x0369a1);
  };

  return { root, setContactY };
}

/**
 * Shared stepped Datum Axis A bearing journal + dashed golden axis centerline for Runout scenes.
 */
function buildRunoutDatumBase(xStep: number, baseR: number, baseL: number, measuredL: number): THREE.Group {
  const g = new THREE.Group();

  // Bearing journal (Datum Axis A) in warm metallic amber/gold
  const baseGeo = new THREE.CylinderGeometry(baseR, baseR, baseL, 64);
  baseGeo.rotateZ(Math.PI / 2);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xc28123,
    metalness: 0.65,
    roughness: 0.3,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.x = xStep - baseL / 2;
  g.add(baseMesh);

  // Subtle gold end rings on Datum journal
  const goldLineMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95 });
  for (const xPos of [xStep - baseL, xStep]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
      const th = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(xPos, Math.cos(th) * baseR, Math.sin(th) * baseR));
    }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), goldLineMat));
  }

  // Dashed Golden Datum Axis A centerline through full assembly
  const axisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(xStep - baseL - 0.35, 0, 0),
    new THREE.Vector3(xStep + measuredL + 0.45, 0, 0),
  ]);
  const axisMat = new THREE.LineDashedMaterial({
    color: 0xfbbf24,
    dashSize: 0.14,
    gapSize: 0.08,
    transparent: true,
    opacity: 0.95,
  });
  const axisLine = new THREE.Line(axisGeo, axisMat);
  axisLine.computeLineDistances();
  g.add(axisLine);

  const badge = createCanvasLabelSprite('DATUM A', '#fbbf24', '#fbbf24', 1.12, 0.36);
  if (badge) {
    badge.position.set(xStep - baseL / 2, -baseR - 0.36, 0);
    g.add(badge);
  }

  return g;
}

/**
 * 13. CIRCULAR RUNOUT (↗): Rotating stepped shaft around Datum Axis A (gold),
 *     highlighted 2D cross-section ring inside two concentric cyan circles,
 *     and stationary 3D dial indicator riding the rotating surface in real time.
 */
function buildCircularRunoutScene(): FormSceneController {
  const group = new THREE.Group();
  const xStep = -0.35;
  const baseR = 0.78;
  const baseL = 1.65;
  const measR = 1.12;
  const measL = 2.35;
  const xSlice = xStep + measL * 0.55;

  // Static Datum Axis A journal & golden centerline
  group.add(buildRunoutDatumBase(xStep, baseR, baseL, measL));

  // Rotating shaft group (spins 360° around X-axis = Datum Axis A!)
  const spinGroup = new THREE.Group();
  group.add(spinGroup);

  // Subtle machined keyway notch on the gold Datum bearing so user clearly sees 360° spin
  const spinMarkerGeo = new THREE.BoxGeometry(baseL * 0.72, 0.06, 0.12);
  const spinMarkerMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    metalness: 0.4,
    roughness: 0.3,
  });
  const spinMarker = new THREE.Mesh(spinMarkerGeo, spinMarkerMat);
  spinMarker.position.set(xStep - baseL / 2, baseR + 0.01, 0);
  spinGroup.add(spinMarker);

  // Deformed measured cylindrical section (rotates with spinGroup)
  const segRadial = 96;
  const segAxial = 18;
  const cols = segRadial + 1;
  const rows = segAxial + 1;
  const vCount = cols * rows;
  const cylPos = new Float32Array(vCount * 3);
  const cylIdx: number[] = [];
  for (let ix = 0; ix < segAxial; ix++) {
    for (let ir = 0; ir < segRadial; ir++) {
      const a = ix * cols + ir;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      cylIdx.push(a, b, c, b, d, c);
    }
  }
  const cylGeo = new THREE.BufferGeometry();
  const cylPosAttr = new THREE.BufferAttribute(cylPos, 3);
  cylGeo.setAttribute('position', cylPosAttr);
  cylGeo.setIndex(cylIdx);
  const cylMat = new THREE.MeshStandardMaterial({
    color: 0x7c8ea3,
    metalness: 0.62,
    roughness: 0.32,
    transparent: true,
    opacity: 0.68,
    side: THREE.DoubleSide,
  });
  spinGroup.add(new THREE.Mesh(cylGeo, cylMat));

  // Highlighted vertex-colored 3D cross-section profile ring at x = xSlice (rotates with spinGroup!)
  const ringSegTheta = 160;
  const segTube = 12;
  const tubeR = 0.048;
  const rVCount = ringSegTheta * segTube;
  const rPos = new Float32Array(rVCount * 3);
  const rCol = new Float32Array(rVCount * 3);
  const rIdx: number[] = [];
  for (let i = 0; i < ringSegTheta; i++) {
    const ni = (i + 1) % ringSegTheta;
    for (let j = 0; j < segTube; j++) {
      const nj = (j + 1) % segTube;
      const a = i * segTube + j;
      const b = ni * segTube + j;
      const c = ni * segTube + nj;
      const d = i * segTube + nj;
      rIdx.push(a, b, d, b, c, d);
    }
  }
  const ringGeo = new THREE.BufferGeometry();
  const ringPosAttr = new THREE.BufferAttribute(rPos, 3);
  const ringColAttr = new THREE.BufferAttribute(rCol, 3);
  ringGeo.setAttribute('position', ringPosAttr);
  ringGeo.setAttribute('color', ringColAttr);
  ringGeo.setIndex(rIdx);
  const ringMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.25,
    roughness: 0.28,
  });
  spinGroup.add(new THREE.Mesh(ringGeo, ringMat));

  // Static Tolerance Zone at x = xSlice: two concentric translucent cyan circles + annular ring
  const annSegs = 128;
  const annPos = new Float32Array((annSegs + 1) * 2 * 3);
  const annIdx: number[] = [];
  for (let i = 0; i < annSegs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    annIdx.push(a, b, c, b, d, c);
  }
  const annGeo = new THREE.BufferGeometry();
  const annPosAttr = new THREE.BufferAttribute(annPos, 3);
  annGeo.setAttribute('position', annPosAttr);
  annGeo.setIndex(annIdx);
  const annMat = new THREE.MeshBasicMaterial({
    color: COL_CYAN,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  group.add(new THREE.Mesh(annGeo, annMat));

  const createYZCircle = () => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= annSegs; i++) {
      const th = (i / annSegs) * Math.PI * 2;
      pts.push(new THREE.Vector3(0, Math.sin(th), Math.cos(th)));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.96 });
    const line = new THREE.Line(g, m);
    line.position.x = xSlice;
    return line;
  };
  const innerCircle = createYZCircle();
  const outerCircle = createYZCircle();
  group.add(innerCircle, outerCircle);

  // Stationary 3D Dial Indicator positioned above x = xSlice
  const dial = createDialIndicatorAssembly();
  dial.root.position.set(xSlice, 0.95, 0);
  group.add(dial.root);

  let curT = 0.25;
  let curE = 0.18;
  let spinAngle = 0;

  const updateProbe = () => {
    // World top (+Y) corresponds to angle π/2 in YZ plane (y = R*sin θ, z = R*cos θ).
    // Rotating spinGroup by +spinAngle around X maps local θ to world θ_world = θ + spinAngle
    // (wait: Three.js rotation.x rotates +Y toward +Z: y' = y cos φ - z sin φ, z' = y sin φ + z cos φ
    //  so sin(θ') = sin(θ)cos φ - cos(θ)sin φ = sin(θ - φ) => θ_world = θ_local - φ => θ_local = π/2 + φ!)
    const thetaLocalAtTop = Math.PI / 2 + spinAngle;
    const instantMm = circularRunoutOffsetMm(thetaLocalAtTop, curE);
    const contactWorldY = measR + instantMm * VISUAL_SCALE - 0.95; // relative to dial.root.y = 0.95
    dial.setContactY(contactWorldY, instantMm, isPointOutOfZone(instantMm, curT));
    return {
      instantMm,
      angleDeg: ((spinAngle * 180) / Math.PI) % 360,
      axialNorm: 0,
    };
  };

  const update = (toleranceMm: number, errorMm: number) => {
    curT = toleranceMm;
    curE = errorMm;

    // Update deformed cylinder surface (uniform axially, eccentric + oval radially)
    for (let ix = 0; ix < rows; ix++) {
      const x = xStep + (measL * ix) / segAxial;
      for (let ir = 0; ir < cols; ir++) {
        const theta = (ir / segRadial) * Math.PI * 2;
        const r = measR + circularRunoutOffsetMm(theta, errorMm) * VISUAL_SCALE;
        const idx = ix * cols + ir;
        cylPosAttr.setXYZ(idx, x, Math.sin(theta) * r, Math.cos(theta) * r);
      }
    }
    cylPosAttr.needsUpdate = true;
    cylGeo.computeVertexNormals();

    // Update highlighted cross-section ring & red violation colors
    for (let i = 0; i < ringSegTheta; i++) {
      const theta = (i / ringSegTheta) * Math.PI * 2;
      const signedMm = circularRunoutOffsetMm(theta, errorMm);
      const r = measR + signedMm * VISUAL_SCALE;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const out = isPointOutOfZone(signedMm, toleranceMm);
      const col = out ? COL_RED : COL_EMERALD;

      for (let j = 0; j < segTube; j++) {
        const phi = (j / segTube) * Math.PI * 2;
        const radOff = Math.cos(phi) * tubeR;
        const xOff = Math.sin(phi) * tubeR;
        const idx = i * segTube + j;
        ringPosAttr.setXYZ(idx, xSlice + xOff, (r + radOff) * sinT, (r + radOff) * cosT);
        ringColAttr.setXYZ(idx, col.r, col.g, col.b);
      }
    }
    ringPosAttr.needsUpdate = true;
    ringColAttr.needsUpdate = true;
    ringGeo.computeVertexNormals();

    // Update concentric cyan circles & annular zone at x = xSlice
    const halfZoneWorld = (toleranceMm / 2) * VISUAL_SCALE;
    const rIn = Math.max(0.2, measR - halfZoneWorld);
    const rOut = measR + halfZoneWorld;
    innerCircle.scale.set(1, rIn, rIn);
    outerCircle.scale.set(1, rOut, rOut);

    for (let i = 0; i <= annSegs; i++) {
      const th = (i / annSegs) * Math.PI * 2;
      const s = Math.sin(th);
      const c = Math.cos(th);
      annPosAttr.setXYZ(i * 2, xSlice, rIn * s, rIn * c);
      annPosAttr.setXYZ(i * 2 + 1, xSlice, rOut * s, rOut * c);
    }
    annPosAttr.needsUpdate = true;

    updateProbe();
  };

  const tick = (dtSec: number, spinActive: boolean): RunoutLiveReading => {
    if (spinActive) {
      spinAngle = (spinAngle + dtSec * 1.35) % (Math.PI * 2);
      spinGroup.rotation.x = spinAngle;
    }
    return updateProbe();
  };

  return { group, update, tick };
}

/**
 * 14. TOTAL RUNOUT (⌰): Full 3D rotating cylinder simultaneously exhibiting eccentricity,
 *     ovality, and axial taper inside two coaxial translucent cyan cylindrical shells,
 *     with a 3D dial indicator traversing smoothly along the full length as the shaft spins 360°.
 */
function buildTotalRunoutScene(): FormSceneController {
  const group = new THREE.Group();
  const xStep = -0.35;
  const baseR = 0.78;
  const baseL = 1.65;
  const measR = 1.1;
  const measL = 2.4;

  // Static Datum Axis A journal & golden centerline
  group.add(buildRunoutDatumBase(xStep, baseR, baseL, measL));

  // Rotating shaft group
  const spinGroup = new THREE.Group();
  group.add(spinGroup);

  // Spin reference key on Datum journal so rotation is immediately clear
  const spinMarkerGeo = new THREE.BoxGeometry(baseL * 0.72, 0.06, 0.12);
  const spinMarkerMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    metalness: 0.4,
    roughness: 0.3,
  });
  const spinMarker = new THREE.Mesh(spinMarkerGeo, spinMarkerMat);
  spinMarker.position.set(xStep - baseL / 2, baseR + 0.01, 0);
  spinGroup.add(spinMarker);

  // Full 3D vertex-colored deformable measured cylinder
  const segRadial = 92;
  const segAxial = 44;
  const cols = segRadial + 1;
  const rows = segAxial + 1;
  const vCount = cols * rows;
  const cylPos = new Float32Array(vCount * 3);
  const cylCol = new Float32Array(vCount * 3);
  const cylIdx: number[] = [];
  for (let ix = 0; ix < segAxial; ix++) {
    for (let ir = 0; ir < segRadial; ir++) {
      const a = ix * cols + ir;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      cylIdx.push(a, b, c, b, d, c);
    }
  }
  const cylGeo = new THREE.BufferGeometry();
  const cylPosAttr = new THREE.BufferAttribute(cylPos, 3);
  const cylColAttr = new THREE.BufferAttribute(cylCol, 3);
  cylGeo.setAttribute('position', cylPosAttr);
  cylGeo.setAttribute('color', cylColAttr);
  cylGeo.setIndex(cylIdx);
  const cylMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.42,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });
  spinGroup.add(new THREE.Mesh(cylGeo, cylMat));

  // Right end cap closing the rotating cylinder
  const capPos = new Float32Array((segRadial + 2) * 3);
  const capIdx: number[] = [];
  for (let ir = 0; ir < segRadial; ir++) {
    capIdx.push(0, ir + 1, ir + 2);
  }
  const capGeo = new THREE.BufferGeometry();
  const capPosAttr = new THREE.BufferAttribute(capPos, 3);
  capGeo.setAttribute('position', capPosAttr);
  capGeo.setIndex(capIdx);
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.58,
    roughness: 0.36,
    side: THREE.DoubleSide,
  });
  spinGroup.add(new THREE.Mesh(capGeo, capMat));

  // Two static coaxial translucent cyan cylindrical shells enclosing the full measured surface
  const innerShell = createCyanCylindricalZone(measL + 0.14, 'x', 0.11);
  const outerShell = createCyanCylindricalZone(measL + 0.14, 'x', 0.16);
  innerShell.position.x = xStep + measL / 2;
  outerShell.position.x = xStep + measL / 2;
  group.add(innerShell, outerShell);

  // Traversing 3D Dial Indicator riding smoothly back & forth along X
  const dial = createDialIndicatorAssembly();
  dial.root.position.set(xStep + measL / 2, 0.95, 0);
  group.add(dial.root);

  // Subtle horizontal traverse rail above dial indicator to visualize axial sweep
  const railGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(xStep + 0.1, 2.35, 0),
    new THREE.Vector3(xStep + measL - 0.1, 2.35, 0),
  ]);
  const railMat = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.65 });
  group.add(new THREE.Line(railGeo, railMat));

  const tmpColor = new THREE.Color();
  let curT = 0.25;
  let curE = 0.18;
  let spinAngle = 0;
  let sweepPhase = 0;

  const updateProbe = (): RunoutLiveReading => {
    const xNorm = Math.sin(sweepPhase) * 0.92; // smoothly sweeps [-0.92, +0.92] along cylinder
    const worldX = xStep + measL * ((xNorm + 1) / 2);
    dial.root.position.x = worldX;

    const thetaLocalAtTop = Math.PI / 2 + spinAngle;
    const instantMm = totalRunoutOffsetMm(thetaLocalAtTop, xNorm, curE);
    const contactWorldY = measR + instantMm * VISUAL_SCALE - 0.95;
    dial.setContactY(contactWorldY, instantMm, isPointOutOfZone(instantMm, curT));

    return {
      instantMm,
      angleDeg: ((spinAngle * 180) / Math.PI) % 360,
      axialNorm: xNorm,
    };
  };

  const update = (toleranceMm: number, errorMm: number) => {
    curT = toleranceMm;
    curE = errorMm;
    const halfT = toleranceMm / 2;

    for (let ix = 0; ix < rows; ix++) {
      const xNorm = (ix / segAxial) * 2 - 1;
      const x = xStep + (measL * ix) / segAxial;
      for (let ir = 0; ir < cols; ir++) {
        const theta = (ir / segRadial) * Math.PI * 2;
        const signedMm = totalRunoutOffsetMm(theta, xNorm, errorMm);
        const r = measR + signedMm * VISUAL_SCALE;
        const idx = ix * cols + ir;
        cylPosAttr.setXYZ(idx, x, Math.sin(theta) * r, Math.cos(theta) * r);

        if (isPointOutOfZone(signedMm, toleranceMm)) {
          cylColAttr.setXYZ(idx, COL_RED.r, COL_RED.g, COL_RED.b);
        } else {
          const proximity = halfT > 0 ? Math.min(1, Math.abs(signedMm) / halfT) : 0;
          tmpColor.copy(COL_STEEL_BASE).lerp(COL_STEEL_TINT, 0.16 + 0.3 * proximity);
          cylColAttr.setXYZ(idx, tmpColor.r, tmpColor.g, tmpColor.b);
        }
      }
    }
    cylPosAttr.needsUpdate = true;
    cylColAttr.needsUpdate = true;
    cylGeo.computeVertexNormals();

    // Update right end cap perimeter
    const xEnd = xStep + measL;
    capPosAttr.setXYZ(0, xEnd, 0, 0);
    for (let ir = 0; ir <= segRadial; ir++) {
      const vi = segAxial * cols + ir;
      capPosAttr.setXYZ(ir + 1, xEnd, cylPosAttr.getY(vi), cylPosAttr.getZ(vi));
    }
    capPosAttr.needsUpdate = true;
    capGeo.computeVertexNormals();

    // Scale inner & outer coaxial cyan shells
    const halfZoneWorld = halfT * VISUAL_SCALE;
    const rIn = Math.max(0.25, measR - halfZoneWorld);
    const rOut = measR + halfZoneWorld;
    innerShell.scale.set(rIn, 1, rIn);
    outerShell.scale.set(rOut, 1, rOut);

    updateProbe();
  };

  const tick = (dtSec: number, spinActive: boolean): RunoutLiveReading => {
    if (spinActive) {
      spinAngle = (spinAngle + dtSec * 1.35) % (Math.PI * 2);
      sweepPhase = (sweepPhase + dtSec * 0.48) % (Math.PI * 2);
      spinGroup.rotation.x = spinAngle;
    }
    return updateProbe();
  };

  return { group, update, tick };
}

export const GdtCanvas3D: React.FC<GdtCanvas3DProps> = ({
  formType,
  toleranceMm,
  errorMm,
  useDatumA,
  spinActive,
  autoRotate,
  resetSignal,
  isDark,
  webglFallbackText,
  onRunoutReading,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<boolean>(false);

  // Persistent refs for real-time updates without recreating WebGL context
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const controllerRef = useRef<FormSceneController | null>(null);
  const latestParamsRef = useRef({ toleranceMm, errorMm, useDatumA, spinActive });
  latestParamsRef.current = { toleranceMm, errorMm, useDatumA, spinActive };
  const onRunoutRef = useRef(onRunoutReading);
  onRunoutRef.current = onRunoutReading;

  // 1. Initialize Three.js renderer, scene, lights, OrbitControls, and ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const initW = Math.max(container.clientWidth, 300);
    const initH = Math.max(container.clientHeight, 300);
    renderer.setSize(initW, initH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDark ? 0x0b1120 : 0x182334);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 100);
    camera.position.set(4.6, 3.1, 4.6);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 12;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.1;
    controlsRef.current = controls;

    // 4-point CAD studio lighting
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.6);
    fillLight.position.set(-6, 4, -5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf8fafc, 0.55);
    rimLight.position.set(0, -4, -7);
    scene.add(rimLight);

    // Subtle industrial metrology floor grid
    const floorGrid = new THREE.GridHelper(12, 24, 0x334155, 0x1e293b);
    floorGrid.position.y = -1.75;
    scene.add(floorGrid);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 100);
        const h = Math.max(Math.floor(entry.contentRect.height), 100);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let lastHudEmit = 0;
    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dtSec = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (controllerRef.current?.tick) {
        const reading = controllerRef.current.tick(dtSec, latestParamsRef.current.spinActive);
        if (reading && onRunoutRef.current && now - lastHudEmit > 55) {
          lastHudEmit = now;
          onRunoutRef.current(reading);
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      if (controllerRef.current) {
        scene.remove(controllerRef.current.group);
        disposeObject3D(controllerRef.current.group);
        controllerRef.current = null;
      }
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
    };
    // Mount WebGL renderer once; theme/form/sliders update reactively via dedicated effects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Sync viewport background color on Dark/Light mode change
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(isDark ? 0x0b1120 : 0x182334);
    }
  }, [isDark]);

  // 3. Sync OrbitControls autoRotate
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // 4. Rebuild geometry & dispose previous form model when switching formType
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (controllerRef.current) {
      scene.remove(controllerRef.current.group);
      disposeObject3D(controllerRef.current.group);
      controllerRef.current = null;
    }

    let nextController: FormSceneController;
    switch (formType) {
      case 'flatness':
        nextController = buildFlatnessScene();
        break;
      case 'straightness':
        nextController = buildStraightnessScene();
        break;
      case 'circularity':
        nextController = buildCircularityScene();
        break;
      case 'cylindricity':
        nextController = buildCylindricityScene();
        break;
      case 'profileLine':
        nextController = buildProfileLineScene();
        break;
      case 'profileSurface':
        nextController = buildProfileSurfaceScene();
        break;
      case 'parallelism':
        nextController = buildParallelismScene();
        break;
      case 'perpendicularity':
        nextController = buildPerpendicularityScene();
        break;
      case 'angularity':
        nextController = buildAngularityScene();
        break;
      case 'position':
        nextController = buildPositionScene();
        break;
      case 'concentricity':
        nextController = buildConcentricityScene();
        break;
      case 'symmetry':
        nextController = buildSymmetryScene();
        break;
      case 'circularRunout':
        nextController = buildCircularRunoutScene();
        break;
      case 'totalRunout':
        nextController = buildTotalRunoutScene();
        break;
    }

    nextController.update(
      latestParamsRef.current.toleranceMm,
      latestParamsRef.current.errorMm,
      latestParamsRef.current.useDatumA,
    );
    scene.add(nextController.group);
    controllerRef.current = nextController;

    // Position camera nicely for the selected geometry
    const meta = ALL_GDT_SYMBOLS.find((m) => m.id === formType);
    if (meta && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...meta.defaultCameraPos);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [formType]);

  // 5. Real-time in-place surface deformation, Datum A visibility & red violation highlighting
  useEffect(() => {
    if (controllerRef.current) {
      controllerRef.current.update(toleranceMm, errorMm, useDatumA);
    }
  }, [toleranceMm, errorMm, useDatumA]);

  // 6. Camera Reset View signal
  useEffect(() => {
    if (resetSignal === 0) return;
    const meta = ALL_GDT_SYMBOLS.find((m) => m.id === formType);
    if (meta && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...meta.defaultCameraPos);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [resetSignal, formType]);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6 text-center bg-[#0b1120] text-slate-300 text-xs">
        {webglFallbackText}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="gdt-webgl-container"
      className="w-full h-full select-none touch-none cursor-grab active:cursor-grabbing"
    />
  );
};
