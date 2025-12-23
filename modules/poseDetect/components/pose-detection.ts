import { useCallback, useEffect, useState } from 'react';
import { useTensorflowModel } from 'react-native-fast-tflite';
import { useFrameProcessor } from 'react-native-vision-camera';
import { Worklets } from 'react-native-worklets-core';
import { useResizePlugin } from 'vision-camera-resize-plugin';

export interface Keypoint {
    x:number;
    y:number;
    name:string;
    score?: number;
}

export interface PoseData {
    keypoints: Keypoint[];
    timestamp: number;
    sourceWidth: number;
    sourceHeight: number;
}

export default function usePoseDetection() {
  const [poseData, setPoseData] = useState<PoseData | null>(null);

  const tflite = useTensorflowModel(require("../../../assets/models/movenet-lightning.tflite"));
  const model = tflite.state === 'loaded' ? tflite.model : undefined;
  const { resize } = useResizePlugin();
  const reportError = useCallback((msg: string) => {
    console.error('Frame processor error:', msg);
  }, []);
  const debugLog = useCallback((msg: string) => {
    console.log(msg);
  }, []);

  let warnedNoModel = false;
  // Create JS-bridge functions to call from the Worklet
  const logOnJS = Worklets.createRunOnJS(debugLog);
  const reportOnJS = Worklets.createRunOnJS(reportError);
  const setPoseOnJS = Worklets.createRunOnJS(setPoseData);

  // Log model state transitions so we know if TFLite is loading
  useEffect(() => {
    console.log(`[PoseDetection] tflite state=${tflite.state}`);
  }, [tflite.state]);

  useEffect(() => {
    if (tflite.state === 'loaded' && tflite.model) {
      console.log('TFLite inputs:', tflite.model.inputs);
      console.log('TFLite outputs:', tflite.model.outputs);
    }
  }, [tflite.state]);

  // JS-side debug to confirm updates arrive from worklet
  useEffect(() => {
    if (poseData) {
      console.log('poseData updated:', poseData.keypoints.length, 'keypoints');
    }
  }, [poseData]);

  let didLogStart = false;
  let counter = 0;
  let prevXY: Float32Array | null = null; // [x0,y0,x1,y1,...]
  let prevSeenCounts: Int32Array | null = null; // frames since confidently seen per kp
  // Increase smoothing and add per-frame motion cap to reduce jitter
  const SMOOTHING = 0.95; // higher = smoother
  const LOW_CONF_HOLD_FRAMES = 20; // keep last good pos for this many frames
  const MAX_SANE_STEP = 0.08; // clamp sudden teleports (normalized units)
  const MAX_MOVE = 0.06; // cap per-frame movement after smoothing
  // Latch whether model outputs are pixels or normalized to avoid frame-to-frame flips
  let usePixelCoords: boolean | null = null;
  const INVERT_Y = true; // flip vertical axis if needed
  const processFrame = useFrameProcessor(
    (frame: any) => {
      'worklet';

      if (model == null) {
        if (!warnedNoModel) {
          logOnJS('frame processor: model not ready yet');
          warnedNoModel = true;
        }
        return;
      }

      try {
        if (!didLogStart) {
          logOnJS('frame processor started');
          didLogStart = true;
        }
        // Normalize orientation/mirroring to match screen portrait
        // Map VisionCamera Orientation -> resize-plugin rotation (clockwise)
        let rotation: '0deg' | '90deg' | '180deg' | '270deg' = '0deg'
        const o = frame.orientation as unknown as string
        if (o === 'landscape-left') rotation = '90deg'
        else if (o === 'landscape-right') rotation = '270deg'
        else if (o === 'portrait-upside-down') rotation = '180deg'

        // Effective rotated source size (before square crop)
        const rot90 = rotation === '90deg' || rotation === '270deg'
        const srcW = rot90 ? frame.height : frame.width
        const srcH = rot90 ? frame.width : frame.height

        const input = resize(frame, {
          scale: { width: 192, height: 192 },
          pixelFormat: 'rgb',
          dataType: 'uint8',
          rotation,
          mirror: frame.isMirrored === true,
        });

        if (counter % 30 === 0) {
          logOnJS(`input length: ${input?.length ?? 'n/a'}`)
        }

        const outputs = model.runSync([input]);
        logOnJS(`outputs length: ${outputs ? outputs.length : 'n/a'}`)

        const keypointNames = [
          'nose', 'leftEye', 'rightEye', 'leftEar', 'rightEar',
          'leftShoulder', 'rightShoulder', 'leftElbow', 'rightElbow',
          'leftWrist', 'rightWrist', 'leftHip', 'rightHip',
          'leftKnee', 'rightKnee', 'leftAnkle', 'rightAnkle'
        ];

        let out = outputs && (outputs[0] as unknown as Float32Array | undefined); // flattened 51 floats expected
        if (!out || (out as any).length == null) {
          // Fallback dummy pose (center) to verify overlay path
          const dummy = new Float32Array(17 * 3);
          for (let i = 0; i < 17; i++) {
            dummy[i * 3 + 0] = 0.5; // y
            dummy[i * 3 + 1] = 0.5; // x
            dummy[i * 3 + 2] = 0.9; // score
          }
          out = dummy as unknown as Float32Array;
          logOnJS('using dummy pose fallback');
        } else {
          const s = Array.from({ length: Math.min(6, (out as any).length) }, (_, i) => (out as any)[i]);
          logOnJS(`outputs sample[0..5]: ${s.map(v => (v as any)?.toFixed?.(3) ?? v).join(', ')}`);
        }

        // Determine once if coords are normalized [0..1] or pixels [0..192]
        if (usePixelCoords == null) {
          let maxCoord = 0;
          for (let i = 0; i < 17; i++) {
            const y = out[i * 3 + 0];
            const x = out[i * 3 + 1];
            if (y > maxCoord) maxCoord = y;
            if (x > maxCoord) maxCoord = x;
          }
          usePixelCoords = maxCoord > 1.5; // latch decision
          logOnJS(`Pose output assumed ${usePixelCoords ? 'pixel' : 'normalized'} coords`);
        }
        const denom = usePixelCoords ? 192 : 1;

        // Always output all 17 keypoints, applying temporal smoothing and
        // holding last good positions when confidence drops to reduce flicker.
        const MIN_KP_SCORE = 0.5;
        const keypoints = [] as any[];
        const nextPrev = new Float32Array(17 * 2);
        const nextSeen = new Int32Array(17);
        if (prevSeenCounts == null) prevSeenCounts = new Int32Array(17);

        for (let i = 0; i < 17; i++) {
          // read raw model output
          let y = out[i * 3 + 0] / denom;
          let x = out[i * 3 + 1] / denom;
          const score = out[i * 3 + 2];

          // clamp to [0,1]
          if (x < 0) x = 0; else if (x > 1) x = 1;
          if (y < 0) y = 0; else if (y > 1) y = 1;
          if (INVERT_Y) y = 1 - y;

          const idx2 = i * 2;
          const hadPrev = prevXY != null;
          const px = hadPrev ? (prevXY as Float32Array)[idx2] : x;
          const py = hadPrev ? (prevXY as Float32Array)[idx2 + 1] : y;

          // If confidence is low but we recently had a confident reading,
          // hold the previous stabilized coordinate to avoid popping.
          const wasRecentlySeen = (prevSeenCounts as Int32Array)[i] > 0 && (prevSeenCounts as Int32Array)[i] < LOW_CONF_HOLD_FRAMES;
          const dx = x - px;
          const dy = y - py;
          const jumpy = hadPrev && (dx * dx + dy * dy) > (MAX_SANE_STEP * MAX_SANE_STEP);
          const useHeld = (score < MIN_KP_SCORE && wasRecentlySeen) || jumpy;
          const rx = useHeld ? px : x;
          const ry = useHeld ? py : y;

          // Exponential smoothing
          let sx = px * SMOOTHING + rx * (1 - SMOOTHING);
          let sy = py * SMOOTHING + ry * (1 - SMOOTHING);

          // Per-frame motion clamp to avoid visible jumps
          const mdx = sx - px;
          const mdy = sy - py;
          const md2 = mdx * mdx + mdy * mdy;
          const maxMove2 = MAX_MOVE * MAX_MOVE;
          if (md2 > maxMove2) {
            const len = Math.sqrt(md2);
            const scale = MAX_MOVE / len;
            sx = px + mdx * scale;
            sy = py + mdy * scale;
          }

          // Save smoothed as new prev
          nextPrev[idx2] = sx;
          nextPrev[idx2 + 1] = sy;
          nextSeen[i] = score >= MIN_KP_SCORE ? 1 : ((prevSeenCounts as Int32Array)[i] + 1);

          keypoints.push({ x: sx, y: sy, name: keypointNames[i], score });
        }
        prevXY = nextPrev;
        prevSeenCounts = nextSeen;

        setPoseOnJS({ keypoints, timestamp: Date.now(), sourceWidth: srcW, sourceHeight: srcH });
      } catch (e) {
        // @ts-expect-error
        reportOnJS(String(e?.message ?? e));
      }
    },
    [model]
  );

  return {
    processFrame,
    poseData,
    isModelLoaded: tflite.state === 'loaded',
  };
}
