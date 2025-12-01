import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import {
  MaterialIcons,
  FontAwesome5,
  Ionicons,
  Entypo,
  Feather,
  AntDesign,
} from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const sections = [
  {
    icon: <FontAwesome5 name="id-card" size={20} color="#5e60b7" />,
    title: 'Identity & Verification',
    content: `- Only verified technicians are allowed to accept jobs.\n- Upload a valid Somaliland ID and a professional profile photo.\n- Fake identities result in permanent ban.`,
  },
  {
    icon: <MaterialIcons name="handshake" size={20} color="#5e60b7" />,
    title: 'Professional Conduct',
    content: `- Always treat customers with respect.\n- Offensive language, threats, or harassment are strictly forbidden.\n- Dress appropriately and maintain personal hygiene.`,
  },
  {
    icon: <Ionicons name="construct" size={20} color="#5e60b7" />,
    title: 'Tools & Equipment Safety',
    content: `- Use clean, reliable tools at all times.\n- Do not use damaged or unsafe equipment.\n- Check for electrical or fire hazards during repairs.`,
  },
  {
    icon: <Ionicons name="alert-circle" size={20} color="#5e60b7" />,
    title: 'Emergency & Support',
    content: `- Report accidents or incidents immediately.\n- Contact Tumaal Support 24/7 via the Help Center.\n- Emergency assistance will be prioritized.`,
  },
  {
    icon: <Feather name="lock" size={20} color="#5e60b7" />,
    title: 'Customer Property & Privacy',
    content: `- Never access private areas without permission.\n- Do not copy keys, passwords, or personal data.\n- Violations will result in legal action.`,
  },
  {
    icon: <Entypo name="block" size={20} color="#5e60b7" />,
    title: 'Substance-Free Policy',
    content: `- Arrive sober and substance-free.\n- Drug or alcohol influence during work is strictly banned.\n- Violators will be permanently removed.`,
  },
  {
    icon: <AntDesign name="warning" size={20} color="#5e60b7" />,
    title: 'Account Suspension & Violations',
    content: `- Repeated complaints lead to warnings or suspension.\n- Fraud, abuse, or violation of rules will result in account deletion.`,
  },
  {
    icon: <MaterialIcons name="assignment-turned-in" size={20} color="#5e60b7" />,
    title: 'Job Completion & Reporting',
    content: `- Always mark jobs as completed in the app.\n- Upload before-and-after photos when necessary.\n- Report suspicious behavior from clients.`,
  },
  {
    icon: <MaterialIcons name="reviews" size={20} color="#5e60b7" />,
    title: 'Ratings & Reviews',
    content: `- Do not beg for 5-star reviews.\n- Never retaliate against negative feedback.\n- Let your quality speak for itself.`,
  },
];

const TopIntro = () => (
  <LinearGradient colors={['#dee1fc', '#f2f3fe']} style={styles.topIntro}>
    <View style={styles.topIntroInner}>
      <MaterialIcons name="info" size={25} color="#5e60b7" style={{ marginRight: 9 }} />
      <View>
        <Text style={styles.topIntroText}>
          Our commitment to safety and professionalism is non-negotiable.
        </Text>
        <Text style={styles.topIntroText}>
          Follow these rules to ensure the best experience for you and your clients.
        </Text>
      </View>
    </View>
  </LinearGradient>
);

const SafetyAndRegulationScreen = () => {
  return (
    <LinearGradient colors={['#eef0ff', '#f8f9ff']} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.headerIcon}>
              <MaterialIcons name="security" size={26} color="#fff" />
            </View>
            <Text style={styles.headerTitle}>Safety & Regulations</Text>
          </View>
        </View>

        {/* Top Intro */}
        <TopIntro />

        {/* Sections */}
        {sections.map((section, index) => (
          <Animatable.View
            key={index}
            animation="fadeInUp"
            delay={index * 120}
            style={styles.cardWrapper}
          >
            <LinearGradient
              colors={['#ffffff', '#f4f4ff']}
              style={styles.card}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.cardHeader}>
                <Animatable.View animation="bounceIn" delay={index * 150}>
                  {section.icon}
                </Animatable.View>
                <Text style={styles.cardTitle}>{section.title}</Text>
              </View>
              <View style={styles.divider} />
              <Text style={styles.cardText}>{section.content}</Text>
            </LinearGradient>
          </Animatable.View>
        ))}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === 'android' ? 50 : 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#5e60b7',
    borderBottomRightRadius: 25,
    borderBottomLeftRadius: 25,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    backgroundColor: '#7d7fe0',
    padding: 10,
    borderRadius: 100,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '600',
    color: '#fff',
  },
  topIntro: {
    margin: 20,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  topIntroInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  topIntroText: {
    fontSize: 14.5,
    color: '#4a4a4a',
    lineHeight: 21,
    marginBottom: 5,
    marginLeft: -5,
  },
  cardWrapper: {
    marginBottom: 18,
    marginHorizontal: 20,
  },
  card: {
    borderRadius: 24,
    padding: 18,
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
    backgroundColor: '#fff',
    borderLeftWidth: 5,
    borderLeftColor: '#5e60b7',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 17.5,
    fontWeight: '700',
    color: '#5e60b7',
    marginLeft: 10,
  },
  divider: {
    height: 1.5,
    backgroundColor: '#e2e2e2',
    marginVertical: 8,
    borderRadius: 1,
  },
  cardText: {
    fontSize: 15.5,
    color: '#333',
    lineHeight: 22.5,
    paddingLeft: 2,
  },
});

export default SafetyAndRegulationScreen;
