import React from 'react';
import { PoseData } from './pose-detection';

interface PoseCheckProps {
    poseData: PoseData | null,
    posePoints: string[]
    targetAngle: number;
    tolerance?: number
    onResult?: (angle: number | null, isCorrect: boolean) => void;
}

const PoseCheck: React.FC<PoseCheckProps> = ({ poseData, posePoints, targetAngle, tolerance=10, onResult }) => {
    const keypoints = poseData?.keypoints
    const getKeypoint = (name:string) : { x: number; y: number; name: string; score?: number } | undefined => {
        return keypoints?.find(kp => kp.name === name)
    }
    const keypoint_list = posePoints
      .map((name) => getKeypoint(name))
      .filter((kp): kp is { x: number; y: number; name: string; score?: number } => kp !== undefined);

    const lastAngleRef = React.useRef<number | null>(null);
    const MIN_SCORE = 0.5;
    const EPS = 1e-6;

    const calculateAngle = (keypointList: { x: number; y: number; name: string; score?: number }[]) => {
        if (!keypointList || keypointList.length < 3) return null;
        const [A, B, C] = keypointList;
        const aScore = A.score ?? 0, bScore = B.score ?? 0, cScore = C.score ?? 0;
        if (aScore < MIN_SCORE || bScore < MIN_SCORE || cScore < MIN_SCORE) {
            return null;
        }
        const u = [A.x - B.x, A.y - B.y];
        const t = [C.x - B.x, C.y - B.y];
        const u_mag = Math.hypot(u[0], u[1]);
        const t_mag = Math.hypot(t[0], t[1]);
        if (u_mag < EPS || t_mag < EPS) return null;
        let cosang = (u[0] * t[0] + u[1] * t[1]) / (u_mag * t_mag);
        cosang = Math.max(-1, Math.min(1, cosang));
        const angle = (Math.acos(cosang) * 180) / Math.PI;
        return angle;
    };

    const computed = keypoint_list ? calculateAngle(keypoint_list) : null;
    const angle = computed ?? lastAngleRef.current;
    if (computed !== null && !Number.isNaN(computed)) {
        lastAngleRef.current = computed;
    }

    let isCorrect = false;
    if (angle !== null && !Number.isNaN(angle)) {
        isCorrect = Math.abs(angle - targetAngle) <= tolerance;
    }
    
    React.useEffect(() => {
         if (angle !== null && !Number.isNaN(angle)) {
            console.log(`[PoseCheck] angle=${angle.toFixed(1)}° target=${targetAngle} tol=±${tolerance} correct=${isCorrect}`)
         } else {
            console.log('[PoseCheck] angle unavailable (low confidence or degenerate vectors)')
         }
         onResult?.(angle ?? null, isCorrect);
    }, [angle, isCorrect, targetAngle, tolerance]);


    return null;
}

export default PoseCheck;

