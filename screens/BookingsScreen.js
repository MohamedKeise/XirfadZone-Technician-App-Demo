import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Dimensions, 
  Modal,
  Alert,
  Linking,
  Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/Config';
import { openExternalNavigation } from '../utils/navigationLinks';

// Custom Success Modal Component
const SuccessModal = ({ visible, message, type, onClose }) => {
  const [scaleValue] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      Animated.spring(scaleValue, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    } else {
      scaleValue.setValue(0);
    }
  }, [visible]);

  const getIconAndColor = () => {
    switch (type) {
      case 'accept':
        return { icon: 'checkmark-circle', color: '#33cc33' };
      case 'decline':
        return { icon: 'close-circle', color: '#ff4d4d' };
      case 'complete':
        return { icon: 'checkmark-done-circle', color: '#33cc33' };
      default:
        return { icon: 'checkmark-circle', color: '#5e60b7' };
    }
  };

  const { icon, color } = getIconAndColor();

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.successModalOverlay}>
        <Animated.View 
          style={[
            styles.successModal,
            { transform: [{ scale: scaleValue }] }
          ]}
        >
          <View style={[styles.successIconContainer, { backgroundColor: `${color}20` }]}>
            <Ionicons name={icon} size={48} color={color} />
          </View>
          
          <Text style={styles.successMessage}>{message}</Text>
          
          <TouchableOpacity 
            style={styles.successCloseBtn}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={styles.successCloseBtnText}>Close</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const BookingCard = ({ booking, onStatusUpdate }) => {
  const { bookingId, status, description, date, time, customerPhone } = booking;
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [successType, setSuccessType] = useState('');

  const getStatusInfo = () => {
    switch (status) {
      case 'Pending':
        return { label: 'Pending', color: '#ff4d4d', icon: 'time' };
      case 'On Going':
        return { label: 'On Going', color: '#ffa500', icon: 'build' };
      case 'Completed':
        return { label: 'Completed', color: '#33cc33', icon: 'checkmark-done' };
      case 'Rejected':
        return { label: 'Rejected', color: '#9ca3af', icon: 'close-circle' };
      default:
        return { label: status, color: '#aaa', icon: 'help-circle' };
    }
  };

  const { label, color, icon } = getStatusInfo();

  const showSuccessModal = (message, type) => {
    setSuccessMessage(message);
    setSuccessType(type);
    setSuccessModalVisible(true);
  };

  const handleAccept = async () => {
    try {
      const bookingRef = doc(db, 'bookings', booking.id);
      await updateDoc(bookingRef, { status: 'On Going' });
      showSuccessModal('You Accepted Booking Successfully!', 'accept');
    } catch (error) {
      showSuccessModal('Failed to accept booking. Please try again.', 'error');
    }
  };

  const handleDecline = async () => {
    try {
      const bookingRef = doc(db, 'bookings', booking.id);
      await updateDoc(bookingRef, { status: 'Rejected' });
      showSuccessModal('You Declined Booking!', 'decline');
    } catch (error) {
      showSuccessModal('Failed to decline booking. Please try again.', 'error');
    }
  };

  const handleComplete = async () => {
    try {
      const bookingRef = doc(db, 'bookings', booking.id);
      await updateDoc(bookingRef, { status: 'Completed' });
      showSuccessModal('You Completed Booking Sir!', 'complete');
    } catch (error) {
      showSuccessModal('Failed to complete booking. Please try again.', 'error');
    }
  };

  const handlePhonePress = () => {
    Linking.openURL(`tel:${customerPhone}`);
  };

  // Check if location data exists
  const hasLocationData =
    booking?.customerLocation?.lat != null &&
    booking?.customerLocation?.lng != null;

  // Show location button for Pending/On Going with location data
  const canViewLocation = 
    (status === 'Pending' || status === 'On Going') && 
    hasLocationData;

  // Debug log - Check this in Metro console
  if (status === 'Pending' || status === 'On Going') {
    console.log('🔍 Booking Debug:', {
      id: booking.id,
      bookingId: bookingId,
      status: status,
      hasLocationData: hasLocationData,
      lat: booking?.customerLocation?.lat,
      lng: booking?.customerLocation?.lng,
      canViewLocation: canViewLocation,
      fullBooking: booking
    });
  }

  return (
    <>
      <LinearGradient
        colors={['#ffffff', '#f0f0ff']} // Apply the gradient
        style={styles.card}
      >
        <View style={styles.headerRow}>
          <View style={styles.idBox}>
            <Text style={styles.idText}>Booking #{bookingId}</Text>
          </View>

          <View style={[styles.statusTag, { backgroundColor: `${color}20`, borderColor: color }]}>
            <Ionicons name={icon} size={16} color={color} style={{ marginRight: 6 }} />
            <Text style={[styles.statusText, { color }]}>{label}</Text>
          </View>
        </View>

        <Text style={styles.description}>{description}</Text>

        {/* Dashed Divider */}
        <View style={styles.dashedDivider} />

        <View style={styles.detailBox}>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Date & Time:</Text>
            <Text style={styles.value}>{date} at {time}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Customer Phone:</Text>
            <TouchableOpacity onPress={handlePhonePress} activeOpacity={0.7}>
              <Text style={styles.phoneNumber}>{customerPhone}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Location button (only for Pending or On Going bookings with location data) */}
        {canViewLocation && (
          <Pressable
            style={({ pressed }) => [
              styles.locationBtn,
              pressed && styles.locationBtnPressed
            ]}
            onPress={() => openExternalNavigation({
              lat: booking?.customerLocation?.lat,
              lng: booking?.customerLocation?.lng,
              label: booking?.customerName || 'Customer'
            })}
          >
            <View style={styles.locationIconContainer}>
              <Ionicons name="location-sharp" size={18} color="#5e60b7" />
            </View>
            <Text style={styles.locationBtnText}>View Customer Location</Text>
            <Ionicons name="chevron-forward" size={18} color="#5e60b7" />
          </Pressable>
        )}

        {status === 'Pending' && (
          <View style={styles.buttonRow}>
            <Pressable 
              style={({ pressed }) => [styles.acceptBtn, pressed && styles.pressed]}
              onPress={handleAccept}
            >
              <Text style={styles.btnText}>Accept</Text>
            </Pressable>
            <Pressable 
              style={({ pressed }) => [styles.declineBtn, pressed && styles.pressed]}
              onPress={handleDecline}
            >
              <Text style={[styles.btnText, { color: '#5e60b7' }]}>Decline</Text>
            </Pressable>
          </View>
        )}

        {status === 'On Going' && (
          <Pressable 
            style={({ pressed }) => [styles.completeBtn, pressed && styles.pressed]}
            onPress={handleComplete}
          >
            <Text style={styles.btnText}>Mark as Complete</Text>
          </Pressable>
        )}
      </LinearGradient>

      <SuccessModal
        visible={successModalVisible}
        message={successMessage}
        type={successType}
        onClose={() => setSuccessModalVisible(false)}
      />
    </>
  );
};

const BookingsScreen = () => {
  const [bookings, setBookings] = useState([]);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const filterOptions = ['All', 'Pending', 'On Going', 'Completed', 'Rejected'];

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setLoading(false);
      return;
    }

    // Create query for bookings where technicianId matches current user
    const bookingsQuery = query(
      collection(db, 'bookings'),
      where('technicianId', '==', currentUser.uid)
    );

    // Set up real-time listener
    const unsubscribe = onSnapshot(bookingsQuery, (querySnapshot) => {
      const bookingsData = [];
      querySnapshot.forEach((doc) => {
        bookingsData.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      // Sort bookings by status priority
      const sortedData = bookingsData.sort((a, b) => {
        const priority = { 'Pending': 1, 'On Going': 2, 'Completed': 3, 'Rejected': 4 };
        return (priority[a.status] || 99) - (priority[b.status] || 99);
      });
      
      setBookings(sortedData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching bookings:', error);
      setLoading(false);
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, []);

  const filteredBookings = bookings.filter(booking => {
    if (selectedFilter === 'All') return true;
    return booking.status === selectedFilter;
  });

  const handleFilterSelect = (filter) => {
    setSelectedFilter(filter);
    setFilterModalVisible(false);
  };

  return (
    <View style={styles.container}>
      {/* Fixed Header */}
      <View style={styles.headerBar}>
        <Text style={styles.screenTitle}>Bookings</Text>
        <TouchableOpacity onPress={() => setFilterModalVisible(true)}>
          <Ionicons name="options-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setFilterModalVisible(false)}
        >
          <View style={styles.filterModal}>
            <Text style={styles.filterTitle}>Filter Bookings</Text>
            {filterOptions.map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterOption,
                  selectedFilter === filter && styles.selectedFilterOption
                ]}
                onPress={() => handleFilterSelect(filter)}
              >
                <Text style={[
                  styles.filterOptionText,
                  selectedFilter === filter && styles.selectedFilterOptionText
                ]}>
                  {filter}
                </Text>
                {selectedFilter === filter && (
                  <Ionicons name="checkmark" size={20} color="#5e60b7" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Booking Cards */}
      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <BookingCard booking={item} />}
        contentContainerStyle={{ paddingTop: 70, paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>
              {loading ? 'Loading bookings...' : `No ${selectedFilter.toLowerCase()} bookings found`}
            </Text>
          </View>
        }
      />
    </View>
  );
};

export default BookingsScreen;

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f4f7',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  headerBar: {
    height: 70,
    backgroundColor: '#5e60b7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    elevation: 3,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterModal: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    width: width * 0.8,
    maxWidth: 300,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  filterTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5e60b7',
    textAlign: 'center',
    marginBottom: 20,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: '#f8f9fa',
  },
  selectedFilterOption: {
    backgroundColor: '#5e60b720',
    borderWidth: 1,
    borderColor: '#5e60b7',
  },
  filterOptionText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  selectedFilterOptionText: {
    color: '#5e60b7',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#9ca3af',
    marginTop: 16,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
    borderLeftWidth: 10,
    borderLeftColor: '#5e60b7',
    borderTopLeftRadius: 15,
    borderBottomLeftRadius: 15,
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    borderWidth: 1,
    borderColor: '#5e60b7',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  idBox: {
    backgroundColor: '#5e60b710',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: '#5e60b7',
  },
  idText: {
    color: '#5e60b7',
    fontWeight: 'bold',
    fontSize: 14,
  },
  statusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.2,
  },
  statusText: {
    fontWeight: '600',
    fontSize: 13,
  },
  description: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#222',
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#5e60b7',
    borderStyle: 'dashed',
    marginBottom: 12,
  },
  detailBox: {
    backgroundColor: '#f1f3f5',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    justifyContent: 'space-between',
  },
  label: {
    color: '#5e60b7',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  value: {
    color: '#444',
    fontSize: 14,
    flex: 2,
    textAlign: 'right',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  acceptBtn: {
    flex: 1,
    backgroundColor: '#5e60b7',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2,
  },
  declineBtn: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2,
  },
  completeBtn: {
    backgroundColor: '#5e60b7',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 3,
  },
  btnText: {
    color: '#fff',
    fontSize: 15.8,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModal: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    width: width * 0.8,
    maxWidth: 300,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  successIconContainer: {
    backgroundColor: '#33cc3320',
    borderRadius: 100,
    padding: 10,
    marginBottom: 10,
  },
  successMessage: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  successCloseBtn: {
    backgroundColor: '#5e60b7',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  successCloseBtnText: {
    color: '#fff',
    fontSize: 15.8,
    fontWeight: 'bold',
  },
  phoneNumber: {
    color: '#5e60b7',
    fontSize: 14,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    textDecorationColor: '#5e60b7',
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9ff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#e0e3ff',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  locationBtnPressed: {
    backgroundColor: '#eef0ff',
    transform: [{ scale: 0.98 }],
    borderColor: '#5e60b7',
  },
  locationIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#e0e3ff',
  },
  locationBtnText: {
    flex: 1,
    color: '#5e60b7',
    fontSize: 15,
    fontWeight: '600',
  },
});
