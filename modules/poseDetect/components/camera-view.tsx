import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { ReadonlyFrameProcessor } from "react-native-vision-camera";
import { Camera, useCameraDevice, useCameraPermission } from "react-native-vision-camera";

type CameraViewProps = {
  frameProcessor: ReadonlyFrameProcessor;
};

export default function CameraViewScreen ({ frameProcessor }: CameraViewProps) {
  const { hasPermission, requestPermission } = useCameraPermission();
  const [permissionChecked, setPermissionChecked] = useState(false);
  const device = useCameraDevice("front")
  useEffect(() => {
    const getPermission = async () => {
      const status = await requestPermission();
      setPermissionChecked(true);
    };
    getPermission();
  }, [requestPermission]);

  if (!hasPermission) {
    return <Text>Camera permission required</Text>;
  }

  if (!device) {
    return <Text>Loading Camera</Text>;
  }

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        pixelFormat="yuv"
        frameProcessor={frameProcessor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  camera: {
    flex:1,
  }
});
