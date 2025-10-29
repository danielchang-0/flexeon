import { images } from '@/constants/images';
import { auth } from "@/firebaseConfig";
import { makeRedirectUri } from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { signInWithEmailAndPassword } from "firebase/auth";
import React, { useState } from 'react';
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

const LoginCard = () => {
    const [secure, setSecure] = useState(true);
    const redirectUri = makeRedirectUri({
      scheme: "therapyapp",
      path: "auth", });
    const [request, response, promptAsync] = Google.useAuthRequest({
      clientId: "827033618883-tv8ddadcvuknp67kl4rinubo7chds2cu.apps.googleusercontent.com",
      scopes: ["profile", "email"],
      redirectUri
    })

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleEmailLogin = async (email: string, password: string) => {
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log("login")
      } catch (error){
        console.log("fail")
      }
    } ;

    const handleGoogleLogin = async () => {
      const result = await promptAsync();
      if (result.type === "success") {
        const { authentication } = result;
        console.log("Success");
      } else {
        console.log("Google login cancelled or failed", result);
      }
    };
    return(
        <View style={styles.card}>
            <TouchableOpacity style={styles.googleButton} onPress={handleGoogleLogin}>
                <Image source={images.google_logo} style={styles.googleIcon} />
                <Text style={styles.googleText}>Continue with Google</Text>
            </TouchableOpacity>
          <View style={styles.divider}>
            <View style={styles.line}/>
            <Text style={styles.smallText}>or login with</Text>
            <View style={styles.line}/>
          </View>
          <TextInput style={styles.emailEntry}
          placeholder="Email"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail} />
          <View style={styles.passEntryContainer}>
            <TextInput style={styles.passEntry} 
            placeholder="Password"
            value={password}
            onChangeText={setPassword} 
            secureTextEntry={
               secure
                  ? true
                  : false
            }
            autoCapitalize="none"
            autoCorrect={false} />
            <TouchableOpacity style={styles.visibleIconWrapper} onPress={() => setSecure(!secure)}>
              <Image
                source={
                  secure
                  ? images.visibilityOff
                  : images.visibilityOn
                }
                style={styles.visibleIcon}
              />
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={() => console.log("Forgot password pressed")}>
            <Text style={styles.forgotPassword}>Forgot password?</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.loginButton} onPress={() => handleEmailLogin(email, password)}>
            <Text style={styles.loginText}>Log In</Text>
          </TouchableOpacity>
          <View style={styles.signUpTextContainer}>
            <Text style={styles.noAccountText}>Don't have an account?</Text>
            <TouchableOpacity>
              <Text style={styles.signupText}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
    )
}

export default LoginCard;

const styles = StyleSheet.create({
    card:{
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginTop: -150, 
        borderRadius: 12,
        padding: 20,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 8,
        elevation: 5, 
    },
     googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    marginVertical: 10,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  googleText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000",
  },
  divider:{
    flexDirection: "row",    
    alignItems: "center",
    marginVertical: 20,
  },
  line:{
    flex: 1,
    height: 1,
    backgroundColor: "#6b6868ff",
  },
  smallText:{
    fontSize: 14,
    fontWeight: "500",
    marginHorizontal: 20,
    color: "rgba(100, 100, 100, 1)",
  },
  emailEntry:{
        backgroundColor: '#fff',
        borderColor: "#ddd",
        borderRadius: 8,
        borderWidth: 1,
        paddingVertical: 20,
        paddingHorizontal: 16,
        marginVertical: 10,
        fontSize: 16,
        color:"#000"

    },
  passEntryContainer:{
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
  },
  passEntry:{
      flex:1,
      fontSize: 16,
      color:"#000"
  },
  visibleIconWrapper: {
    justifyContent: "center",
    alignItems: "center",
  },
  visibleIcon:{
    width: 24,
    height: 24,
  },
  loginButton:{
    backgroundColor:"#2567E8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginVertical: 10,
  },
  loginText:{
    fontSize:18,
    fontWeight: "500",
    color: "#FFF"
  },
  forgotPassword: {
  color: "#2567E8",  
  fontSize: 14,
  fontWeight: "500",
  textAlign: "left", 
  marginTop: 12,
  marginBottom:12
  },
  signUpTextContainer: {
    flexDirection: "row",
    justifyContent:"center",
    marginTop:20
  },
  noAccountText: {
  fontSize: 14,
  color: "#555",
  },
  signupText: {
  marginHorizontal:8,
  fontSize: 14,
  color: "#2567E8",
  fontWeight: "600",
  },
})