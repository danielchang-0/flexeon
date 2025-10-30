import TimerUi from '@/components/timer-rep-ui';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

interface TimerDisplayProps {
  initialTime: number;
  initialReps?: number;
  onCycleComplete?: (newRepCount: number) => void;
  // isCorrect is no longer required for starting the timer; preserved for compatibility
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
  // Start immediately on mount regardless of pose correctness
  useEffect(() => {
    startAnimation();
    startTimer();
    return () => clearTimer();
  }, []);

  useEffect(() => {
    if (!running) return;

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
    <View style={styles.overlayContainer}>
      <TimerUi timeLeft={timeLeft} reps={repsLeft} progress={animationProgress} />
    </View>
  )
}

export default TimerRepDisplay;

const styles = StyleSheet.create({
  overlayContainer: {
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
});

