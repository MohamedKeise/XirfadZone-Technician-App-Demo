// App.js
import React, { useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Text,
  Animated,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';

// Screens
import SplashScreen from './screens/SplashScreen';
import HomeScreen from './screens/HomeScreen';
import BookingsScreen from './screens/BookingsScreen';
import ProfileScreen from './screens/ProfileScreen';
import WalletScreen from './screens/WalletScreen';
import AboutScreen from './screens/AboutScreen';
import FaqScreen from './screens/FaqScreen';
import SafetyAndRegulationScreen from './screens/SafetyAndRegulationScreen';
import CustomerFeedbackScreen from './screens/CustomerFeedbackScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import EditProfileScreen from './screens/EditProfileScreen';
import PushNotificationScreen from './screens/PushNotificationScreen';
import VerifyScreen from './screens/VerifyScreen';
import MapScreen from './screens/MapScreen';
import TutorialScreen from './screens/TutorialScreen';
import WhatAboutApp from './screens/WhatAboutApp';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const PURPLE = '#5e60b7';
const TAB_ACTIVE = PURPLE;
const TAB_INACTIVE = '#A0A0A0';

// Detect Expo Go (important for iOS status bar crash)
const isExpoGo = Constants.appOwnership === 'expo';

// Glowing middle tab button
function CustomTabButton({ children, onPress }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.15, duration: 1000, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <TouchableOpacity style={styles.customButtonContainer} onPress={onPress} activeOpacity={0.9}>
      <Animated.View style={[styles.glowingCircle, { transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.customButton}>{children}</View>
      </Animated.View>
    </TouchableOpacity>
  );
}

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // Icons
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Bookings') iconName = focused ? 'calendar' : 'calendar-outline';
          else if (route.name === 'Map') iconName = focused ? 'map' : 'map-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          return (
            <Ionicons
              name={iconName}
              size={size ?? 25}
              color={color ?? (focused ? TAB_ACTIVE : TAB_INACTIVE)}
              style={{ marginTop: 4 }}
            />
          );
        },
        tabBarActiveTintColor: TAB_ACTIVE,
        tabBarInactiveTintColor: TAB_INACTIVE,
        tabBarLabel: ({ color }) => <Text style={{ color, fontSize: 11, marginTop: 4 }}>{route.name}</Text>,

        // ✅ Keep height stable on APK and ignore Android extra inset
        safeAreaInsets: { bottom: 0 },
        tabBarHideOnKeyboard: true,
        tabBarStyle: [
          styles.tabBar,
          {
            paddingBottom: Platform.OS === 'ios' ? 12 : 10,
            height: 67, // fixed height so it won't grow on APK
          },
        ],

        tabBarBackground: () => (
          <View style={{ flex: 1, borderRadius: 35, overflow: 'hidden' }}>
            <BlurView tint="light" intensity={110} style={StyleSheet.absoluteFill} />
          </View>
        ),
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Bookings" component={BookingsScreen} />
      <Tab.Screen
        name="Add"
        component={HomeScreen} // replace with real screen when ready
        options={{
          tabBarButton: (props) => (
            <CustomTabButton {...props}>
              <Ionicons name="construct-outline" size={31} color="white" />
            </CustomTabButton>
          ),
        }}
      />
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        {/* Global status bar. Avoid iOS Expo Go crash by not forcing style there */}
        <StatusBar
          style={Platform.OS === 'ios' && isExpoGo ? 'auto' : 'light'}
          backgroundColor={Platform.OS === 'android' ? PURPLE : undefined}
          translucent={false}
        />

        {/* Top safe area color to match the status bar */}
        <SafeAreaView style={{ flex: 1, backgroundColor: PURPLE }} edges={['top']}>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="Splash"
              screenOptions={{
                headerShown: false,
                // Apply native-stack status bar props only on Android
                ...(Platform.OS === 'android' && {
                  statusBarStyle: 'light',
                  statusBarColor: PURPLE,
                  statusBarTranslucent: false,
                }),
              }}
            >
              <Stack.Screen name="Splash" component={SplashScreen} />
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
              <Stack.Screen name="Verify" component={VerifyScreen} />
              <Stack.Screen name="Tabs" component={AppTabs} />
              <Stack.Screen name="Wallet" component={WalletScreen} />
              <Stack.Screen name="About" component={AboutScreen} />
              <Stack.Screen name="FAQs" component={FaqScreen} />
              <Stack.Screen name="SafetyAndRegulation" component={SafetyAndRegulationScreen} />
              <Stack.Screen name="CustomerFeedback" component={CustomerFeedbackScreen} />
              <Stack.Screen name="EditProfile" component={EditProfileScreen} />
              <Stack.Screen name="PushNotifications" component={PushNotificationScreen} />
              <Stack.Screen name="Tutorial" component={TutorialScreen} />
              <Stack.Screen name="WhatAboutApp" component={WhatAboutApp} />
            </Stack.Navigator>
          </NavigationContainer>
        </SafeAreaView>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 24, // floats above the floor even on APK
    left: 20,
    right: 20,
    elevation: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.17)',
    borderRadius: 35,
    height: 67,
    marginLeft: 6,
    marginRight: 6,
    borderTopWidth: 0.5,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    paddingBottom: Platform.OS === 'ios' ? 12 : 10,
  },
  customButtonContainer: {
    top: -30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowingCircle: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: 'rgba(91,114,242,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#5B72F2',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 15,
  },
  customButton: {
    width: 60,
    height: 60,
    borderRadius: 32.5,
    backgroundColor: PURPLE,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.9,
    borderColor: 'white',
  },
});
