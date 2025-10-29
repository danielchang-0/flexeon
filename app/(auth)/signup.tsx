import SignupForm from '@/modules/auth/components/signup-form'
import React from 'react'
import { StyleSheet, View } from 'react-native'

const signup = () => {
    return(
        <View style={styles.screen}>
            <SignupForm />
        </View>
    )
}

export default signup
const styles = StyleSheet.create({
    screen:{
        flex:1,
        backgroundColor:"#fff"
    }
})
