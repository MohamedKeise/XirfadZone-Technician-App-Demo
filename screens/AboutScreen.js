import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons'; // ✅ Expo-friendly icons

const { width } = Dimensions.get('window');

const handleLinkPress = (url) => {
  Linking.openURL(url);
};

export default function AboutScreen() {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <LinearGradient colors={['#5e60b7', '#8a8ff0']} style={styles.header}>
        <View style={styles.logoContainer}>
          <LinearGradient colors={['#E3E6FF', '#F8F9FF', '#E3E6FF']} style={styles.logoGradient}>
            <Animatable.Image
              animation="zoomIn"
              delay={200}
              source={require('../assets/tumaal.png')}
              style={styles.logo}
            />
          </LinearGradient>
        </View>
        <Animatable.Text animation="fadeInDown" delay={400} style={styles.headerTitle}>
          XirfadZone
        </Animatable.Text>
        <Animatable.Text animation="fadeInUp" delay={600} style={styles.headerSubtitle}>
          Connecting You with Trusted Technicians in Somaliland
        </Animatable.Text>
      </LinearGradient>

      {/* SECTIONS */}
      {sections.map((section, index) => (
        <Animatable.View
          key={index}
          animation="fadeInUp"
          delay={800 + index * 100}
          style={styles.card}
        >
          <LinearGradient colors={['#ffffff', '#f8f9ff']} style={styles.cardGradient}>
            <Text style={styles.cardTitle}>{section.title}</Text>
            {section.content.map((item, i) => {
              const isNonClickableSection =
                (typeof section.title === 'object' &&
                  ((section.title.props &&
                    section.title.props.children &&
                    section.title.props.children[1] === ' Key Features') ||
                    (section.title.props &&
                      section.title.props.children &&
                      section.title.props.children[1] === ' Core Values')));

              if (typeof item === 'string') {
                return (
                  <Text key={i} style={styles.cardText}>
                    {item}
                  </Text>
                );
              } else if (isNonClickableSection) {
                return (
                  <View key={i} style={styles.row}>
                    <LinearGradient colors={['#5e60b7', '#8a8ff0']} style={styles.iconWrapper}>
                      <Icon name={item.icon} size={22} color="#fff" />
                    </LinearGradient>
                    <Text style={styles.cardText}>{item.label}</Text>
                  </View>
                );
              } else {
                return (
                  <TouchableOpacity key={i} onPress={() => handleLinkPress(item.url)}>
                    <View style={styles.row}>
                      <LinearGradient colors={['#5e60b7', '#8a8ff0']} style={styles.iconWrapper}>
                        <Icon name={item.icon} size={22} color="#fff" />
                      </LinearGradient>
                      <Text style={styles.cardText}>{item.label}</Text>
                    </View>
                  </TouchableOpacity>
                );
              }
            })}
          </LinearGradient>
        </Animatable.View>
      ))}

      {/* TEAM */}
      <Animatable.View animation="fadeInUp" delay={1500} style={styles.card}>
        <LinearGradient colors={['#ffffff', '#f8f9ff']} style={styles.cardGradient}>
          <Text style={styles.cardTitle}>
            <Icon name="account-group" size={25} color="#5e60b7" /> Meet Our Team
          </Text>

          <View style={styles.mastermindContainer}>
            <Image source={team[0].image} style={styles.mastermindAvatar} />
            <View>
              <Text style={styles.mastermindName}>{team[0].name}</Text>
              <Text style={styles.mastermindRole}>{team[0].role}</Text>
            </View>
          </View>

          <View style={styles.teamRow}>
            {team.slice(1).map((member, idx) => (
              <Animatable.View key={idx} animation="fadeInUp" delay={1600 + idx * 100} style={styles.teamCard}>
                <Image source={member.image} style={styles.avatar} />
                <View>
                  <Text style={styles.memberName}>{member.name}</Text>
                  <Text style={styles.memberRole}>{member.role}</Text>
                </View>
              </Animatable.View>
            ))}
          </View>
        </LinearGradient>
      </Animatable.View>

      {/* FOOTER */}
      <Animatable.View animation="fadeIn" delay={1700} style={styles.footer}>
        <Text style={styles.footerText}>V1.0.0.0</Text>
        <Text style={styles.footerText}>© 2025 Dhamme DigitalByte</Text>
      </Animatable.View>
    </ScrollView>
  );
}

/* ----------------- CARD DATA ----------------- */
const sections = [
  {
    title: (
      <Text>
        <Icon name="rocket" size={22} color="#5e60b7" /> Our Mission
      </Text>
    ),
    content: [
      'Bridging communities by seamlessly connecting clients with verified technicians using skill filters, ID verification, and geolocation tech.',
    ],
  },
  {
    title: (
      <Text>
        <Icon name="star" size={22} color="#5e60b7" /> Our Vision
      </Text>
    ),
    content: [
      'To be the #1 go-to platform in East Africa where trust meets technology, empowering both skilled professionals and everyday users.',
    ],
  },
  {
    title: (
      <Text>
        <Icon name="fire" size={22} color="#5e60b7" /> Key Features
      </Text>
    ),
    content: [
      { icon: 'magnify', label: 'Skill-Based Technician Search' },
      { icon: 'map-marker-radius', label: 'Live Location & Map Routing' },
      { icon: 'card-account-details', label: 'Somaliland ID Verification' },
      { icon: 'credit-card', label: 'Payments: Zaad, E-Dahab, Stripe' },
      { icon: 'bell-ring', label: 'Push Notifications (FCM)' },
      { icon: 'star-circle', label: 'Ratings + Review System' },
    ],
  },
  {
    title: (
      <Text>
        <Icon name="diamond" size={22} color="#5e60b7" /> Core Values
      </Text>
    ),
    content: [
      { icon: 'shield-check', label: 'Trust & Safety' },
      { icon: 'account-group', label: 'Community Empowerment' },
      { icon: 'lightbulb-on-outline', label: 'Innovation' },
      { icon: 'handshake-outline', label: 'Integrity' },
    ],
  },
  {
    title: (
      <Text>
        <Icon name="tools" size={22} color="#5e60b7" /> Technology Stack
      </Text>
    ),
    content: [
      { icon: 'language-javascript', label: 'React Native', url: 'https://reactnative.dev/' },
      { icon: 'react', label: 'React.js (Web)', url: 'https://reactjs.org/' },
      { icon: 'tailwind', label: 'Tailwind CSS', url: 'https://tailwindcss.com/' },
      { icon: 'firebase', label: 'Firebase (Auth, FCM)', url: 'https://firebase.google.com/' },
      { icon: 'server-security', label: 'Node.js (Admin Panel)', url: 'https://nodejs.org/' },
      { icon: 'cellphone', label: 'Expo & Android/iOS support', url: 'https://expo.dev/' },
    ],
  },
  {
    title: (
      <Text>
        <Icon name="phone" size={22} color="#5e60b7" /> Contact Us
      </Text>
    ),
    content: [
      { icon: 'phone', label: '+252 63 8936580', url: 'tel:+252638936580' },
      { icon: 'whatsapp', label: 'Chat on WhatsApp', url: 'whatsapp://send?phone=+252638936580&text=Hello%20XirfadZone%20Support' },
      { icon: 'email-outline', label: 'dhammedigitalbyte@gmail.com', url: 'mailto:dhammedigitalbyte@gmail.com' },
      { icon: 'facebook', label: 'facebook.com/dhammedigitalbyte', url: 'fb://facewebmodal/f?href=https://www.facebook.com/share/1Emd4AiG4g/' },
      { icon: 'instagram', label: 'instagram.com/dhamme_digitalbyte', url: 'https://www.instagram.com/dhamme_digitalbyte?igsh=YjdvdDc1a3YzYXZm' },
      { icon: 'video-box', label: 'tiktok.com/@dhamme.digitalbyte', url: 'https://www.tiktok.com/@dhamme.digitalbyt?_t=ZM-8y4wezLLyw2&_r=1' },
      { icon: 'youtube', label: 'youtube.com/@dhammedigitalbyte', url: 'https://youtube.com/@dhammedigitalbyte?si=_XUst3Yzmqd982lN' },
      { icon: 'linkedin', label: 'linkedin.com/@dhammedigitalbyte', url: 'https://www.linkedin.com/in/mohamed-kayse-283394232' },
    ],
  },
];

/* ----------------- TEAM DATA ----------------- */
const team = [
  {
    name: 'Mohamed Kayse',
    role: 'Co-Founder & Lead Engineer',
    image: require('../assets/Mohamed.jpg'),
  },
  {
    name: 'Suhayb Abdi',
    role: 'UX/UI Designer',
    image: require('../assets/suhayb.jpg'),
  },
  {
    name: 'Hamse Omer',
    role: 'Front Dev',
    image: require('../assets/ham.png'),
  },
];

/* ----------------- STYLES ----------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#efeefe',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60,
    elevation: 15,
  },
  logoContainer: {
    marginBottom: 10,
  },
  logoGradient: {
    width: 130,
    height: 130,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 122,
    height: 100,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e6e6ff',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    margin: 16,
    marginBottom: 4,
    padding: 0,
    borderRadius: 20,
    elevation: 6,
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  cardGradient: {
    padding: 20,
    borderRadius: 20,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#5e60b7',
    marginBottom: 12,
  },
  cardText: {
    fontSize: 15,
    color: '#444',
    marginBottom: 8,
    flexShrink: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  mastermindContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: '#f8f9ff',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 20,
    borderLeftWidth: 5,
    borderLeftColor: '#5e60b7',
  },
  mastermindAvatar: {
    width: 70,
    height: 70,
    marginRight: 12,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#8a8ff0',
  },
  mastermindName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
  },
  mastermindRole: {
    fontSize: 14,
    color: '#777',
  },
  teamRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  teamCard: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: '#f8f9ff',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
    width: '47%',
    marginBottom: 20,
    borderLeftWidth: 5,
    borderLeftColor: '#5e60b7',
  },
  avatar: {
    width: 60,
    height: 60,
    marginBottom: 8,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#8a8ff0',
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  memberRole: {
    fontSize: 13,
    color: '#777',
  },
  footer: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 60,
  },
  footerText: {
    fontSize: 13,
    color: '#aaa',
  },
});
