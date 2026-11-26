import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { YogaPose } from '../data/sampleYogaData';
import { RIG_DIMENSIONS } from '../utils/poseKinematics';
import {
  RotateCcw,
  Compass,
  Sparkles,
  Wind,
  Palette,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  RotateCw,
  SkipForward,
  User,
  Loader2,
  AlertCircle,
  Upload,
  X,
} from 'lucide-react';

export type ModelGender = 'female' | 'male';

interface Yoga3DViewerProps {
  pose: YogaPose;
  modelGender: ModelGender;
  onModelGenderChange: (gender: ModelGender) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRestartPose: () => void;
  onNextPose: () => void;
  poseTimeRemaining?: number;
  currentLanguage?: string;
  isDarkMode?: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererName = String(gl.getParameter(param) || '');
    const isSw = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
    return isSw;
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, 'rgba(38, 25, 16, 0.52)');
    grad.addColorStop(0.55, 'rgba(38, 25, 16, 0.22)');
    grad.addColorStop(1, 'rgba(38, 25, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createYogaMatTexture(isDarkMode: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep Royal Indigo handloom mat
    ctx.fillStyle = isDarkMode ? '#1b234a' : '#26336b';
    ctx.fillRect(0, 0, 256, 512);

    // Subtle woven organic cotton/jute grain
    for (let y = 0; y < 512; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(251,248,241,0.035)' : 'rgba(0,0,0,0.055)';
      ctx.fillRect(0, y, 256, 1.5);
    }
    for (let x = 0; x < 256; x += 6) {
      ctx.fillStyle = 'rgba(251,248,241,0.02)';
      ctx.fillRect(x, 0, 1, 512);
    }

    // Warm earthy gold & ivory alignment border and lotus mandala
    ctx.strokeStyle = 'rgba(218, 178, 108, 0.62)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 492);

    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(128, 36);
    ctx.lineTo(128, 476);
    ctx.stroke();

    // Foot/hand alignment stance markers
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(38, 130);
    ctx.lineTo(218, 130);
    ctx.moveTo(38, 382);
    ctx.lineTo(218, 382);
    ctx.stroke();

    // Subtle lotus ring at mat center
    ctx.beginPath();
    ctx.arc(128, 256, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 256, 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function gauss(val: number, center: number, width: number): number {
  const d = (val - center) / width;
  return Math.exp(-d * d);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface SkinnedRingSpec {
  y: number;
  rx: number;
  rz: number;
  cx?: number;
  cz?: number;
  matIdx?: number;
  frontChestPush?: number;
  vOverride?: number;
}

interface SkinnedHinge {
  axis: 'y' | 'xOutward';
  center: number;
  radius: number;
}

function sampleRingSection(
  controls: Array<Omit<SkinnedRingSpec, 'matIdx'>>,
  matIdx: number,
  stepsPerSeg = 3,
  vMin = 0,
  vMax = 1
): SkinnedRingSpec[] {
  if (controls.length < 2) {
    return controls.map(c => ({ ...c, matIdx, vOverride: vMin }));
  }
  const ptsY = controls.map((c, idx) => new THREE.Vector2(idx / (controls.length - 1), c.y));
  const ptsRx = controls.map((c, idx) => new THREE.Vector2(idx / (controls.length - 1), c.rx));
  const ptsRz = controls.map((c, idx) => new THREE.Vector2(idx / (controls.length - 1), c.rz));
  const ptsCx = controls.map((c, idx) => new THREE.Vector2(idx / (controls.length - 1), c.cx ?? 0));
  const ptsCz = controls.map((c, idx) => new THREE.Vector2(idx / (controls.length - 1), c.cz ?? 0));
  const ptsPush = controls.map((c, idx) => new THREE.Vector2(idx / (controls.length - 1), c.frontChestPush ?? 0));

  const sY = new THREE.SplineCurve(ptsY);
  const sRx = new THREE.SplineCurve(ptsRx);
  const sRz = new THREE.SplineCurve(ptsRz);
  const sCx = new THREE.SplineCurve(ptsCx);
  const sCz = new THREE.SplineCurve(ptsCz);
  const sPush = new THREE.SplineCurve(ptsPush);

  const count = Math.max(4, (controls.length - 1) * stepsPerSeg);
  const out: SkinnedRingSpec[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    out.push({
      y: sY.getPoint(t).y,
      rx: Math.max(0.004, sRx.getPoint(t).y),
      rz: Math.max(0.004, sRz.getPoint(t).y),
      cx: sCx.getPoint(t).y,
      cz: sCz.getPoint(t).y,
      frontChestPush: sPush.getPoint(t).y,
      matIdx,
      vOverride: vMin + t * (vMax - vMin),
    });
  }
  return out;
}

/**
 * Builds a single continuous multi-bone BufferGeometry for seamless SkinnedMesh deformation.
 * Vertices lie in rest pose relative to pelvis rootBone (0,0,0), eliminating joint seams/balls.
 */
function createSkinnedChainGeometry(
  rings: SkinnedRingSpec[],
  radialSegs: number,
  hinges: [SkinnedHinge, SkinnedHinge, SkinnedHinge],
  ascending: boolean
): THREE.BufferGeometry {
  const ringStride = radialSegs + 1;
  const vertCount = rings.length * ringStride;
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const skinIndices = new Uint16Array(vertCount * 4);
  const skinWeights = new Float32Array(vertCount * 4);

  const minY = rings[0].y;
  const maxY = rings[rings.length - 1].y;
  const spanY = Math.abs(maxY - minY) || 1;

  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    const cx = ring.cx ?? 0;
    const cz = ring.cz ?? 0;
    const push = ring.frontChestPush ?? 0;
    const defaultV = Math.abs(ring.y - minY) / spanY;
    const vCoord = ring.vOverride !== undefined ? ring.vOverride : defaultV;

    for (let s = 0; s <= radialSegs; s++) {
      const u = s / radialSegs;
      // theta = Math.PI at s=0 so UV seam stays behind back (-Z) and u=0.5 sits dead front (+Z)
      const theta = Math.PI + u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      let vx = cx + sinT * ring.rx;
      const vy = ring.y;
      let vz = cz + cosT * ring.rz;

      // Subtle bust / pectoral forward projection localized to front upper torso
      if (push > 0 && cosT > 0) {
        const dualMound = gauss(Math.abs(sinT), 0.40, 0.34);
        vz += push * cosT * (0.45 + 0.55 * dualMound);
        vx += Math.sign(sinT) * push * 0.10 * dualMound;
      }

      const idx = r * ringStride + s;
      positions[idx * 3] = vx;
      positions[idx * 3 + 1] = vy;
      positions[idx * 3 + 2] = vz;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = vCoord;

      // Compute smooth bone weight blending across 4 consecutive bones
      const evalHinge = (h: SkinnedHinge): number => {
        if (h.axis === 'xOutward') {
          return smoothstep(h.center - h.radius, h.center + h.radius, Math.abs(vx));
        }
        return ascending
          ? smoothstep(h.center - h.radius, h.center + h.radius, vy)
          : smoothstep(h.center + h.radius, h.center - h.radius, vy);
      };

      const t0 = evalHinge(hinges[0]);
      const t1 = evalHinge(hinges[1]);
      const t2 = evalHinge(hinges[2]);

      let w0 = 1 - t0;
      let w1 = t0 * (1 - t1);
      let w2 = t1 * (1 - t2);
      let w3 = t2;
      const sum = w0 + w1 + w2 + w3 || 1;
      w0 /= sum;
      w1 /= sum;
      w2 /= sum;
      w3 /= sum;

      skinIndices[idx * 4] = 0;
      skinIndices[idx * 4 + 1] = 1;
      skinIndices[idx * 4 + 2] = 2;
      skinIndices[idx * 4 + 3] = 3;

      skinWeights[idx * 4] = w0;
      skinWeights[idx * 4 + 1] = w1;
      skinWeights[idx * 4 + 2] = w2;
      skinWeights[idx * 4 + 3] = w3;
    }
  }

  const indices: number[] = [];
  const geo = new THREE.BufferGeometry();

  let currentMat = rings[0].matIdx ?? 0;
  let groupStart = 0;

  for (let r = 0; r < rings.length - 1; r++) {
    const bandMat = rings[r].matIdx ?? 0;
    if (bandMat !== currentMat) {
      const count = indices.length - groupStart;
      if (count > 0) geo.addGroup(groupStart, count, currentMat);
      groupStart = indices.length;
      currentMat = bandMat;
    }

    for (let s = 0; s < radialSegs; s++) {
      const a = r * ringStride + s;
      const b = a + 1;
      const c = (r + 1) * ringStride + s;
      const d = c + 1;
      if (ascending) {
        indices.push(a, b, d, a, d, c);
      } else {
        indices.push(a, c, d, a, d, b);
      }
    }
  }

  const finalCount = indices.length - groupStart;
  if (finalCount > 0) {
    geo.addGroup(groupStart, finalCount, currentMat);
  }

  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.computeVertexNormals();
  return geo;
}

const FACE_AZ_LIMIT = 1.15; // ±66° front face occupies 84% of canvas width for sharp facial features

function azToFaceU(az: number): number {
  if (Math.abs(az) <= FACE_AZ_LIMIT) {
    return 0.5 + (az / FACE_AZ_LIMIT) * 0.42;
  }
  if (az > FACE_AZ_LIMIT) {
    return 0.92 + ((az - FACE_AZ_LIMIT) / (Math.PI - FACE_AZ_LIMIT)) * 0.08;
  }
  return 0.08 * ((az + Math.PI) / (Math.PI - FACE_AZ_LIMIT));
}

function createSculptedHeadGeometry(isMale: boolean): THREE.BufferGeometry {
  // phiStart = -Math.PI/2 keeps u=0/1 seam at back (-Z) and u=0.5 dead-center at front (+Z)
  const geo = new THREE.SphereGeometry(1, 76, 60, -Math.PI / 2, Math.PI * 2, 0, Math.PI);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;

  const rx = isMale ? 0.088 : 0.084;
  const ry = isMale ? 0.116 : 0.112;
  const rz = isMale ? 0.100 : 0.096;

  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);
    const origU = uv.getX(i);

    let mappedU = origU;
    if (nz < -0.999 && Math.abs(nx) < 0.01) {
      mappedU = origU < 0.5 ? 0 : 1;
    } else {
      mappedU = azToFaceU(Math.atan2(nx, nz));
    }
    const mappedV = 1 - Math.acos(Math.max(-1, Math.min(1, ny))) / Math.PI;
    uv.setXY(i, mappedU, mappedV);

    const frontMask = smoothstep(-0.12, 0.35, nz);
    const absX = Math.abs(nx);

    // Taper lower jaw into a natural balanced oval chin without pinching
    const lowerFactor = smoothstep(0.08, -0.95, ny);
    const jawFront = smoothstep(-0.25, 0.65, nz);
    const xTaper = 1 - (isMale ? 0.17 : 0.24) * lowerFactor * jawFront;
    const templePinch = 1 - 0.035 * gauss(absX, 0.60, 0.20) * gauss(ny, 0.30, 0.20) * frontMask;
    const craniumBack = 1 + 0.04 * gauss(ny, 0.12, 0.42) * smoothstep(0.1, -0.7, nz);

    let x = nx * rx * xTaper * templePinch;
    let y = ny * ry + 0.088;
    let z = nz * rz * craniumBack + 0.008;

    // Proportional brow ridge & sculpted orbital eye sockets
    z += (isMale ? 0.0062 : 0.0038) * gauss(absX, 0.27, 0.26) * gauss(ny, 0.23, 0.085) * frontMask;
    z -= 0.0102 * gauss(absX, 0.31, 0.15) * gauss(ny, 0.085, 0.095) * frontMask;
    z += 0.0050 * gauss(absX, 0.31, 0.085) * gauss(ny, 0.080, 0.050) * frontMask;

    // Cheekbones & soft cheek curve
    z += 0.0066 * gauss(absX, 0.44, 0.20) * gauss(ny, -0.06, 0.15) * frontMask;
    x += Math.sign(nx) * 0.0034 * gauss(absX, 0.48, 0.18) * gauss(ny, -0.04, 0.14) * frontMask;

    // Continuous sculpted nasal bridge, tip & delicate nostrils
    z +=
      (isMale ? 0.0165 : 0.0138) *
      gauss(nx, 0, 0.092) *
      smoothstep(0.24, 0.06, ny) *
      smoothstep(-0.21, -0.03, ny) *
      frontMask;
    z += (isMale ? 0.0110 : 0.0092) * gauss(nx, 0, 0.082) * gauss(ny, -0.12, 0.068) * frontMask;
    z += 0.0044 * gauss(absX, 0.100, 0.056) * gauss(ny, -0.155, 0.044) * frontMask;

    // Sculpted upper/lower lips & chin prominence
    z += 0.0072 * gauss(nx, 0, 0.165) * gauss(ny, -0.315, 0.044) * frontMask;
    z += 0.0068 * gauss(nx, 0, 0.145) * gauss(ny, -0.415, 0.046) * frontMask;
    z -= 0.0034 * gauss(nx, 0, 0.165) * gauss(ny, -0.365, 0.018) * frontMask;
    z += (isMale ? 0.0108 : 0.0085) * gauss(nx, 0, 0.23) * gauss(ny, -0.65, 0.16) * frontMask;

    pos.setXYZ(i, x, y, z);
  }

  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function spherePointToCanvasXY(nx: number, ny: number, nz: number, size: number): [number, number] {
  const len = Math.hypot(nx, ny, nz) || 1;
  const ux = nx / len;
  const uy = Math.max(-1, Math.min(1, ny / len));
  const uz = nz / len;
  const px = azToFaceU(Math.atan2(ux, uz)) * size;
  const py = (Math.acos(uy) / Math.PI) * size;
  return [px, py];
}

function createHumanFaceTexture(isMale: boolean): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich natural Indian warm wheatish-bronze skin base
    ctx.fillStyle = isMale ? '#bf7e54' : '#cd8e64';
    ctx.fillRect(0, 0, size, size);

    // Soft planar warmth & jawline shading
    const [cxFace, cyFace] = spherePointToCanvasXY(0, 0.04, 1, size);
    const faceWarmth = ctx.createRadialGradient(cxFace, cyFace, 36, cxFace, cyFace, 360);
    faceWarmth.addColorStop(0, isMale ? 'rgba(226, 166, 122, 0.44)' : 'rgba(240, 185, 146, 0.46)');
    faceWarmth.addColorStop(0.58, 'rgba(196, 130, 88, 0.14)');
    faceWarmth.addColorStop(1, 'rgba(116, 62, 36, 0.22)');
    ctx.fillStyle = faceWarmth;
    ctx.fillRect(0, 0, size, size);

    // Sculpted nose bridge highlight & soft side-nose contour
    const [nbx, nbyTop] = spherePointToCanvasXY(0, 0.14, 0.99, size);
    const [, nbyBot] = spherePointToCanvasXY(0, -0.13, 0.99, size);
    const noseBridge = ctx.createLinearGradient(nbx - 32, nbyTop, nbx + 32, nbyTop);
    noseBridge.addColorStop(0, 'rgba(112, 58, 34, 0.26)');
    noseBridge.addColorStop(0.5, 'rgba(250, 210, 178, 0.46)');
    noseBridge.addColorStop(1, 'rgba(112, 58, 34, 0.26)');
    ctx.fillStyle = noseBridge;
    ctx.beginPath();
    ctx.ellipse(nbx, (nbyTop + nbyBot) * 0.5, 28, (nbyBot - nbyTop) * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gentle cheek blush warmth & orbital depth
    [-1, 1].forEach(side => {
      const [bx, by] = spherePointToCanvasXY(side * 0.44, -0.10, 0.89, size);
      const blush = ctx.createRadialGradient(bx, by, 8, bx, by, 92);
      blush.addColorStop(0, isMale ? 'rgba(176, 86, 64, 0.20)' : 'rgba(202, 86, 78, 0.32)');
      blush.addColorStop(1, 'rgba(202, 86, 78, 0)');
      ctx.fillStyle = blush;
      ctx.beginPath();
      ctx.arc(bx, by, 92, 0, Math.PI * 2);
      ctx.fill();

      const [ex, ey] = spherePointToCanvasXY(side * 0.305, 0.085, 0.95, size);
      const socketShade = ctx.createRadialGradient(ex, ey, 16, ex, ey, 72);
      socketShade.addColorStop(0, 'rgba(108, 56, 34, 0.34)');
      socketShade.addColorStop(1, 'rgba(108, 56, 34, 0)');
      ctx.fillStyle = socketShade;
      ctx.beginPath();
      ctx.arc(ex, ey, 72, 0, Math.PI * 2);
      ctx.fill();
    });

    // Under-nose shadow & delicate nostrils
    const [ntx, nty] = spherePointToCanvasXY(0, -0.125, 0.992, size);
    const underNose = ctx.createRadialGradient(ntx, nty + 22, 6, ntx, nty + 22, 38);
    underNose.addColorStop(0, 'rgba(92, 44, 24, 0.42)');
    underNose.addColorStop(1, 'rgba(92, 44, 24, 0)');
    ctx.fillStyle = underNose;
    ctx.beginPath();
    ctx.arc(ntx, nty + 22, 38, 0, Math.PI * 2);
    ctx.fill();

    [-1, 1].forEach(side => {
      const [nsx, nsy] = spherePointToCanvasXY(side * 0.092, -0.165, 0.98, size);
      ctx.fillStyle = 'rgba(78, 36, 20, 0.62)';
      ctx.beginPath();
      ctx.ellipse(nsx, nsy, 10.5, 5.8, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
    });

    // Natural center-parted Female / Male hairline on upper forehead & temples so forehead is 1/3 face height
    const [hlCenterX, hlCenterY] = spherePointToCanvasXY(0, isMale ? 0.39 : 0.42, 0.91, size);
    ctx.fillStyle = '#18110e';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size, 0);
    const [hlRightEarX, hlRightEarY] = spherePointToCanvasXY(0.82, 0.02, 0.56, size);
    const [hlRightTempleX, hlRightTempleY] = spherePointToCanvasXY(0.46, 0.36, 0.81, size);
    const [hlLeftTempleX, hlLeftTempleY] = spherePointToCanvasXY(-0.46, 0.36, 0.81, size);
    const [hlLeftEarX, hlLeftEarY] = spherePointToCanvasXY(-0.82, 0.02, 0.56, size);

    ctx.lineTo(size, hlRightEarY + 45);
    ctx.lineTo(hlRightEarX + 35, hlRightEarY + 38);
    ctx.quadraticCurveTo(hlRightTempleX + 20, hlRightTempleY - 8, hlCenterX, hlCenterY + (isMale ? 0 : 10));
    ctx.quadraticCurveTo(hlLeftTempleX - 20, hlLeftTempleY - 8, hlLeftEarX - 35, hlLeftEarY + 38);
    ctx.lineTo(0, hlLeftEarY + 45);
    ctx.closePath();
    ctx.fill();

    // Soft feathered hairline transition over brow edge
    const hlGrad = ctx.createLinearGradient(0, hlCenterY - 26, 0, hlCenterY + 24);
    hlGrad.addColorStop(0, 'rgba(24, 17, 14, 0.90)');
    hlGrad.addColorStop(0.55, 'rgba(34, 22, 16, 0.32)');
    hlGrad.addColorStop(1, 'rgba(34, 22, 16, 0)');
    ctx.fillStyle = hlGrad;
    ctx.fillRect(0, hlCenterY - 26, size, 52);

    // Expressive sculpted eyebrows
    [-1, 1].forEach(side => {
      const [bxIn, byIn] = spherePointToCanvasXY(side * 0.12, 0.215, 0.968, size);
      const [bxMid, byMid] = spherePointToCanvasXY(side * 0.295, 0.260, 0.918, size);
      const [bxOut, byOut] = spherePointToCanvasXY(side * 0.465, 0.205, 0.86, size);
      ctx.strokeStyle = '#180f0b';
      ctx.lineCap = 'round';
      ctx.lineWidth = isMale ? 15.5 : 13.0;
      ctx.beginPath();
      ctx.moveTo(bxIn, byIn);
      ctx.quadraticCurveTo(bxMid, byMid - 10, bxOut, byOut);
      ctx.stroke();

      ctx.lineWidth = isMale ? 8.5 : 6.8;
      ctx.beginPath();
      ctx.moveTo(bxMid, byMid - 4);
      ctx.quadraticCurveTo((bxMid + bxOut) * 0.5, byMid - 4, bxOut + side * 8, byOut + 4);
      ctx.stroke();
    });

    // Eyes (Female: serene meditative closed eyelids with sweeping lashes; Male: refined expressive almond eyes)
    [-1, 1].forEach(side => {
      const [ex, ey] = spherePointToCanvasXY(side * 0.30, 0.085, 0.95, size);
      const eyeW = isMale ? 58 : 52;
      const eyeH = isMale ? 26 : 14;

      if (!isMale) {
        // Warm soft terracotta-peach upper eyelid wash
        ctx.fillStyle = 'rgba(156, 86, 58, 0.36)';
        ctx.beginPath();
        ctx.ellipse(ex, ey - 8, eyeW * 1.02, 24, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp graceful closed lash line
        ctx.strokeStyle = '#140c08';
        ctx.lineWidth = 10.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - eyeW, ey - 2);
        ctx.quadraticCurveTo(ex, ey + 24, ex + eyeW, ey - 2);
        ctx.stroke();

        // Subtle delicate outer lashes
        ctx.lineWidth = 5.4;
        for (let l = 1; l <= 4; l++) {
          const lx = ex + side * (eyeW * (0.36 + l * 0.15));
          const ly = ey + 10 - l * 2.8;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + side * 15, ly + 7);
          ctx.stroke();
        }
      } else {
        // Soft upper eyelid crease & warm shadow
        ctx.strokeStyle = 'rgba(84, 42, 24, 0.72)';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(ex - eyeW, ey - 10);
        ctx.quadraticCurveTo(ex, ey - 38, ex + eyeW, ey - 10);
        ctx.stroke();

        // Almond sclera (natural warm ivory)
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ex - eyeW, ey);
        ctx.quadraticCurveTo(ex, ey - eyeH * 1.44, ex + eyeW, ey);
        ctx.quadraticCurveTo(ex, ey + eyeH * 1.12, ex - eyeW, ey);
        ctx.closePath();
        ctx.fillStyle = '#f5eee4';
        ctx.fill();
        ctx.clip();

        // Rich dark-brown iris + pupil + natural corneal catchlight
        ctx.fillStyle = '#2d180e';
        ctx.beginPath();
        ctx.arc(ex, ey, 23.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0d0704';
        ctx.beginPath();
        ctx.arc(ex, ey, 11.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 252, 245, 0.94)';
        ctx.beginPath();
        ctx.arc(ex - 6.5, ey - 7.5, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Crisp natural upper lash arch & subtle lower rim
        ctx.strokeStyle = '#140c08';
        ctx.lineWidth = 9.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - eyeW, ey);
        ctx.quadraticCurveTo(ex, ey - eyeH * 1.44, ex + eyeW, ey);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(42, 24, 16, 0.66)';
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(ex - eyeW * 0.86, ey + 2.5);
        ctx.quadraticCurveTo(ex, ey + eyeH * 1.10, ex + eyeW * 0.86, ey + 2.5);
        ctx.stroke();
      }
    });

    // Natural sculpted lips & gentle calm smile
    const [mx, my] = spherePointToCanvasXY(0, -0.365, 0.93, size);
    ctx.fillStyle = isMale ? '#95463b' : '#b43a34';
    ctx.beginPath();
    ctx.moveTo(mx - 60, my);
    ctx.quadraticCurveTo(mx - 22, my - 19, mx, my - 10);
    ctx.quadraticCurveTo(mx + 22, my - 19, mx + 60, my);
    ctx.quadraticCurveTo(mx, my + 4, mx - 60, my);
    ctx.fill();

    ctx.fillStyle = isMale ? '#ab5a4c' : '#cb5047';
    ctx.beginPath();
    ctx.moveTo(mx - 54, my + 1);
    ctx.quadraticCurveTo(mx, my + 30, mx + 54, my + 1);
    ctx.quadraticCurveTo(mx, my + 5, mx - 54, my + 1);
    ctx.fill();

    ctx.strokeStyle = 'rgba(72, 24, 18, 0.86)';
    ctx.lineWidth = 5.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx - 60, my - 1);
    ctx.quadraticCurveTo(mx, my + 6, mx + 60, my - 1);
    ctx.stroke();

    const underLip = ctx.createRadialGradient(mx, my + 36, 6, mx, my + 36, 44);
    underLip.addColorStop(0, 'rgba(92, 44, 24, 0.32)');
    underLip.addColorStop(1, 'rgba(92, 44, 24, 0)');
    ctx.fillStyle = underLip;
    ctx.beginPath();
    ctx.arc(mx, my + 36, 44, 0, Math.PI * 2);
    ctx.fill();

    if (!isMale) {
      // Delicate Crimson Teardrop Bindi between brows & hairline
      const [bx, by] = spherePointToCanvasXY(0, 0.25, 0.968, size);
      ctx.fillStyle = '#9f1219';
      ctx.beginPath();
      ctx.ellipse(bx, by, 12.0, 16.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 224, 150, 0.72)';
      ctx.beginPath();
      ctx.arc(bx - 2.8, by - 4.8, 3.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Bold, crisp Rajasthani upward-curled handlebar moustache
      const [msX, msY] = spherePointToCanvasXY(0, -0.24, 0.97, size);
      [-1, 1].forEach(side => {
        ctx.fillStyle = '#140d0a';
        ctx.beginPath();
        ctx.moveTo(msX, msY - 6);
        ctx.quadraticCurveTo(msX + side * 46, msY - 3, msX + side * 84, msY + 17);
        ctx.quadraticCurveTo(msX + side * 120, msY + 26, msX + side * 132, msY - 22);
        ctx.quadraticCurveTo(msX + side * 114, msY + 12, msX + side * 80, msY + 4);
        ctx.quadraticCurveTo(msX + side * 40, msY - 14, msX, msY - 12);
        ctx.closePath();
        ctx.fill();
      });
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sleek cranial hair shell hugging the skull naturally behind a center-parted hairline
 * (no bulky spheres or thick protruding side tubes).
 */
function createFemaleHairShellGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 48, 36);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);
    const absX = Math.abs(nx);

    // Center V-parted front cutoff height: stays high at center part (ny ~ 0.43), drops gently down temples (ny ~ 0.08)
    const frontFaceMask = smoothstep(-0.15, 0.85, nz);
    const templeDrop = 0.43 - 0.35 * smoothstep(0.05, 0.65, absX);
    let clampedNy = ny;
    if (nz > -0.15) {
      const minFrontNy = -0.30 + (templeDrop + 0.30) * frontFaceMask;
      clampedNy = Math.max(ny, minFrontNy);
    }

    // Back/nape flare stays smooth behind the ears
    const backVolume = 1 + 0.06 * smoothstep(0.0, -0.8, nz) * (1 - Math.abs(clampedNy) * 0.5);
    const centerPartGroove = 1 - 0.032 * gauss(nx, 0, 0.09) * smoothstep(0.35, 0.95, clampedNy);
    const crownVolume = 1 + 0.045 * gauss(clampedNy, 0.62, 0.30) * (1 - gauss(nx, 0, 0.14) * 0.5);

    const x = nx * 0.091 * backVolume * crownVolume;
    const y = clampedNy * 0.118 * crownVolume + 0.090;
    const z = nz * 0.103 * backVolume * centerPartGroove + 0.005;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Flowing wavy back hair drape hugging behind shoulders (Screenshot 1 silhouette).
 */
function createFemaleBackHairDrapeGeometry(): THREE.BufferGeometry {
  const rows = 20;
  const radialSegs = 24;
  const stride = radialSegs + 1;
  const positions = new Float32Array((rows + 1) * stride * 3);

  for (let r = 0; r <= rows; r++) {
    const t = r / rows; // 0 = nape crown (y=+0.132), 1 = soft tapered tips behind shoulders (y=-0.178)
    const y = 0.132 - t * 0.31;
    // Graceful slender taper behind back without outward wing flaring in forward folds
    const halfWidth = 0.068 + Math.sin(t * Math.PI * 0.85) * 0.024 + Math.sin(t * Math.PI * 3.0) * 0.005;
    const halfDepth = 0.032 * (1 - 0.45 * t);
    const centerZ = -0.068 - Math.sin(t * Math.PI * 0.72) * 0.030 - Math.cos(t * Math.PI * 2.4) * 0.004;

    for (let s = 0; s <= radialSegs; s++) {
      const u = s / radialSegs;
      const theta = u * Math.PI * 2;
      const sx = Math.cos(theta);
      const sz = Math.sin(theta);

      const wave = 1 + 0.06 * Math.sin(theta * 5 + t * 4.5);
      const vx = sx * halfWidth;
      const vz = centerZ + sz * halfDepth * wave;

      const idx = r * stride + s;
      positions[idx * 3] = vx;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = vz;
    }
  }

  const indices: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Watertight anatomical bare human foot lofted from ankle cuff through heel,
 * medial arch, dorsal instep, and subtly contoured five-toe forefoot.
 * Bottom sole sits strictly flush at soleOffsetY (-0.056) matching RIG_DIMENSIONS.
 */
function createSculptedFootGeometry(side: -1 | 1, soleOffsetY: number): THREE.BufferGeometry {
  // Medial big-toe side points toward body center (0): -side
  const medialSign = -side;
  const zSlices = [
    -0.040, -0.032, -0.018, 0.0, 0.022, 0.048, 0.074, 0.100, 0.122, 0.140, 0.154, 0.165, 0.172,
  ];
  const radialSegs = 22;
  const stride = radialSegs + 1;
  const positions = new Float32Array(zSlices.length * stride * 3);

  for (let i = 0; i < zSlices.length; i++) {
    const zBase = zSlices[i];
    const t = i / (zSlices.length - 1); // 0=heel back, 1=toe tip

    // Width profile across foot length
    let halfW = 0.030;
    if (zBase < -0.015) halfW = 0.024 + 0.006 * smoothstep(-0.040, -0.015, zBase);
    else if (zBase < 0.045) halfW = 0.030 - 0.002 * Math.sin(smoothstep(-0.015, 0.045, zBase) * Math.PI);
    else if (zBase < 0.125) halfW = 0.030 + 0.009 * smoothstep(0.045, 0.120, zBase);
    else halfW = 0.039 * (1 - 0.58 * smoothstep(0.125, 0.172, zBase));

    // Sole Y: flat at soleOffsetY under heel & ball/toes, subtle 4mm arch lift mid-foot
    const archFactor = gauss(zBase, 0.058, 0.028);
    const yBot = soleOffsetY + 0.004 * archFactor;

    // Dorsal top Y: meets ankle cleanly around z=0, slopes cleanly down instep to forefoot & toes
    let yTop = -0.010;
    if (zBase < -0.010) {
      yTop = 0.004 * (1 - smoothstep(-0.010, -0.040, zBase)) - 0.030 * smoothstep(-0.010, -0.040, zBase);
    } else if (zBase < 0.028) {
      yTop = 0.012 - 0.012 * smoothstep(0.0, 0.028, zBase);
    } else if (zBase < 0.115) {
      yTop = 0.0 - 0.028 * smoothstep(0.028, 0.115, zBase);
    } else {
      yTop = -0.028 - 0.014 * smoothstep(0.115, 0.172, zBase);
    }

    const yMid = (yTop + yBot) * 0.5;
    const halfH = Math.max(0.004, (yTop - yBot) * 0.5);

    for (let s = 0; s <= radialSegs; s++) {
      const ang = (s / radialSegs) * Math.PI * 2;
      const sinA = Math.sin(ang); // +1 dorsal top, -1 plantar sole
      const cosA = Math.cos(ang); // X direction

      // Flat sole contact below yMid; nicely rounded arch above yMid
      let localY = sinA < 0 ? Math.max(-halfH, sinA * halfH * 1.15) : sinA * halfH;
      // Subtle big-toe medial ridge height
      if (t > 0.72 && sinA > 0) {
        const toePos = (cosA * medialSign + 1) * 0.5; // 1 = big toe, 0 = pinky toe
        localY += 0.0022 * Math.cos(toePos * Math.PI * 4) * smoothstep(0.72, 0.92, t);
      }

      // Asymmetric toe-box length: medial big toe extends further forward than lateral pinky toe
      let zPos = zBase;
      if (zBase > 0.125) {
        const isMedial = cosA * medialSign; // +1 medial big toe, -1 lateral pinky
        const taperShift = (isMedial - 0.25) * 0.012 * smoothstep(0.125, 0.172, zBase);
        zPos = Math.min(0.174, zBase + taperShift);
      }

      // Slight medial inward shift along arch
      const medialShiftX = medialSign * (0.003 * smoothstep(0.05, 0.15, zBase));
      const xPos = medialShiftX + cosA * halfW * (sinA < 0 ? 0.92 : 1.0);
      const finalY = Math.max(soleOffsetY, yMid + localY);

      const idx = i * stride + s;
      positions[idx * 3] = xPos;
      positions[idx * 3 + 1] = finalY;
      positions[idx * 3 + 2] = zPos;
    }
  }

  const indices: number[] = [];
  for (let i = 0; i < zSlices.length - 1; i++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = i * stride + s;
      const b = a + 1;
      const c = (i + 1) * stride + s;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }

  // Cap heel back and toe tip cleanly
  const heelCenterIdx = positions.length / 3;
  const toeCenterIdx = heelCenterIdx + 1;
  const extendedPos = new Float32Array(positions.length + 6);
  extendedPos.set(positions);
  extendedPos[heelCenterIdx * 3] = 0;
  extendedPos[heelCenterIdx * 3 + 1] = soleOffsetY + 0.022;
  extendedPos[heelCenterIdx * 3 + 2] = -0.044;

  const lastRowStart = (zSlices.length - 1) * stride;
  extendedPos[toeCenterIdx * 3] = medialSign * 0.004;
  extendedPos[toeCenterIdx * 3 + 1] = soleOffsetY + 0.009;
  extendedPos[toeCenterIdx * 3 + 2] = 0.175;

  for (let s = 0; s < radialSegs; s++) {
    indices.push(heelCenterIdx, s + 1, s);
    indices.push(toeCenterIdx, lastRowStart + s, lastRowStart + s + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.BufferAttribute(extendedPos, 3));
  geo.computeVertexNormals();
  return geo;
}

function createMaleTorsoTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c88c61';
    ctx.fillRect(0, 0, size, size);

    const center = size * 0.5;
    const sternum = ctx.createLinearGradient(center - 16, 0, center + 16, 0);
    sternum.addColorStop(0, 'rgba(130, 78, 48, 0)');
    sternum.addColorStop(0.5, 'rgba(130, 78, 48, 0.16)');
    sternum.addColorStop(1, 'rgba(130, 78, 48, 0)');
    ctx.fillStyle = sternum;
    ctx.fillRect(center - 16, 36, 32, 175);

    [-1, 1].forEach(side => {
      const px = center + side * 28;
      const py = 92;
      const pecShade = ctx.createRadialGradient(px, py + 8, 4, px, py, 24);
      pecShade.addColorStop(0, 'rgba(222, 166, 124, 0.22)');
      pecShade.addColorStop(0.75, 'rgba(148, 92, 58, 0.14)');
      pecShade.addColorStop(1, 'rgba(148, 92, 58, 0)');
      ctx.fillStyle = pecShade;
      ctx.beginPath();
      ctx.arc(px, py, 24, 0, Math.PI * 2);
      ctx.fill();
    });

    const navel = ctx.createRadialGradient(center, 206, 0.5, center, 206, 5.5);
    navel.addColorStop(0, 'rgba(116, 67, 42, 0.34)');
    navel.addColorStop(1, 'rgba(116, 67, 42, 0)');
    ctx.fillStyle = navel;
    ctx.beginPath();
    ctx.arc(center, 206, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSaffronDhotiTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f5be1e';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(255, 244, 180, 0.14)';
    for (let y = 0; y < 256; y += 4) {
      ctx.fillRect(0, y, 256, 1);
    }
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const cx = col * 32 + (row % 2 === 0 ? 16 : 0);
        const cy = row * 32 + 16;
        ctx.fillStyle = '#26336b';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 3, 2.1, 4.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx - 3.6, cy - 1, 1.7, 3.6, -0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx + 3.6, cy - 1, 1.7, 3.6, 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(cx, cy + 3, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createKurtiTrimTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#28356b';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(224, 179, 84, 0.24)';
    for (let y = 12; y < 244; y += 22) {
      for (let x = 12; x < 244; x += 22) {
        ctx.beginPath();
        ctx.arc(x + ((y / 22) % 2) * 10, y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#d49e3a';
    ctx.fillRect(0, 224, 256, 5);
    ctx.fillRect(0, 244, 256, 6);
    ctx.fillStyle = '#f2cc73';
    for (let x = 0; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x + 8, 231);
      ctx.lineTo(x + 14, 237);
      ctx.lineTo(x + 8, 243);
      ctx.lineTo(x + 2, 237);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createSkinMicroBumpTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    // Deterministic fine dermal micro-texture without external network assets
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 1600; i++) {
      const x = Math.floor(rand() * size);
      const y = Math.floor(rand() * size);
      const shade = rand() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.11)';
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }
  // Linear grayscale data map (do NOT set SRGBColorSpace)
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createFabricWeaveBumpTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#7e7e7e';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.14)';
      ctx.fillRect(0, y, size, 1);
    }
    for (let x = 0; x < size; x += 2) {
      ctx.fillStyle = x % 4 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
      ctx.fillRect(x, 0, 1, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

export const Yoga3DViewer: React.FC<Yoga3DViewerProps> = ({
  pose,
  modelGender,
  onModelGenderChange,
  isPlaying,
  onTogglePlay,
  onRestartPose,
  onNextPose,
  poseTimeRemaining,
  currentLanguage = 'en',
  isDarkMode = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isChakrasVisible, setIsChakrasVisible] = useState(false);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [cameraView, setCameraView] = useState<'perspective' | 'front' | 'side' | 'top'>('perspective');
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathProgress, setBreathProgress] = useState(0);
  const [outfitColor, setOutfitColor] = useState<'classic' | 'brown' | 'ivory' | 'indigo'>('classic');
  const [isSceneLoading, setIsSceneLoading] = useState(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [customModelName, setCustomModelName] = useState<string | null>(null);
  const [customModelError, setCustomModelError] = useState<string | null>(null);

  const targetPoseRef = useRef<YogaPose>(pose);
  const genderRef = useRef<ModelGender>(modelGender);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const chakrasVisibleRef = useRef<boolean>(isChakrasVisible);
  const autoRotateRef = useRef<boolean>(isAutoRotating);
  const outfitColorRef = useRef(outfitColor);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadCustomGlbRef = useRef<((file: File) => void) | null>(null);
  const clearCustomGlbRef = useRef<(() => void) | null>(null);

  const fKurtiMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const fKurtiSolidMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const fPantsMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const mDhotiMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const genderGroupsRef = useRef<{ female: THREE.Object3D[]; male: THREE.Object3D[] }>({
    female: [],
    male: [],
  });
  const cameraSyncRef = useRef<((theta: number, phi: number, radius: number) => void) | null>(null);
  const cameraZoomRef = useRef<((deltaRadius: number) => void) | null>(null);

  useEffect(() => {
    targetPoseRef.current = pose;
  }, [pose]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    genderRef.current = modelGender;
    if (customModelName) return;
    const { female, male } = genderGroupsRef.current;
    female.forEach(obj => {
      obj.visible = modelGender === 'female';
    });
    male.forEach(obj => {
      obj.visible = modelGender === 'male';
    });
  }, [modelGender, customModelName]);

  useEffect(() => {
    chakrasVisibleRef.current = isChakrasVisible;
  }, [isChakrasVisible]);

  useEffect(() => {
    autoRotateRef.current = isAutoRotating;
  }, [isAutoRotating]);

  useEffect(() => {
    outfitColorRef.current = outfitColor;
    const paletteMap: Record<
      typeof outfitColor,
      { fTunic: number; fSolid: number; fPants: number; mDhoti: number }
    > = {
      classic: { fTunic: 0xffffff, fSolid: 0x28356b, fPants: 0xa11b1e, mDhoti: 0xffffff },
      brown: { fTunic: 0xd99b72, fSolid: 0x7c4a2d, fPants: 0x26336b, mDhoti: 0xe38b38 },
      ivory: { fTunic: 0xfff8eb, fSolid: 0xdfd3be, fPants: 0x6f3c26, mDhoti: 0xf6eedb },
      indigo: { fTunic: 0x9ab3d5, fSolid: 0x27476e, fPants: 0x9b2c2c, mDhoti: 0xe8b44c },
    };
    const next = paletteMap[outfitColor];
    fKurtiMaterialsRef.current.forEach(m => m.color.setHex(next.fTunic));
    fKurtiSolidMaterialsRef.current.forEach(m => m.color.setHex(next.fSolid));
    fPantsMaterialsRef.current.forEach(m => m.color.setHex(next.fPants));
    mDhotiMaterialsRef.current.forEach(m => m.color.setHex(next.mDhoti));
  }, [outfitColor]);

  // Breathing pacing timer
  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) % 8000;
      if (elapsed < 3500) {
        setBreathPhase('inhale');
        setBreathProgress(elapsed / 3500);
      } else if (elapsed < 4500) {
        setBreathPhase('hold');
        setBreathProgress(1);
      } else {
        setBreathPhase('exhale');
        setBreathProgress(1 - (elapsed - 4500) / 3500);
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  // Initialize Three.js Studio Scene with Real THREE.Bone + THREE.SkinnedMesh Rig
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setIsSceneLoading(true);
    setWebglError(null);

    const D = RIG_DIMENSIONS;
    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: isSoftwareGl ? 'default' : 'high-performance',
      });
    } catch {
      setIsSceneLoading(false);
      setWebglError('3D WebGL view is unavailable on this browser. Follow the step-by-step alignment guide beside this panel.');
      return;
    }

    const scene = new THREE.Scene();
    const bgColor = isDarkMode ? 0x0a0d18 : 0xf4ebd9;
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.FogExp2(bgColor, 0.032);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    container.replaceChildren(renderer.domElement);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglError('3D graphics context was paused by your device. Reloading or switching poses will restore it.');
    };
    const handleContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.48;

    const hemiLight = new THREE.HemisphereLight(
      isDarkMode ? 0xc7d2fe : 0xfff8eb,
      isDarkMode ? 0x121629 : 0xd6c7b4,
      0.88
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.45);
    keyLight.position.set(3.2, 5.2, 3.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.4;
      keyLight.shadow.camera.right = 2.4;
      keyLight.shadow.camera.top = 2.4;
      keyLight.shadow.camera.bottom = -2.4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfde68a, 0.52);
    rimLight.position.set(-3.4, 3.0, -3.0);
    scene.add(rimLight);

    // Floor & Deep Royal Indigo Indian Yoga Mat
    const gridHelper = new THREE.GridHelper(
      10,
      20,
      isDarkMode ? 0x283257 : 0xd9cbb8,
      isDarkMode ? 0x192038 : 0xe9dfd1
    );
    gridHelper.position.y = -0.001;
    scene.add(gridHelper);

    const floorGeo = new THREE.PlaneGeometry(14, 14);
    const floorMat = new THREE.ShadowMaterial({ opacity: isDarkMode ? 0.48 : 0.22 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    const matTex = createYogaMatTexture(isDarkMode);
    matTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const matGeo = new THREE.BoxGeometry(1.18, D.matTopY, 2.38);
    const matSideMaterial = new THREE.MeshStandardMaterial({
      color: isDarkMode ? 0x1b234a : 0x212b57,
      roughness: 0.9,
      metalness: 0.03,
    });
    const matTopMaterial = new THREE.MeshStandardMaterial({
      map: matTex,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02,
    });
    const mat = new THREE.Mesh(matGeo, [
      matSideMaterial,
      matSideMaterial,
      matTopMaterial,
      matSideMaterial,
      matSideMaterial,
      matSideMaterial,
    ]);
    mat.position.set(0, D.matTopY / 2, 0);
    mat.receiveShadow = !isSoftwareGl;
    scene.add(mat);

    const shadowTex = createContactShadowTexture();
    const contactShadowGeo = new THREE.CircleGeometry(0.46, 32);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, D.matTopY + 0.003, 0);
    scene.add(contactShadow);

    // Materials — Velvety skin shading + procedural pore/weave micro-relief + high-res UV face & torso maps
    const femaleFaceTex = createHumanFaceTexture(false);
    femaleFaceTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const maleFaceTex = createHumanFaceTexture(true);
    maleFaceTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const maleTorsoTex = createMaleTorsoTexture();
    maleTorsoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const skinBumpTex = createSkinMicroBumpTexture();
    const fabricBumpTex = createFabricWeaveBumpTexture();

    const femaleSkinMat = new THREE.MeshPhysicalMaterial({
      color: 0xcd8e64,
      bumpMap: skinBumpTex,
      bumpScale: 0.0016,
      roughness: 0.60,
      metalness: 0.01,
      clearcoat: 0.03,
      clearcoatRoughness: 0.85,
      sheen: 0.10,
      sheenRoughness: 0.82,
      sheenColor: new THREE.Color(0xffd7b8),
    });
    const femaleFaceMat = new THREE.MeshPhysicalMaterial({
      map: femaleFaceTex,
      bumpMap: skinBumpTex,
      bumpScale: 0.0014,
      color: 0xffffff,
      roughness: 0.60,
      metalness: 0.01,
      clearcoat: 0.03,
      clearcoatRoughness: 0.85,
      sheen: 0.10,
      sheenRoughness: 0.82,
      sheenColor: new THREE.Color(0xffdfc4),
    });
    const maleSkinMat = new THREE.MeshPhysicalMaterial({
      color: 0xbf7e54,
      bumpMap: skinBumpTex,
      bumpScale: 0.0018,
      roughness: 0.62,
      metalness: 0.01,
      clearcoat: 0.03,
      clearcoatRoughness: 0.85,
      sheen: 0.10,
      sheenRoughness: 0.84,
      sheenColor: new THREE.Color(0xf6c9a5),
    });
    const maleTorsoMat = new THREE.MeshPhysicalMaterial({
      map: maleTorsoTex,
      bumpMap: skinBumpTex,
      bumpScale: 0.0018,
      color: 0xffffff,
      roughness: 0.62,
      metalness: 0.01,
      clearcoat: 0.03,
      clearcoatRoughness: 0.85,
      sheen: 0.10,
      sheenRoughness: 0.84,
      sheenColor: new THREE.Color(0xf6c9a5),
    });
    const maleFaceMat = new THREE.MeshPhysicalMaterial({
      map: maleFaceTex,
      bumpMap: skinBumpTex,
      bumpScale: 0.0015,
      color: 0xffffff,
      roughness: 0.60,
      metalness: 0.01,
      clearcoat: 0.03,
      clearcoatRoughness: 0.85,
      sheen: 0.10,
      sheenRoughness: 0.82,
      sheenColor: new THREE.Color(0xf6c9a5),
    });
    const hairMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x18110e,
      roughness: 0.46,
      metalness: 0.04,
      sheen: 0.22,
      sheenRoughness: 0.48,
      sheenColor: new THREE.Color(0x473328),
      side: THREE.DoubleSide,
    });
    const scleraMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6efe6,
      roughness: 0.18,
      metalness: 0.0,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    });
    const irisMat = new THREE.MeshPhysicalMaterial({
      color: 0x2d180e,
      roughness: 0.15,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0b0604 });
    const lashBrowMat = new THREE.MeshStandardMaterial({
      color: 0x160e0a,
      roughness: 0.65,
      metalness: 0.02,
    });

    const kurtiTex = createKurtiTrimTexture();
    kurtiTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const saffronDhotiTex = createSaffronDhotiTexture();
    saffronDhotiTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const paletteMap: Record<
      typeof outfitColor,
      { fTunic: number; fSolid: number; fPants: number; mDhoti: number }
    > = {
      classic: { fTunic: 0xffffff, fSolid: 0x28356b, fPants: 0xa11b1e, mDhoti: 0xffffff },
      brown: { fTunic: 0xd99b72, fSolid: 0x7c4a2d, fPants: 0x26336b, mDhoti: 0xe38b38 },
      ivory: { fTunic: 0xfff8eb, fSolid: 0xdfd3be, fPants: 0x6f3c26, mDhoti: 0xf6eedb },
      indigo: { fTunic: 0x9ab3d5, fSolid: 0x27476e, fPants: 0x9b2c2c, mDhoti: 0xe8b44c },
    };
    const initPalette = paletteMap[outfitColorRef.current];

    const fKurtiMat = new THREE.MeshStandardMaterial({
      map: kurtiTex,
      bumpMap: fabricBumpTex,
      bumpScale: 0.0024,
      color: initPalette.fTunic,
      roughness: 0.76,
      metalness: 0.05,
    });
    const fKurtiSolidMat = new THREE.MeshStandardMaterial({
      bumpMap: fabricBumpTex,
      bumpScale: 0.0022,
      color: initPalette.fSolid,
      roughness: 0.76,
      metalness: 0.04,
    });
    const fCrimsonSilkMat = new THREE.MeshStandardMaterial({
      bumpMap: fabricBumpTex,
      bumpScale: 0.0018,
      color: initPalette.fPants,
      roughness: 0.66,
      metalness: 0.06,
    });
    const mSaffronDhotiMat = new THREE.MeshStandardMaterial({
      map: saffronDhotiTex,
      bumpMap: fabricBumpTex,
      bumpScale: 0.0024,
      color: initPalette.mDhoti,
      roughness: 0.72,
      metalness: 0.04,
    });
    fKurtiMaterialsRef.current = [fKurtiMat];
    fKurtiSolidMaterialsRef.current = [fKurtiSolidMat];
    fPantsMaterialsRef.current = [fCrimsonSilkMat];
    mDhotiMaterialsRef.current = [mSaffronDhotiMat];

    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xdca53a,
      roughness: 0.24,
      metalness: 0.78,
    });
    const emeraldGemMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.18,
      metalness: 0.22,
    });
    const sapphireGemMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.16,
      metalness: 0.28,
    });
    const pearlMat = new THREE.MeshStandardMaterial({
      color: 0xfaf7ef,
      roughness: 0.22,
      metalness: 0.08,
    });
    const pagriMat = new THREE.MeshStandardMaterial({
      bumpMap: fabricBumpTex,
      bumpScale: 0.0025,
      color: 0xd9488b,
      roughness: 0.70,
      metalness: 0.04,
    });
    const pagriShadowMat = new THREE.MeshStandardMaterial({
      bumpMap: fabricBumpTex,
      bumpScale: 0.0025,
      color: 0xb83270,
      roughness: 0.74,
      metalness: 0.04,
    });
    const plumeMat = new THREE.MeshStandardMaterial({
      color: 0xdca53a,
      roughness: 0.62,
      metalness: 0.05,
    });
    const patkaMat = new THREE.MeshStandardMaterial({
      bumpMap: fabricBumpTex,
      bumpScale: 0.0020,
      color: 0x5c6bc0,
      roughness: 0.70,
      metalness: 0.05,
    });
    const patkaStripeMat = new THREE.MeshStandardMaterial({
      bumpMap: fabricBumpTex,
      bumpScale: 0.0020,
      color: 0x9b4c88,
      roughness: 0.70,
      metalness: 0.04,
    });
    const bindiMaterial = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.36,
      metalness: 0.06,
    });

    const cast = !isSoftwareGl;
    const femaleObjs: THREE.Object3D[] = [];
    const maleObjs: THREE.Object3D[] = [];
    const skeletonsToDispose: THREE.Skeleton[] = [];
    const regFemale = <T extends THREE.Object3D>(obj: T): T => {
      obj.visible = genderRef.current === 'female';
      femaleObjs.push(obj);
      return obj;
    };
    const regMale = <T extends THREE.Object3D>(obj: T): T => {
      obj.visible = genderRef.current === 'male';
      maleObjs.push(obj);
      return obj;
    };

    // Shared Real THREE.Bone Hierarchy matching RIG_DIMENSIONS identically
    const root = new THREE.Bone();
    root.position.set(0, 0, 0);
    scene.add(root);

    const spine = new THREE.Bone();
    spine.position.set(0, D.spineOffsetY, 0);
    root.add(spine);

    const chest = new THREE.Bone();
    chest.position.set(0, D.chestOffsetY, 0);
    spine.add(chest);

    const neck = new THREE.Bone();
    neck.position.set(0, D.neckOffsetY, 0);
    chest.add(neck);

    const head = new THREE.Bone();
    head.position.set(0, D.headOffsetY, 0);
    neck.add(head);

    const spineY = D.spineOffsetY;
    const chestY = D.spineOffsetY + D.chestOffsetY;
    const neckY = chestY + D.neckOffsetY;
    const headBaseY = neckY + D.headOffsetY;

    // =====================================================
    // 1. FEMALE SEAMLESS SKINNED TORSO, SLEEK YOGA ATTIRE & SCULPTED HEAD/HAIR
    // =====================================================
    const fTorsoRings: SkinnedRingSpec[] = [
      // Fitted hip-hugging indigo kurta hem extending smoothly below pelvis (0: fKurtiMat — gold embroidered border)
      ...sampleRingSection(
        [
          { y: -0.042, rx: 0.148, rz: 0.106 },
          { y: 0.005, rx: 0.144, rz: 0.103 },
          { y: 0.060, rx: 0.132, rz: 0.095 },
          { y: 0.110, rx: 0.118, rz: 0.088 },
        ],
        0,
        3,
        0,
        1
      ),
      // Sleek indigo bodice tapering smoothly to waist, ribcage, bust & upper chest neckline (1: fKurtiSolidMat)
      ...sampleRingSection(
        [
          { y: 0.110, rx: 0.118, rz: 0.088 },
          { y: 0.175, rx: 0.124, rz: 0.092 },
          { y: 0.255, rx: 0.144, rz: 0.106, frontChestPush: 0.010 },
          { y: 0.345, rx: 0.172, rz: 0.122, frontChestPush: 0.032 },
          { y: 0.435, rx: 0.192, rz: 0.128, frontChestPush: 0.028 },
          { y: 0.495, rx: 0.186, rz: 0.116, frontChestPush: 0.008 },
          { y: 0.535, rx: 0.138, rz: 0.090 },
        ],
        1,
        3
      ),
      // Seamless upper collarbone & contoured human neck rising into lowered head base (2: femaleSkinMat)
      ...sampleRingSection(
        [
          { y: 0.535, rx: 0.138, rz: 0.090 },
          { y: 0.558, rx: 0.066, rz: 0.062 },
          { y: 0.590, rx: 0.050, rz: 0.048 },
          { y: 0.628, rx: 0.047, rz: 0.045 },
          { y: headBaseY + 0.015, rx: 0.050, rz: 0.048 },
        ],
        2,
        3
      ),
    ];

    const fTorsoGeo = createSkinnedChainGeometry(
      fTorsoRings,
      30,
      [
        { axis: 'y', center: spineY, radius: 0.062 },
        { axis: 'y', center: chestY, radius: 0.074 },
        { axis: 'y', center: neckY, radius: 0.044 },
      ],
      true
    );
    const fTorsoMesh = regFemale(
      new THREE.SkinnedMesh(fTorsoGeo, [fKurtiMat, fKurtiSolidMat, femaleSkinMat])
    );
    fTorsoMesh.frustumCulled = false;
    fTorsoMesh.castShadow = cast;
    fTorsoMesh.receiveShadow = cast;
    scene.add(fTorsoMesh);
    const fTorsoSkel = new THREE.Skeleton([root, spine, chest, neck]);
    skeletonsToDispose.push(fTorsoSkel);
    root.updateMatrixWorld(true);
    fTorsoMesh.bind(fTorsoSkel);

    // Subtle Gold Kamarbandh waist belt pinned cleanly to spineBone
    const fWaistSash = regFemale(new THREE.Mesh(new THREE.TorusGeometry(0.121, 0.011, 10, 26), goldMaterial));
    fWaistSash.rotation.x = Math.PI / 2;
    fWaistSash.scale.set(1.04, 0.78, 1);
    fWaistSash.position.y = 0.008;
    const fWaistCenterGem = regFemale(new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), bindiMaterial));
    fWaistCenterGem.scale.set(1, 0.9, 0.5);
    fWaistCenterGem.position.set(0, 0.008, 0.097);
    spine.add(fWaistSash, fWaistCenterGem);

    // Gold embroidered neckline & layered Haar necklace on chestBone
    const fChestDecorGrp = regFemale(new THREE.Group());
    chest.add(fChestDecorGrp);
    [-1, 1].forEach(side => {
      const goldTrim = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.21, 4, 8), goldMaterial);
      goldTrim.position.set(side * 0.056, 0.135, 0.118);
      goldTrim.rotation.z = side * 0.22;
      goldTrim.rotation.x = 0.08;
      fChestDecorGrp.add(goldTrim);
    });
    const fHaarOuter = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.0078, 10, 24), goldMaterial);
    fHaarOuter.rotation.x = Math.PI / 2 - 0.36;
    fHaarOuter.position.set(0, 0.244, 0.036);
    const fHaarInner = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.0054, 8, 22), goldMaterial);
    fHaarInner.rotation.x = Math.PI / 2 - 0.30;
    fHaarInner.position.set(0, 0.258, 0.026);
    const fHaarPendant = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), goldMaterial);
    fHaarPendant.scale.set(0.9, 1.35, 0.55);
    fHaarPendant.position.set(0, 0.214, 0.114);
    fChestDecorGrp.add(fHaarOuter, fHaarInner, fHaarPendant);

    // Female Head (Proportional forehead, Maang Tikka, Jhumkas & Sleek Sculpted Hair)
    const fHeadGroup = regFemale(new THREE.Group());
    head.add(fHeadGroup);

    const fHeadGeo = createSculptedHeadGeometry(false);
    const fHeadMesh = new THREE.Mesh(fHeadGeo, femaleFaceMat);
    fHeadMesh.castShadow = cast;
    fHeadGroup.add(fHeadMesh);

    // Gold Maang Tikka sitting cleanly on natural forehead between hairline & bindi
    const tikkaChain = new THREE.Mesh(new THREE.CapsuleGeometry(0.0016, 0.036, 4, 8), goldMaterial);
    tikkaChain.position.set(0, 0.164, 0.079);
    tikkaChain.rotation.x = 0.60;
    const tikkaDrop = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 10), goldMaterial);
    tikkaDrop.scale.set(0.95, 1.30, 0.42);
    tikkaDrop.position.set(0, 0.140, 0.095);
    const tikkaGem = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 8, 8), bindiMaterial);
    tikkaGem.position.set(0, 0.139, 0.099);
    fHeadGroup.add(tikkaChain, tikkaDrop, tikkaGem);

    // Ears + Outer Helix Rim + Golden Dangling Jhumka Bell Earrings
    const earGeo = new THREE.SphereGeometry(0.017, 12, 12);
    const fHelixGeo = new THREE.TorusGeometry(0.0115, 0.0026, 6, 14, Math.PI * 1.45);
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(earGeo, femaleSkinMat);
      ear.scale.set(0.28, 1.0, 0.58);
      ear.position.set(side * 0.083, 0.080, 0.002);

      const earHelix = new THREE.Mesh(fHelixGeo, femaleSkinMat);
      earHelix.rotation.set(0, side * (Math.PI / 2), -0.35);
      earHelix.scale.set(0.70, 1.10, 0.55);
      earHelix.position.set(side * 0.084, 0.082, 0.001);

      const jhumkaStud = new THREE.Mesh(new THREE.SphereGeometry(0.0054, 8, 8), goldMaterial);
      jhumkaStud.position.set(side * 0.087, 0.064, 0.006);
      const jhumkaBell = new THREE.Mesh(new THREE.ConeGeometry(0.0105, 0.017, 12), goldMaterial);
      jhumkaBell.position.set(side * 0.090, 0.046, 0.007);
      const jhumkaDrop = new THREE.Mesh(new THREE.SphereGeometry(0.0040, 8, 8), goldMaterial);
      jhumkaDrop.position.set(side * 0.090, 0.033, 0.007);
      fHeadGroup.add(ear, earHelix, jhumkaStud, jhumkaBell, jhumkaDrop);
    });

    // 3D Sculpted Closed Meditative Eyelids, Lash Rims & Graceful Eyebrow Arches
    [-1, 1].forEach(side => {
      const fBrowCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.010, 0.112, 0.093),
        new THREE.Vector3(side * 0.025, 0.118, 0.090),
        new THREE.Vector3(side * 0.039, 0.111, 0.081),
      ]);
      const fBrowArch = new THREE.Mesh(new THREE.TubeGeometry(fBrowCurve, 10, 0.0019, 6, false), lashBrowMat);
      fBrowArch.scale.set(1, 0.85, 0.55);

      const fLidCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.013, 0.098, 0.091),
        new THREE.Vector3(side * 0.025, 0.095, 0.095),
        new THREE.Vector3(side * 0.037, 0.098, 0.087),
      ]);
      const fClosedLash = new THREE.Mesh(new THREE.TubeGeometry(fLidCurve, 10, 0.0015, 6, false), lashBrowMat);
      fHeadGroup.add(fBrowArch, fClosedLash);
    });

    // Sleek sculpted cranial hair shell + soft layered back hair drape + delicate temple & crown parting strands
    const fHairShell = new THREE.Mesh(createFemaleHairShellGeometry(), hairMaterial);
    fHairShell.castShadow = cast;
    const fHairDrape = new THREE.Mesh(createFemaleBackHairDrapeGeometry(), hairMaterial);
    fHairDrape.castShadow = cast;
    fHeadGroup.add(fHairShell, fHairDrape);

    [-1, 1].forEach(side => {
      const sideCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.009, 0.172, 0.062),
        new THREE.Vector3(side * 0.064, 0.140, 0.048),
        new THREE.Vector3(side * 0.085, 0.090, 0.012),
        new THREE.Vector3(side * 0.086, 0.022, -0.024),
      ]);
      const templeLock = new THREE.Mesh(new THREE.TubeGeometry(sideCurve, 14, 0.012, 8, false), hairMaterial);
      templeLock.scale.set(0.82, 1.0, 0.65);
      templeLock.castShadow = cast;

      const innerWisp = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.006, 0.166, 0.072),
        new THREE.Vector3(side * 0.044, 0.148, 0.066),
        new THREE.Vector3(side * 0.076, 0.106, 0.036),
        new THREE.Vector3(side * 0.082, 0.040, -0.008),
      ]);
      const frontWispMesh = new THREE.Mesh(new THREE.TubeGeometry(innerWisp, 12, 0.0068, 6, false), hairMaterial);
      frontWispMesh.scale.set(0.85, 1.0, 0.55);
      fHeadGroup.add(templeLock, frontWispMesh);
    });

    // =====================================================
    // 2. MALE SEAMLESS SKINNED TORSO & LOWERED RAJASTHANI PAGRI
    // =====================================================
    const mTorsoRings: SkinnedRingSpec[] = [
      // Tailored saffron-yellow dhoti waistband hugging pelvis cleanly (0: mSaffronDhotiMat)
      ...sampleRingSection(
        [
          { y: -0.068, rx: 0.155, rz: 0.114 },
          { y: -0.015, rx: 0.156, rz: 0.112 },
          { y: 0.042, rx: 0.146, rz: 0.104 },
        ],
        0,
        3,
        0,
        0.5
      ),
      // Single continuous bare male abdomen, pectoral ribcage, trapezius & proportional neck (1: maleTorsoMat)
      ...sampleRingSection(
        [
          { y: 0.042, rx: 0.144, rz: 0.102 },
          { y: 0.145, rx: 0.148, rz: 0.106 },
          { y: 0.255, rx: 0.168, rz: 0.118, frontChestPush: 0.016 },
          { y: 0.365, rx: 0.198, rz: 0.130, frontChestPush: 0.028 },
          { y: 0.455, rx: 0.208, rz: 0.128, frontChestPush: 0.014 },
          { y: 0.528, rx: 0.156, rz: 0.098 },
          { y: 0.568, rx: 0.078, rz: 0.068 },
          { y: 0.605, rx: 0.060, rz: 0.055 },
          { y: 0.638, rx: 0.056, rz: 0.053 },
          { y: headBaseY + 0.015, rx: 0.056, rz: 0.053 },
        ],
        1,
        3,
        0,
        1
      ),
    ];

    const mTorsoGeo = createSkinnedChainGeometry(
      mTorsoRings,
      30,
      [
        { axis: 'y', center: spineY, radius: 0.064 },
        { axis: 'y', center: chestY, radius: 0.076 },
        { axis: 'y', center: neckY, radius: 0.044 },
      ],
      true
    );
    const mTorsoMesh = regMale(
      new THREE.SkinnedMesh(mTorsoGeo, [mSaffronDhotiMat, maleTorsoMat])
    );
    mTorsoMesh.frustumCulled = false;
    mTorsoMesh.castShadow = cast;
    mTorsoMesh.receiveShadow = cast;
    scene.add(mTorsoMesh);
    const mTorsoSkel = new THREE.Skeleton([root, spine, chest, neck]);
    skeletonsToDispose.push(mTorsoSkel);
    root.updateMatrixWorld(true);
    mTorsoMesh.bind(mTorsoSkel);

    // Wrapped indigo/rose Patka waist belt on rootBone
    const mPatkaGrp = regMale(new THREE.Group());
    root.add(mPatkaGrp);
    const mPatkaBelt = new THREE.Mesh(new THREE.TorusGeometry(0.144, 0.019, 10, 26), patkaMat);
    mPatkaBelt.rotation.x = Math.PI / 2;
    mPatkaBelt.scale.set(1.06, 0.78, 1);
    mPatkaBelt.position.y = 0.045;
    const mPatkaTrim = new THREE.Mesh(new THREE.TorusGeometry(0.147, 0.008, 8, 26), patkaStripeMat);
    mPatkaTrim.rotation.x = Math.PI / 2;
    mPatkaTrim.scale.set(1.06, 0.78, 1);
    mPatkaTrim.position.y = 0.028;
    [-1, 1].forEach(side => {
      const tail = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.017, 0.082, 6, 10),
        side === -1 ? patkaMat : patkaStripeMat
      );
      tail.scale.set(1.18, 1.0, 0.34);
      tail.position.set(side * 0.036, -0.018, 0.120);
      tail.rotation.z = side * 0.34;
      tail.rotation.x = -0.18;
      mPatkaGrp.add(tail);
    });
    mPatkaGrp.add(mPatkaBelt, mPatkaTrim);

    // Gold & Emerald Kantha Choker around neckBone
    const mKanthaBand = regMale(new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.011, 10, 24), goldMaterial));
    mKanthaBand.rotation.x = Math.PI / 2 - 0.12;
    mKanthaBand.position.set(0, 0.036, 0.005);
    neck.add(mKanthaBand);
    [-0.45, 0, 0.45].forEach(ang => {
      const gem = regMale(new THREE.Mesh(new THREE.SphereGeometry(0.0078, 8, 8), emeraldGemMat));
      gem.position.set(Math.sin(ang) * 0.073, 0.034, Math.cos(ang) * 0.073);
      neck.add(gem);
    });
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.26;
      const pearl = regMale(new THREE.Mesh(new THREE.SphereGeometry(0.0042, 6, 6), pearlMat));
      pearl.position.set(Math.sin(ang) * 0.073, 0.020, Math.cos(ang) * 0.073);
      neck.add(pearl);
    }

    // Male Head + Rajasthani Pagri Turban cleanly seated above eyebrows & forehead
    const mHeadGroup = regMale(new THREE.Group());
    head.add(mHeadGroup);

    const mHeadGeo = createSculptedHeadGeometry(true);
    const mHeadMesh = new THREE.Mesh(mHeadGeo, maleFaceMat);
    mHeadMesh.castShadow = cast;
    mHeadGroup.add(mHeadMesh);

    const mHelixGeo = new THREE.TorusGeometry(0.0128, 0.0028, 6, 14, Math.PI * 1.45);
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 12), maleSkinMat);
      ear.scale.set(0.32, 1.0, 0.62);
      ear.position.set(side * 0.087, 0.080, 0.002);

      const earHelix = new THREE.Mesh(mHelixGeo, maleSkinMat);
      earHelix.rotation.set(0, side * (Math.PI / 2), -0.35);
      earHelix.scale.set(0.72, 1.12, 0.56);
      earHelix.position.set(side * 0.088, 0.082, 0.001);

      const pearlTop = new THREE.Mesh(new THREE.SphereGeometry(0.0044, 8, 8), pearlMat);
      pearlTop.position.set(side * 0.091, 0.060, 0.005);
      const pearlDrop = new THREE.Mesh(new THREE.SphereGeometry(0.0060, 8, 8), pearlMat);
      pearlDrop.position.set(side * 0.091, 0.046, 0.005);
      mHeadGroup.add(ear, earHelix, pearlTop, pearlDrop);
    });

    // Recessed 3D Glossy Corneal Eyeballs, Dark-Brown Iris, Sculpted Eyelid Rims & 3D Eyebrows
    const mEyeScleraGeo = new THREE.SphereGeometry(0.0115, 16, 14);
    const mEyeIrisGeo = new THREE.SphereGeometry(0.0064, 14, 12);
    const mEyePupilGeo = new THREE.SphereGeometry(0.0034, 10, 10);
    [-1, 1].forEach(side => {
      const ex = side * 0.0265;
      const ey = 0.098;
      const ez = 0.0895;

      const eyeball = new THREE.Mesh(mEyeScleraGeo, scleraMat);
      eyeball.scale.set(1.08, 0.84, 0.72);
      eyeball.position.set(ex, ey, ez);

      const iris = new THREE.Mesh(mEyeIrisGeo, irisMat);
      iris.scale.set(1.0, 1.0, 0.55);
      iris.position.set(ex, ey, ez + 0.0062);

      const pupil = new THREE.Mesh(mEyePupilGeo, pupilMat);
      pupil.scale.set(1.0, 1.0, 0.5);
      pupil.position.set(ex, ey, ez + 0.0080);

      const mUpperLidCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.015, 0.0975, 0.095),
        new THREE.Vector3(side * 0.0265, 0.1035, 0.097),
        new THREE.Vector3(side * 0.0385, 0.0975, 0.091),
      ]);
      const mUpperLid = new THREE.Mesh(new THREE.TubeGeometry(mUpperLidCurve, 10, 0.0018, 6, false), lashBrowMat);

      const mBrowCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.010, 0.114, 0.096),
        new THREE.Vector3(side * 0.026, 0.120, 0.093),
        new THREE.Vector3(side * 0.041, 0.113, 0.084),
      ]);
      const mBrowArch = new THREE.Mesh(new THREE.TubeGeometry(mBrowCurve, 10, 0.0023, 6, false), lashBrowMat);
      mBrowArch.scale.set(1, 0.88, 0.55);

      mHeadGroup.add(eyeball, iris, pupil, mUpperLid, mBrowArch);
    });

    // Subtle dark hair framing temples behind the forehead hairline under the Pagri
    const mSideHair = new THREE.Mesh(new THREE.SphereGeometry(0.087, 18, 16), hairMaterial);
    mSideHair.scale.set(1.01, 0.72, 1.02);
    mSideHair.position.set(0, 0.144, -0.018);
    mHeadGroup.add(mSideHair);

    // Pink Rajasthani Pagri Turban seated high on forehead hairline (y >= 0.136 in front) so eyebrows & forehead show clearly
    const mTurbanCrown = new THREE.Mesh(new THREE.SphereGeometry(0.110, 24, 20), pagriMat);
    mTurbanCrown.scale.set(1.16, 0.68, 1.14);
    mTurbanCrown.position.set(0, 0.184, -0.008);
    mTurbanCrown.castShadow = cast;
    mHeadGroup.add(mTurbanCrown);

    [-1, 1].forEach(side => {
      const wrap1 = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.026, 12, 22), pagriMat);
      wrap1.rotation.set(Math.PI / 2 - 0.16, side * 0.36, 0);
      wrap1.position.set(side * 0.020, 0.158, -0.002);
      wrap1.castShadow = cast;

      const wrap2 = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.022, 10, 20), pagriShadowMat);
      wrap2.rotation.set(Math.PI / 2 + 0.04, -side * 0.28, 0);
      wrap2.position.set(side * 0.015, 0.186, -0.006);
      mHeadGroup.add(wrap1, wrap2);
    });

    const kalgiGoldRim = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), goldMaterial);
    kalgiGoldRim.scale.set(0.95, 1.25, 0.55);
    kalgiGoldRim.position.set(0, 0.194, 0.102);
    const kalgiSapphire = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 10, 10), sapphireGemMat);
    kalgiSapphire.scale.set(0.9, 1.2, 0.6);
    kalgiSapphire.position.set(0, 0.194, 0.109);

    const plumeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.200, 0.098),
      new THREE.Vector3(0.012, 0.270, 0.088),
      new THREE.Vector3(0.048, 0.330, 0.072),
      new THREE.Vector3(0.114, 0.364, 0.056),
    ]);
    const plumeStem = new THREE.Mesh(new THREE.TubeGeometry(plumeCurve, 14, 0.015, 8, false), plumeMat);
    plumeStem.scale.set(1.20, 1.0, 0.30);
    mHeadGroup.add(kalgiGoldRim, kalgiSapphire, plumeStem);

    // =====================================================
    // 3. SEAMLESS SKINNED ARMS (Shoulder->Elbow->Wrist) + TAPERED HANDS
    // =====================================================
    const shoulderWorldY = chestY + D.shoulderOffsetY;
    const elbowWorldY = shoulderWorldY - D.upperArmLength;
    const wristWorldY = elbowWorldY - D.forearmLength;

    const buildArm = (side: -1 | 1) => {
      const shoulder = new THREE.Bone();
      shoulder.position.set(side * D.shoulderOffsetX, D.shoulderOffsetY, 0);
      chest.add(shoulder);

      const forearm = new THREE.Bone();
      forearm.position.set(0, -D.upperArmLength, 0);
      shoulder.add(forearm);

      const wrist = new THREE.Bone();
      wrist.position.set(0, -D.forearmLength, 0);
      forearm.add(wrist);

      const sx = side * D.shoulderOffsetX;
      const sxInner = side * (D.shoulderOffsetX - 0.052);
      const sxOuter = side * (D.shoulderOffsetX - 0.014);

      // Female Seamless Skinned Arm — slim natural proportions & sloping deltoid shoulder (no square pad)
      const fArmRings: SkinnedRingSpec[] = [
        ...sampleRingSection(
          [
            { y: shoulderWorldY + 0.014, rx: 0.024, rz: 0.024, cx: sxInner },
            { y: shoulderWorldY - 0.010, rx: 0.038, rz: 0.036, cx: sxOuter },
            { y: shoulderWorldY - 0.054, rx: 0.037, rz: 0.035, cx: sx },
            { y: shoulderWorldY - 0.105, rx: 0.034, rz: 0.033, cx: sx },
          ],
          0,
          3
        ),
        ...sampleRingSection(
          [
            { y: shoulderWorldY - 0.105, rx: 0.033, rz: 0.032, cx: sx },
            { y: shoulderWorldY - 0.195, rx: 0.031, rz: 0.030, cx: sx },
            { y: elbowWorldY + 0.028, rx: 0.0285, rz: 0.0275, cx: sx },
            { y: elbowWorldY, rx: 0.0275, rz: 0.0265, cx: sx },
            { y: elbowWorldY - 0.045, rx: 0.030, rz: 0.0285, cx: sx },
            { y: elbowWorldY - 0.145, rx: 0.0255, rz: 0.024, cx: sx },
            { y: wristWorldY + 0.025, rx: 0.0205, rz: 0.0195, cx: sx },
            { y: wristWorldY - 0.010, rx: 0.0185, rz: 0.0175, cx: sx },
          ],
          1,
          3
        ),
      ];
      const fArmGeo = createSkinnedChainGeometry(
        fArmRings,
        22,
        [
          { axis: 'xOutward', center: Math.abs(sx) - 0.034, radius: 0.028 },
          { axis: 'y', center: elbowWorldY, radius: 0.048 },
          { axis: 'y', center: wristWorldY, radius: 0.020 },
        ],
        false
      );
      const fArmMesh = regFemale(new THREE.SkinnedMesh(fArmGeo, [fCrimsonSilkMat, femaleSkinMat]));
      fArmMesh.frustumCulled = false;
      fArmMesh.castShadow = cast;
      fArmMesh.receiveShadow = cast;
      scene.add(fArmMesh);
      const fArmSkel = new THREE.Skeleton([chest, shoulder, forearm, wrist]);
      skeletonsToDispose.push(fArmSkel);
      root.updateMatrixWorld(true);
      fArmMesh.bind(fArmSkel);

      // Gold Sleeve Cuffs (pinned to shoulderBone) + Gold Bangles (pinned to forearmBone)
      const fShoulderDecor = regFemale(new THREE.Group());
      const fSleeveGold1 = new THREE.Mesh(new THREE.TorusGeometry(0.0335, 0.0030, 8, 18), goldMaterial);
      fSleeveGold1.rotation.x = Math.PI / 2;
      fSleeveGold1.scale.set(0.98, 0.94, 1);
      fSleeveGold1.position.y = -0.104;
      const fSleeveGold2 = new THREE.Mesh(new THREE.TorusGeometry(0.0352, 0.0024, 8, 18), goldMaterial);
      fSleeveGold2.rotation.x = Math.PI / 2;
      fSleeveGold2.scale.set(0.98, 0.94, 1);
      fSleeveGold2.position.y = -0.094;
      fShoulderDecor.add(fSleeveGold1, fSleeveGold2);
      shoulder.add(fShoulderDecor);

      const fForearmDecor = regFemale(new THREE.Group());
      [0.018, 0.027, 0.036, 0.045].forEach(offset => {
        const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.0218, 0.0026, 8, 18), goldMaterial);
        bangle.rotation.x = Math.PI / 2;
        bangle.position.y = -D.forearmLength + offset;
        fForearmDecor.add(bangle);
      });
      forearm.add(fForearmDecor);

      // Female Hand pinned cleanly to wristBone
      const fWristGrp = regFemale(new THREE.Group());
      const fPalm = new THREE.Mesh(new THREE.SphereGeometry(0.025, 14, 12), femaleSkinMat);
      fPalm.scale.set(0.74, 1.08, 0.28);
      fPalm.position.set(0, D.palmCenterOffsetY, 0);
      fWristGrp.add(fPalm);
      [
        { x: -side * 0.012, len: 0.040, r: 0.0044 },
        { x: -side * 0.004, len: 0.045, r: 0.0046 },
        { x: side * 0.004, len: 0.041, r: 0.0044 },
        { x: side * 0.012, len: 0.032, r: 0.0039 },
      ].forEach(f => {
        const fm = new THREE.Mesh(new THREE.CapsuleGeometry(f.r, f.len, 4, 8), femaleSkinMat);
        fm.position.set(f.x, -0.070 - f.len * 0.40, 0.003);
        fm.rotation.x = 0.08;
        fWristGrp.add(fm);
      });
      const fThumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0048, 0.028, 4, 8), femaleSkinMat);
      fThumb.position.set(-side * 0.020, -0.042, 0.008);
      fThumb.rotation.set(0.18, 0, side * 0.36);
      fWristGrp.add(fThumb);
      wrist.add(fWristGrp);

      // Male Seamless Skinned Arm (Single continuous bronze skin mesh — natural sloping shoulder to wrist)
      const mArmRings: SkinnedRingSpec[] = sampleRingSection(
        [
          { y: shoulderWorldY + 0.020, rx: 0.032, rz: 0.030, cx: side * (D.shoulderOffsetX - 0.046) },
          { y: shoulderWorldY - 0.006, rx: 0.046, rz: 0.044, cx: sxOuter },
          { y: shoulderWorldY - 0.068, rx: 0.045, rz: 0.043, cx: sx },
          { y: shoulderWorldY - 0.165, rx: 0.041, rz: 0.039, cx: sx },
          { y: elbowWorldY + 0.028, rx: 0.035, rz: 0.034, cx: sx },
          { y: elbowWorldY, rx: 0.0335, rz: 0.0325, cx: sx },
          { y: elbowWorldY - 0.050, rx: 0.037, rz: 0.035, cx: sx },
          { y: elbowWorldY - 0.150, rx: 0.031, rz: 0.030, cx: sx },
          { y: wristWorldY + 0.025, rx: 0.024, rz: 0.023, cx: sx },
          { y: wristWorldY - 0.010, rx: 0.021, rz: 0.020, cx: sx },
        ],
        0,
        3
      );
      const mArmGeo = createSkinnedChainGeometry(
        mArmRings,
        22,
        [
          { axis: 'xOutward', center: Math.abs(sx) - 0.034, radius: 0.028 },
          { axis: 'y', center: elbowWorldY, radius: 0.050 },
          { axis: 'y', center: wristWorldY, radius: 0.020 },
        ],
        false
      );
      const mArmMesh = regMale(new THREE.SkinnedMesh(mArmGeo, [maleSkinMat]));
      mArmMesh.frustumCulled = false;
      mArmMesh.castShadow = cast;
      mArmMesh.receiveShadow = cast;
      scene.add(mArmMesh);
      const mArmSkel = new THREE.Skeleton([chest, shoulder, forearm, wrist]);
      skeletonsToDispose.push(mArmSkel);
      root.updateMatrixWorld(true);
      mArmMesh.bind(mArmSkel);

      // Male Bajuband & Kadas
      const mShoulderDecor = regMale(new THREE.Group());
      const mBajuband = new THREE.Mesh(new THREE.TorusGeometry(0.0415, 0.0058, 8, 18), goldMaterial);
      mBajuband.rotation.x = Math.PI / 2;
      mBajuband.position.y = -0.155;
      const mBajubandGem = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 8, 8), emeraldGemMat);
      mBajubandGem.position.set(side * 0.0415, -0.155, 0.014);
      mShoulderDecor.add(mBajuband, mBajubandGem);
      for (let b = 0; b < 8; b++) {
        const ang = (b / 8) * Math.PI * 2;
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 6, 6), pearlMat);
        bead.position.set(Math.cos(ang) * 0.0435, -0.163, Math.sin(ang) * 0.0435);
        mShoulderDecor.add(bead);
      }
      shoulder.add(mShoulderDecor);

      const mForearmDecor = regMale(new THREE.Group());
      [0.022, 0.035].forEach(offset => {
        const kada = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.0044, 8, 18), goldMaterial);
        kada.rotation.x = Math.PI / 2;
        kada.position.y = -D.forearmLength + offset;
        mForearmDecor.add(kada);
      });
      forearm.add(mForearmDecor);

      const mWristGrp = regMale(new THREE.Group());
      const mPalm = new THREE.Mesh(new THREE.SphereGeometry(0.029, 14, 12), maleSkinMat);
      mPalm.scale.set(0.76, 1.12, 0.30);
      mPalm.position.set(0, D.palmCenterOffsetY, 0);
      mWristGrp.add(mPalm);
      [
        { x: -side * 0.014, len: 0.042, r: 0.0052 },
        { x: -side * 0.004, len: 0.047, r: 0.0054 },
        { x: side * 0.005, len: 0.043, r: 0.0050 },
        { x: side * 0.014, len: 0.034, r: 0.0045 },
      ].forEach(f => {
        const fm = new THREE.Mesh(new THREE.CapsuleGeometry(f.r, f.len, 4, 8), maleSkinMat);
        fm.position.set(f.x, -0.072 - f.len * 0.40, 0.003);
        fm.rotation.x = 0.08;
        mWristGrp.add(fm);
      });
      const mThumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0056, 0.030, 4, 8), maleSkinMat);
      mThumb.position.set(-side * 0.023, -0.044, 0.008);
      mThumb.rotation.set(0.18, 0, side * 0.36);
      mWristGrp.add(mThumb);
      wrist.add(mWristGrp);

      return { shoulder, forearm, wrist };
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);

    // =====================================================
    // 4. SEAMLESS SKINNED LEGS (Hip->Knee->Ankle) & SCULPTED ANATOMICAL FEET
    // =====================================================
    const hipWorldY = D.hipOffsetY;
    const kneeWorldY = hipWorldY - D.thighLength;
    const ankleWorldY = kneeWorldY - D.shinLength;

    const buildLeg = (side: -1 | 1) => {
      const hip = new THREE.Bone();
      hip.position.set(side * D.hipOffsetX, D.hipOffsetY, 0);
      root.add(hip);

      const knee = new THREE.Bone();
      knee.position.set(0, -D.thighLength, 0);
      hip.add(knee);

      const ankle = new THREE.Bone();
      ankle.position.set(0, -D.shinLength, 0);
      knee.add(ankle);

      const hx = side * D.hipOffsetX;
      const hxPelvisF = side * 0.060;
      const hxUpperThighF = side * 0.094;
      const hxPelvisM = side * 0.072;

      // Female Seamless Skinned Yoga Leggings — tucked seamlessly under kurta hem with clear knee & calf contour
      const fLegRings: SkinnedRingSpec[] = sampleRingSection(
        [
          { y: hipWorldY + 0.055, rx: 0.054, rz: 0.060, cx: hxPelvisF },
          { y: hipWorldY + 0.002, rx: 0.068, rz: 0.072, cx: hxUpperThighF },
          { y: hipWorldY - 0.100, rx: 0.070, rz: 0.075, cx: hx },
          { y: hipWorldY - 0.220, rx: 0.062, rz: 0.066, cx: hx },
          { y: hipWorldY - 0.340, rx: 0.050, rz: 0.053, cx: hx },
          { y: kneeWorldY + 0.025, rx: 0.046, rz: 0.049, cx: hx },
          { y: kneeWorldY, rx: 0.045, rz: 0.048, cx: hx },
          { y: kneeWorldY - 0.080, rx: 0.052, rz: 0.055, cx: hx, cz: -0.005 },
          { y: kneeWorldY - 0.165, rx: 0.048, rz: 0.051, cx: hx, cz: -0.004 },
          { y: kneeWorldY - 0.300, rx: 0.034, rz: 0.036, cx: hx },
          { y: ankleWorldY + 0.030, rx: 0.029, rz: 0.030, cx: hx },
          { y: ankleWorldY - 0.014, rx: 0.028, rz: 0.029, cx: hx },
        ],
        0,
        3
      );
      const fLegGeo = createSkinnedChainGeometry(
        fLegRings,
        24,
        [
          { axis: 'y', center: hipWorldY + 0.005, radius: 0.055 },
          { axis: 'y', center: kneeWorldY, radius: 0.055 },
          { axis: 'y', center: ankleWorldY, radius: 0.024 },
        ],
        false
      );
      const fLegMesh = regFemale(new THREE.SkinnedMesh(fLegGeo, [fCrimsonSilkMat]));
      fLegMesh.frustumCulled = false;
      fLegMesh.castShadow = cast;
      fLegMesh.receiveShadow = cast;
      scene.add(fLegMesh);
      const fLegSkel = new THREE.Skeleton([root, hip, knee, ankle]);
      skeletonsToDispose.push(fLegSkel);
      root.updateMatrixWorld(true);
      fLegMesh.bind(fLegSkel);

      // Male Seamless Skinned Saffron Dhoti Leg (contoured thigh, knee & calf visible during bends)
      const mLegRings: SkinnedRingSpec[] = sampleRingSection(
        [
          { y: hipWorldY + 0.068, rx: 0.072, rz: 0.078, cx: hxPelvisM },
          { y: hipWorldY + 0.010, rx: 0.084, rz: 0.086, cx: hx },
          { y: hipWorldY - 0.095, rx: 0.084, rz: 0.086, cx: hx },
          { y: hipWorldY - 0.220, rx: 0.073, rz: 0.075, cx: hx },
          { y: hipWorldY - 0.340, rx: 0.058, rz: 0.060, cx: hx },
          { y: kneeWorldY + 0.025, rx: 0.052, rz: 0.054, cx: hx },
          { y: kneeWorldY, rx: 0.050, rz: 0.052, cx: hx },
          { y: kneeWorldY - 0.080, rx: 0.057, rz: 0.060, cx: hx, cz: -0.005 },
          { y: kneeWorldY - 0.165, rx: 0.053, rz: 0.056, cx: hx, cz: -0.004 },
          { y: kneeWorldY - 0.300, rx: 0.038, rz: 0.040, cx: hx },
          { y: ankleWorldY + 0.030, rx: 0.031, rz: 0.032, cx: hx },
          { y: ankleWorldY - 0.014, rx: 0.029, rz: 0.030, cx: hx },
        ],
        0,
        3
      );
      const mLegGeo = createSkinnedChainGeometry(
        mLegRings,
        24,
        [
          { axis: 'y', center: hipWorldY + 0.010, radius: 0.055 },
          { axis: 'y', center: kneeWorldY, radius: 0.056 },
          { axis: 'y', center: ankleWorldY, radius: 0.024 },
        ],
        false
      );
      const mLegMesh = regMale(new THREE.SkinnedMesh(mLegGeo, [mSaffronDhotiMat]));
      mLegMesh.frustumCulled = false;
      mLegMesh.castShadow = cast;
      mLegMesh.receiveShadow = cast;
      scene.add(mLegMesh);
      const mLegSkel = new THREE.Skeleton([root, hip, knee, ankle]);
      skeletonsToDispose.push(mLegSkel);
      root.updateMatrixWorld(true);
      mLegMesh.bind(mLegSkel);

      // Single Watertight Sculpted Anatomical Bare Foot cleanly seated at D.soleOffsetY = -0.056
      const footGeo = createSculptedFootGeometry(side, D.soleOffsetY);
      const fFoot = regFemale(new THREE.Mesh(footGeo, femaleSkinMat));
      fFoot.castShadow = cast;
      fFoot.receiveShadow = cast;
      ankle.add(fFoot);

      const mFoot = regMale(new THREE.Mesh(footGeo, maleSkinMat));
      mFoot.castShadow = cast;
      mFoot.receiveShadow = cast;
      ankle.add(mFoot);

      return { hip, knee, ankle };
    };

    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);

    genderGroupsRef.current = { female: femaleObjs, male: maleObjs };

    const _vL = new THREE.Vector3();
    const _vR = new THREE.Vector3();
    const updateShadowFootprint = () => {
      leftLeg.ankle.getWorldPosition(_vL);
      rightLeg.ankle.getWorldPosition(_vR);
      const midX = (root.position.x + (_vL.x + _vR.x) * 0.5) * 0.5;
      const midZ = (root.position.z + (_vL.z + _vR.z) * 0.5) * 0.5;
      contactShadow.position.set(midX, D.matTopY + 0.003, midZ);
      const spreadX = Math.max(0.42, Math.abs(_vL.x - _vR.x) * 0.85 + Math.abs(root.rotation.z) * 0.2);
      const spreadZ = Math.max(0.42, Math.abs(_vL.z - _vR.z) * 0.65 + Math.abs(root.rotation.x) * 0.38);
      contactShadow.scale.set(spreadX / 0.46, spreadZ / 0.46, 1);
    };

    // Initial pose setup AFTER SkinnedMesh.bind() so rest matrices match rest pose (0,0,0)
    const applyPoseImmediate = (p: YogaPose) => {
      const jr = p.pose3D;
      root.position.set(jr.torsoPosition?.x ?? 0, jr.torsoPosition?.y ?? 0.964, jr.torsoPosition?.z ?? 0);
      root.rotation.set(jr.torsoRotation?.x ?? 0, jr.torsoRotation?.y ?? 0, jr.torsoRotation?.z ?? 0);
      spine.rotation.set(jr.spineRotation?.x ?? 0, jr.spineRotation?.y ?? 0, jr.spineRotation?.z ?? 0);
      chest.rotation.set(jr.chestRotation?.x ?? 0, jr.chestRotation?.y ?? 0, jr.chestRotation?.z ?? 0);
      head.rotation.set(jr.headRotation?.x ?? 0, jr.headRotation?.y ?? 0, jr.headRotation?.z ?? 0);

      leftArm.shoulder.rotation.set(jr.leftArmRotation?.x ?? 0, jr.leftArmRotation?.y ?? 0, jr.leftArmRotation?.z ?? 0);
      leftArm.forearm.rotation.set(jr.leftForearmRotation?.x ?? 0, jr.leftForearmRotation?.y ?? 0, jr.leftForearmRotation?.z ?? 0);
      leftArm.wrist.rotation.set(jr.leftWristRotation?.x ?? 0, jr.leftWristRotation?.y ?? 0, jr.leftWristRotation?.z ?? 0);

      rightArm.shoulder.rotation.set(jr.rightArmRotation?.x ?? 0, jr.rightArmRotation?.y ?? 0, jr.rightArmRotation?.z ?? 0);
      rightArm.forearm.rotation.set(jr.rightForearmRotation?.x ?? 0, jr.rightForearmRotation?.y ?? 0, jr.rightForearmRotation?.z ?? 0);
      rightArm.wrist.rotation.set(jr.rightWristRotation?.x ?? 0, jr.rightWristRotation?.y ?? 0, jr.rightWristRotation?.z ?? 0);

      leftLeg.hip.rotation.set(jr.leftLegRotation?.x ?? 0, jr.leftLegRotation?.y ?? 0, jr.leftLegRotation?.z ?? 0);
      leftLeg.knee.rotation.set(jr.leftCalfRotation?.x ?? 0, jr.leftCalfRotation?.y ?? 0, jr.leftCalfRotation?.z ?? 0);
      leftLeg.ankle.rotation.set(jr.leftAnkleRotation?.x ?? 0, jr.leftAnkleRotation?.y ?? 0, jr.leftAnkleRotation?.z ?? 0);

      rightLeg.hip.rotation.set(jr.rightLegRotation?.x ?? 0, jr.rightLegRotation?.y ?? 0, jr.rightLegRotation?.z ?? 0);
      rightLeg.knee.rotation.set(jr.rightCalfRotation?.x ?? 0, jr.rightCalfRotation?.y ?? 0, jr.rightCalfRotation?.z ?? 0);
      rightLeg.ankle.rotation.set(jr.rightAnkleRotation?.x ?? 0, jr.rightAnkleRotation?.y ?? 0, jr.rightAnkleRotation?.z ?? 0);

      root.updateMatrixWorld(true);
      updateShadowFootprint();
    };
    applyPoseImmediate(targetPoseRef.current);

    // 7 Chakras Energy Nodes
    const chakraColors = [0xef4444, 0xf97316, 0xeab308, 0xec4899, 0x06b6d4, 0x6366f1, 0xa855f7];
    const chakraMeshes: THREE.Mesh[] = chakraColors.map((col, idx) => {
      const geo = new THREE.SphereGeometry(0.030, 14, 14);
      const matChakra = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 });
      const cMesh = new THREE.Mesh(geo, matChakra);
      if (idx === 0) root.add(cMesh);
      else if (idx === 1 || idx === 2) spine.add(cMesh);
      else if (idx === 3) chest.add(cMesh);
      else if (idx === 4) neck.add(cMesh);
      else head.add(cMesh);
      cMesh.position.set(0, idx % 2 === 0 ? 0.05 : 0.12, 0.09);
      cMesh.visible = chakrasVisibleRef.current;
      return cMesh;
    });

    // Orbit Spherical Camera with Drag + Wheel + +/- Zoom
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    const spherical = { radius: 3.45, theta: Math.PI / 5, phi: Math.PI / 2.65 };

    const updateCameraFromSpherical = () => {
      spherical.phi = Math.max(0.08, Math.min(Math.PI / 2 - 0.04, spherical.phi));
      spherical.radius = Math.max(1.8, Math.min(6.8, spherical.radius));
      const x = spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
      const y = spherical.radius * Math.cos(spherical.phi);
      const z = spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
      camera.position.set(x, y + 0.62, z);
      camera.lookAt(0, 0.72, 0);
    };

    cameraSyncRef.current = (theta: number, phi: number, radius: number) => {
      spherical.theta = theta;
      spherical.phi = phi;
      spherical.radius = radius;
      updateCameraFromSpherical();
    };
    cameraZoomRef.current = (deltaRadius: number) => {
      spherical.radius += deltaRadius;
      updateCameraFromSpherical();
    };
    updateCameraFromSpherical();

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      prevMouseX = clientX;
      prevMouseY = clientY;
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      spherical.theta -= (clientX - prevMouseX) * 0.007;
      spherical.phi -= (clientY - prevMouseY) * 0.007;
      prevMouseX = clientX;
      prevMouseY = clientY;
      updateCameraFromSpherical();
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      spherical.radius += e.deltaY * 0.0025;
      updateCameraFromSpherical();
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('mousedown', onPointerDown);
    domEl.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    domEl.addEventListener('touchstart', onPointerDown, { passive: true });
    domEl.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let animFrameId = 0;
    let swTimerId = 0;
    let disposed = false;
    let firstFrameDone = false;
    let lastTick = performance.now();
    let elapsedTotal = 0;

    // Always damp smoothly between poses — never teleport between poses!
    const dampSpeed = isSoftwareGl ? 15.0 : 7.5;
    const dampVal = (curr: number, targ: number, dt: number) =>
      THREE.MathUtils.damp(curr, targ, dampSpeed, dt);

    const afterDraw = (cb: () => void) => {
      const rawGl = renderer.getContext();
      if ('fenceSync' in rawGl && typeof rawGl.fenceSync === 'function') {
        const gl2 = rawGl as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl2.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl2.deleteSync(sync);
            return;
          }
          const state = sync && gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
          if (state === gl2.UNSIGNALED) {
            swTimerId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl2.deleteSync(sync);
            swTimerId = window.setTimeout(cb, 65);
          }
        };
        swTimerId = window.setTimeout(poll, 5);
      } else {
        swTimerId = window.setTimeout(cb, 65);
      }
    };

    // Custom GLTF/GLB Humanoid Retargeting Support (Avaturn, Ready Player Me, Mixamo, Meshy, Blender)
    type BoneSlotKey =
      | 'hips'
      | 'spine'
      | 'chest'
      | 'neck'
      | 'head'
      | 'leftArm'
      | 'leftForeArm'
      | 'leftHand'
      | 'rightArm'
      | 'rightForeArm'
      | 'rightHand'
      | 'leftUpLeg'
      | 'leftLeg'
      | 'leftFoot'
      | 'rightUpLeg'
      | 'rightLeg'
      | 'rightFoot';
    interface CustomRigHandle {
      wrapper: THREE.Group;
      basePos: THREE.Vector3;
      bones: Partial<Record<BoneSlotKey, { bone: THREE.Object3D; restQuat: THREE.Quaternion }>>;
    }
    let activeCustomRig: CustomRigHandle | null = null;
    const gltfLoader = new GLTFLoader();

    const disposeObject3D = (target: THREE.Object3D) => {
      target.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
          else obj.material?.dispose();
        }
      });
    };

    const matchCustomHumanoidBones = (modelRoot: THREE.Object3D) => {
      const bones: CustomRigHandle['bones'] = {};
      const matchers: Array<[BoneSlotKey, RegExp]> = [
        ['hips', /^(mixamorig[:_]?)?hips$/i],
        ['spine', /^(mixamorig[:_]?)?spine$/i],
        ['chest', /^(mixamorig[:_]?)?(spine2|upperchest|chest|spine1)$/i],
        ['neck', /^(mixamorig[:_]?)?neck$/i],
        ['head', /^(mixamorig[:_]?)?head$/i],
        ['leftArm', /^(mixamorig[:_]?)?(leftarm|leftupperarm|left_upper_arm|upper_arm\.l)$/i],
        ['leftForeArm', /^(mixamorig[:_]?)?(leftforearm|leftlowerarm|left_lower_arm|forearm\.l)$/i],
        ['leftHand', /^(mixamorig[:_]?)?(lefthand|left_hand|hand\.l)$/i],
        ['rightArm', /^(mixamorig[:_]?)?(rightarm|rightupperarm|right_upper_arm|upper_arm\.r)$/i],
        ['rightForeArm', /^(mixamorig[:_]?)?(rightforearm|rightlowerarm|right_lower_arm|forearm\.r)$/i],
        ['rightHand', /^(mixamorig[:_]?)?(righthand|right_hand|hand\.r)$/i],
        ['leftUpLeg', /^(mixamorig[:_]?)?(leftupleg|leftthigh|left_upper_leg|thigh\.l)$/i],
        ['leftLeg', /^(mixamorig[:_]?)?(leftleg|leftshin|leftlowerleg|left_lower_leg|shin\.l)$/i],
        ['leftFoot', /^(mixamorig[:_]?)?(leftfoot|left_foot|foot\.l)$/i],
        ['rightUpLeg', /^(mixamorig[:_]?)?(rightupleg|rightthigh|right_upper_leg|thigh\.r)$/i],
        ['rightLeg', /^(mixamorig[:_]?)?(rightleg|rightshin|rightlowerleg|right_lower_leg|shin\.r)$/i],
        ['rightFoot', /^(mixamorig[:_]?)?(rightfoot|right_foot|foot\.r)$/i],
      ];
      modelRoot.traverse(node => {
        const clean = node.name.replace(/\s+/g, '');
        for (const [slot, regex] of matchers) {
          if (!bones[slot] && regex.test(clean)) {
            bones[slot] = { bone: node, restQuat: node.quaternion.clone() };
          }
        }
      });
      return bones;
    };

    const _deltaQuat = new THREE.Quaternion();
    const _deltaEuler = new THREE.Euler(0, 0, 0, 'XYZ');
    const _targetQuat = new THREE.Quaternion();

    const applyDeltaToCustomBone = (
      entry: { bone: THREE.Object3D; restQuat: THREE.Quaternion } | undefined,
      rx: number,
      ry: number,
      rz: number,
      slerpAlpha: number
    ) => {
      if (!entry) return;
      _deltaEuler.set(rx, ry, rz, 'XYZ');
      _deltaQuat.setFromEuler(_deltaEuler);
      _targetQuat.copy(entry.restQuat).multiply(_deltaQuat);
      entry.bone.quaternion.slerp(_targetQuat, slerpAlpha);
    };

    const removeCustomModel = () => {
      if (activeCustomRig) {
        scene.remove(activeCustomRig.wrapper);
        disposeObject3D(activeCustomRig.wrapper);
        activeCustomRig = null;
      }
      femaleObjs.forEach(o => {
        o.visible = genderRef.current === 'female';
      });
      maleObjs.forEach(o => {
        o.visible = genderRef.current === 'male';
      });
      setCustomModelName(null);
      setCustomModelError(null);
    };

    clearCustomGlbRef.current = removeCustomModel;

    loadCustomGlbRef.current = (file: File) => {
      setCustomModelError(null);
      const url = URL.createObjectURL(file);
      gltfLoader.load(
        url,
        gltf => {
          URL.revokeObjectURL(url);
          if (disposed) {
            disposeObject3D(gltf.scene);
            return;
          }
          if (activeCustomRig) {
            scene.remove(activeCustomRig.wrapper);
            disposeObject3D(activeCustomRig.wrapper);
          }
          const loaded = gltf.scene;
          loaded.traverse(obj => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = cast;
              obj.receiveShadow = cast;
            }
          });
          const box = new THREE.Box3().setFromObject(loaded);
          const size = new THREE.Vector3();
          box.getSize(size);
          const height = Math.max(0.1, size.y);
          const scaleFactor = 1.70 / height;
          loaded.scale.setScalar(scaleFactor);
          loaded.updateMatrixWorld(true);
          const scaledBox = new THREE.Box3().setFromObject(loaded);
          const center = new THREE.Vector3();
          scaledBox.getCenter(center);

          const wrapper = new THREE.Group();
          loaded.position.set(-center.x, D.matTopY - scaledBox.min.y, -center.z);
          wrapper.add(loaded);
          scene.add(wrapper);

          const matchedBones = matchCustomHumanoidBones(loaded);
          activeCustomRig = {
            wrapper,
            basePos: new THREE.Vector3(0, 0, 0),
            bones: matchedBones,
          };

          femaleObjs.forEach(o => {
            o.visible = false;
          });
          maleObjs.forEach(o => {
            o.visible = false;
          });
          setCustomModelName(file.name);
        },
        undefined,
        () => {
          URL.revokeObjectURL(url);
          setCustomModelError('Could not parse this file. Please upload a standard .glb or .gltf 3D human character.');
        }
      );
    };

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastTick) / 1000, 0.1);
      lastTick = now;
      if (isPlayingRef.current) {
        elapsedTotal += dt;
      }

      if (autoRotateRef.current && !isDragging) {
        spherical.theta += dt * 0.40;
        updateCameraFromSpherical();
      }

      const target = targetPoseRef.current;
      if (target && target.pose3D) {
        const jr = target.pose3D;
        const breathAmp = isPlayingRef.current ? 0.018 : 0.008;
        const breathSway = Math.sin(elapsedTotal * 1.5) * breathAmp;

        root.position.x = dampVal(root.position.x, jr.torsoPosition?.x ?? 0, dt);
        root.position.y = dampVal(root.position.y, jr.torsoPosition?.y ?? 0.964, dt);
        root.position.z = dampVal(root.position.z, jr.torsoPosition?.z ?? 0, dt);

        root.rotation.x = dampVal(root.rotation.x, jr.torsoRotation?.x ?? 0, dt);
        root.rotation.y = dampVal(root.rotation.y, jr.torsoRotation?.y ?? 0, dt);
        root.rotation.z = dampVal(root.rotation.z, jr.torsoRotation?.z ?? 0, dt);

        spine.rotation.x = dampVal(spine.rotation.x, jr.spineRotation?.x ?? 0, dt);
        spine.rotation.y = dampVal(spine.rotation.y, jr.spineRotation?.y ?? 0, dt);
        spine.rotation.z = dampVal(spine.rotation.z, jr.spineRotation?.z ?? 0, dt);

        chest.rotation.x = dampVal(chest.rotation.x, (jr.chestRotation?.x ?? 0) + breathSway, dt);
        chest.rotation.y = dampVal(chest.rotation.y, jr.chestRotation?.y ?? 0, dt);
        chest.rotation.z = dampVal(chest.rotation.z, jr.chestRotation?.z ?? 0, dt);

        head.rotation.x = dampVal(head.rotation.x, (jr.headRotation?.x ?? 0) - breathSway * 0.4, dt);
        head.rotation.y = dampVal(head.rotation.y, jr.headRotation?.y ?? 0, dt);
        head.rotation.z = dampVal(head.rotation.z, jr.headRotation?.z ?? 0, dt);

        leftArm.shoulder.rotation.x = dampVal(leftArm.shoulder.rotation.x, jr.leftArmRotation?.x ?? 0, dt);
        leftArm.shoulder.rotation.y = dampVal(leftArm.shoulder.rotation.y, jr.leftArmRotation?.y ?? 0, dt);
        leftArm.shoulder.rotation.z = dampVal(leftArm.shoulder.rotation.z, jr.leftArmRotation?.z ?? 0, dt);
        leftArm.forearm.rotation.x = dampVal(leftArm.forearm.rotation.x, jr.leftForearmRotation?.x ?? 0, dt);
        leftArm.forearm.rotation.y = dampVal(leftArm.forearm.rotation.y, jr.leftForearmRotation?.y ?? 0, dt);
        leftArm.forearm.rotation.z = dampVal(leftArm.forearm.rotation.z, jr.leftForearmRotation?.z ?? 0, dt);
        leftArm.wrist.rotation.x = dampVal(leftArm.wrist.rotation.x, jr.leftWristRotation?.x ?? 0, dt);
        leftArm.wrist.rotation.y = dampVal(leftArm.wrist.rotation.y, jr.leftWristRotation?.y ?? 0, dt);
        leftArm.wrist.rotation.z = dampVal(leftArm.wrist.rotation.z, jr.leftWristRotation?.z ?? 0, dt);

        rightArm.shoulder.rotation.x = dampVal(rightArm.shoulder.rotation.x, jr.rightArmRotation?.x ?? 0, dt);
        rightArm.shoulder.rotation.y = dampVal(rightArm.shoulder.rotation.y, jr.rightArmRotation?.y ?? 0, dt);
        rightArm.shoulder.rotation.z = dampVal(rightArm.shoulder.rotation.z, jr.rightArmRotation?.z ?? 0, dt);
        rightArm.forearm.rotation.x = dampVal(rightArm.forearm.rotation.x, jr.rightForearmRotation?.x ?? 0, dt);
        rightArm.forearm.rotation.y = dampVal(rightArm.forearm.rotation.y, jr.rightForearmRotation?.y ?? 0, dt);
        rightArm.forearm.rotation.z = dampVal(rightArm.forearm.rotation.z, jr.rightForearmRotation?.z ?? 0, dt);
        rightArm.wrist.rotation.x = dampVal(rightArm.wrist.rotation.x, jr.rightWristRotation?.x ?? 0, dt);
        rightArm.wrist.rotation.y = dampVal(rightArm.wrist.rotation.y, jr.rightWristRotation?.y ?? 0, dt);
        rightArm.wrist.rotation.z = dampVal(rightArm.wrist.rotation.z, jr.rightWristRotation?.z ?? 0, dt);

        leftLeg.hip.rotation.x = dampVal(leftLeg.hip.rotation.x, jr.leftLegRotation?.x ?? 0, dt);
        leftLeg.hip.rotation.y = dampVal(leftLeg.hip.rotation.y, jr.leftLegRotation?.y ?? 0, dt);
        leftLeg.hip.rotation.z = dampVal(leftLeg.hip.rotation.z, jr.leftLegRotation?.z ?? 0, dt);
        leftLeg.knee.rotation.x = dampVal(leftLeg.knee.rotation.x, jr.leftCalfRotation?.x ?? 0, dt);
        leftLeg.knee.rotation.y = dampVal(leftLeg.knee.rotation.y, jr.leftCalfRotation?.y ?? 0, dt);
        leftLeg.knee.rotation.z = dampVal(leftLeg.knee.rotation.z, jr.leftCalfRotation?.z ?? 0, dt);
        leftLeg.ankle.rotation.x = dampVal(leftLeg.ankle.rotation.x, jr.leftAnkleRotation?.x ?? 0, dt);
        leftLeg.ankle.rotation.y = dampVal(leftLeg.ankle.rotation.y, jr.leftAnkleRotation?.y ?? 0, dt);
        leftLeg.ankle.rotation.z = dampVal(leftLeg.ankle.rotation.z, jr.leftAnkleRotation?.z ?? 0, dt);

        rightLeg.hip.rotation.x = dampVal(rightLeg.hip.rotation.x, jr.rightLegRotation?.x ?? 0, dt);
        rightLeg.hip.rotation.y = dampVal(rightLeg.hip.rotation.y, jr.rightLegRotation?.y ?? 0, dt);
        rightLeg.hip.rotation.z = dampVal(rightLeg.hip.rotation.z, jr.rightLegRotation?.z ?? 0, dt);
        rightLeg.knee.rotation.x = dampVal(rightLeg.knee.rotation.x, jr.rightCalfRotation?.x ?? 0, dt);
        rightLeg.knee.rotation.y = dampVal(rightLeg.knee.rotation.y, jr.rightCalfRotation?.y ?? 0, dt);
        rightLeg.knee.rotation.z = dampVal(rightLeg.knee.rotation.z, jr.rightCalfRotation?.z ?? 0, dt);
        rightLeg.ankle.rotation.x = dampVal(rightLeg.ankle.rotation.x, jr.rightAnkleRotation?.x ?? 0, dt);
        rightLeg.ankle.rotation.y = dampVal(rightLeg.ankle.rotation.y, jr.rightAnkleRotation?.y ?? 0, dt);
        rightLeg.ankle.rotation.z = dampVal(rightLeg.ankle.rotation.z, jr.rightAnkleRotation?.z ?? 0, dt);

        if (activeCustomRig) {
          const slerpAlpha = 1 - Math.exp(-dampSpeed * dt);
          const b = activeCustomRig.bones;
          activeCustomRig.wrapper.position.y = dampVal(
            activeCustomRig.wrapper.position.y,
            Math.max(0, (jr.torsoPosition?.y ?? 0.964) - 0.964),
            dt
          );
          applyDeltaToCustomBone(b.hips, jr.torsoRotation?.x ?? 0, jr.torsoRotation?.y ?? 0, jr.torsoRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.spine, jr.spineRotation?.x ?? 0, jr.spineRotation?.y ?? 0, jr.spineRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.chest, (jr.chestRotation?.x ?? 0) + breathSway, jr.chestRotation?.y ?? 0, jr.chestRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.head, (jr.headRotation?.x ?? 0) - breathSway * 0.4, jr.headRotation?.y ?? 0, jr.headRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.leftArm, jr.leftArmRotation?.x ?? 0, jr.leftArmRotation?.y ?? 0, jr.leftArmRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.leftForeArm, jr.leftForearmRotation?.x ?? 0, jr.leftForearmRotation?.y ?? 0, jr.leftForearmRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.leftHand, jr.leftWristRotation?.x ?? 0, jr.leftWristRotation?.y ?? 0, jr.leftWristRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.rightArm, jr.rightArmRotation?.x ?? 0, jr.rightArmRotation?.y ?? 0, jr.rightArmRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.rightForeArm, jr.rightForearmRotation?.x ?? 0, jr.rightForearmRotation?.y ?? 0, jr.rightForearmRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.rightHand, jr.rightWristRotation?.x ?? 0, jr.rightWristRotation?.y ?? 0, jr.rightWristRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.leftUpLeg, jr.leftLegRotation?.x ?? 0, jr.leftLegRotation?.y ?? 0, jr.leftLegRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.leftLeg, jr.leftCalfRotation?.x ?? 0, jr.leftCalfRotation?.y ?? 0, jr.leftCalfRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.leftFoot, jr.leftAnkleRotation?.x ?? 0, jr.leftAnkleRotation?.y ?? 0, jr.leftAnkleRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.rightUpLeg, jr.rightLegRotation?.x ?? 0, jr.rightLegRotation?.y ?? 0, jr.rightLegRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.rightLeg, jr.rightCalfRotation?.x ?? 0, jr.rightCalfRotation?.y ?? 0, jr.rightCalfRotation?.z ?? 0, slerpAlpha);
          applyDeltaToCustomBone(b.rightFoot, jr.rightAnkleRotation?.x ?? 0, jr.rightAnkleRotation?.y ?? 0, jr.rightAnkleRotation?.z ?? 0, slerpAlpha);
        }

        updateShadowFootprint();
      }

      const showChakras = chakrasVisibleRef.current;
      for (let idx = 0; idx < chakraMeshes.length; idx++) {
        const cMesh = chakraMeshes[idx];
        cMesh.visible = showChakras;
        if (showChakras) {
          const s = Math.sin(elapsedTotal * 3 + idx * 0.8) * 0.14 + 1.0;
          cMesh.scale.set(s, s, s);
        }
      }

      renderer.render(scene, camera);

      if (!firstFrameDone) {
        firstFrameDone = true;
        setIsSceneLoading(false);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        animFrameId = requestAnimationFrame(tick);
      }
    };

    animFrameId = requestAnimationFrame(tick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(animFrameId);
      if (swTimerId) clearTimeout(swTimerId);
      window.removeEventListener('resize', handleResize);
      domEl.removeEventListener('webglcontextlost', handleContextLost);
      domEl.removeEventListener('webglcontextrestored', handleContextRestored);
      domEl.removeEventListener('mousedown', onPointerDown);
      domEl.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      domEl.removeEventListener('touchstart', onPointerDown);
      domEl.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);

      if (activeCustomRig) {
        scene.remove(activeCustomRig.wrapper);
        disposeObject3D(activeCustomRig.wrapper);
        activeCustomRig = null;
      }
      skeletonsToDispose.forEach(s => s.dispose());
      disposeObject3D(scene);
      shadowTex.dispose();
      matTex.dispose();
      femaleFaceTex.dispose();
      maleFaceTex.dispose();
      maleTorsoTex.dispose();
      skinBumpTex.dispose();
      fabricBumpTex.dispose();
      kurtiTex.dispose();
      saffronDhotiTex.dispose();
      envTarget.dispose();
      roomEnv.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      scene.clear();
      cameraSyncRef.current = null;
      cameraZoomRef.current = null;
      loadCustomGlbRef.current = null;
      clearCustomGlbRef.current = null;
      genderGroupsRef.current = { female: [], male: [] };
    };
  }, [isDarkMode]);

  const setPresetView = (view: 'perspective' | 'front' | 'side' | 'top') => {
    setCameraView(view);
    const sync = cameraSyncRef.current;
    if (!sync) return;
    if (view === 'front') {
      sync(0, Math.PI / 2.28, 3.25);
    } else if (view === 'side') {
      sync(Math.PI / 2, Math.PI / 2.22, 3.35);
    } else if (view === 'top') {
      sync(0, 0.14, 3.8);
    } else {
      sync(Math.PI / 5, Math.PI / 2.65, 3.45);
    }
  };

  const isSa = currentLanguage === 'sa';
  const isHi = ['hi', 'mew', 'mar', 'dhu', 'she', 'har', 'wag', 'bho'].includes(currentLanguage);
  const isUr = currentLanguage === 'ur';

  return (
    <div className="space-y-3">
      <div
        data-testid="yoga-3d-canvas"
        data-pose={pose.id}
        data-gender={modelGender}
        className="relative w-full h-[460px] sm:h-[520px] rounded-2xl overflow-hidden border border-[#d9cbb8] dark:border-[#273154] bg-[#f4ebd9] dark:bg-[#0a0d18] shadow-sm"
      >
        {/* WebGL Canvas Mount */}
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing select-none" />

        {/* Loading Overlay while initializing 3D rig & environment */}
        {isSceneLoading && !webglError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#f4ebd9]/95 dark:bg-[#0a0d18]/95 text-[#26336b] dark:text-indigo-200 gap-2">
            <Loader2 className="w-7 h-7 animate-spin" />
            <span className="text-xs font-semibold tracking-wide">
              {isSa ? 'त्रि-आयामी-योगमञ्चः सज्जीक्रियते...' : isHi ? '3D योग स्टूडियो लोड हो रहा है...' : isUr ? '3D یوگا اسٹوڈیو لوڈ ہو رہا ہے...' : 'Loading 3D Yoga Practitioner...'}
            </span>
          </div>
        )}

        {/* Graceful Fallback if WebGL unavailable */}
        {webglError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-[#fbf8f3] dark:bg-[#0e1222] text-[#3e2a1e] dark:text-stone-200 gap-3">
            <AlertCircle className="w-8 h-8 text-[#8a4626]" />
            <div className="space-y-1 max-w-md">
              <h4 className="font-bold text-sm">{pose.sanskritName} — {pose.englishName}</h4>
              <p className="text-xs text-stone-600 dark:text-stone-300">{webglError}</p>
            </div>
          </div>
        )}

        {/* Top HUD Bar */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between pointer-events-none gap-2">
          <div className="bg-[#fbf8f3]/95 dark:bg-[#13182b]/95 px-3.5 py-2 rounded-xl border border-[#d9cbb8] dark:border-[#273154] shadow-sm pointer-events-auto">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#26336b] dark:text-indigo-200">
                {isSa ? pose.sanskritName : isHi ? pose.hindiName : isUr ? pose.urduName : pose.englishName}
              </h3>
              <span className="text-[11px] font-semibold text-[#8a4626] dark:text-amber-300 border-l border-[#d9cbb8] dark:border-[#323f6b] pl-2">
                {pose.difficulty}
              </span>
            </div>
            <div className="text-[11px] text-[#6b5344] dark:text-stone-300 mt-0.5 font-medium flex items-center gap-1.5">
              {pose.chartNumber ? (
                <span className="font-mono font-bold text-[#8a4626] dark:text-amber-300">
                  #{pose.chartNumber}
                </span>
              ) : null}
              <span>{pose.sanskritName}</span>
              <span>·</span>
              <span className="text-[#26336b] dark:text-indigo-300 font-semibold">{pose.category}</span>
            </div>
          </div>

          {/* Right HUD: Female/Male Model Selector + Breathing Pacing */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <div className="bg-[#fbf8f3]/95 dark:bg-[#13182b]/95 p-1 rounded-xl border border-[#d9cbb8] dark:border-[#273154] shadow-sm flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300 ml-1" />
              <button
                type="button"
                data-testid="model-gender-female"
                onClick={() => onModelGenderChange('female')}
                className={`px-2 py-1 rounded-lg text-xs font-bold transition ${
                  modelGender === 'female'
                    ? 'bg-[#26336b] text-[#fbf8f3]'
                    : 'text-[#5a4233] dark:text-stone-300 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647]'
                }`}
              >
                {isSa ? 'महिला' : isHi ? 'महिला' : isUr ? 'خاتون' : 'Female'}
              </button>
              <button
                type="button"
                data-testid="model-gender-male"
                onClick={() => onModelGenderChange('male')}
                className={`px-2 py-1 rounded-lg text-xs font-bold transition ${
                  modelGender === 'male'
                    ? 'bg-[#26336b] text-[#fbf8f3]'
                    : 'text-[#5a4233] dark:text-stone-300 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647]'
                }`}
              >
                {isSa ? 'पुरुषः' : isHi ? 'पुरुष' : isUr ? 'مرد' : 'Male'}
              </button>
            </div>

            <div className="bg-[#fbf8f3]/95 dark:bg-[#13182b]/95 px-3 py-1.5 rounded-xl border border-[#d9cbb8] dark:border-[#273154] shadow-sm flex items-center gap-2">
              <Wind
                className={`w-3.5 h-3.5 ${
                  breathPhase === 'inhale'
                    ? 'text-[#26336b] dark:text-indigo-300'
                    : breathPhase === 'hold'
                    ? 'text-[#8a4626] dark:text-amber-300'
                    : 'text-sky-700 dark:text-sky-300'
                }`}
              />
              <div className="text-[11px]">
                <span className="font-bold text-[#2f2219] dark:text-stone-100 capitalize">
                  {isSa
                    ? breathPhase === 'inhale'
                      ? 'पूरकः'
                      : breathPhase === 'hold'
                      ? 'कुम्भकः'
                      : 'रेचकः'
                    : isHi
                    ? breathPhase === 'inhale'
                      ? 'श्वास लें'
                      : breathPhase === 'hold'
                      ? 'रोकें'
                      : 'छोड़ें'
                    : isUr
                    ? breathPhase === 'inhale'
                      ? 'سانس لیں'
                      : breathPhase === 'hold'
                      ? 'روکیں'
                      : 'سانس چھوڑیں'
                    : breathPhase}
                </span>
                <div className="w-14 h-1 bg-[#e5d9c7] dark:bg-[#1e2647] rounded-full mt-1 overflow-hidden">
                  <div
                    className="h-full bg-[#26336b] dark:bg-indigo-400"
                    style={{ width: `${Math.round(breathProgress * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Camera & Attire Controls */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="bg-[#fbf8f3]/95 dark:bg-[#13182b]/95 p-1 rounded-xl border border-[#d9cbb8] dark:border-[#273154] shadow-md flex items-center gap-1 pointer-events-auto">
            <button
              type="button"
              onClick={() => setPresetView('perspective')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                cameraView === 'perspective'
                  ? 'bg-[#26336b] text-[#fbf8f3]'
                  : 'text-[#4a3728] dark:text-stone-200 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647]'
              }`}
            >
              3D Orbit
            </button>
            <button
              type="button"
              onClick={() => setPresetView('front')}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition ${
                cameraView === 'front'
                  ? 'bg-[#26336b] text-[#fbf8f3]'
                  : 'text-[#4a3728] dark:text-stone-200 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647]'
              }`}
            >
              {isSa ? 'सम्मुखम्' : isHi ? 'सामने' : isUr ? 'سامنے' : 'Front'}
            </button>
            <button
              type="button"
              onClick={() => setPresetView('side')}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition ${
                cameraView === 'side'
                  ? 'bg-[#26336b] text-[#fbf8f3]'
                  : 'text-[#4a3728] dark:text-stone-200 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647]'
              }`}
            >
              {isSa ? 'पार्श्वम्' : isHi ? 'पार्श्व' : isUr ? 'پہلو' : 'Side'}
            </button>
            <button
              type="button"
              onClick={() => setPresetView('top')}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition ${
                cameraView === 'top'
                  ? 'bg-[#26336b] text-[#fbf8f3]'
                  : 'text-[#4a3728] dark:text-stone-200 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647]'
              }`}
            >
              {isSa ? 'ऊर्ध्वम्' : isHi ? 'ऊपर' : isUr ? 'اوپر' : 'Top'}
            </button>
          </div>

          <div className="bg-[#fbf8f3]/95 dark:bg-[#13182b]/95 p-1 rounded-xl border border-[#d9cbb8] dark:border-[#273154] shadow-md flex items-center gap-1 pointer-events-auto">
            <div className="flex items-center gap-1 px-1.5 py-0.5 border-r border-[#d9cbb8] dark:border-[#273154]">
              <Palette className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300" />
              <button
                type="button"
                onClick={() => setOutfitColor('classic')}
                aria-label="Royal Classical Indian Attire"
                title="Royal Classical Indian Attire"
                className={`w-3.5 h-3.5 rounded-full bg-[#28356b] ring-1 transition ${
                  outfitColor === 'classic' ? 'ring-2 ring-[#dca53a] scale-110' : 'opacity-70'
                }`}
              />
              <button
                type="button"
                onClick={() => setOutfitColor('brown')}
                aria-label="Earthy Terracotta Cotton Outfit"
                title="Earthy Terracotta Cotton Outfit"
                className={`w-3.5 h-3.5 rounded-full bg-[#8b4e2b] ring-1 transition ${
                  outfitColor === 'brown' ? 'ring-2 ring-[#26336b] scale-110' : 'opacity-70'
                }`}
              />
              <button
                type="button"
                onClick={() => setOutfitColor('ivory')}
                aria-label="Warm Ivory Khadi Outfit"
                title="Warm Ivory Khadi Outfit"
                className={`w-3.5 h-3.5 rounded-full bg-[#eee5d5] border border-[#b9a389] ring-1 transition ${
                  outfitColor === 'ivory' ? 'ring-2 ring-[#26336b] scale-110' : 'opacity-70'
                }`}
              />
              <button
                type="button"
                onClick={() => setOutfitColor('indigo')}
                aria-label="Neel Indigo Cotton Outfit"
                title="Neel Indigo Cotton Outfit"
                className={`w-3.5 h-3.5 rounded-full bg-[#27476e] ring-1 transition ${
                  outfitColor === 'indigo' ? 'ring-2 ring-[#dca53a] scale-110' : 'opacity-70'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={() => cameraZoomRef.current?.(-0.45)}
              aria-label="Zoom in"
              title="Zoom in"
              className="p-1.5 text-[#4a3728] dark:text-stone-200 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647] rounded-lg text-xs"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => cameraZoomRef.current?.(0.45)}
              aria-label="Zoom out"
              title="Zoom out"
              className="p-1.5 text-[#4a3728] dark:text-stone-200 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647] rounded-lg text-xs"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setIsChakrasVisible(v => !v)}
              className={`px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                isChakrasVisible
                  ? 'bg-[#8a4626] text-[#fbf8f3]'
                  : 'text-[#4a3728] dark:text-stone-200 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647]'
              }`}
              title="Toggle 7 Chakras energy points"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isSa ? 'चक्राणि' : isHi ? 'चक्र' : isUr ? 'چکر' : 'Chakras'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsAutoRotating(v => !v)}
              aria-label="Toggle 360 rotation"
              aria-pressed={isAutoRotating}
              title="Toggle 360 rotation"
              className={`p-1.5 rounded-lg text-xs font-semibold transition ${
                isAutoRotating
                  ? 'bg-[#26336b] text-[#fbf8f3]'
                  : 'text-[#4a3728] dark:text-stone-200 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647]'
              }`}
            >
              <Compass className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setPresetView('perspective')}
              aria-label="Reset camera view"
              title="Reset camera view"
              className="p-1.5 text-[#4a3728] dark:text-stone-200 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647] rounded-lg text-xs font-semibold"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".glb,.gltf"
              className="hidden"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) loadCustomGlbRef.current?.(file);
                e.target.value = '';
              }}
            />
            {customModelName ? (
              <button
                type="button"
                onClick={() => clearCustomGlbRef.current?.()}
                title={`Using custom model: ${customModelName}. Click to restore built-in instructor.`}
                className="px-2 py-1 rounded-lg text-[11px] font-bold bg-[#8a4626] text-[#fbf8f3] inline-flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                <span className="max-w-[90px] truncate">{customModelName}</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="upload-custom-glb-btn"
                onClick={() => fileInputRef.current?.click()}
                title="Import a rigged .glb or .gltf 3D human character (e.g. from Avaturn, Ready Player Me, Mixamo, or Blender)"
                className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[#26336b] dark:text-indigo-200 hover:bg-[#ebe1d1] dark:hover:bg-[#1e2647] inline-flex items-center gap-1 border-l border-[#d9cbb8] dark:border-[#273154] pl-2"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Load .glb</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {customModelError && (
        <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2">
          <span>{customModelError}</span>
          <button type="button" onClick={() => setCustomModelError(null)} className="text-rose-600 font-bold">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Pose Playback & Flow Transport Controls Bar */}
      <div className="p-3 rounded-2xl bg-[#fbf8f3] dark:bg-[#13182b] border border-[#d9cbb8] dark:border-[#273154] shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="pose-play-pause-btn"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#26336b] hover:bg-[#1d2754] text-[#fbf8f3] transition shadow-xs"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? (isUr ? 'روکیں' : isHi ? 'रोकें' : 'Pause') : (isUr ? 'چلائیں' : isHi ? 'चलाएं' : 'Play')}</span>
          </button>

          <button
            type="button"
            data-testid="pose-restart-btn"
            onClick={onRestartPose}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#f0e6d6] hover:bg-[#e5d5bc] dark:bg-[#1a213b] dark:hover:bg-[#242e52] text-[#4a3728] dark:text-stone-200 border border-[#d9cbb8] dark:border-[#323f6b] transition"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>{isUr ? 'دوبارہ' : isHi ? 'पुनः आरंभ' : 'Restart'}</span>
          </button>

          <button
            type="button"
            data-testid="pose-next-btn"
            onClick={onNextPose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#8a4626] hover:bg-[#70371c] text-[#fbf8f3] transition shadow-xs"
          >
            <span>{isUr ? 'اگلا آسن' : isHi ? 'अगला आसन' : 'Next Pose'}</span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#5a4233] dark:text-stone-300">
          {typeof poseTimeRemaining === 'number' && (
            <span className="font-mono font-bold text-[#26336b] dark:text-indigo-300">
              {Math.max(0, poseTimeRemaining)}s
            </span>
          )}
          <span className="hidden sm:inline text-[11px] text-[#7c614f] dark:text-stone-400">
            Drag to rotate 360° · Scroll or +/- to zoom · Custom .glb supported
          </span>
        </div>
      </div>
    </div>
  );
};
