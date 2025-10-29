import LoginForm from '@/modules/auth/components/login-form'
import React from 'react'
import { StyleSheet, View } from 'react-native'

const Login = () => {
    return(
        <View style={styles.screen}>
            <LoginForm />
        </View>
    )
}

export default Login
const styles = StyleSheet.create({
    screen:{
        flex:1,
        backgroundColor:"#fff"
    }
})
