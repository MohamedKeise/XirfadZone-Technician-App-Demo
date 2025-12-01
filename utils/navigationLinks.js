// utils/navigationLinks.js
import { Alert, Linking, Platform } from 'react-native';

export async function openExternalNavigation({ lat, lng, label = 'Destination' }) {
  try {
    if (lat == null || lng == null) {
      Alert.alert('Location unavailable', 'No coordinates provided.');
      return;
    }

    const destination = `${lat},${lng}`;
    const encodedLabel = encodeURIComponent(label);

    if (Platform.OS === 'ios') {
      const apple = `http://maps.apple.com/?q=${encodedLabel}&ll=${destination}`;
      if (await Linking.canOpenURL(apple)) return Linking.openURL(apple);
      return Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${destination}` 
      );
    }

    const gmapsApp = `geo:${destination}?q=${destination}(${encodedLabel})`;
    if (await Linking.canOpenURL(gmapsApp)) return Linking.openURL(gmapsApp);

    return Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${destination}` 
    );
  } catch (e) {
    console.log('openExternalNavigation error:', e?.message);
    Alert.alert('Unable to open maps', 'Please try again or install a maps app.');
  }
}
