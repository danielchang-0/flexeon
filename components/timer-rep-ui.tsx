import React from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const { width } = Dimensions.get('window');
const circleRadius = width * 0.2;


interface CircularCountdownUIProps {
  timeLeft: number;   
  reps: number;       
  progress: Animated.Value;   
  radius?: number;    
  strokeWidth?: number; 
}

const TimerUi: React.FC<CircularCountdownUIProps> = ({
  timeLeft,
  reps,
  progress,
  radius = circleRadius,
  strokeWidth = 12,
}) => {
    const AnimatedCircle = Animated.createAnimatedComponent(Circle);
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = progress.interpolate({
        inputRange: [0, 1],                  
        outputRange: [0, circumference],     
        });
    const size = radius * 2 + strokeWidth * 2;

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        {/* Background ring */}
        <Circle
          stroke="#333"
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        {/* Progress ring */}
        <AnimatedCircle
          stroke="#3b82f6"
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </Svg>

      <View style={styles.centerContent}>
        <Text style={styles.timerText}>{timeLeft}s</Text>
        <Text style={styles.repText}>{reps} reps</Text>
      </View>
    </View>
  );
};

export default TimerUi;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
  },
  timerText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  repText: {
    fontSize: 18,
    color: '#3b82f6',
  },
});
