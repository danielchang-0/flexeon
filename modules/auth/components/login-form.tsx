import LoginCard from '@/components/login_card'
import { spacing } from '@/constants/dimensions'
import { images } from '@/constants/images'
import React from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'

const LoginForm = () => {
    return(
        //main container
        <View style={styles.container}>
            <View style={styles.topSection}>
                <View style={styles.logo_container}>
                    <Image source={images.logo} style={styles.logo} />
                </View>
                <View>
                    <Text style={styles.title}>Sign in to your Account</Text>
                    <Text style={styles.subtext}>Enter your email and password to login</Text>
                </View>
            </View>
            <LoginCard></LoginCard>
        </View>
    )
}

export default LoginForm;

const styles = StyleSheet.create({
    container:{
        flex:1,
        backgroundColor: "#f2f2f2",
    },
    topSection: {
    backgroundColor: '#2567E8',
    paddingVertical: '15%',
    paddingBottom: '50%',
    paddingHorizontal: '5%',
    alignItems: 'center',
    },
    content:{
        flex:1,
        padding:spacing.m
    },
    logo_container:{
        alignItems:"center",
        flexDirection: "row",
        paddingBottom:spacing.xl
    },
    logo:{
        width:36,
        height:36,
        paddingBottom:spacing.xl
    },
    title:{
        fontSize:50,
        fontWeight:700,
        textAlign:"center",
        color:"#fff",
        paddingBottom:spacing.l
    },
    subtext:{
        fontSize:18,
        textAlign:"center",
        color:"#fff",
        marginBottom:-12
    },
})