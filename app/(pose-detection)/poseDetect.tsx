import usePoseDetection from '@/modules/poseDetect/components/pose-detection'
import CameraViewScreen from '@/modules/poseDetect/components/camera-view'
import PoseOverlay from '@/modules/poseDetect/components/pose-overlay'
import TimerRepDisplay from '@/modules/poseDetect/components/timer-rep-display'
import PoseCheck from '@/modules/poseDetect/components/pose-utils'
import React, { useEffect, useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

type FeedbackTone = 'good' | 'wide' | 'narrow' | 'unavailable'

const PoseDetect = () => {
  const { processFrame, poseData, isModelLoaded } = usePoseDetection()
  const [feedback, setFeedback] = useState<{ message: string; tone: FeedbackTone } | null>(null)
  const [smoothedAngle, setSmoothedAngle] = useState<number | null>(null)
  const angleBuffer = useRef<{ angle: number; ts: number }[]>([])
  const [timerActive, setTimerActive] = useState(false)

  useEffect(() => {
    console.log('[PoseDetect] screen mounted')
  }, [])

  useEffect(() => {
    console.log(`[PoseDetect] model loaded=${isModelLoaded}`)
  }, [isModelLoaded])

  // Debug-log the shoulder (armpit) angle whenever pose data updates.
  // Picks the better-scoring side (left vs right) to avoid low-confidence noise.
  useEffect(() => {
    if (!poseData) return
    const find = (name: string) => poseData.keypoints.find(kp => kp.name === name)
    const calc = (side: 'left' | 'right') => {
      const elbow = find(`${side}Elbow`)
      const shoulder = find(`${side}Shoulder`)
      const hip = find(`${side}Hip`)
      if (!elbow || !shoulder || !hip) return null
      const scores = [elbow.score ?? 0, shoulder.score ?? 0, hip.score ?? 0]
      const u = [elbow.x - shoulder.x, elbow.y - shoulder.y]
      const t = [hip.x - shoulder.x, hip.y - shoulder.y]
      const uMag = Math.hypot(u[0], u[1])
      const tMag = Math.hypot(t[0], t[1])
      if (uMag === 0 || tMag === 0) return null
      const dot = (u[0] * t[0] + u[1] * t[1]) / (uMag * tMag)
      const clamped = Math.max(-1, Math.min(1, dot))
      const angle = (Math.acos(clamped) * 180) / Math.PI
      const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length
      return { angle, scores, avgScore, side }
    }

    const left = calc('left')
    const right = calc('right')
    const best = [left, right]
      .filter((x): x is NonNullable<typeof x> => x != null)
      .sort((a, b) => b.avgScore - a.avgScore)[0]

    if (!best) {
      console.log('[PoseDetect] angle unavailable (missing keypoints)')
      return
    }

    console.log(
      `[PoseDetect] shoulder angle=${best.angle.toFixed(1)}deg side=${best.side} scores=${best.scores
        .map(s => s.toFixed(2))
        .join(',')}`
    )
  }, [poseData])

  // Auto-hide feedback after a short delay
  useEffect(() => {
    if (!feedback) return
    const t = setTimeout(() => setFeedback(null), 1500)
    return () => clearTimeout(t)
  }, [feedback])

  const feedbackColor = (tone: FeedbackTone) => {
    switch (tone) {
      case 'good':
        return 'rgba(22,163,74,0.95)' // green
      case 'wide':
        return 'rgba(239,68,68,0.95)' // red
      case 'narrow':
        return 'rgba(245,158,11,0.95)' // amber
      case 'unavailable':
      default:
        return 'rgba(107,114,128,0.9)' // gray
    }
  }

  return (
    <View style={styles.screen}>
      <CameraViewScreen frameProcessor={processFrame} />
      <PoseOverlay poseData={poseData} isModelLoaded={isModelLoaded} />
      <PoseCheck
        poseData={poseData}
        // Prefer left shoulder; fallback to right if left is low-confidence inside PoseCheck
        posePoints={['leftElbow', 'leftShoulder', 'leftHip']}
        altPosePoints={['rightElbow', 'rightShoulder', 'rightHip']}
        targetAngle={90}
        tolerance={10}
        onResult={(angle, correct) => {
          const now = Date.now();
          if (angle !== null && !Number.isNaN(angle)) {
            angleBuffer.current.push({ angle, ts: now });
          }
          // Keep only last 1s of samples
          angleBuffer.current = angleBuffer.current.filter(a => now - a.ts <= 1000);
          const angles = angleBuffer.current.map(a => a.angle);
          const smooth = angles.length ? angles.reduce((s, v) => s + v, 0) / angles.length : null;
          setSmoothedAngle(smooth);

          const used = smooth ?? angle;
          if (used !== null && !Number.isNaN(used)) {
            console.log(`[PoseDetect] angle=${angle?.toFixed?.(1) ?? 'n/a'}deg smooth=${smooth?.toFixed?.(1) ?? 'n/a'} correct=${correct}`);
            if (used > 90 + 10) {
              setFeedback({ message: 'Angle too wide', tone: 'wide' });
              setTimerActive(false);
            } else if (used < 90 - 10) {
              setFeedback({ message: 'Angle too narrow', tone: 'narrow' });
              setTimerActive(false);
            } else {
              setFeedback({ message: 'Good form', tone: 'good' });
              setTimerActive(true);
            }
          } else {
            console.log('[PoseDetect] angle unavailable');
            setFeedback({ message: 'Angle unavailable', tone: 'unavailable' });
            setTimerActive(false);
          }
        }}
      />
      {feedback && (
        <View style={[styles.feedback, { backgroundColor: feedbackColor(feedback.tone) }]}>
          <Text style={styles.feedbackText}>{feedback.message}</Text>
        </View>
      )}
      <View style={styles.timerOverlay}>
        <TimerRepDisplay initialTime={5} initialReps={10} isActive={timerActive} />
      </View>
    </View>
  )
}

export default PoseDetect
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000',
  },
  timerOverlay: {
    position: 'absolute',
    top: '10%',
    left: 0,
    right: 0,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedback: {
    position: 'absolute',
    top: '6%',
    left: 0,
    right: 0,
    alignItems: 'center',
    alignSelf: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 14,
  },
  feedbackText: {
    color: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
    overflow: 'hidden',
    fontWeight: '700',
    letterSpacing: 0.3,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
})
