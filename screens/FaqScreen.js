import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  Animated,
  Easing,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Feather, Ionicons } from '@expo/vector-icons';

const faqData = [
  {
    question: 'How do I update my service status?',
    answer: 'Go to your profile > toggle "Available Status" to update it.',
  },
  {
    question: 'How do I get new job requests?',
    answer: 'When your status is set to "Available", you’ll automatically receive job requests based on your skills and location.'
  },
  {
    question: 'Can I reject a job request?',
    answer: 'Yes, you can decline any request that doesn’t fit your schedule or expertise. Just tap "Decline" when the request comes in.'
  },
  {
    question: 'How do I update my skills or services?',
    answer: 'Go to your Profile > Edit Skills section and add or remove services you provide. Make sure to save your changes.'
  },
  {
    question: 'What should I do after completing a job?',
    answer: 'Mark the job as completed in the app and optionally request feedback from the customer.'
  },
  {
    question: 'How are technicians verified?',
    answer: 'All technicians are verified using the Somaliland National ID system to ensure trust and safety for both parties.'
  },
  {
    question: 'What happens if a client doesn’t pay?',
    answer: 'Payments are processed securely through our platform. If a client doesn’t complete payment, please report the issue to our support team.'
  },
  {
    question: 'Can I contact the customer before accepting the job?',
    answer: 'No, you can only chat or call the customer after you accept the job to maintain fair service allocation.'
  },
  {
    question: 'How do I view my earnings?',
    answer: 'Go to the Earnings section in your Technician Panel to track your completed jobs and payment summaries.'
  },
  {
    question: 'Can I pause my availability?',
    answer: 'Yes, just toggle your status to "Unavailable" in your profile when you’re not accepting jobs.'
  },
  {
    question: 'Is there a rating system for technicians?',
    answer: 'Yes, customers can rate your service. Your average rating is visible on your profile and helps build your reputation.'
  },
  {
    question: 'How do I report a problem with a job?',
    answer: 'If you encounter any issues, go to the job details and select "Report Issue". Our support team will assist you.'
  },
  {
    question: 'Can I change my profile picture?',
    answer: 'Yes, go to your profile settings and tap on your current picture to upload a new one.'
  },
  {
    question: 'How do I delete my account?',
    answer: 'To delete your account, please contact our support team through the app or website.'
  },
  {
    question: 'What if I forget my password?',
    answer: 'You can reset your password by tapping "Forgot Password?" on the login screen and following the instructions.'
  },
  {
    question: 'How do I contact customer support?',
    answer: 'You can reach customer support through the app or website. We’re here to help!'
  },
];

const FaqCard = ({ faq }) => {
  const [expanded, setExpanded] = useState(false);
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    Animated.timing(rotateAnim, {
      toValue: expanded ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
    setExpanded(!expanded);
  };

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <TouchableOpacity onPress={toggle} activeOpacity={0.9}>
      <LinearGradient colors={['#8f66e5', '#6f4db9']} style={styles.cardBorder}>
        <BlurView intensity={60} tint="light" style={styles.faqCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.question}>{faq.question}</Text>
            <Animated.View style={{ transform: [{ rotate: rotation }] }}>
              <Ionicons
                name="chevron-down-circle-outline"
                size={22}
                color="#fff"
              />
            </Animated.View>
          </View>
          {expanded && <Text style={styles.answer}>{faq.answer}</Text>}
        </BlurView>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const FaqScreen = () => {
  const [showSuggestBox, setShowSuggestBox] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const titleAnim = useRef(new Animated.Value(0)).current;
  const [searchQuery, setSearchQuery] = useState('');

  Animated.timing(titleAnim, {
    toValue: 1,
    duration: 1000,
    easing: Easing.out(Easing.exp),
    useNativeDriver: true,
  }).start();

  const titleTranslate = titleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-50, 0],
  });

  const opacity = titleAnim;

  const handleSuggestionSubmit = () => {
    if (suggestion.trim()) {
      Alert.alert(
        'Thank The overview and goals for Tumaal TechConnect have been saved successfully.w!',
        'Your suggestion has been submitted. 🙌',
        [{ text: 'OK', onPress: () => { setSuggestion(''); setShowSuggestBox(false); } }],
        { cancelable: false }
      );
    }
  };

  return (
    <LinearGradient
      colors={['#5e60b7', '#a5a6e4']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.Text
          style={[
            styles.headerText,
            { transform: [{ translateY: titleTranslate }], opacity },
          ]}
        >
          FAQs
        </Animated.Text>

        <Animated.View
          style={[
            styles.searchWrapper,
            { transform: [{ scale: opacity }] },
          ]}
        >
          <Feather name="search" size={20} color="#aaa" />
          <TextInput
            placeholder="Search FAQs..."
            placeholderTextColor="#ccc"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </Animated.View>

        {faqData
          .filter(faq =>
            faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .map((faq, index) => (
            <FaqCard key={index} faq={faq} />
          ))}

        {/* Suggest CTA */}
        <TouchableOpacity
          style={styles.suggestBtn}
          onPress={() => setShowSuggestBox(!showSuggestBox)}
        >
          <Text style={styles.suggestText}>Suggest a New Question</Text>
        </TouchableOpacity>

        {/* Suggestion Input */}
        {showSuggestBox && (
          <BlurView intensity={50} tint="light" style={styles.suggestBox}>
            <TextInput
              value={suggestion}
              onChangeText={setSuggestion}
              placeholder="Type your question suggestion..."
              placeholderTextColor="#ccc"
              multiline
              style={styles.suggestInput}
            />
            <TouchableOpacity style={styles.submitBtn} onPress={handleSuggestionSubmit}>
              <Text style={styles.submitText}>Submit</Text>
            </TouchableOpacity>
          </BlurView>
        )}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  headerText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 25,
    textAlign: 'center',
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    marginLeft: 10,
    fontSize: 16,
  },
  cardBorder: {
    borderRadius: 20,
    padding: 1.5,
    marginBottom: 20,
    overflow: 'hidden',
  },
  faqCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  question: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
    paddingRight: 10,
  },
  answer: {
    fontSize: 15,
    color: '#eee',
    lineHeight: 20,
    marginTop: 10,
  },
  suggestBtn: {
    marginTop: 20,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#fff',
  },
  suggestText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  suggestBox: {
    marginTop: 20,
    borderRadius: 0,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0)',
  },
  suggestInput: {
    minHeight: 80,
    fontSize: 15,
    color: 'rgb(182, 171, 171)',
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    marginBottom: 14,
  },
  submitBtn: {
    alignSelf: 'center',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 45,
    borderRadius: 16,
  },
  submitText: {
    color: '#5e60b7',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default FaqScreen;
