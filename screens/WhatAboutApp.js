import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';
import AppIcon from '../assets/tumaal.png';

const WhatAboutApp = () => {
  const navigation = useNavigation();

  return (
    <LinearGradient colors={['#eef1ff', '#d9ddff']} style={styles.container}>

      {/* 🟪 Gradient Header */}
      <LinearGradient colors={['#6a6dd8', '#5e60b7']} style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back-outline" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About XirfadZone</Text>
      </LinearGradient>

      {/* 🪄 Animated Card Section */}
      <Animatable.View animation="fadeInUp" delay={300} style={styles.cardContainer}>
        <BlurView intensity={70} tint="light" style={styles.card}>
          <Animatable.View animation="pulse" iterationCount="infinite" duration={2500}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={{ borderRadius: 60 }}
              onPressIn={e => e.target.setNativeProps({ style: { transform: [{ scale: 1.08 }] } })}
              onPressOut={e => e.target.setNativeProps({ style: { transform: [{ scale: 1 }] } })}
            >
              <LinearGradient
                colors={['#6a6dd8', '#5e60b7', '#eef1ff']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconGradientBorder}
              >
                <View style={styles.iconWrapper}>
                  <Image source={AppIcon} style={styles.appIcon} />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animatable.View>

          <Text style={styles.title}>Welcome to XirfadZone</Text>
          <Text style={styles.paragraph}>
            XirfadZone is a transformative mobile platform connecting customers with verified, skilled technicians in Somaliland. Whether it’s plumbing, electrical work, appliance repair, or home maintenance, this app makes discovery, booking, and payment effortless — all in one place. Built with security, speed, and trust at its core, XirfadZone empowers both users and technicians through innovation.
          </Text>
        </BlurView>
      </Animatable.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 55,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    marginRight: 12,
    padding: 4,
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  cardContainer: {
    padding: 24,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    paddingVertical: 28,
    paddingHorizontal: 22,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.82)',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    alignItems: 'center',
  },
  iconWrapper: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginBottom: 18,
    elevation: 8,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.38,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
  },
  iconGradientBorder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 18,
  },
  appIcon: {
    width: 77,
    height: 77,
    borderRadius: 39,
    resizeMode: 'cover',
    backgroundColor: '#f5f6fa',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#5e60b7',
    marginBottom: 16,
    textAlign: 'center',
  },
  paragraph: {
    fontSize: 16.5,
    lineHeight: 26,
    textAlign: 'center',
    color: '#444',
    paddingHorizontal: 4,
  },
});

export default WhatAboutApp;
