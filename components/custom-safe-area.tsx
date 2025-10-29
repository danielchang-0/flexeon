import React from "react";
import { Platform, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface CustomSafeAreaViewProps {
    children: React.ReactNode
}

const CustomSafeAreaView = ({children}: CustomSafeAreaViewProps) => {
    return(
        <SafeAreaView style={styles.SafeAreaView}>
            {children}
        </SafeAreaView>
    )
}

export default CustomSafeAreaView

const styles = StyleSheet.create({
    SafeAreaView:{
        flex:1,
        backgroundColor:'#fff',
        paddingTop:Platform.OS ==="android"?25:0
    }
})