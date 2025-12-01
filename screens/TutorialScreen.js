import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';


// ✅ Correct and working
import { Video } from 'expo-av';
// import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

const TutorialScreen = () => {
  // const navigation = useNavigation();
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef(null);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Fade and slide in content
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();

    // Glow animation loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Button pulsing animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // const handleGetStarted = () => {
  //   navigation.navigate('Home');
  // };

  const togglePlayback = async () => {
    if (videoRef.current) {
      isPlaying ? await videoRef.current.pauseAsync() : await videoRef.current.playAsync();
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <Video
        ref={videoRef}
        source={require('../assets/tutorial.mp4')}
        resizeMode="cover"
        shouldPlay
        isLooping
        isMuted={false}
        style={styles.video}
      />

      {/* Floating Play / Pause Button */}
      <TouchableOpacity style={styles.playPauseButton} onPress={togglePlayback}>
        <Ionicons
          name={isPlaying ? 'pause-circle' : 'play-circle'}
          size={64}
          color="white"
          style={styles.shadowIcon}
        />
      </TouchableOpacity>

      {/* Bottom Overlay */}
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.overlay}>
        <BlurView intensity={50} tint="dark" style={styles.glassPanel}>
          <Animated.View
            style={[
              styles.textContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Glowing background layer */}
            <Animated.Text
              style={[
                styles.logoGlow,
                {
                  opacity: glowAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.2, 0.8],
                  }),
                  transform: [
                    {
                      scale: glowAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.06],
                      }),
                    },
                  ],
                },
              ]}
            >
              Tumaal TechConnect
            </Animated.Text>

            {/* Main foreground text */}
            <Text style={styles.logoText}>Tumaal TechConnect</Text>
            <Text style={styles.tagline}>Your gateway to trusted technicians</Text>
          </Animated.View>

          {/* CTA Button */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <StatusBar backgroundColor={"#5e60b7"} barStyle="light-content" />
            <TouchableOpacity style={styles.button}>
              <LinearGradient colors={['#5e60b7', '#8f94fb']} style={styles.buttonGradient}>
                <Ionicons name="rocket-outline" size={20} color="white" />
                <Text style={styles.buttonText}>Get Started</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </BlurView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  video: {
    width,
    height,
    position: 'absolute',
  },
  playPauseButton: {
    position: 'absolute',
    top: height / 2 - 40,
    left: width / 2 - 32,
    zIndex: 99,
  },
  shadowIcon: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.7,
    shadowRadius: 6,
    elevation: 6,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  glassPanel: {
    paddingHorizontal: 25,
    paddingTop: 20,
    paddingBottom: 35,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
    backgroundColor: 'rgba(20,20,20,0.4)',
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 25,
    position: 'relative',
  },
  logoGlow: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#5e60b7',
    position: 'absolute',
    zIndex: 1,
  },
  logoText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    zIndex: 2,
  },
  tagline: {
    fontSize: 15,
    color: '#bbb',
    textAlign: 'center',
    marginTop: 6,
  },
  button: {
    marginBottom: 10,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 30,
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 16,
  },
});

export default TutorialScreen;
