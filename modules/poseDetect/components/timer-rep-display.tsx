import TimerUi from '@/components/timer-rep-ui';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

interface TimerDisplayProps {
  initialTime: number;
  initialReps?: number;
  onCycleComplete?: (newRepCount: number) => void;
  isActive?: boolean; // controls start/pause
}

const TimerRepDisplay: React.FC<TimerDisplayProps> = ({
  initialTime,
  initialReps = 0,
  onCycleComplete,
  isActive = true,
}) => {
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [repsLeft, setRepsLeft] = useState(initialReps);
  const animationProgress = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startAnimation = (duration?: number) => {
    // @ts-expect-error stopAnimation exists at runtime
    animationProgress.stopAnimation?.();
    animationProgress.setValue(0);
    Animated.timing(animationProgress, {
      toValue: 1,
      duration: duration ?? timeLeft * 1000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
  };

  const startTimer = () => {
    clearTimer();
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
  };

  // Respond to active state changes
  useEffect(() => {
    if (!isActive) {
      clearTimer();
      // @ts-expect-error stopAnimation exists at runtime
      animationProgress.stopAnimation?.();
      return;
    }
    startAnimation(timeLeft * 1000);
    startTimer();
    return () => clearTimer();
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;

    if (timeLeft > 0) {
      startTimer();
    } else {
      const newRepCount = repsLeft - 1;
      setRepsLeft(newRepCount);
      onCycleComplete?.(newRepCount);
      setTimeLeft(initialTime);
      startAnimation(initialTime * 1000);
    }
  }, [timeLeft, isActive]);

  return (
    <View style={styles.overlayContainer}>
      <TimerUi timeLeft={timeLeft} reps={repsLeft} progress={animationProgress} />
    </View>
  );
};

export default TimerRepDisplay;

const styles = StyleSheet.create({
  overlayContainer: {
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
});
