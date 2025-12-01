import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';

const { height } = Dimensions.get('window');

// ❌ No hardcoded reviews
const customerReviews = [];

const CustomerFeedbackScreen = () => {
  const [likes, setLikes] = useState({});
  const [dislikes, setDislikes] = useState({});

  return (
    <LinearGradient colors={['#f2f3ff', '#dfe6fd']} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <LinearGradient
          colors={['#6a6dd8', '#5e60b7']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <View style={styles.iconCircle}>
              <MaterialIcons name="feedback" size={28} color="#fff" />
            </View>
            <View style={{ marginLeft: 14 }}>
              <Text style={styles.headerTitle}>Customer Feedback</Text>
              <Text style={styles.subtext}>See what your clients say</Text>
            </View>
          </View>
        </LinearGradient>

        {/* NO REVIEWS */}
        <Animatable.View
          animation="fadeInDown"
          delay={300}
          duration={800}
          style={styles.noReviewsContainer}
        >
          <BlurView intensity={50} tint="light" style={styles.blurIconBox}>
            <MaterialIcons
              name="rate-review"
              size={54}
              color="#5e60b7"
              style={{ opacity: 0.9 }}
            />
          </BlurView>
          <Text style={styles.noReviewsText}>No customer reviews found</Text>
          <Text style={styles.tipText}>
            You’ll start receiving feedback after your first few services are completed.
          </Text>
        </Animatable.View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 10,
    shadowColor: '#5e60b7',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    backgroundColor: '#7d7fe0',
    padding: 12,
    borderRadius: 50,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtext: {
    color: '#f1f1f1',
    fontSize: 13,
    marginTop: 2,
  },
  noReviewsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: height * 0.23,
    paddingHorizontal: 20,
  },
  blurIconBox: {
    borderRadius: 100,
    padding: 20,
    marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
  },
  noReviewsText: {
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  tipText: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default CustomerFeedbackScreen;
