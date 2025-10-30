import usePoseDetection from '@/modules/poseDetect/components/pose-detection'
import TimerRepDisplay from '@/modules/poseDetect/components/timer-rep-display'
import React, { useState } from 'react'
import { StyleSheet, View } from 'react-native'

const poseDetect = () => {
    const { processFrame, poseData, isModelLoaded } = usePoseDetection();
    const [isCorrect, setIsCorrect] = useState(false);
    const [angle, setAngle] = useState<number | null>(null);

    const handlePoseResult = (angle: number | null, correct: boolean) => {
        setAngle(angle);
        setIsCorrect(correct);
    }

    return(
        <View style={styles.screen}>
            <View style={styles.timerOverlay}>
                <TimerRepDisplay initialTime={5} initialReps={10}></TimerRepDisplay>
            </View>
        </View>
    )
}

export default poseDetect 
const styles = StyleSheet.create({
    screen:{
        flex:1,
        backgroundColor:"#fff"
    },
    timerOverlay:{
    position: 'absolute',   
    top: "10%",
    left: 0,
    right: 0,
    padding:20,
    alignItems: 'center',   
    justifyContent: 'center',
  },
})
