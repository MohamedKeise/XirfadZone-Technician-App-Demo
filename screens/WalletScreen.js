import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  FlatList,
  Linking,
  Platform,
  Image,
  AppState,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { auth, db } from '../firebase/Config';
import { 
  collection, 
  addDoc, 
  doc, 
  updateDoc, 
  getDoc, 
  onSnapshot, 
  serverTimestamp,
  query,
  orderBy,
  limit
} from 'firebase/firestore';

const paymentMethods = [
  {
    key: 'zaad',
    label: 'Zaad',
    image: require('../assets/zaad.png'),
    number: '0633936074',
  },
  {
    key: 'edahab',
    label: 'Edahab',
    image: require('../assets/edahab.png'),
    number: '0653936074',
  },
];

const WalletScreen = () => {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [currency, setCurrency] = useState('dollar');
  const [selectedMethod, setSelectedMethod] = useState('zaad');
  const [history, setHistory] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [appState, setAppState] = useState(AppState.currentState);
  const [isLoading, setIsLoading] = useState(false);
  const spinValue = useRef(new Animated.Value(0)).current;

  const dollarOptions = [1, 2, 3, 5, 8, 10];
  const shillingOptions = [10100, 20200, 30300, 50500, 80800, 101000]; // Fixed multiples of 10100

  // Spinning animation for loading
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

  const stopSpinning = () => {
    spinValue.stopAnimation();
  };

  // Listen for app state changes to detect when user returns from dialer
  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (appState.match(/inactive|background/) && nextAppState === 'active') {
        // User returned to the app, show success modal
        if (modalVisible) {
          setSuccessModalVisible(true);
          setModalVisible(false);
          setIsLoading(false); // Stop loading
          stopSpinning(); // Stop spinning animation
          // Fetch latest wallet balance for safe UI update after dialer
          fetchWalletBalance();
          // Verify wallet update
          setTimeout(() => verifyWalletUpdate(), 1000);
        }
      }
      setAppState(nextAppState);
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [appState, modalVisible]);

  // Fetch wallet balance and history in real-time
  useEffect(() => {
    if (!auth.currentUser) return;

    const uid = auth.currentUser.uid;
    const technicianRef = doc(db, 'technicians', uid);
    
    // Real-time wallet balance listener
    const walletUnsubscribe = onSnapshot(technicianRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        const walletString = data.wallet || "0.00$";
        console.log('REAL-TIME LISTENER - Wallet string:', walletString);
        const balance = parseFloat(walletString.replace('$', ''));
        console.log('REAL-TIME LISTENER - Parsed balance:', balance);
        console.log('REAL-TIME LISTENER - Previous state balance:', walletBalance);
        setWalletBalance(balance);
        console.log('REAL-TIME LISTENER - State updated to:', balance);
      } else {
        console.log('REAL-TIME LISTENER - Technician document does not exist');
      }
    }, (error) => {
      console.error('REAL-TIME LISTENER - Error:', error);
    });

    // Real-time wallet history listener
    const historyQuery = query(
      collection(db, 'wallet_history'),
      orderBy('timestamp', 'desc'),
      limit(50)
    );

    const historyUnsubscribe = onSnapshot(historyQuery, (snapshot) => {
      const historyData = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.technicianId === uid) {
          historyData.push({
            id: doc.id,
            amount: data.amountDollar,
            currency: data.currency,
            date: data.timestamp?.toDate?.() ? 
              data.timestamp.toDate().toISOString().split('T')[0] : 
              new Date().toISOString().split('T')[0],
            description: data.description,
            amountShilling: data.amountShilling
          });
        }
      });
      setHistory(historyData);
    });

    return () => {
      walletUnsubscribe();
      historyUnsubscribe();
    };
  }, []);

  // Fetch latest wallet balance for safe UI update after dialer
  const fetchWalletBalance = async () => {
    if (!auth.currentUser) return;

    try {
      const uid = auth.currentUser.uid;
      const technicianRef = doc(db, 'technicians', uid);
      const technicianDoc = await getDoc(technicianRef);
      
      if (technicianDoc.exists()) {
        const data = technicianDoc.data();
        const walletString = data.wallet || "0.00$";
        console.log('fetchWalletBalance - Current wallet string:', walletString);
        const balance = parseFloat(walletString.replace('$', ''));
        console.log('fetchWalletBalance - Parsed balance:', balance);
        setWalletBalance(balance);
      }
    } catch (error) {
      console.error('Error fetching wallet balance:', error);
    }
  };

  // Verify wallet update manually
  const verifyWalletUpdate = async () => {
    if (!auth.currentUser) return;

    try {
      const uid = auth.currentUser.uid;
      const technicianRef = doc(db, 'technicians', uid);
      const technicianDoc = await getDoc(technicianRef);
      
      if (technicianDoc.exists()) {
        const data = technicianDoc.data();
        console.log('VERIFICATION - Full technician data:', data);
        console.log('VERIFICATION - Wallet field:', data.wallet);
        console.log('VERIFICATION - Current state balance:', walletBalance);
      }
    } catch (error) {
      console.error('Error verifying wallet update:', error);
    }
  };

  const dialUSSD = async () => {
    if (!selectedAmount) {
      console.log('No amount selected for top-up');
      return;
    }

    setIsLoading(true); // Start loading
    startSpinning(); // Start spinning animation

    try {
      const method = paymentMethods.find((m) => m.key === selectedMethod);
      const phone = method ? method.number : paymentMethods[0].number;

      // Fix USSD codes to use the correct amounts
      let ussdCode;
      if (currency === 'dollar') {
        ussdCode = `*880*${phone}*${selectedAmount}#`;
      } else {
        // For shilling, use the selectedAmount directly (it's already in shilling)
        ussdCode = `*220*${phone}*${selectedAmount}#`;
      }
      
      const encoded = encodeURIComponent(ussdCode);
      
      // Store transaction in Firestore before dialing
      await storeTransaction();
      
      // Open dialer
      await Linking.openURL(`tel:${encoded}`);
      
      // Note: We don't stop loading here because the user will leave the app
      // The loading will be handled when they return via AppState listener
    } catch (error) {
      console.error('Error during USSD dialing:', error);
      setIsLoading(false); // Stop loading on error
      stopSpinning(); // Stop spinning animation
    }
  };

  const storeTransaction = async () => {
    if (!auth.currentUser || !selectedAmount) return;

    const uid = auth.currentUser.uid;
    const method = paymentMethods.find((m) => m.key === selectedMethod);
    
    // Fix the amount calculations to prevent near-zero decimals
    let amountDollar, amountShilling;
    
    if (currency === 'dollar') {
      amountDollar = selectedAmount; // Direct dollar amount
      amountShilling = selectedAmount * 10100; // Convert to shilling
    } else {
      // For shilling, the selectedAmount is already in shilling
      amountShilling = selectedAmount;
      amountDollar = selectedAmount / 10100; // Convert to dollar
    }
    
    const description = `Top-up via ${method?.label} ${currency === 'dollar' ? 'Dollar' : 'Shilling'}`;

    try {
      console.log('Starting transaction for user:', uid);
      console.log('Selected Amount:', selectedAmount);
      console.log('Currency:', currency);
      console.log('Amount in Dollar:', amountDollar);
      console.log('Amount in Shilling:', amountShilling);

      // Add to wallet_history collection
      const historyRef = await addDoc(collection(db, 'wallet_history'), {
        technicianId: uid,
        amountDollar: amountDollar,
        amountShilling: amountShilling,
        currency: currency,
        paymentMethod: method?.key,
        description: description,
        timestamp: serverTimestamp(),
      });

      console.log('Transaction added to history with ID:', historyRef.id);

      // Update technician's wallet balance
      const technicianRef = doc(db, 'technicians', uid);
      const technicianDoc = await getDoc(technicianRef);
      
      if (technicianDoc.exists()) {
        const data = technicianDoc.data();
        const currentWallet = data.wallet || "0.00$";
        console.log('Current wallet string:', currentWallet);
        
        // Parse the wallet string properly
        const currentBalance = parseFloat(currentWallet.replace('$', ''));
        console.log('Current balance (parsed):', currentBalance);
        
        const newBalance = currentBalance + amountDollar;
        console.log('New balance:', newBalance);
        
        // Ensure we always have 2 decimal places and proper formatting
        const formattedBalance = newBalance.toFixed(2) + '$';
        console.log('Formatted balance:', formattedBalance);
        
        // Update the wallet field in Firestore
        await updateDoc(technicianRef, {
          wallet: formattedBalance
        });

        console.log('Wallet updated in Firestore successfully');

        // Update state immediately after updating Firestore
        setWalletBalance(newBalance);
        console.log('State updated with new balance:', newBalance);
      } else {
        console.error('Technician document does not exist for UID:', uid);
      }
    } catch (error) {
      console.error('Error storing transaction:', error);
      console.error('Error details:', error.message);
      console.error('Error code:', error.code);
    }
  };

  const formatBalance = () => {
    const shillingAmount = walletBalance * 10100;
    return `$${walletBalance.toFixed(2)} (${shillingAmount.toLocaleString()} SLSH)`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Wallet History</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Balance Card */}
      <View style={styles.card}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balance}>{formatBalance()}</Text>
        <TouchableOpacity style={styles.withdrawBtn} onPress={() => setModalVisible(true)}>
          <Text style={styles.withdrawText}>Top-Up ➕</Text>
        </TouchableOpacity>
      </View>

      {/* History Section */}
      <Text style={styles.historyTitle}>Wallet History</Text>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        style={styles.historyList}
        renderItem={({ item }) => (
          <View style={styles.historyItem}>
            <View style={styles.historyContent}>
              <Text style={styles.historyAmount}>
                {item.currency === 'dollar' ? `$${item.amount}` : `${item.amountShilling} SLSH`}
              </Text>
              <Text style={styles.historyDate}>{item.date}</Text>
            </View>
            <Text style={styles.historyDescription}>{item.description}</Text>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Ionicons name="alert-circle" size={50} color="#5e60b7" />
            <Text style={styles.emptyTitle}>No Wallet History Found</Text>
            <Text style={styles.emptySub}>You didn't top-up yet. Top-up your wallet to see here</Text>
          </View>
        )}
      />

      {/* Top-Up Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Top-Up Wallet</Text>
            <Text style={styles.modalSub}>Choose an amount:</Text>

            <FlatList
              data={currency === 'dollar' ? dollarOptions : shillingOptions}
              keyExtractor={(item) => item.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 10 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.amountBtn, selectedAmount === item && styles.amountBtnSelected]}
                  onPress={() => setSelectedAmount(item)}
                >
                  <Text style={[styles.amountText, selectedAmount === item && { color: '#fff' }]}>
                    {currency === 'dollar' ? `$${item}` : `${item.toLocaleString()} SLSH`}
                  </Text>
                </TouchableOpacity>
              )}
            />

            {/* Currency Switch */}
            <View style={styles.switchRow}>
              <TouchableOpacity
                onPress={() => {
                  setCurrency('dollar');
                  setSelectedAmount(null); // Reset selection when currency changes
                }}
                style={[styles.switchBtn, currency === 'dollar' && styles.switchActive]}
              >
                <Text style={{ color: currency === 'dollar' ? '#fff' : '#5e60b7' }}>
                  Dollar ($)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setCurrency('shilling');
                  setSelectedAmount(null); // Reset selection when currency changes
                }}
                style={[styles.switchBtn, currency === 'shilling' && styles.switchActive]}
              >
                <Text style={{ color: currency === 'shilling' ? '#fff' : '#5e60b7' }}>
                  Shilling
                </Text>
              </TouchableOpacity>
            </View>

            {/* Payment Method Selection */}
            <Text style={styles.modalSub}>Select Payment Method:</Text>
            <View style={styles.methodRow}>
              {paymentMethods.map((method) => (
                <TouchableOpacity
                  key={method.key}
                  style={[
                    styles.methodBtn,
                    selectedMethod === method.key && styles.methodBtnSelected,
                  ]}
                  onPress={() => setSelectedMethod(method.key)}
                  activeOpacity={0.85}
                >
                  <View
                    style={[
                      styles.methodImageWrapper,
                      selectedMethod === method.key && styles.methodImageWrapperSelected,
                    ]}
                  >
                    <Image
                      source={method.image}
                      style={[
                        styles.methodImage,
                        selectedMethod === method.key && styles.methodImageSelected,
                      ]}
                      resizeMode="contain"
                    />
                    {selectedMethod === method.key && (
                      <View style={styles.methodCheck}>
                        <Ionicons name="checkmark-circle" size={22} color="#5e60b7" />
                      </View>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.methodLabel,
                      selectedMethod === method.key && styles.methodLabelSelected,
                    ]}
                  >
                    {method.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {selectedAmount && (
              <Text style={styles.conversion}>
                You will top-up {currency === 'dollar' ? `$${selectedAmount}` : `${selectedAmount.toLocaleString()} SLSH`}
              </Text>
            )}

            <TouchableOpacity 
              style={[styles.topupBtn, !selectedAmount && styles.topupBtnDisabled, isLoading && styles.topupBtnLoading]} 
              onPress={dialUSSD}
              disabled={!selectedAmount || isLoading}
            >
              {isLoading ? (
                <View style={styles.loadingContainer}>
                  <Animated.View style={[{ transform: [{ rotate: spin }] }]}>
                    <Ionicons name="reload" size={20} color="#fff" style={styles.loadingSpinner} />
                  </Animated.View>
                  <Text style={styles.topupText}>Processing...</Text>
                </View>
              ) : (
                <Text style={[styles.topupText, !selectedAmount && styles.topupTextDisabled]}>
                  Top-Up {selectedAmount ? (currency === 'dollar' ? `$${selectedAmount}` : `${selectedAmount.toLocaleString()} SLSH`) : 'Select Amount'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal
        visible={successModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSuccessModalVisible(false)}
      >
        <View style={styles.successModalOverlay}>
          <View style={styles.successModalContent}>
            <View style={styles.successIconContainer}>
              <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
            </View>
            <Text style={styles.successTitle}>Payment Completed Successfully</Text>
            <Text style={styles.successSubtitle}>
              Your wallet has been topped up successfully. The balance will be updated shortly.
            </Text>
            <TouchableOpacity 
              style={styles.successBtn} 
              onPress={() => setSuccessModalVisible(false)}
            >
              <Text style={styles.successBtnText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default WalletScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  header: {
    backgroundColor: '#5e60b7',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: Platform.OS === 'android' ? 25 : 60,
  },
  headerText: {
    color: '#fff',
    marginLeft: 3.5,
    fontSize: 20,
    fontWeight: 'bold',
  },

  card: {
    backgroundColor: '#5e60b7',
    borderRadius: 16,
    margin: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  balanceLabel: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 5,
  },
  balance: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  withdrawBtn: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 24,
  },
  withdrawText: {
    color: '#5e60b7',
    fontWeight: 'bold',
  },

  historyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 20,
    marginTop: 20,
  },

  historyList: {
    marginHorizontal: 20,
    marginTop: 10,
  },

  historyItem: {
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  historyContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  historyAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5e60b7',
  },
  historyDate: {
    fontSize: 14,
    color: '#777',
  },
  historyDescription: {
    marginTop: 5,
    fontSize: 14,
    color: '#555',
  },

  emptyState: {
    alignItems: 'center',
    marginTop: 30,
    paddingHorizontal: 30,
    backgroundColor: '#f8f8f8',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  emptyIcon: {
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  emptySub: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000088',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalSub: {
    fontSize: 14,
    color: '#777',
    marginTop: 10,
    marginBottom: 5,
  },
  amountBtn: {
    borderColor: '#5e60b7',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginRight: 10,
  },
  amountBtnSelected: {
    backgroundColor: '#5e60b7',
  },
  amountText: {
    fontWeight: 'bold',
    color: '#5e60b7',
  },
  switchRow: {
    flexDirection: 'row',
    marginVertical: 20,
    justifyContent: 'space-between',
  },
  switchBtn: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: '#5e60b7',
    borderRadius: 20,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  switchActive: {
    backgroundColor: '#5e60b7',
  },
  conversion: {
    fontSize: 14,
    textAlign: 'center',
    color: '#555',
    marginBottom: 15,
  },
  topupBtn: {
    backgroundColor: '#5e60b7',
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 10,
  },
  topupBtnDisabled: {
    backgroundColor: '#ccc',
  },
  topupBtnLoading: {
    backgroundColor: '#4a4a8a',
  },
  topupText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  topupTextDisabled: {
    color: '#999',
  },
  cancelText: {
    textAlign: 'center',
    color: 'gray',
    marginTop: 10,
    fontSize: 16,
    textDecorationLine: 'underline',
  },

  // Improved Payment method styles
  methodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 15,
    gap: 10,
  },
  methodBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    marginHorizontal: 5,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 16,
    backgroundColor: '#fafafa',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 2,
  },
  methodBtnSelected: {
    borderColor: '#5e60b7',
    backgroundColor: '#e6e8fa',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  methodImageWrapper: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    position: 'relative',
  },
  methodImageWrapperSelected: {
    borderColor: '#5e60b7',
    backgroundColor: '#f3f4fd',
  },
  methodImage: {
    width: 40,
    height: 40,
    opacity: 0.8,
  },
  methodImageSelected: {
    opacity: 1,
  },
  methodCheck: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 11,
    elevation: 2,
  },
  methodLabel: {
    fontSize: 15,
    color: '#5e60b7',
    fontWeight: 'bold',
    opacity: 0.8,
    marginTop: 2,
  },
  methodLabelSelected: {
    color: '#5e60b7',
    opacity: 1,
    textDecorationLine: 'underline',
  },
  methodNumber: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
    letterSpacing: 0.2,
  },

  // Success Modal Styles
  successModalOverlay: {
    flex: 1,
    backgroundColor: '#00000088',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModalContent: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  successIconContainer: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  successSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 22,
  },
  successBtn: {
    backgroundColor: '#5e60b7',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    minWidth: 120,
  },
  successBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },

  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingSpinner: {
    marginRight: 8,
  },
});