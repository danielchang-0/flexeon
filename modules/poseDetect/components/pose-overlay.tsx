import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { PoseData } from './pose-detection';

interface PoseOverlayProps {
  poseData: PoseData | null;
  isModelLoaded: boolean;
}

const POSE_CONNECTIONS: [string, string][] = [
  // Face
  ['nose', 'leftEye'],
  ['nose', 'rightEye'],
  ['leftEye', 'leftEar'],
  ['rightEye', 'rightEar'],
  
  // Body
  ['leftShoulder', 'rightShoulder'],
  ['leftShoulder', 'leftElbow'],
  ['leftElbow', 'leftWrist'],
  ['rightShoulder', 'rightElbow'],
  ['rightElbow', 'rightWrist'],
  ['leftShoulder', 'leftHip'],
  ['rightShoulder', 'rightHip'],
  ['leftHip', 'rightHip'],
  
  // Legs
  ['leftHip', 'leftKnee'],
  ['leftKnee', 'leftAnkle'],
  ['rightHip', 'rightKnee'],
  ['rightKnee', 'rightAnkle'],
];

const MIN_POINT_SCORE = 0.10; // base threshold for dots
const MIN_LINK_SCORE = 0.25; // base threshold for lines
const MAX_LINK_FACTOR = 5.0; // legacy cap (edge-specific caps applied below)
const APPEAR_SCORE = 0.5; // base show when >= this
const DISAPPEAR_SCORE = 0.35; // base hide when < this for a while
const APPEAR_STREAK = 1; // quick appear
const DISAPPEAR_STREAK = 3; // slower disappear
// Edge hysteresis to keep lines steady
const EDGE_APPEAR_STREAK = 1;
const EDGE_DISAPPEAR_STREAK = 3;
// Persistence and smoothing
const MAX_AGE_MS = 1200; // base keep last-known up to 1.2s
const ALPHA = 0.35; // blend current with last (lower = steadier)
// Visuals
const POINT_RADIUS = 7; // bigger points
const LINE_WIDTH = 3;  // bolder lines

const PoseOverlay: React.FC<PoseOverlayProps> = ({ poseData, isModelLoaded }) => {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const { width, height } = layout;
  const hasSize = width > 0 && height > 0;
  const keypoints = poseData?.keypoints ?? [];
  const kpStateRef = useRef(new Map<string, { good: number; bad: number; visible: boolean }>());
  const edgeStateRef = useRef(new Map<string, { good: number; bad: number; visible: boolean }>());
  const lastKPRef = useRef(new Map<string, { x: number; y: number; score: number; ts: number }>());

  // Per-keypoint threshold helpers: hips (and optionally knees/ankles) are often lower-confidence.
  const roleOf = (name: string) => {
    if (name.includes('Hip')) return 'hip';
    if (name.includes('Knee') || name.includes('Ankle')) return 'leg';
    return 'default';
  };
  const minPointFor = (name: string) => (roleOf(name) === 'hip' ? 0.03 : MIN_POINT_SCORE);
  const appearFor = (name: string) => (roleOf(name) === 'hip' ? 0.40 : APPEAR_SCORE);
  const disappearFor = (name: string) => (roleOf(name) === 'hip' ? 0.28 : DISAPPEAR_SCORE);
  const ageMsFor = (name: string) => (roleOf(name) === 'hip' ? 3000 : MAX_AGE_MS);

  // Map normalized [0..1] model coords (square center-crop of source) to the on-screen preview
  const map = useMemo(() => {
    const srcW = poseData?.sourceWidth ?? 0;
    const srcH = poseData?.sourceHeight ?? 0;
    if (!srcW || !srcH || !width || !height) {
      return { offX: 0, offY: 0, size: Math.min(width, height) };
    }
    // 1) Compute displayed image size (aspect-fill of src into view)
    const scale = Math.max(width / srcW, height / srcH);
    const dispW = srcW * scale;
    const dispH = srcH * scale;
    const imgOffX = (width - dispW) / 2;
    const imgOffY = (height - dispH) / 2;
    // 2) Model uses square center-crop of the source
    const squareSrc = Math.min(srcW, srcH);
    const squareDisp = squareSrc * scale;
    const cropOffXInImg = (dispW - squareDisp) / 2;
    const cropOffYInImg = (dispH - squareDisp) / 2;
    const offX = imgOffX + cropOffXInImg;
    const offY = imgOffY + cropOffYInImg;
    return { offX, offY, size: squareDisp };
  }, [poseData?.sourceWidth, poseData?.sourceHeight, width, height]);

  const getKeypoint = (name:string) : { x: number; y: number; name: string; score?: number } | undefined => {
    return keypoints?.find(kp => kp.name === name)
  }
  const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const clampPx = (v: number, min = 0, max = 0) => (v < min ? min : v > max ? max : v);

  // Update hysteresis visibility per keypoint (relaxed): mark visible quickly, hold longer
  const now = Date.now();
  for (const kp of keypoints) {
    const entry = kpStateRef.current.get(kp.name) ?? { good: 0, bad: 0, visible: false };
    const score = kp.score ?? 0;
    if (score >= appearFor(kp.name)) {
      entry.good = entry.good + 1;
      entry.bad = 0;
      if (!entry.visible && entry.good >= APPEAR_STREAK) entry.visible = true;
    } else if (score < disappearFor(kp.name)) {
      entry.bad = entry.bad + 1;
      entry.good = 0;
      if (entry.visible && entry.bad >= DISAPPEAR_STREAK) entry.visible = false;
    }
    kpStateRef.current.set(kp.name, entry);

    // Update last-known with smoothing when we have a minimally good score
    if (score >= minPointFor(kp.name)) {
      const prev = lastKPRef.current.get(kp.name);
      const x = prev ? (ALPHA * kp.x + (1 - ALPHA) * prev.x) : kp.x;
      const y = prev ? (ALPHA * kp.y + (1 - ALPHA) * prev.y) : kp.y;
      lastKPRef.current.set(kp.name, { x, y, score, ts: now });
    }
  }

  // Reference distance from shoulders or hips (normalized)
  const leftShoulder = getKeypoint('leftShoulder');
  const rightShoulder = getKeypoint('rightShoulder');
  const leftHip = getKeypoint('leftHip');
  const rightHip = getKeypoint('rightHip');
  const shoulderRef = (leftShoulder && rightShoulder)
    ? Math.hypot(leftShoulder.x - rightShoulder.x, leftShoulder.y - rightShoulder.y)
    : 0;
  const hipRef = (leftHip && rightHip)
    ? Math.hypot(leftHip.x - rightHip.x, leftHip.y - rightHip.y)
    : 0;
  const torsoLeft = (leftShoulder && leftHip)
    ? Math.hypot(leftShoulder.x - leftHip.x, leftShoulder.y - leftHip.y)
    : 0;
  const torsoRight = (rightShoulder && rightHip)
    ? Math.hypot(rightShoulder.x - rightHip.x, rightShoulder.y - rightHip.y)
    : 0;
  const torsoRef = Math.max(torsoLeft, torsoRight);
  let refDist = Math.max(shoulderRef, hipRef, torsoRef);
  if (!refDist || refDist < 0.12) refDist = 0.25; // better fallback for profile/partial view

  // Edge-specific maximum length factor to prevent bad connections in profile
  const edgeFactorFor = (a: string, b: string) => {
    const set = (a + '-' + b);
    const pair = (x: string, y: string) => set === x + '-' + y || set === y + '-' + x;
    if (pair('leftEye','leftEar') || pair('rightEye','rightEar') || pair('nose','leftEye') || pair('nose','rightEye')) return 1.8; // face
    if (pair('leftShoulder','rightShoulder') || pair('leftHip','rightHip')) return 2.5; // across torso
    if (pair('leftShoulder','leftElbow') || pair('rightShoulder','rightElbow') || pair('leftElbow','leftWrist') || pair('rightElbow','rightWrist')) return 2.4; // arms
    if (pair('leftHip','leftKnee') || pair('rightHip','rightKnee') || pair('leftKnee','leftAnkle') || pair('rightKnee','rightAnkle')) return 2.6; // legs
    if (pair('leftShoulder','leftHip') || pair('rightShoulder','rightHip') || pair('leftShoulder','rightHip') || pair('rightShoulder','leftHip')) return 3.0; // shoulder-hip
    return 3.0; // default
  };

    if (!isModelLoaded) {
      return null;
    }
    return (
        <View
          onLayout={(e) => {
            const { width: w, height: h } = e.nativeEvent.layout;
            if (w !== layout.width || h !== layout.height) setLayout({ width: w, height: h });
          }}
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        >
            {hasSize && (poseData || lastKPRef.current.size > 0) && (
              <Svg width={width} height={height}>
                {/* Points with fallback to last-known */}
                {[...new Set([
                  ...keypoints.map(k => k.name),
                  ...Array.from(lastKPRef.current.keys()),
                ])].map((name) => {
                  const current = getKeypoint(name);
                  const currentScore = current?.score ?? 0;
                  const last = lastKPRef.current.get(name);
                  const kpState = kpStateRef.current.get(name);
                  const ageOk = last ? (now - last.ts) <= ageMsFor(name) : false;
                  const isHip = roleOf(name) === 'hip';
                  const shouldDraw = (current && currentScore >= minPointFor(name)) || ((isHip ? ageOk : (kpState?.visible && ageOk)) && last);
                  if (!shouldDraw || !last) return null;
                  const x = current && currentScore >= minPointFor(name) ? (ALPHA * current.x + (1 - ALPHA) * last.x) : last.x;
                  const y = current && currentScore >= minPointFor(name) ? (ALPHA * current.y + (1 - ALPHA) * last.y) : last.y;
                  const xn = clamp01(x);
                  const yn = clamp01(y);
                  const opacity = Math.max(0.3, Math.min(1, currentScore || last.score));
                  const cx = clampPx(map.offX + xn * map.size, 0, width);
                  const cy = clampPx(map.offY + yn * map.size, 0, height);
                  return (
                    <Circle
                      key={name}
                      cx={cx}
                      cy={cy}
                      r={POINT_RADIUS}
                      fill="blue"
                      opacity={opacity}
                    />
                  );
                })}

                {/* Connections with hysteresis + last-known fallback */}
                {POSE_CONNECTIONS.map(([startPoint, endPoint], id) => {
                  const edgeKey = `${startPoint}-${endPoint}`;
                  const aNow = getKeypoint(startPoint);
                  const bNow = getKeypoint(endPoint);
                  const aLast = lastKPRef.current.get(startPoint);
                  const bLast = lastKPRef.current.get(endPoint);
                  const aState = kpStateRef.current.get(startPoint);
                  const bState = kpStateRef.current.get(endPoint);
                  const aAgeOk = aLast ? (now - aLast.ts) <= ageMsFor(startPoint) : false;
                  const bAgeOk = bLast ? (now - bLast.ts) <= ageMsFor(endPoint) : false;
                  const aScore = aNow?.score ?? 0;
                  const bScore = bNow?.score ?? 0;

                  // Update edge hysteresis
                  const combinedScore = Math.min(aScore, bScore);
                  const e = edgeStateRef.current.get(edgeKey) ?? { good: 0, bad: 0, visible: false };
                  // Reduce appear threshold when hips are involved
                  const edgeAppear = (roleOf(startPoint) === 'hip' || roleOf(endPoint) === 'hip') ? 0.42 : APPEAR_SCORE;
                  const edgeDisappear = (roleOf(startPoint) === 'hip' || roleOf(endPoint) === 'hip') ? 0.30 : DISAPPEAR_SCORE;
                  if (combinedScore >= edgeAppear) {
                    e.good += 1; e.bad = 0; if (!e.visible && e.good >= EDGE_APPEAR_STREAK) e.visible = true;
                  } else if (combinedScore < edgeDisappear) {
                    e.bad += 1; e.good = 0; if (e.visible && e.bad >= EDGE_DISAPPEAR_STREAK) e.visible = false;
                  }
                  edgeStateRef.current.set(edgeKey, e);

                  // Decide draw positions (prefer current if decent, else last-known if recently visible)
                  const aIsHip = roleOf(startPoint) === 'hip';
                  const bIsHip = roleOf(endPoint) === 'hip';
                  const aMinLink = aIsHip ? 0.18 : MIN_LINK_SCORE;
                  const bMinLink = bIsHip ? 0.18 : MIN_LINK_SCORE;
                  const aOk = (aNow && aScore >= aMinLink) || ((aIsHip ? aAgeOk : (aState?.visible && aAgeOk)) && aLast);
                  const bOk = (bNow && bScore >= bMinLink) || ((bIsHip ? bAgeOk : (bState?.visible && bAgeOk)) && bLast);
                  if (!aOk || !bOk || !aLast || !bLast) return null;
                  const ax = aNow && aScore >= MIN_LINK_SCORE ? (ALPHA * aNow.x + (1 - ALPHA) * aLast.x) : aLast.x;
                  const ay = aNow && aScore >= MIN_LINK_SCORE ? (ALPHA * aNow.y + (1 - ALPHA) * aLast.y) : aLast.y;
                  const bx = bNow && bScore >= MIN_LINK_SCORE ? (ALPHA * bNow.x + (1 - ALPHA) * bLast.x) : bLast.x;
                  const by = bNow && bScore >= MIN_LINK_SCORE ? (ALPHA * bNow.y + (1 - ALPHA) * bLast.y) : bLast.y;
                  const axn = clamp01(ax), ayn = clamp01(ay), bxn = clamp01(bx), byn = clamp01(by);

                  const linkLen = Math.hypot(ax - bx, ay - by);
                  const maxLen = refDist * edgeFactorFor(startPoint, endPoint);
                  if (refDist >= 0.1 && linkLen > maxLen) return null;

                  const x1 = clampPx(map.offX + axn * map.size, 0, width);
                  const y1 = clampPx(map.offY + ayn * map.size, 0, height);
                  const x2 = clampPx(map.offX + bxn * map.size, 0, width);
                  const y2 = clampPx(map.offY + byn * map.size, 0, height);
                  return (
                    <Line
                      key={id}
                      x1={x1}
                      x2={x2}
                      y1={y1}
                      y2={y2}
                      stroke="red"
                      strokeWidth={LINE_WIDTH}
                      strokeLinecap="round"
                    />
                  );
                })}
              </Svg>
            )}
        </View>
    )
}

export default PoseOverlay;
