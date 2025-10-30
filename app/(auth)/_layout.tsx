import { Redirect, Stack } from 'expo-router'
import React from 'react'
import { auth } from '@/firebaseConfig'

const AuthLayout = () => {
    // If already authenticated, skip auth screens
    if (auth.currentUser) {
        return <Redirect href='/dashboard' />
    }
    return (
        <Stack initialRouteName="login">
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="signup" options={{ headerShown: false }} />
        </Stack>
    )
}

export default AuthLayout
