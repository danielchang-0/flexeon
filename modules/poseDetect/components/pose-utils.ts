import React from 'react';
import { PoseData } from './pose-detection';

interface PoseCheckProps {
    poseData: PoseData | null,
    posePoints: string[]
    altPosePoints?: string[] // optional fallback set (e.g., right side if left is weak)
    targetAngle: number;
    tolerance?: number
    onResult?: (angle: number | null, isCorrect: boolean, side?: 'primary' | 'alt') => void;
}

const PoseCheck: React.FC<PoseCheckProps> = ({ poseData, posePoints, altPosePoints, targetAngle, tolerance=10, onResult }) => {
    const keypoints = poseData?.keypoints
    const getKeypoint = (name:string) : { x: number; y: number; name: string; score?: number } | undefined => {
        return keypoints?.find(kp => kp.name === name)
    }
    const buildList = (points: string[]) =>
      points
        .map((name) => getKeypoint(name))
        .filter((kp): kp is { x: number; y: number; name: string; score?: number } => kp !== undefined);

    const primary_list = buildList(posePoints);
    const alt_list = altPosePoints ? buildList(altPosePoints) : null;

    const lastAngleRef = React.useRef<number | null>(null);
    // Lower score gate so we still compute angles when detection is a bit noisy
    const MIN_SCORE = 0.15;
    const EPS = 1e-6;

    const calculateAngle = (keypointList: { x: number; y: number; name: string; score?: number }[]) => {
        if (!keypointList || keypointList.length < 3) return null;
        const [A, B, C] = keypointList;
        const aScore = A.score ?? 0, bScore = B.score ?? 0, cScore = C.score ?? 0;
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

    const pickBest = () => {
        const avgScore = (list: { score?: number }[]) =>
            list.length > 0 ? list.reduce((sum, kp) => sum + (kp.score ?? 0), 0) / list.length : 0;
        const primaryScore = avgScore(primary_list);
        const altScore = alt_list ? avgScore(alt_list) : -1;
        const useAlt = alt_list && altScore > primaryScore;
        const list = useAlt ? alt_list! : primary_list;
        return { list, side: useAlt ? 'alt' : 'primary', score: useAlt ? altScore : primaryScore };
    }

    const { list: keypoint_list, side } = pickBest();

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
         const scores = keypoint_list.map(kp => kp?.score ?? 0).map(s => s.toFixed(2)).join(',');
         if (angle !== null && !Number.isNaN(angle)) {
            console.log(`[PoseCheck] angle=${angle.toFixed(1)}deg target=${targetAngle} tol=+/-${tolerance} correct=${isCorrect} scores=[${scores}] side=${side}`)
         } else {
            console.log(`[PoseCheck] angle unavailable (low confidence or degenerate vectors) scores=[${scores}] side=${side}`)
         }
         onResult?.(angle ?? null, isCorrect, side);
    }, [angle, isCorrect, targetAngle, tolerance]);


    return null;
}

export default PoseCheck;



