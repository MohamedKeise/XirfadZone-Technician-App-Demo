import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Modal,
  Animated,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Picker } from '@react-native-picker/picker';
import { MaterialIcons, FontAwesome, Entypo } from '@expo/vector-icons';
import { auth, db } from '../firebase/Config';
import { collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { updateTotalBookings } from "../utils/BookingUtils";
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const VerifyScreen = () => {
  const [categories, setCategories] = useState([]);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [experience, setExperience] = useState('');
  const [location, setLocation] = useState('');
  const [profession, setProfession] = useState('');
  const [takhasus, setTakhasus] = useState('');
  const [selfie, setSelfie] = useState(null);
  const [idCard, setIdCard] = useState(null);
  const [certificate, setCertificate] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigation = useNavigation();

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

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'categories'));
        const fetched = snapshot.docs.map((doc) => ({
          id: doc.id,
          name: doc.data().name,
        }));
        setCategories(fetched);
      } catch (error) {
        console.error('Failed to load categories:', error);
      }
    };
    fetchCategories();
  }, []);

  const pickImage = async (setter) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission denied!');
      return;
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled) {
      setter(result.assets[0].uri);
    }
  };

  const takeSelfie = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('Camera permission denied!');
      return;
    }
    let result = await ImagePicker.launchCameraAsync({
      quality: 1,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setSelfie(result.assets[0].uri);
    }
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
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    const result = await response.json();
    if (result.success) {
      return result.data.url;
    } else {
      throw new Error("Image upload failed");
    }
  };

  const handleSubmit = async () => {
    let newErrors = {};
    if (!fullName) newErrors.fullName = 'Full name is required.';
    if (!phoneNumber) newErrors.phoneNumber = 'Phone number is required.';
    if (!experience) newErrors.experience = 'Experience is required.';
    if (!location) newErrors.location = 'Location is required.';
    if (!profession) newErrors.profession = 'Profession is required.';
    if (!takhasus) newErrors.takhasus = 'Specialization is required.';
    if (!certificate) newErrors.certificate = 'Certificate is required.';
    if (!idCard) newErrors.idCard = 'ID Card is required.';
    if (!selfie) newErrors.selfie = 'Selfie is required.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    startSpinning();

    try {
      const userId = auth.currentUser.uid;
      const selfieURL = await uploadToImgbb(selfie);
      const idCardURL = await uploadToImgbb(idCard);
      const certificateURL = await uploadToImgbb(certificate);

      await setDoc(doc(db, 'technicians', userId), {
        fullName,
        phoneNumber,
        experience,
        location,
        profession,
        specialization: takhasus,
        selfie: selfieURL,
        idCard: idCardURL,
        certificate: certificateURL,
        isVerified: false,
        wallet: "0.00$",
        status: "Offline",
        totalBookings: 0,
        pendingBookings: 0,
        declinedBookings: 0,
        ongoingBookings: 0,
        completedBookings: 0,
      });

      await updateTotalBookings();
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Verification failed:', error);
      Alert.alert('Error', 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderImagePreview = (uri, label) => (
    <View style={styles.imageContainer}>
      <Text style={styles.previewLabel}>{label}</Text>
      <Image source={{ uri }} style={styles.image} />
    </View>
  );

  return (
    <LinearGradient colors={['#f5f6fa', '#e4e7ff']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Verification</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          <CustomInput label="Full Name" value={fullName} onChangeText={setFullName} placeholder="e.g. Ahmed Yusuf" icon={<MaterialIcons name="person" size={20} color="#5e60b7" />} error={errors.fullName} />
          <CustomInput label="Phone Number" value={phoneNumber} onChangeText={setPhoneNumber} placeholder="e.g. +252 61 2345678" keyboardType="numeric" icon={<MaterialIcons name="phone" size={20} color="#5e60b7" />} error={errors.phoneNumber} />
          <CustomInput label="Years of Experience" value={experience} onChangeText={setExperience} placeholder="e.g. 5 sano" keyboardType="numeric" icon={<MaterialIcons name="calendar-today" size={20} color="#5e60b7" />} error={errors.experience} />
          <CustomInput label="Location" value={location} onChangeText={setLocation} placeholder="e.g. Hargeisa" icon={<MaterialIcons name="location-on" size={20} color="#5e60b7" />} error={errors.location} />

          <Text style={styles.label}>Profession</Text>
          <View style={styles.inputContainer}>
            <Entypo name="tools" size={20} color="#5e60b7" style={{ marginRight: 10 }} />
            <Picker selectedValue={profession} onValueChange={setProfession} style={styles.picker} dropdownIconColor="#5e60b7" mode="dropdown">
              <Picker.Item label="Select your profession" value="" color="#aaa" />
              {categories.map((item) => (
                <Picker.Item key={item.id} label={item.name} value={item.name} />
              ))}
            </Picker>
          </View>
          {errors.profession && <Text style={styles.errorText}>{errors.profession}</Text>}

          <CustomInput label="Specialization" value={takhasus} onChangeText={setTakhasus} placeholder="e.g. Plumbing Repair" icon={<Entypo name="tools" size={20} color="#5e60b7" />} error={errors.takhasus} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Upload Documents</Text>
          <UploadBlock label="Upload Certificate" onPress={() => pickImage(setCertificate)} />
          {errors.certificate && <Text style={styles.errorText}>{errors.certificate}</Text>}
          {certificate && renderImagePreview(certificate, 'Certificate Preview')}
          <UploadBlock label="Upload ID Card" onPress={() => pickImage(setIdCard)} />
          {errors.idCard && <Text style={styles.errorText}>{errors.idCard}</Text>}
          {idCard && renderImagePreview(idCard, 'ID Card Preview')}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Take Selfie</Text>
          <UploadBlock label="Take Selfie" onPress={takeSelfie} />
          {errors.selfie && <Text style={styles.errorText}>{errors.selfie}</Text>}
          {selfie && renderImagePreview(selfie, 'Selfie Preview')}
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitText}>Submit for Review</Text>
        </TouchableOpacity>
      </ScrollView>

      {showSuccessModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <FontAwesome name="check-circle" size={60} color="#4CAF50" style={{ marginBottom: 16 }} />
            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#333' }}>
              Request Submitted!
            </Text>
            <Text style={{ fontSize: 15, textAlign: 'center', marginBottom: 20 }}>
              Your verification request has been submitted successfully. Please wait for admin approval.
            </Text>
            <TouchableOpacity style={styles.modalBtn} onPress={() => navigation.replace('Login')}>
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Back to Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <Modal visible={loading} transparent animationType="fade">
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingContainer}>
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <Icon name="loading" size={40} color="#5e60b7" />
            </Animated.View>
            <Text style={styles.loadingText}>Processing...</Text>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
};

// ✅ Updated CustomInput with visible placeholder color
const CustomInput = ({
  label,
  icon,
  error,
  placeholderTextColor = '#9AA0B4',
  selectionColor = '#5e60b7',
  ...props
}) => (
  <View style={{ marginBottom: 18 }}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.inputContainer}>
      {icon}
      <TextInput
        style={styles.input}
        placeholderTextColor={placeholderTextColor}
        selectionColor={selectionColor}
        {...props}
      />
    </View>
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);

const UploadBlock = ({ label, onPress }) => (
  <TouchableOpacity style={styles.uploadBtn} onPress={onPress}>
    <FontAwesome name="cloud-upload" size={20} color="#fff" />
    <Text style={styles.uploadText}>{label}</Text>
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
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  modalContent: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    padding: 24,
    borderRadius: 20,
    width: '80%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  modalBtn: {
    backgroundColor: '#5e60b7',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 30,
  },
  container: { flex: 1 },
  content: { padding: 24, paddingTop: 120 },
  header: {
    position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#5e60b7', paddingVertical: 16, zIndex: 1000, elevation: 10, shadowColor: '#5e60b7', shadowOpacity: 0.3, shadowRadius: 12, height: 70,
  },
  headerTitle: { fontSize: 21, fontWeight: 'bold', color: '#fff', marginLeft: 23 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.85)', padding: 20, borderRadius: 20,
    marginBottom: 30, shadowColor: '#5e60b7', shadowOpacity: 0.15, shadowRadius: 10, elevation: 5, borderWidth: 0.5, borderColor: '#d0d0f7',
  },
  sectionTitle: { fontSize: 17, marginBottom: 18, color: '#5e60b7' },
  label: { fontSize: 15, marginBottom: 6, fontWeight: '600', color: '#3a3a3a' },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#5e60b7',
    borderRadius: 14, padding: 12, paddingVertical: 0, height: 50, backgroundColor: '#f9f9ff',
  },
  input: { flex: 1, marginLeft: 10, fontSize: 16, color: '#333' },
  picker: { flex: 1, color: '#333', fontSize: 16, marginLeft: -8 },
  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#5e60b7', borderRadius: 14,
    paddingVertical: 12, paddingHorizontal: 18, marginTop: 12, alignSelf: 'flex-start', elevation: 5,
  },
  uploadText: { color: '#fff', fontWeight: '600', fontSize: 16, marginLeft: 10 },
  imageContainer: {
    backgroundColor: '#eef1ff', borderRadius: 16, marginTop: 14, padding: 12, shadowColor: '#5e60b7',
    shadowOpacity: 0.08, shadowRadius: 8,
  },
  previewLabel: { fontWeight: '600', fontSize: 14, color: '#5e60b7', marginBottom: 8 },
  image: { width: '100%', height: 210, borderRadius: 14, resizeMode: 'cover' },
  submitBtn: {
    backgroundColor: '#5e60b7', marginTop: 10, paddingVertical: 16, borderRadius: 30,
    alignItems: 'center', elevation: 5, marginBottom: 100,
  },
  submitText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  errorText: {
    color: '#e53935',
    fontSize: 13,
    marginTop: 4,
    marginLeft: 4,
    fontWeight: '500',
  },
});

export default VerifyScreen;
