import SignUpCard from '@/components/signup_card'
import { spacing } from '@/constants/dimensions'
import { images } from '@/constants/images'
import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

const SignUpForm = () => {
    return(
        //main container
        <View style={styles.container}>
            <View style={styles.topSection}>
                <View style={styles.logo_container}>
                    <Image source={images.logo} style={styles.logo} />
                </View>
                <View>
                    <Text style={styles.title}>Sign Up</Text>
                    <View style={styles.loginTextContainer}>
                        <Text style={styles.subtext}>Already have an account?</Text>
                        <TouchableOpacity>
                            <Text style={styles.loginText}>Login</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
            <SignUpCard ></SignUpCard>
        </View>
    )
}

export default SignUpForm;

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
        paddingBottom:spacing.m
    },
    logo:{
        width:36,
        height:36,
        paddingBottom:spacing.xs
    },
    title:{
        marginTop:35,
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
    loginTextContainer: {
    flexDirection: "row",
    justifyContent:"center",
    marginTop:2
    },
    loginText: {
    marginHorizontal:8,
    fontSize: 18,
    color: "#fff",
    fontWeight: "600",
    textDecorationLine:"underline"
    },
})