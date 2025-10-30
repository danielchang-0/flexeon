import { images } from '@/constants/images';
import { auth, db } from "@/firebaseConfig";
import * as WebBrowser from "expo-web-browser";
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

const SignUpCard = () => {
    const router = useRouter();
    const [secure, setSecure] = useState(true);

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleEmailSignUp = async (email: string, password: string) => {
      if (password !== confirmPassword) {
        console.log("Passwords do not match");
        return;
      }
      try{
        const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
        // Optional: set displayName on Auth user
        try { await updateProfile(user, { displayName: `${firstName} ${lastName}`.trim() }); } catch {}
        // Persist a user profile document
        await setDoc(doc(db, 'users', user.uid), {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: user.email ?? email.trim(),
          createdAt: serverTimestamp(),
          provider: 'password',
        }, { merge: true });
        console.log("Account created");
        // Navigate to Login after successful sign up
        router.replace('/(auth)/login');
      } catch (error){
        console.log("Sign up failed", error);
      }
    }
    return(
        <View style={styles.card}>
          <View style={styles.nameEntryContainer}>
            <TextInput style={styles.nameEntry}
            placeholder="First Name"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            autoCorrect={false}
            value={firstName}
            onChangeText={setFirstName} />
            <TextInput style={styles.nameEntry}
            placeholder="Last Name"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            autoCorrect={false}
            value={lastName}
            onChangeText={setLastName} />
          </View>
          <TextInput style={styles.emailEntry}
          placeholder="Email"
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail} />
          <View style={styles.passEntryContainer}>
            <TextInput style={styles.passwordEntry} 
            placeholder="Password"
            placeholderTextColor="#9CA3AF"
            value={password}
            onChangeText={setPassword} 
            secureTextEntry={
               secure
                  ? true
                  : false
            }
            textContentType="password"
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
          <View style={styles.passEntryContainer}>
            <TextInput style={styles.passwordEntry} 
            placeholder="Confirm Password"
            placeholderTextColor="#9CA3AF"
            value={confirmPassword}
            onChangeText={setConfirmPassword} 
            secureTextEntry={
               secure
                  ? true
                  : false
            }
            textContentType="password"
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
          <TouchableOpacity style={styles.signupButton} onPress={() => handleEmailSignUp(email, password)}>
            <Text style={styles.signupText}>Sign Up</Text>
          </TouchableOpacity>
          <View style={styles.divider}>
            <View style={styles.line}/>
            <Text style={styles.smallText}>or sign up with</Text>
            <View style={styles.line}/>
          </View>
          <TouchableOpacity style={styles.googleButton}>
                <Image source={images.google_logo} style={styles.googleIcon} />
                <Text style={styles.googleText}>Continue with Google</Text>
            </TouchableOpacity>
        </View>
    )
}

export default SignUpCard;

const styles = StyleSheet.create({
    card:{
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginTop: -170, 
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
        paddingVertical: 14,
        paddingHorizontal: 16,
        marginVertical: 10,
        width: '100%',
        fontSize: 16,
        color:"#000"
    },
    passwordEntry:{
        flex:1,
        backgroundColor: '#fff',
        fontSize: 16,
        color:"#000"
    },
    nameEntry:{
        flex:1,
        backgroundColor: '#fff',
        borderColor: "#ddd",
        borderRadius: 8,
        borderWidth: 1,
        paddingVertical: 20,
        paddingHorizontal: 16,
        marginHorizontal: 2,
        fontSize: 16,
        color:"#000"
    },
    nameEntryContainer:{
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    marginVertical: 0,
    backgroundColor: "#fff",
  },
  passEntryContainer:{
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 10,
    marginVertical: 10,
    backgroundColor: "#fff",
  },
  visibleIconWrapper: {
    justifyContent: "center",
    alignItems: "center",
  },
  visibleIcon:{
    width: 24,
    height: 24,
  },
  signupButton:{
    backgroundColor:"#2567E8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginVertical: 10,
  },
  signupText:{
    fontSize:18,
    fontWeight: "500",
    color: "#FFF"
  },
  signUpTextContainer: {
    flexDirection: "row",
    justifyContent:"center",
    marginTop:20
  },
})
