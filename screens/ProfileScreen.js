import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Switch,
  Platform,
  Modal
} from 'react-native';
import {
  Ionicons,
  Feather,
  MaterialIcons,
  FontAwesome5,
} from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { auth, db } from "../firebase/Config";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { Animated } from "react-native";



const AnimatedStar = ({ size }) => {
  const scale = new Animated.Value(1);

  Animated.loop(
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.2,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ])
  ).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Ionicons
        name="star"
        size={size}
        color="#ffd700"
        style={{
          textShadowColor: "#ff8c00",
          textShadowOffset: { width: 1, height: 1 },
          textShadowRadius: 10,
        }}
      />
    </Animated.View>
  );
};


const ProfileScreen = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [updateNotifyEnabled, setUpdateNotifyEnabled] = useState(true);
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('light'); // Theme state: 'light', 'dark'
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
      const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [insufficientWalletModalVisible, setInsufficientWalletModalVisible] = useState(false);

  // New states for profile data
  const [profileImage, setProfileImage] = useState(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [totalBookings, setTotalBookings] = useState(0);
  const [experience, setExperience] = useState('');
  const [wallet, setWallet] = useState('0.00');


  const navigation = useNavigation();

  // Real-time Profile Data Listener from Firestore
  useEffect(() => {
    if (!auth.currentUser) return;
  
    const uid = auth.currentUser.uid;
    const technicianRef = doc(db, "technicians", uid);
  
    // Real-time Firestore listener
    const unsubscribe = onSnapshot(technicianRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setProfileImage(data.selfie || null);
        setFullName(data.fullName || '');
        setExperience(data.experience || '');
        const walletString = data.wallet || "0.00$";
        const balance = parseFloat(walletString.replace('$', ''));
        setWallet(balance.toFixed(2));
        setIsOnline(data.status === "Online");
  
        // Re-fetch email from Firebase Auth every time
        if (auth.currentUser?.email) {
          setEmail(auth.currentUser.email);
        }
      } else {
        console.log("ProfileScreen - Technician document not found");
      }
    }, (error) => {
      console.error("ProfileScreen - Listener error:", error);
    });
  
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!auth.currentUser) return;
  
    const uid = auth.currentUser.uid;
  
    const bookingsRef = collection(db, "bookings");
    const q = query(bookingsRef, where("technicianId", "==", uid), where("status", "==", "Completed"));
  
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTotalBookings(snapshot.size);  // Count only Completed bookings
    });
  
    return () => unsubscribe();
  }, []);
  
  

  // Format wallet balance for display (dollar + shilling equivalent)
  const formatWalletBalance = () => {
    const dollarAmount = parseFloat(wallet);
    return `$${dollarAmount.toFixed(2)}`;
  };
  

  const confirmDeleteAccount = () => {
    setDeleteModalVisible(false);
    // Perform account deletion actions
    navigation.navigate("Login");
  };

  const confirmLogout = () => {
    setModalVisible(false);
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };
  
  const submitRating = () => {
    setRatingModalVisible(false);
    Linking.openURL("https://play.google.com/store/apps/details?id=com.yourapp.package");
  };

  // Dynamic styles based on selected theme
  const containerStyle = selectedTheme === 'light' ? styles.containerLight : styles.containerDark;
  const headerStyle = selectedTheme === 'light' ? styles.headerLight : styles.headerDark;
  const statusBarStyle = selectedTheme === 'light' ? 'dark-content' : 'light-content';

  return (
    <ScrollView style={[styles.container, containerStyle]}>

      
      {/* Header */}
      <View style={[styles.header, headerStyle]}>
        <Text style={styles.headerText}>Profile</Text>
        <View style={styles.headerIcons}>
        <TouchableOpacity onPress={() => navigation.navigate('FAQs')}>
    <Ionicons
      name="help-circle-outline"
      size={25}
      color={selectedTheme === 'light' ? "#fff" : "#ccc"}
      style={{ marginRight: 15 }}
    />
  </TouchableOpacity>
<Ionicons
  name="notifications-outline"
  size={24}
  color={selectedTheme === 'light' ? "#fff" : "#ccc"}
  onPress={() => navigation.navigate('PushNotifications')}
/>


        </View>
      </View>

      {/* Profile Image and Info */}
      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <Image
            source={profileImage ? { uri: profileImage } : require("../assets/prof.jpg")}
            style={styles.avatar}
          />
          <TouchableOpacity
  style={styles.editIcon}
  onPress={() => navigation.navigate('EditProfile', {
    currentName: fullName,
    currentEmail: email
  })}
>
  <Feather name="edit" size={16} color="#fff" />
</TouchableOpacity>

        </View>
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.email}>{email}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsCard}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{totalBookings}</Text>
          <Text style={styles.statLabel}>Services Delivered</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{experience}</Text>
          <Text style={styles.statLabel}>Year(s) of Experience</Text>
        </View>
      </View>

      {/* Online Status */}
      <View style={[styles.statusCard, !isOnline && styles.offlineCard]}>
        <Text style={styles.statusLabel}>Available Status</Text>
        <View style={styles.statusToggle}>
          <View style={styles.statusTextWrapper}>
            <FontAwesome5 
              name={isOnline ? "check-circle" : "times-circle"} 
              size={20} 
              color={isOnline ? "#4CAF50" : "#FF6347"} 
              style={styles.statusIcon}
            />
            <Text style={[styles.statusText, !isOnline && styles.offlineText]}>
              {isOnline ? 'You are Online' : 'You are Offline ...'}
            </Text>
          </View>
          <Switch
            trackColor={{ false: '#ccc', true: '#d1d3f0' }}
            thumbColor={isOnline ? '#5e60b7' : '#999'}
            ios_backgroundColor="#ccc"
            onValueChange={(value) => {
              const walletAmount = parseFloat(wallet);
              if (value && walletAmount === 0) {
                setInsufficientWalletModalVisible(true);
                return;
              }
              setIsOnline(value);
              const uid = auth.currentUser.uid;
              updateDoc(doc(db, "technicians", uid), {
                status: value ? "Online" : "Offline"
              });
            }}
            value={isOnline}
            style={styles.customSwitch}
          />
        </View>
      </View>

      {/* Settings */}
      <View style={styles.settingsContainer}>
        <SettingItem
          icon="wallet"
          label="Wallet Balance"
          rightText={formatWalletBalance()}
          onPress={() => navigation.navigate('Wallet')}
        />
<SettingItem
  icon="shield"
  label="Safety and Regulations"
  onPress={() => navigation.navigate('SafetyAndRegulation')}
/>
<SettingItem
  icon="comments"
  isFontAwesome
  label="Customer Reviews"
  onPress={() => navigation.navigate('CustomerFeedback')}
/>

        <SettingItem icon="info" label="About" onPress={() => navigation.navigate('About')} />
        <SettingItem
          icon="play-circle"
          label="App Tutorial"
          isFontAwesome
          onPress={() => navigation.navigate('Tutorial')}
        />
        {/* Rate Us button below App Tutorial */}
        <SettingItem
          icon="star"
          label="Rate Us"
          onPress={() => setRatingModalVisible(true)}
        />
        <SettingItem
  icon="phone"
  label="Helpline Number"
  onPress={() => Linking.openURL('tel:+252638936580')}
/>
        <SettingItem
          icon="sun"
          label="App Theme"
          isFontAwesome
          onPress={() => setThemeModalVisible(true)}
        />
    
        <SettingSwitch
          label="Push Notification"
          value={pushEnabled}
          onValueChange={setPushEnabled}
        />
        <SettingSwitch
          label="Optional Update Notify"
          value={updateNotifyEnabled}
          onValueChange={setUpdateNotifyEnabled}
        />
    
      </View>

      {/* Danger Zone */}
      <View style={styles.dangerZone}>
        <Text style={styles.dangerTitle}>DANGER ZONE</Text>
        <SettingItem 
  icon="user-times" 
  label="Delete Account" 
  isFontAwesome 
  onPress={() => setDeleteModalVisible(true)} 
/>

      </View>

      {/* Logout */}
      <TouchableOpacity
  style={styles.logoutBtn}
  onPress={() => setModalVisible(true)} // Show the logout confirmation modal
>
  <Text style={styles.logoutText}>Logout</Text>
</TouchableOpacity>
      <Text style={styles.versionText}>v1.0.0.0</Text>

      {themeModalVisible && (
        <View style={styles.modalOverlays}>
          <View style={styles.modalContainers}>
            <View style={styles.modalHeaders}>
              <Text style={styles.modalTitles}>Choose the App Theme</Text>
              <TouchableOpacity onPress={() => setThemeModalVisible(false)}>
                <Feather name="x" size={22} color="#fff" />
              </TouchableOpacity>
            </View>
            <View style={styles.modalOptions}>
              {['light', 'dark', 'system'].map((mode) => (
                <TouchableOpacity
                  key={mode}
                  style={styles.radioRow}
                  onPress={() => setSelectedTheme(mode)}
                >
                  <Text style={styles.radioLabel}>
                    {mode === 'light' ? 'Light Mode' : mode === 'dark' ? 'Dark Mode' : 'System Mode'}
                  </Text>
                  <View style={[styles.radioOuter, selectedTheme === mode && styles.radioSelected]}>
                    {selectedTheme === mode && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      )}
       {/* Delete Account Confirmation Modal */}
            <Modal
              animationType="slide"
              transparent={true}
              visible={deleteModalVisible}
              onRequestClose={() => setDeleteModalVisible(false)}
            >
              <View style={styles.modalContainer}>
                <View style={styles.deleteModalView}>
                  <Ionicons name="close-circle-outline" size={50} color="white" />
                  <Text style={styles.deleteModalText}>Your account will be deleted permanently. Your Data will not be Restored Again.</Text>
                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={[styles.button, styles.buttonCancel]}
                      onPress={() => setDeleteModalVisible(false)}
                    >
                      <Ionicons name="close" size={20} color="black" />
                      <Text style={styles.buttonTextCancel}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.button, styles.buttonDelete]}
                      onPress={confirmDeleteAccount}
                    >
                      <Ionicons name="trash" size={20} color="white" />
                      <Text style={styles.buttonTextDelete}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>

            <Modal
                    animationType="slide"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                  >
                    <View style={styles.modalContainer}>
                      <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Logout</Text>
                        <Text style={styles.modalText}>Are you sure you want to logout?</Text>
                        <View style={styles.modalButtons}>
                          <TouchableOpacity
                            style={[styles.button, styles.buttonCancel]}
                            onPress={() => setModalVisible(false)}
                          >
                            <Text style={styles.buttonText}>Cancel</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.button, styles.buttonLogout]}
                            onPress={confirmLogout}
                          >
                            <Text style={styles.buttonText}>Logout</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </Modal>
          
      {/* Rating Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={ratingModalVisible}
        onRequestClose={() => setRatingModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <LinearGradient colors={['#ffffff', '#f0f0ff']} style={styles.ratingModalView}>
            <View style={{ position: "relative" }}>
              <Text style={styles.modalTitle}>Rate Us</Text>
              <View style={styles.envelope} />
            </View>
            <View style={styles.customRatingContainer}>
              <AnimatedStar size={30} />
              <AnimatedStar size={35} />
              <AnimatedStar size={40} />
              <AnimatedStar size={35} />
              <AnimatedStar size={30} />
            </View>
            <TouchableOpacity style={styles.submitButton} onPress={submitRating}>
              <LinearGradient colors={["#5e60b7", "#8f94fb"]} style={styles.submitButtonGradient}>
                <Text style={styles.submitButtonText}>Submit</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </Modal>
      {insufficientWalletModalVisible && (
        <Modal
          animationType="fade"
          transparent={true}
          visible={insufficientWalletModalVisible}
          onRequestClose={() => setInsufficientWalletModalVisible(false)}
        >
          <View style={styles.walletModalOverlay}>
            <Animated.View style={styles.walletModalCardModern}>
              <View style={styles.walletModalIconModernWrap}>
                <Ionicons name="warning" size={44} color="#ff9800" />
              </View>
              <Text style={styles.walletModalTitleModern}>Insufficient Wallet Balance</Text>
              <Text style={styles.walletModalMessageModern}>You need to top up your wallet before going online.</Text>
              <View style={styles.walletModalButtonRowModern}>
                <TouchableOpacity
                  style={styles.walletModalPrimaryBtnModern}
                  onPress={() => {
                    setInsufficientWalletModalVisible(false);
                    navigation.navigate('Wallet');
                  }}
                >
                  <Text style={styles.walletModalPrimaryBtnTextModern}>Go to Wallet</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.walletModalCancelBtnModern}
                  onPress={() => setInsufficientWalletModalVisible(false)}
                >
                  <Text style={styles.walletModalCancelBtnTextModern}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </Modal>
      )}
    </ScrollView>
    
  );
};

// Reusable setting item
const SettingItem = ({ icon, label, rightText, isFontAwesome = false, onPress }) => (
  <TouchableOpacity style={styles.settingItem} onPress={onPress}>
    {isFontAwesome ? (
      <FontAwesome5 name={icon} size={20} color="#5e60b7" style={styles.settingIcon} />
    ) : (
      <MaterialIcons name={icon} size={24} color="#5e60b7" style={styles.settingIcon} />
    )}
    <Text style={styles.settingLabel}>{label}</Text>
    <View style={styles.flexGrow} />
    {rightText && <Text style={styles.rightText}>{rightText}</Text>}
    <Feather name="chevron-right" size={20} color="#ccc" />
  </TouchableOpacity>
);

// Reusable switch
const SettingSwitch = ({ label, value, onValueChange }) => (
  <View style={styles.settingItem}>
    <Feather name="bell" size={20} color="#5e60b7" style={styles.settingIcon} />
    <Text style={styles.settingLabel}>{label}</Text>
    <View style={styles.flexGrow} />
    <Switch
      trackColor={{ false: '#ccc', true: '#d1d3f0' }}
      thumbColor={value ? '#5e60b7' : '#999'}
      ios_backgroundColor="#ccc"
      onValueChange={onValueChange}
      value={value}
      style={styles.customSwitch}
    />
  </View>
);

const styles = StyleSheet.create({
  // Light theme styles
  containerLight: {
    backgroundColor: '#f9f9fb',
  },
  headerLight: {
    backgroundColor: '#5e60b7',
  },
  // Dark theme styles
  containerDark: {
    backgroundColor: '#333',
  },
  headerDark: {
    backgroundColor: '#222',
  },
  // Modal, switches, and other styles remain as is
  
  modalOverlays: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  
  modalContainers: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  
  modalHeaders: {
    backgroundColor: '#5e60b7',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  modalTitles: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  modalOptions: {
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  
  radioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  
  radioLabel: {
    fontSize: 15,
    color: '#333',
  },
  
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#5e60b7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#5e60b7',
  },
  
  radioSelected: {
    borderColor: '#5e60b7',
  },
  
  container: {
    flex: 1,
    backgroundColor: '#f9f9fb',
  },
  header: {
    backgroundColor: '#5e60b7',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
  },
  headerText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  headerIcons: { flexDirection: 'row' },

  profileSection: {
    alignItems: 'center',
    backgroundColor: '#5e60b7',
    paddingBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: '#fff',
    marginTop: 10,
  },
  editIcon: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: '#5e60b7',
    padding: 6,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
  },
  name: {
    fontSize: 19,
    color: '#fff',
    marginTop: 10,
    fontWeight: '600',
  },
  email: {
    fontSize: 13,
    color: '#e2e2ff',
    marginBottom: 55,
  },

  statsCard: {
    margin: 20,
    marginTop: -55,
    backgroundColor: '#eceeff',
    borderRadius: 12,
    flexDirection: 'row',
    paddingVertical: 30,
    justifyContent: 'space-around',
    elevation: 2,
  },
  statBox: { alignItems: 'center' },
  statNumber: { fontSize: 22, fontWeight: 'bold', color: '#5e60b7', marginTop: -5, marginBottom: 5 },
  statLabel: { fontSize: 12.6, color: '#777' },
  separator: {
    width: 1,
    backgroundColor: '#ccc',
    marginVertical: -10,
  },
  statusCard: {
    backgroundColor: '#ecfdf2',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 4,
  },
  offlineCard: {
    backgroundColor: '#f0f0f0',
    elevation: 1,
  },
  statusLabel: {
    fontWeight: 'bold',
    fontSize: 18,
    color: '#333',
    marginBottom: 8,
  },
  statusToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusTextWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    marginRight: 10,
  },
  statusText: {
    color: 'green',
    fontSize: 15,
    fontWeight: '500',
  },
  offlineText: {
    color: '#555',
    fontStyle: 'italic',
  },
  
  customSwitch: {
    transform: Platform.OS === 'android' ? [{ scaleX: 0.75 }, { scaleY: 0.75 }] : [{ scale: 0.7 }],
    borderRadius: 25,
    shadowOpacity: 0.4,
    // animation: 'bounce 0.3s ease-in-out', // Not valid in React Native StyleSheet
  },
  

  settingsContainer: {
    marginHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderColor: '#f0f0f0',
  },
  settingIcon: {
    marginRight: 10,
  },
  settingLabel: {
    fontSize: 15,
    color: '#333',
  },
  flexGrow: { flex: 1 },
  rightText: {
    marginRight: 8,
    color: '#5e60b7',
    fontWeight: 'bold',
  },

  dangerZone: {
    marginTop: 20,
    marginHorizontal: 16,
    backgroundColor: '#ffeaea',
    borderRadius: 15,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  dangerTitle: {
    color: 'red',
    fontWeight: 'bold',
    marginBottom: 8,
  },

  logoutBtn: {
    alignItems: 'center',
    marginTop: 24,
  },
  logoutText: {
    color: '#5e60b7',
    fontSize: 18,
  },
  versionText: {
    textAlign: 'center',
    color: '#999',
    marginVertical: 10,
    fontSize: 13.5,
    marginBottom: 140,
  },

  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    width: 300,
    backgroundColor: "rgba(255, 255, 255, 0.8)", // More transparent background
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    marginBottom: 15,
    color: "#5e60b7",
    textAlign: "center",
    position: "relative",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    overflow: "hidden",
  },
  envelope: {
    position: "absolute",
    top: 0,
    left: "50%",
    width: 0,
    height: 0,
    borderLeftWidth: 20,
    borderRightWidth: 20,
    borderBottomWidth: 20,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "white",
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  modalText: {
    fontSize: 16,
    color: "#444",
    marginBottom: 20,
    textAlign: "center",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  button: {
    borderRadius: 10,
    padding: 10,
    elevation: 2,
    flex: 1,
    marginHorizontal: 5,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonCancel: {
    backgroundColor: "#ccc",
  },
  buttonLogout: {
    backgroundColor: "#5e60b7",
  },
  buttonDelete: {
    backgroundColor: "red",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  buttonTextCancel: {
    color: "black",
    fontWeight: "bold",
    textAlign: "center",
    marginLeft: 5,
  },
  buttonTextDelete: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    marginLeft: 5,
  },
  ratingModalView: {
    width: 300,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.6)", // More transparent background
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 10,
    borderWidth: 1,
    borderColor: "#dfe3ed",
  },
  customRatingContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  submitButton: {
    marginTop: 10,
    width: "100%",
    alignItems: "center",
  },
  submitButtonGradient: {
    borderRadius: 10,
    padding: 10,
    width: "100%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  submitButtonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  deleteModalView: {
    width: 300,
    backgroundColor: "rgba(255, 0, 0, 0.19)", // Reddish transparent background
    borderRadius: 20,
    padding: 20,
    alignItems: "center",

  },
  deleteModalText: {
    fontSize: 16,
    color: "white",
    marginVertical: 20,
    textAlign: "center",
  },
  buttonTextCancel: {
    color: "black",
    fontWeight: "bold",
    textAlign: "center",
    marginLeft: 5,
  },
  buttonTextDelete: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    marginLeft: 5,
  },
  walletModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  walletModalCard: {
    width: 320,
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
    transform: [{ scale: 1 }], // For animation
  },
  walletModalIconWrap: {
    backgroundColor: '#fff7e6',
    borderRadius: 50,
    padding: 12,
    marginBottom: 12,
  },
  walletModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ff9800',
    marginBottom: 8,
    textAlign: 'center',
  },
  walletModalMessage: {
    fontSize: 16,
    color: '#444',
    marginBottom: 22,
    textAlign: 'center',
  },
  walletModalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  walletModalPrimaryBtn: {
    flex: 1,
    backgroundColor: '#5e60b7',
    paddingVertical: 12,
    borderRadius: 10,
    marginRight: 8,
    alignItems: 'center',
  },
  walletModalPrimaryBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  walletModalCancelBtn: {
    flex: 1,
    backgroundColor: '#eee',
    paddingVertical: 12,
    borderRadius: 10,
    marginLeft: 8,
    alignItems: 'center',
  },
  walletModalCancelBtnText: {
    color: '#5e60b7',
    fontWeight: 'bold',
    fontSize: 16,
  },
  walletModalCardModern: {
    width: 320,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 26,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 12,
  },
  walletModalIconModernWrap: {
    backgroundColor: '#fff7e6',
    borderRadius: 32,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#ff9800',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
  walletModalTitleModern: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: 0.1,
  },
  walletModalMessageModern: {
    fontSize: 15.5,
    color: '#555',
    marginBottom: 26,
    textAlign: 'center',
    lineHeight: 22,
  },
  walletModalButtonRowModern: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 4,
  },
  walletModalPrimaryBtnModern: {
    flex: 1,
    backgroundColor: '#5e60b7',
    paddingVertical: 13,
    borderRadius: 10,
    marginRight: 8,
    alignItems: 'center',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.13,
    shadowRadius: 4,
    elevation: 2,
  },
  walletModalPrimaryBtnTextModern: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 0.2,
  },
  walletModalCancelBtnModern: {
    flex: 1,
    backgroundColor: 'rgba(94,96,183,0.07)',
    paddingVertical: 13,
    borderRadius: 10,
    marginLeft: 8,
    alignItems: 'center',
  },
  walletModalCancelBtnTextModern: {
    color: '#5e60b7',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 0.2,
  },
});

export default ProfileScreen;
