import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";


export default function HomeScreen() {
    const router = useRouter();
    return (
        <View
            style={{
                flex: 1,
                justifyContent: "center", // vertically center
                alignItems: "center",     // horizontally center
                backgroundColor: "#fff"   // optional background color
            }}>
            <TouchableOpacity onPress={() => router.push('/(pose-detection)/poseDetect')}> <Text> hi </Text> </TouchableOpacity> 
        </View>
    )}