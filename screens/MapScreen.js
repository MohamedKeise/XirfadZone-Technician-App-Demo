import React from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Platform, TextInput, Animated, Easing, Image } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { MaterialIcons } from '@expo/vector-icons';

const MapScreen = ({ navigation }) => {
  const initialRegion = {
    latitude: 9.5651,
    longitude: 44.0675,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };
  const [search, setSearch] = React.useState('');
  const [region, setRegion] = React.useState(initialRegion);
  const [showInfo, setShowInfo] = React.useState(false);
  const [mapType, setMapType] = React.useState('standard');
  const infoAnim = React.useRef(new Animated.Value(0)).current;
  const [fabScale] = React.useState(new Animated.Value(1));

  // Animate info card in/out
  React.useEffect(() => {
    Animated.timing(infoAnim, {
      toValue: showInfo ? 1 : 0,
      duration: 350,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  }, [showInfo]);

  // Dummy function for search (expand with real geocoding as needed)
  const handleSearch = () => {
    setShowInfo(true);
  };

  // Center map on user location (dummy for now)
  const centerOnUser = () => {
    Animated.sequence([
      Animated.timing(fabScale, { toValue: 0.85, duration: 80, useNativeDriver: true }),
      Animated.timing(fabScale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    setRegion(initialRegion);
  };

  // Toggle map type
  const toggleMapType = () => {
    setMapType((prev) =>
      prev === 'standard' ? 'satellite' : prev === 'satellite' ? 'hybrid' : 'standard'
    );
  };

  // Glassmorphism style for info card
  const glassStyle = {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderColor: 'rgba(255,255,255,0.3)',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 8,
    borderRadius: 18,
    padding: 18,
    overflow: 'hidden',
    backdropFilter: 'blur(12px)', // for web, ignored on native
  };

  return (
    <View style={styles.container}>
      {/* Removed Gradient Header and Back Button */}

      {/* Search Bar */}
      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder="Search location..."
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity onPress={handleSearch} style={styles.searchIcon}>
          <MaterialIcons name="search" size={22} color="#5e60b7" />
        </TouchableOpacity>
      </View>

      {/* Map Section */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          customMapStyle={mapStyle}
          showsUserLocation={true}
          showsMyLocationButton={false}
          mapType={mapType}
        >
          <Marker
            coordinate={{ latitude: 9.5651, longitude: 44.0675 }}
            title="My Location"
            description="This is your current location"
            pinColor="#5e60b7"
            onPress={() => setShowInfo(true)}
          >
            {/* Custom marker icon */}
            <Image
              source={require('../assets/tumaal.png')}
              style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: '#fff' }}
              resizeMode="cover"
            />
          </Marker>
        </MapView>
        {/* Floating Action Button (animated) */}
        <Animated.View style={[styles.fab, { transform: [{ scale: fabScale }] }]}> 
          <TouchableOpacity onPress={centerOnUser} activeOpacity={0.7}>
            <MaterialIcons name="my-location" size={24} color="#fff" />
          </TouchableOpacity>
        </Animated.View>
        {/* Map Type Toggle Button */}
        <TouchableOpacity style={styles.mapTypeToggle} onPress={toggleMapType} activeOpacity={0.8}>
          <MaterialIcons name="layers" size={22} color="#5e60b7" />
          <Text style={styles.mapTypeText}>{mapType.charAt(0).toUpperCase() + mapType.slice(1)}</Text>
        </TouchableOpacity>
      </View>

      {/* Animated Glassmorphic Info Card */}
      <Animated.View
        pointerEvents={showInfo ? 'auto' : 'none'}
        style={[
          styles.infoCard,
          glassStyle,
          {
            opacity: infoAnim,
            transform: [
              {
                translateY: infoAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [80, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.infoTitle}>My Location</Text>
        <Text style={styles.infoDesc}>This is your current location</Text>
        <TouchableOpacity onPress={() => setShowInfo(false)} style={styles.closeInfo}>
          <MaterialIcons name="close" size={20} color="#5e60b7" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  header: {
    height: 100,
    paddingTop: Platform.OS === 'android' ? 40 : 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    zIndex: 10,
  },
  headerText: {
    fontSize: 22,
    color: '#fff',
    fontWeight: 'bold',
    letterSpacing: 1,
    marginTop: -15
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 45 : 65,
    left: 20,
    zIndex: 20,
  },
  backButtonCircle: {
    backgroundColor: '#ffff',
    borderRadius: 20,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 4,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 25,
    marginHorizontal: 20,
    marginTop: 15,
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 5,
  },
  searchBar: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: '#333',
  },
  searchIcon: {
    marginLeft: 8,
  },
  mapContainer: {
    flex: 1,
    margin: 10,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 3,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  fab: {
    position: 'absolute',
    bottom: 85,
    right: 20,
    backgroundColor: '#5e60b7',
    borderRadius: 28,
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 6,
    zIndex: 10,
  },
  mapTypeToggle: {
    position: 'absolute',
    top: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 12,
  },
  mapTypeText: {
    marginLeft: 6,
    fontSize: 15,
    color: '#5e60b7',
    fontWeight: 'bold',
  },
  infoCard: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 30,
    zIndex: 30,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5e60b7',
    marginBottom: 4,
  },
  infoDesc: {
    fontSize: 15,
    color: '#444',
    marginBottom: 8,
  },
  closeInfo: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 4,
  },
});

// Optional map styling
const mapStyle = [
  {
    featureType: 'poi.business',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'transit',
    stylers: [{ visibility: 'off' }],
  },
];

export default MapScreen;
