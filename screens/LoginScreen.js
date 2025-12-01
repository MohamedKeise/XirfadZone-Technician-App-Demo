import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
  Image,
  ScrollView,
  StatusBar,
  Modal,
  Alert,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../firebase/Config';
import { doc, getDoc } from 'firebase/firestore';





const { width } = Dimensions.get('window');

const LoginScreen = () => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigation = useNavigation();
  const [loginError, setLoginError] = useState('');
  const [pendingModalVisible, setPendingModalVisible] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;
  const [loading, setLoading] = useState(false);
const spinValue = useRef(new Animated.Value(0)).current;

const spin = spinValue.interpolate({
  inputRange: [0, 1],
  outputRange: ['0deg', '360deg'],
});

const startSpinning = () => {
  spinValue.setValue(0);
  Animated.loop(
    Animated.timing(spinValue, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    })
  ).start();
};


  const flip = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  


 

  useEffect(() => {
    if (pendingModalVisible) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(flipAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(flipAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      flipAnim.stopAnimation();
      flipAnim.setValue(0);
    }
  }, [pendingModalVisible]);
  



  const handleLogin = () => {
    if (!email || !password) {
      setLoginError('Please enter both email and password.');
      return;
    }
  
    setLoginError('');
    setLoading(true);
    startSpinning();
  
    signInWithEmailAndPassword(auth, email, password)
      .then(async (userCredential) => {
        const user = userCredential.user;
        await user.getIdToken(true);
  
        if (user) {
          const uid = user.uid;
          const userRef = doc(db, 'technicians', uid);
  
          getDoc(userRef)
            .then((docSnap) => {
              setLoading(false);
              if (docSnap.exists()) {
                if (docSnap.data().isVerified) {
                  navigation.replace('Tabs');
                } else {
                  setPendingModalVisible(true);
                }
              } else {
                navigation.replace('Verify');
              }
            })
            .catch((error) => {
              setLoading(false);
              Alert.alert('Error', 'Unable to verify account. Please try again.');
            });
        } else {
          setLoading(false);
          Alert.alert('Session Error', 'User session invalid. Please login again.');
        }
      })
      .catch((error) => {
        setLoading(false);
        let message = 'Login failed. Please try again.';
        if (error.code === 'auth/invalid-credential') {
          message = 'Invalid email or password.';
        } else if (error.code === 'auth/user-not-found') {
          message = 'No user exists with this email.';
        } else if (error.code === 'auth/wrong-password') {
          message = 'Incorrect password. Please try again.';
        } else if (error.code === 'auth/too-many-requests') {
          message = 'Too many failed attempts. Please try again later.';
        } else if (error.code === 'auth/invalid-email') {
          message = 'The email address is badly formatted.';
        } else {
          message = error.message;
        }
        setLoginError(message);
      });
  };
  
  
  
  
  return (
    <LinearGradient colors={['#e0e3ff', '#f7f7ff']} style={styles.container}>
      <StatusBar backgroundColor={'#e0e3ff'} barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.innerContainer}>
          
          <View style={styles.topRow}>
            <TouchableOpacity>
              <Text style={styles.topText}></Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.topRows} onPress={() => navigation.navigate('WhatAboutApp')}>
              <Text style={styles.topText}>What about app?</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign-in to continue</Text>

          <View style={styles.inputWrapper}>
  <View style={styles.inputContainer}>
    <Ionicons name="mail" size={20} color="#5e60b7" style={styles.inputIcon} />
    <TextInput
      placeholder="Email"
      placeholderTextColor="#aaa"
      style={styles.input}
      value={email}
      onChangeText={(text) => {
        setEmail(text);
        setLoginError('');
      }}
      keyboardType="email-address"
      autoCapitalize="none"
    />
  </View>

  <View style={styles.inputContainer}>
    <Ionicons name="lock-closed" size={20} color="#5e60b7" style={styles.inputIcon} />
    <TextInput
      placeholder="Password"
      placeholderTextColor="#aaa"
      secureTextEntry={!passwordVisible}
      style={styles.input}
      value={password}
      onChangeText={(text) => {
        setPassword(text);
        setLoginError('');
      }}
    />
    <TouchableOpacity
      onPress={() => setPasswordVisible(!passwordVisible)}
      style={styles.passwordToggle}
    >
      <Ionicons name={passwordVisible ? 'eye-off' : 'eye'} size={20} color="#5e60b7" />
    </TouchableOpacity>
  </View>

  {loginError ? (
    <Text style={styles.errorText}>{loginError}</Text>
  ) : null}
</View>


          <TouchableOpacity style={styles.submitButton} activeOpacity={0.8} onPress={handleLogin}>
            <Text style={styles.submitText}>Login</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.forgotPassword} activeOpacity={0.8}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <View style={styles.orContainer}>
            <View style={styles.line} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.line} />
          </View>

          <SocialButton icon={require('../assets/Google.png')} text="Login with Google" />
          <SocialButton icon={require('../assets/Apple.png')} text="With Apple" />
          <SocialButton icon={require('../assets/Facebook.png')} text="With Facebook" />

          <Text style={styles.footer}>
            Don’t have an account?{' '}
            <Text style={styles.loginLink} onPress={() => navigation.navigate('Register')}>Register here</Text>
          </Text>
        </View>
      </ScrollView>
      {pendingModalVisible && (
  <View style={styles.modalOverlay}>
    <LinearGradient
      colors={['rgba(247,248,255,0.9)', 'rgba(223,226,255,0.9)']}
      style={styles.modalContent}
    >
      <View style={{ alignItems: 'center' }}>
        
        {/* Beautiful Hourglass with Flip Animation */}
        <Animated.Text
          style={{
            fontSize: 50,
            color: '#f4c430',
            textShadowColor: '#ffaa00',
            textShadowOffset: { width: 0, height: 4 },
            textShadowRadius: 8,
            marginBottom: 20,
            transform: [{ rotateX: flip }],
          }}
        >
          ⏳
        </Animated.Text>

        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 8 }}>
          Under Review
        </Text>

        <Text style={{ fontSize: 15.5, textAlign: 'center', color: '#555', marginBottom: 25 }}>
          Your account is under approval. You will be notified once admin confirms your verification.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.modalBtnGlow}
        activeOpacity={0.85}
        onPress={() => setPendingModalVisible(false)}
      >
        <LinearGradient colors={['#5e60b7', '#7d7fe0']} style={styles.modalBtnInner}>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Okay, Got it</Text>
        </LinearGradient>
      </TouchableOpacity>
    </LinearGradient>
  </View>
)}



<Modal visible={loading} transparent animationType="fade">
  <View style={styles.loadingOverlay}>
    <View style={styles.loadingContainer}>
      <Animated.View style={{ transform: [{ rotate: spin }] }}>
        <Ionicons name="reload" size={40} color="#5e60b7" />
      </Animated.View>
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  </View>
</Modal>

    </LinearGradient>
  );
};

const SocialButton = ({ icon, text }) => (
  <TouchableOpacity style={styles.socialButton} activeOpacity={0.85}>
    <Image source={icon} style={styles.socialIcon} />
    <Text style={styles.socialText}>{text}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({

  loadingOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: {
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 25,
    borderRadius: 20,
    alignItems: "center",
    elevation: 10,
  },
  loadingText: {
    marginTop: 8,
    fontWeight: "bold",
    color: "#5e60b7",
  },
  
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  
  modalContent: {
    width: '80%',
    borderRadius: 22,
    paddingVertical: 30,
    paddingHorizontal: 25,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 12,
    alignItems: 'center',
  },
  
  modalBtnGlow: {
    marginTop: 10,
    borderRadius: 30,
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 12,
  },
  
  modalBtnInner: {
    paddingVertical: 12,
    paddingHorizontal: 35,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  
  
  errorText: {
    color: '#ff4444',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '600',
  },
  
    container: {
      flex: 1,
    },
    scrollContainer: {
      flexGrow: 1, // Ensures the ScrollView content can grow
    },
    innerContainer: {
      flex: 1,
      paddingHorizontal: 30,
      paddingTop: 60,
    },
    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 35,
      marginTop: -30,
    },
    topRows: {
      borderWidth: 0.7,
      borderColor: '#5e60b7',
      borderRadius: 20,
      paddingVertical: 7,
      paddingHorizontal: 15,
      backgroundColor: 'rgba(94, 96, 183, 0.1)',
      shadowColor: '#5e60b7',
      marginRight: -15,
    },
    topText: {
      color: '#5e60b7',
      fontWeight: '600',
      fontSize: 14,
    },
    title: {
      fontSize: 26,
      fontWeight: '700',
      textAlign: 'center',
      marginBottom: 6,
      color: '#111',
      marginTop: 25,
    },
    subtitle: {
      fontSize: 13,
      color: '#777',
      textAlign: 'center',
      marginBottom: 25,
    },
    inputWrapper: {
      marginBottom: 15,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'transparent',
      borderRadius: 25,
      borderWidth: 0.9,
      borderColor: '#5e60b7',
      marginBottom: 10,
    },
    inputIcon: {
      marginLeft: 10,
    },
    input: {
      flex: 1,
      paddingHorizontal: 10,
      paddingVertical: Platform.OS === 'ios' ? 15 : 14.5,
      fontSize: 15,
      color: '#777',
    },
    passwordToggle: {
      marginRight: 10, // Add spacing for the toggle icon
    },
    submitButton: {
      backgroundColor: '#5e60b7',
      borderRadius: 22,
      paddingVertical: 13,
      alignItems: 'center',
      marginBottom: 20,
      shadowColor: '#5e60b7',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.3,
      shadowRadius: 5,
      elevation: 10,
    },
    submitText: {
      color: '#fff',
      fontWeight: '700',
      fontSize: 16,
    },
    forgotPassword: {
      alignSelf: 'center',
      marginBottom: 20,
    },
    forgotPasswordText: {
      color: '#5e60b7',
      fontSize: 14,
      fontWeight: '500',
    },
    orContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 18,
    },
    line: {
      flex: 1,
      height: 1,
      backgroundColor: '#ccc',
    },
    orText: {
      marginHorizontal: 10,
      color: '#999',
      fontSize: 13,
    },
    socialButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#fff',
      paddingVertical: 10,
      paddingHorizontal: 10,
      borderRadius: 30,
      marginBottom: 10,
      elevation: 3,
      shadowColor: '#aaa',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
      width: width - 95, // Decreased length of social buttons
      alignSelf: 'center', // Center align the social buttons
    },
    socialIcon: {
      width: 23.5,
      height: 23.5,
      marginLeft: 60,
      resizeMode: 'contain',
    },
    socialText: {
      marginLeft: 10,
      fontSize: 15,
      color: '#444',
      fontWeight: '600',
    },
    footer: {
      textAlign: 'center',
      marginTop: 25,
      fontSize: 14,
      color: '#555',
    },
    loginLink: {
        color: '#5e60b7',
        fontWeight: 'bold',
        fontSize: 15,
        textDecorationLine: 'underline',
        textDecorationColor: '#5e60b7',
        textDecorationStyle: 'solid',
        textDecorationThickness: 1,
      },
  });
  
  export default LoginScreen;