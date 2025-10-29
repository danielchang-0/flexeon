import CameraViewScreen from '@/modules/poseDetect/components/camera-view'
import TimerRepDisplay from '@/modules/poseDetect/components/timer-rep-display'
import useSocketPoseDetect from '@/modules/poseDetect/components/useSocketPoseDetect'
import React, { useState } from 'react'
import { StyleSheet, View } from 'react-native'

const poseDetect = () => {
    // Configure your Python Socket.IO server URL (replace with your LAN IP/port)
    const { frameProcessor: socketFrameProcessor } = useSocketPoseDetect({ serverUrl: 'http://10.135.208.167:5000'})

    const [isCorrect, setIsCorrect] = useState(false);
    const [angle, setAngle] = useState<number | null>(null);

    const handlePoseResult = (angle: number | null, correct: boolean) => {
        setAngle(angle);
        setIsCorrect(correct);
    }

    return(
        <View style={styles.screen}>
            <CameraViewScreen frameProcessor={socketFrameProcessor}/>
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
