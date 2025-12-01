import React, { useEffect } from 'react';
import { View, Image, StyleSheet, Animated, Easing } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

const SplashScreen = () => {
  const navigation = useNavigation();
  const logoScale = new Animated.Value(0);
  const logoOpacity = new Animated.Value(0);
  const logoRotate = new Animated.Value(0);
  const backgroundOpacity = new Animated.Value(0);
  const progressBarWidth = new Animated.Value(0);

  useEffect(() => {
    // Animate the logo, background, and progress bar
    Animated.sequence([
      Animated.timing(backgroundOpacity, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1.2,
          duration: 1500,
          useNativeDriver: true,
          easing: Easing.bounce,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(logoRotate, {
              toValue: 1,
              duration: 2000,
              useNativeDriver: true,
              easing: Easing.linear,
            }),
            Animated.timing(logoRotate, {
              toValue: 0,
              duration: 2000,
              useNativeDriver: true,
              easing: Easing.linear,
            }),
          ])
        ),
      ]),
    ]).start();

    // Animate the progress bar
    Animated.timing(progressBarWidth, {
      toValue: 100, // 100% width
      duration: 5000, // Match the timeout duration
      useNativeDriver: false,
    }).start();

    // Navigate after 5 seconds
    setTimeout(() => {
      navigation.replace('Login'); // Replace with your login screen
    }, 5000);
  }, []);

  const rotateInterpolate = logoRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressBarStyle = {
    width: progressBarWidth.interpolate({
      inputRange: [0, 100],
      outputRange: ['0%', '100%'],
    }),
  };

  return (
    <View style={styles.container}>
      {/* Animated Gradient Background */}
      <Animated.View style={[styles.gradientBackground, { opacity: backgroundOpacity }]}>
        <LinearGradient
          colors={['#E3E6FF', '#F8F9FF', '#E3E6FF']} // Updated to new weak purplish gradient
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      {/* Logo Animation */}
      <Animated.View
        style={[
          styles.cardContainer,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }, { rotate: rotateInterpolate }],
          },
        ]}
      >
        <LinearGradient
          colors={['rgba(255, 255, 255, 0.8)', 'rgba(230, 230, 230, 0.5)']} // Subtle gradient for concave effect
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
        <Image
          source={require('../assets/tumaal.png')}
          style={styles.logo}
        />
      </Animated.View>

      {/* Particle Effects */}
      <View style={styles.particleBackground}>
        {/* Add particle animation logic here */}
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <Animated.View style={[styles.progressBar, progressBarStyle]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)', // Slightly more opaque for a glossy effect
    padding: 0,
    borderRadius: 20, // Increased border radius for a more rounded, droplet-like shape
    shadowColor: '#000', // Darker shadow for depth
    shadowOffset: { width: 0, height: 20 }, // Increased offset for a more pronounced shadow
    shadowOpacity: 0.6, // Higher opacity for a stronger shadow
    shadowRadius: 40, // Larger radius for a softer, spread-out shadow
    elevation: 40, // Higher elevation for Android
    borderWidth: 1, // Add a subtle border
    borderColor: 'rgba(255, 255, 255, 0.5)', // Border color for a glossy edge
    overflow: 'hidden', // Ensure gradient stays within bounds
  },
  logo: {
    width: 98,
    height: 96,
    resizeMode: 'contain',
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  particleBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -2,
    // Add particle animation styles here
  },
  progressBarContainer: {
    position: 'absolute',
    bottom: 50,
    width: '80%',
    height: 7,
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#5e60b7',
    borderRadius: 5,
  },
});

export default SplashScreen;