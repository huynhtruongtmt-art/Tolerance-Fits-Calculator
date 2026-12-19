import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  GDT_FORM_SYMBOLS,
  isPointOutOfZone,
  normalizedCircularityShape,
  normalizeFieldToUnit,
  rawCylindricityShape,
  rawFlatnessShape,
  rawStraightnessShape,
  type GdtFormType,
} from '../utils/gdtFormMath';

interface GdtCanvas3DProps {
  formType: GdtFormType;
  toleranceMm: number;
  errorMm: number;
  autoRotate: boolean;
  resetSignal: number;
  isDark: boolean;
  webglFallbackText: string;
}

interface FormSceneController {
  group: THREE.Group;
  update: (toleranceMm: number, errorMm: number) => void;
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
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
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

export const GdtCanvas3D: React.FC<GdtCanvas3DProps> = ({
  formType,
  toleranceMm,
  errorMm,
  autoRotate,
  resetSignal,
  isDark,
  webglFallbackText,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<boolean>(false);

  // Persistent refs for real-time updates without recreating WebGL context
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const controllerRef = useRef<FormSceneController | null>(null);
  const latestParamsRef = useRef({ toleranceMm, errorMm });
  latestParamsRef.current = { toleranceMm, errorMm };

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
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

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
    }

    nextController.update(latestParamsRef.current.toleranceMm, latestParamsRef.current.errorMm);
    scene.add(nextController.group);
    controllerRef.current = nextController;

    // Position camera nicely for the selected geometry
    const meta = GDT_FORM_SYMBOLS.find((m) => m.id === formType);
    if (meta && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...meta.defaultCameraPos);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [formType]);

  // 5. Real-time in-place surface deformation & red violation highlighting on slider changes
  useEffect(() => {
    if (controllerRef.current) {
      controllerRef.current.update(toleranceMm, errorMm);
    }
  }, [toleranceMm, errorMm]);

  // 6. Camera Reset View signal
  useEffect(() => {
    if (resetSignal === 0) return;
    const meta = GDT_FORM_SYMBOLS.find((m) => m.id === formType);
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
