import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Image,
  StyleSheet, Platform, ScrollView, Animated, Modal, ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '../firebase/Config';
import { updateEmail, updatePassword } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

const AVATAR_SIZE = 120;

const EditProfileScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [currentImage, setCurrentImage] = useState(null);
  const [imageUri, setImageUri] = useState(null);
  const [password, setPassword] = useState('');
  const [avatarScale] = useState(new Animated.Value(1));
  const [loading, setLoading] = useState(false);
  const [successModal, setSuccessModal] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const uid = auth.currentUser.uid;
      const docRef = doc(db, 'technicians', uid);
      const snapshot = await getDoc(docRef);

      if (snapshot.exists()) {
        const data = snapshot.data();
        setCurrentImage(data.selfie || null);
      }

      if (auth.currentUser?.email) {
        setEmail(auth.currentUser.email);
      }
    };
    fetchProfile();
  }, []);

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const animateAvatar = () => {
    Animated.sequence([
      Animated.timing(avatarScale, { toValue: 0.92, duration: 90, useNativeDriver: true }),
      Animated.spring(avatarScale, { toValue: 1, friction: 3, useNativeDriver: true }),
    ]).start();
    handlePickImage();
  };

  const uploadToImgbb = async (imageUri) => {
    const apiKey = "a5e7a6dee43f8ff61280ad48308b99a2";
    const formData = new FormData();
    formData.append("image", {
      uri: imageUri,
      type: "image/jpeg",
      name: "upload.jpg",
    });

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body: formData,
      headers: { "Content-Type": "multipart/form-data" },
    });

    const result = await response.json();
    if (result.success) {
      return result.data.url;
    } else {
      throw new Error("Image upload failed");
    }
  };

  const handleSave = async () => {
    setLoading(true);
    const uid = auth.currentUser.uid;
    const docRef = doc(db, 'technicians', uid);
    const updateData = {};

    try {
      if (auth.currentUser.email !== email) {
        await updateEmail(auth.currentUser, email);
        updateData.email = email;
      }

      if (password) {
        await updatePassword(auth.currentUser, password);
      }

      if (imageUri) {
        const url = await uploadToImgbb(imageUri);
        updateData.selfie = url;
      }

      if (Object.keys(updateData).length > 0) {
        await updateDoc(docRef, updateData);
      }

      setLoading(false);
      setSuccessModal(true);
      setTimeout(() => {
        setSuccessModal(false);
        navigation.goBack();
      }, 1500);
    } catch (err) {
      console.log('Update Error:', err);
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#e6e7ff', '#f9f9fb']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <Text style={styles.headerSubtitle}>Update your info to keep your account fresh</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.inputCard}>
          
          <View style={styles.innerAvatarSection}>
            <View style={styles.avatarBgBlur}>
              <Image
                source={imageUri ? { uri: imageUri } : currentImage ? { uri: currentImage } : require('../assets/prof.jpg')}
                style={styles.avatarBg}
                blurRadius={18}
              />
            </View>
            <TouchableOpacity onPress={animateAvatar} activeOpacity={0.8} style={styles.avatarWrapper}>
              <Animated.Image
                source={imageUri ? { uri: imageUri } : currentImage ? { uri: currentImage } : require('../assets/prof.jpg')}
                style={[styles.avatar, { transform: [{ scale: avatarScale }] }]}
              />
              <View style={styles.editAvatarIcon}>
                <Ionicons name="camera" size={20} color="#fff" />
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor="#aaa"
            keyboardType="email-address"
          />

          <Text style={styles.label}>New Password (Optional)</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter new password"
            placeholderTextColor="#aaa"
            secureTextEntry
          />

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
            <LinearGradient
              colors={['#5e60b7', '#7b7ddb', '#a3a5f7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.saveGradient}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveText}>Save Changes</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={successModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successBox}>
            <Ionicons name="checkmark-circle" size={65} color="#5e60b7" />
            <Text style={styles.successText}>Profile Updated Successfully</Text>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
};

export default EditProfileScreen;


const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { paddingBottom: 60, alignItems: 'center' },
  header: {
    paddingTop: Platform.OS === 'android' ? 54 : 80,
    paddingBottom: 24,
    alignItems: 'center',
    backgroundColor: '#5e60b7',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  headerTitle: { fontSize: 25, fontWeight: 'bold', color: '#fff' },
  headerSubtitle: { fontSize: 14, color: '#e6e7ff', marginTop: 6 },
  inputCard: {
    marginTop: 38, marginHorizontal: 25, backgroundColor: 'rgba(255,255,255,0.98)',
    padding: 28, borderRadius: 24, width: '92%', elevation: 8, borderColor: '#e6e7ff', borderWidth: 1
  },
  innerAvatarSection: { alignItems: 'center', marginBottom: 13, marginTop: -AVATAR_SIZE / 6 },
  avatarBgBlur: {
    position: 'absolute', top: 10, left: '50%', marginLeft: -AVATAR_SIZE / 2,
    width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2, overflow: 'hidden', opacity: 0.4
  },
  avatarBg: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 },
  avatarWrapper: { position: 'relative', zIndex: 2 },
  avatar: {
    width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2,
    borderWidth: 4, borderColor: '#fff', backgroundColor: '#eee', elevation: 8
  },
  editAvatarIcon: {
    position: 'absolute', bottom: 8, right: 8, backgroundColor: '#5e60b7',
    padding: 7, borderRadius: 20, borderWidth: 2, borderColor: '#fff'
  },
  divider: { height: 1.5, backgroundColor: '#ececff', marginVertical: 18, width: '100%' },
  label: { fontSize: 15, color: '#444', marginTop: 8, marginBottom: 4, fontWeight: '600' },
  input: {
    backgroundColor: '#f2f2ff', borderRadius: 12, padding: 14,
    fontSize: 16, color: '#222', borderWidth: 1, borderColor: '#e6e7ff', marginBottom: 16
  },
  saveBtn: { marginTop: 28, borderRadius: 14, overflow: 'hidden' },
  saveGradient: {
    paddingVertical: 16, borderRadius: 14, alignItems: 'center',
    shadowColor: '#5e60b7', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 10
  },
  saveText: { color: '#fff', fontWeight: 'bold', fontSize: 17 },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center', alignItems: 'center'
  },
  successBox: {
    backgroundColor: '#fff', padding: 25, borderRadius: 16,
    alignItems: 'center', elevation: 10
  },
  successText: { fontSize: 16, color: '#5e60b7', marginTop: 12, fontWeight: 'bold' }
});
