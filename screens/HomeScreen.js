import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { useNavigation } from '@react-navigation/native';
import { doc, onSnapshot, collection, query, where } from "firebase/firestore";
import { auth, db } from "../firebase/Config";


const HomeScreen = () => {
  const navigation = useNavigation();

  const [wallet, setWallet] = useState('0.00');
  const [totalBookings, setTotalBookings] = useState(0);
  const [pending, setPending] = useState(0);
  const [declined, setDeclined] = useState(0);
  const [ongoing, setOngoing] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [technicianName, setTechnicianName] = useState('');

  useEffect(() => {
    const uid = auth.currentUser.uid;
    const docRef = doc(db, "technicians", uid);
  
    // Real-time listener for wallet and name
    const unsubscribeProfile = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        const walletString = data.wallet || "0.00$";
        const balance = parseFloat(walletString.replace('$', ''));
        setWallet(`$${balance.toFixed(2)}`);
        setTechnicianName(data.fullName || '');
      }
    });
  
    // Real-time listener for bookings count
    const bookingsRef = collection(db, "bookings");
    const q = query(bookingsRef, where("technicianId", "==", uid));
  
    const unsubscribeBookings = onSnapshot(q, (snapshot) => {
      let pendingCount = 0;
      let declinedCount = 0;
      let ongoingCount = 0;
      let completedCount = 0;
  
      snapshot.forEach(doc => {
        const booking = doc.data();
        if (booking.status === "Pending") pendingCount++;
        if (booking.status === "Rejected") declinedCount++;
        if (booking.status === "On Going") ongoingCount++;
        if (booking.status === "Completed") completedCount++;
      });
  
      setPending(pendingCount);
      setDeclined(declinedCount);
      setOngoing(ongoingCount);
      setCompleted(completedCount);
      setTotalBookings(snapshot.size);
    });
  
    return () => {
      unsubscribeProfile();
      unsubscribeBookings();
    };
  }, []);
  

  return (
    <ScrollView style={styles.container}>

      <Animatable.View animation="fadeInDown" duration={1000} style={styles.header}>
        <Text style={styles.headerTitle}>Home</Text>

        <TouchableOpacity onPress={() => navigation.navigate('PushNotifications')}>
          <View style={styles.notification}>
            <Ionicons name="notifications-outline" size={24} color="#fff" />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>4</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animatable.View>

      <View style={styles.welcomeContainer}>
  <Text style={styles.hello}>Hello, {technicianName}</Text>
  <Text style={styles.welcome}>Welcome back!</Text>
</View>


      <Animatable.View animation="fadeInUp" duration={1000} style={styles.cashBox}>
        <Ionicons name="wallet-outline" size={24} color="#5e60b7" />
        <Text style={styles.cashText}>Wallet Balance</Text>
        <Text style={styles.cashAmount}>{wallet}</Text>
      </Animatable.View>

      <View style={styles.gridContainer}>
        <Animatable.View animation="zoomIn" duration={1200} style={styles.gridItem}>
          <View style={styles.gridTextContainer}>
            <Text style={styles.gridTitle}>{totalBookings}</Text>
            <Text style={styles.gridSubtitle}>Total Bookings</Text>
          </View>
          <View style={styles.iconWrapper}>
            <MaterialIcons name="confirmation-number" size={20} color="#5e60b7" />
          </View>
        </Animatable.View>

        <Animatable.View animation="zoomIn" duration={1300} style={styles.gridItem}>
          <View style={styles.gridTextContainer}>
            <Text style={styles.gridTitle}>{pending}</Text>
            <Text style={styles.gridSubtitle}>Pending Bookings</Text>
          </View>
          <View style={styles.iconWrappers}>
            <Ionicons name="hourglass-outline" size={20} color="#5e60b7" />
          </View>
        </Animatable.View>

        <Animatable.View animation="zoomIn" duration={1400} style={styles.gridItem}>
          <View style={styles.gridTextContainer}>
            <Text style={styles.gridTitle}>{declined}</Text>
            <Text style={styles.gridSubtitle}>Declined Bookings</Text>
          </View>
          <View style={styles.iconWrapperss}>
            <MaterialIcons name="cancel" size={21} color="#5e60b7" />
          </View>
        </Animatable.View>

        <Animatable.View animation="zoomIn" duration={1500} style={styles.gridItem}>
          <View style={styles.gridTextContainer}>
            <Text style={styles.gridTitle}>{ongoing}</Text>
            <Text style={styles.gridSubtitle}>Ongoing Bookings</Text>
          </View>
          <View style={styles.iconWrappersss}>
            <Ionicons name="timer-outline" size={19} color="#5e60b7" />
          </View>
        </Animatable.View>
      </View>

      {/* ✅ 5th card centered below */}
      <Animatable.View animation="zoomIn" duration={1600} style={[styles.gridItem, { alignSelf: 'center', width: '48%' }]}>
        <View style={styles.gridTextContainer}>
          <Text style={styles.gridTitle}>{completed}</Text>
          <Text style={styles.gridSubtitle}>Completed Bookings</Text>
        </View>
        <View style={styles.iconWrapperssss}>
          <Ionicons name="checkmark-done-outline" size={19} color="#5e60b7" />
        </View>
      </Animatable.View>

      {/* Revenue Section remains same */}
      <View style={styles.graphContainer}>
        <Text style={styles.graphTitle}> Your Monthly Revenue</Text>
        <View style={styles.graphBox}>
          <Image source={require('../assets/graph.jpg')} style={styles.graphImage} />
          <TouchableOpacity style={styles.floatingButton}>
            <Text style={styles.buttonText}>View Revenue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#5e60b7',
    paddingVertical: 30,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 20,
    elevation: 10,  // Shadow for Android
    shadowColor: "#000",  // For iOS shadow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 23,
    fontWeight: '600',
  },
  notification: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    right: -6,
    top: -4,
    backgroundColor: 'red',
    borderRadius: 10,
    paddingHorizontal: 5,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
  },
  welcomeContainer: {
    padding: 20,
  },
  hello: {
    fontSize: 18,
    fontWeight: '600',
  },
  welcome: {
    color: '#888',
    marginTop: 2,
  },
  cashBox: {
    marginHorizontal: 20,
    backgroundColor: '#F1F4FF',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 15,
    elevation: 5, // Elevated shadow effect
  },
  cashText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  cashAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5e60b7',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 10,
    marginTop: 23,
    justifyContent: 'space-between',
  },
  gridItem: {
    backgroundColor: '#5e60b7',
    width: '48%',  // Ensures there are only two items per row
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 29,  // Adjusted for proper alignment
    elevation: 5, // Elevated shadow effect
  },
  iconWrapper: {
    backgroundColor: '#fff',
    padding: 6,
    borderRadius: 50,
    marginTop: -15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrappers: {
    backgroundColor: '#fff',
    padding: 6,
    borderRadius: 50,
    marginTop: -15,
    marginLeft: -20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperss: {
    backgroundColor: '#fff',
    padding: 6,
    borderRadius: 50,
    marginTop: -15,
    marginLeft: -24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrappersss: {
    backgroundColor: '#fff',
    padding: 6,
    borderRadius: 50,
    marginTop: -15,
    marginLeft: -22,
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconWrapperssss: {
    backgroundColor: '#fff',
    padding: 6,
    borderRadius: 50,
    marginTop: -15,
    marginLeft: -29,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridTextContainer: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  gridTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: -10, // Adjusted for better alignment
  },
  gridSubtitle: {
    color: '#fff',
    fontSize: 15,
    marginTop: 14,
  },
  graphContainer: {
    marginHorizontal: 20,
    marginTop: 10,
  },
  graphTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 20,
  },
  graphBox: {
    backgroundColor: '#F1F4FF',
    height: 180,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 65,
    marginBottom: 190,
    position: 'relative',
    elevation: 8, // Shadow effect for the graph box
  },
  graphImage: {
    width: '107%',
    height: 300,
    borderRadius: 30,
    position: 'absolute',
    resizeMode: 'cover',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 60,
    left: '30%',
    backgroundColor: '#5e60b7',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 20,
    opacity: 0.8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
});

export default HomeScreen;
