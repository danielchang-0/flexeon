import TimerUi from '@/components/timer-rep-ui';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

interface TimerDisplayProps {
  initialTime: number;
  initialReps?: number;
  onCycleComplete?: (newRepCount: number) => void;
  isCorrect?: boolean;
}
const TimerRepDisplay: React.FC<TimerDisplayProps> = ({
  initialTime,
  initialReps = 0,
  onCycleComplete,
  isCorrect
}) => {
  const [timeLeft, setTimeLeft] = useState(initialTime)
  const [repsLeft, setRepsLeft] = useState(initialReps)
  const [running, setRunning] = useState(true);
  const [pausedTime, setPausedTime] = useState<number | null>(null);
  const animationProgress = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<number | null>(null);
   const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };
  const startAnimation = (duration?: number) => {
      animationProgress.setValue(0);
      Animated.timing(animationProgress, {
      toValue: 1,
      duration: duration ?? initialTime * 1000,
      easing: Easing.linear,
      useNativeDriver: false,
  }).start();
};
const startTimer = () => {
    clearTimer();
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
  };
  useEffect(() => {
  if (isCorrect) startAnimation();
}, [isCorrect]);
  useEffect (() => {
    if (isCorrect) {
      if (pausedTime) {
        const remaining = pausedTime * 1000
        startAnimation(remaining)
        setTimeLeft(remaining)
        startTimer();
        setPausedTime(null)
      } else {
        animationProgress.stopAnimation(value => {
          const remaining = (1 - value) * initialTime
          setPausedTime(remaining)
        })
      }
    }
  })  

  useEffect(() => {
    if (!running || !isCorrect) return;

    if (timeLeft > 0) {
      startTimer();
    } else{
      const newRepCount = repsLeft - 1;
      setRepsLeft(newRepCount);
      setTimeLeft(initialTime);
      startAnimation()
    }
  } , [timeLeft, running]);
  return(
    <TimerUi timeLeft={timeLeft} reps={repsLeft} progress={animationProgress}></TimerUi>
  )
}

export default TimerRepDisplay;

