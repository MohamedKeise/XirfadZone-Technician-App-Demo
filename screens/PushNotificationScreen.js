import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  Alert,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Swipeable } from 'react-native-gesture-handler';
import { formatDistanceToNow } from 'date-fns';
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc, deleteDoc, writeBatch } from 'firebase/firestore';
import { auth, db } from '../firebase/Config';

const notificationIcons = {
  'Booking Confirmed': 'calendar-outline',
  'Payment Received': 'cash-outline',
  'New Review Added': 'star-outline',
};

const PushNotificationScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'notifications'),
      where('role', '==', 'technician'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifList = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        notifList.push({
          id: docSnap.id,
          title: data.title,
          description: data.description,
          createdAt: data.createdAt,
          read: data.read,
        });
      });
      setNotifications(notifList);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      const unread = notifications.filter((n) => !n.read);
      if (unread.length === 0) return;
      const batch = writeBatch(db);
      unread.forEach((notif) => {
        batch.update(doc(db, 'notifications', notif.id), { read: true });
      });
      await batch.commit();
    } catch (e) {
      Alert.alert('Error', 'Failed to mark all as read.');
    }
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Notification',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'notifications', id));
            } catch (e) {
              Alert.alert('Error', 'Failed to delete notification.');
            }
          }
        }
      ]
    );
  };

  const handleCardTap = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true })
    ]).start();
  };

  const renderRightActions = (id) => (
    <TouchableOpacity
      style={{ justifyContent: 'center', alignItems: 'center', width: 80, backgroundColor: '#ff4d4d', height: '90%', borderRadius: 18, marginVertical: 5 }}
      onPress={() => handleDelete(id)}
    >
      <Ionicons name="trash" size={24} color="#fff" />
      <Text style={{ color: '#fff', fontWeight: 'bold', marginTop: 4 }}>Delete</Text>
    </TouchableOpacity>
  );

  const renderItem = ({ item, index }) => (
    <Swipeable
      renderRightActions={() => renderRightActions(item.id)}
      overshootRight={false}
    >
      <Animated.View
        style={{
          transform: [{ scale: scaleAnim }],
        }}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.notificationTouchable}
          onPress={handleCardTap}
          onLongPress={() => handleDelete(item.id)}
        >
          <View style={styles.notificationCard}>
            <View style={styles.iconContainer}>
              <Ionicons
                name={notificationIcons[item.title] || 'notifications-outline'}
                size={24}
                color="#6f73da"
              />
              {!item.read && <View style={styles.unreadDot} />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.notifTitle}>{item.title}</Text>
              <Text style={styles.notifMessage}>{item.description}</Text>
              <Text style={styles.notifTime}>
                {item.createdAt?.toDate ? formatDistanceToNow(item.createdAt.toDate(), { addSuffix: true }) : ''}
              </Text>
            </View>
          </View>
          {index !== notifications.length - 1 && <View style={styles.separator} />}
        </TouchableOpacity>
      </Animated.View>
    </Swipeable>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#5e60b7", "#6f73da"]} style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="notifications" size={26} color="#fff" style={{ marginRight: 10 }} />
          <Text style={styles.headerTitle}>Notifications</Text>
        </View>
      </LinearGradient>
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.markAllBtn} onPress={handleMarkAllRead}>
          <Ionicons name="checkmark-done-outline" size={18} color="#5e60b7" />
          <Text style={styles.markAllText}>Mark all as read</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.scrollContainer}
        ListEmptyComponent={!loading && (
          <Text style={{ textAlign: 'center', color: '#aaa', marginTop: 40 }}>No notifications found.</Text>
        )}
        refreshing={loading}
        onRefresh={() => {}}
      />
    </View>
  );
};

export default PushNotificationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2ff',
  },
  header: {
    paddingTop: Platform.OS === 'android' ? 50 : 70,
    paddingBottom: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 4,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 5,
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e7e9fb',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  markAllText: {
    color: '#5e60b7',
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 14,
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  notificationTouchable: {
    marginBottom: 10,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.97)',
    padding: 16,
    borderRadius: 18,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4,
  },
  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#e7e9fb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    marginTop: 2,
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ff4d4d',
    borderWidth: 2,
    borderColor: '#fff',
  },
  notifTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#5e60b7',
    marginBottom: 4,
  },
  notifMessage: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
  },
  notifTime: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
  },
  separator: {
    height: 1,
    backgroundColor: '#e7e9fb',
    marginTop: 10,
    marginLeft: 52,
    borderRadius: 1,
  },
});