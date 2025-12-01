import React, { useRef, useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Easing,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { auth } from '../firebase/Config';
import { createUserWithEmailAndPassword } from 'firebase/auth';

const { width, height } = Dimensions.get('window');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TERMS_TEXT = `XirfadZone — Terms of Service

PLEASE READ CAREFULLY. By creating an account, accessing, or using XirfadZone, you agree to these Terms and our Privacy Policy. If you do not agree, do not use the Service.

1) Who We Are
XirfadZone (“we”, “us”, “our”) provides a platform that connects users with services and tools. These Terms form a legally binding agreement between you and XirfadZone.

2) Eligibility
You must be at least the age of majority in your jurisdiction (or have verifiable parental/guardian consent) and capable of forming a binding contract. You represent that all information you submit is accurate and complete.

3) Account & Security
3.1 Registration: You agree to provide accurate information and keep it updated. One person may not maintain more than one active account without our permission.
3.2 Credentials: You are responsible for safeguarding your password and for all activities under your account. Notify us immediately of any unauthorized use.
3.3 Verification: We may require phone/email verification, ID checks, or other steps to confirm identity for safety and fraud prevention.

4) Acceptable Use
You agree not to:
• Break laws or regulations, or infringe third-party rights.
• Post or transmit harmful, deceptive, or illegal content (e.g., hate, harassment, scams, malware).
• Interfere with or disrupt the Service, or attempt to bypass security or access non-public areas.
• Copy, scrape, or reverse-engineer any part of the Service except as allowed by law.
• Misrepresent yourself or your affiliation with any person or entity.

5) User Content & License
5.1 Ownership: You retain ownership of content you submit (“User Content”).
5.2 License to Us: You grant XirfadZone a worldwide, non-exclusive, royalty-free license to host, store, reproduce, adapt, publish, display, and distribute your User Content for operating, improving, and promoting the Service. This license ends when your content is deleted from our systems, subject to Section 12 (Retention).
5.3 Responsibility: You represent that you have all rights necessary to grant the above license and that your content does not violate laws or third-party rights.

6) Services, Bookings & Payments (If Applicable)
6.1 Platform Role: XirfadZone may facilitate listings, bookings, and payments between users and providers. Unless we explicitly state otherwise, we are not the seller, employer, or agent of any user or provider.
6.2 Payments: Payments may be processed by third-party processors. You authorize charges for bookings, subscriptions, and applicable fees/taxes.
6.3 Cancellations/Refunds: Policies may vary by listing or region. Where permitted, refunds are processed back to the original payment method.
6.4 Disputes: Contact support@xirfadzone.com with evidence. We may (but are not obligated to) assist in dispute resolution.

7) Reviews & Ratings
You agree that reviews must be truthful, relevant, and not defamatory or abusive. We may moderate, remove, or decline to display reviews that violate these Terms.

8) Intellectual Property
The Service (including text, design, logos, code, and features) is owned by XirfadZone or its licensors and protected by IP laws. Except as expressly permitted, you may not use our marks, branding, or assets.

9) Third-Party Services & Links
The Service may include links to third-party websites/services or allow sign-in via external providers (e.g., Google, Apple, Facebook). We are not responsible for their content, privacy, or practices.

10) Communications
By using the Service, you may receive transactional communications (e.g., receipts, confirmations). With your consent where required, you may also receive marketing messages. You can opt out of marketing anytime.

11) Disclaimer of Warranties
TO THE MAXIMUM EXTENT PERMITTED BY LAW, THE SERVICE IS PROVIDED “AS IS” AND “AS AVAILABLE” WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY (INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT). WE DO NOT GUARANTEE CONTINUOUS, ERROR-FREE, OR SECURE ACCESS TO THE SERVICE.

12) Limitation of Liability
TO THE MAXIMUM EXTENT PERMITTED BY LAW, XIRFADZONE AND ITS AFFILIATES, OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, REVENUE, DATA, OR GOODWILL, ARISING OUT OF OR RELATED TO YOUR USE OF THE SERVICE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. OUR AGGREGATE LIABILITY WILL NOT EXCEED THE GREATER OF (A) THE AMOUNT YOU PAID TO US IN THE 6 MONTHS PRECEDING THE CLAIM OR (B) USD 100.

13) Indemnification
You agree to defend, indemnify, and hold harmless XirfadZone and its affiliates from any claims, liabilities, damages, losses, and expenses (including reasonable legal fees) arising from or related to your use of the Service, your User Content, or your violation of these Terms or applicable laws.

14) Termination & Suspension
We may suspend or terminate access to the Service (in whole or in part) at any time, with or without notice, for conduct that we believe violates these Terms or harms the Service, users, or third parties. You may stop using the Service or request account deletion at any time.

15) Governing Law & Dispute Resolution
These Terms are governed by the laws of your country/region of residence unless local law requires otherwise. Any disputes will be resolved in the courts of that jurisdiction unless mandatory law provides a different forum. Where required by law, you may have additional consumer rights that cannot be waived.

16) Changes to the Service or Terms
We may modify or discontinue features and update these Terms from time to time. We will notify you of material changes as required by law. Continued use after changes becomes effective means you accept the revised Terms.

17) Contact
Questions? Contact support@xirfadzone.com.

Effective Date: Sep 25, 2025
Last Updated: Sep 25, 2025

NOTE: This text is provided for general informational purposes and does not constitute legal advice. Consider consulting a qualified attorney to tailor these Terms to your specific operations and jurisdiction.`;

const PRIVACY_TEXT = `XirfadZone — Privacy Policy

We value your privacy. This Policy explains what we collect, how we use it, and the choices you have. If you do not agree, please do not use the Service.

1) Scope
This Policy applies to users of XirfadZone and covers personal data processed through our apps, websites, and related services.

2) Information We Collect
2.1 You Provide: Account details (name, email, password), profile information, communications with us, inquiries, support requests, and content you upload.
2.2 Automatically Collected: Device identifiers, IP address, operating system, app version, language, crash/diagnostic logs, usage analytics (pages viewed, features used), and approximate location (derived from IP or device settings when enabled).
2.3 From Third Parties: Identity providers (e.g., Google, Apple, Facebook), payment processors, analytics vendors, anti-fraud services, and (if applicable) service partners.

3) How We Use Information
• Provide and operate the Service (authentication, accounts, bookings, payments where applicable).
• Maintain safety, prevent fraud/abuse, and enforce our Terms.
• Improve performance, develop new features, and conduct analytics.
• Communicate with you about transactions, updates, and support.
• Personalize content and (with consent where required) send marketing or promotional messages.
• Comply with legal obligations and protect our rights.

4) Legal Bases (EEA/UK where applicable)
We rely on: (a) performance of a contract (to provide the Service); (b) legitimate interests (to secure, improve, and market the Service); (c) consent (for certain marketing/analytics/optional features); and (d) compliance with legal obligations.

5) Cookies, SDKs & Analytics
We and our partners may use cookies, local storage, and SDKs to enable core functionality, remember preferences, measure performance, and deliver (or measure) ads where applicable. You can manage some preferences through device settings or in-app controls (when available).

6) Sharing of Information
We may share limited data with:
• Service providers that process data on our behalf (hosting, analytics, support, payment processing).
• Partners involved in bookings/transactions you initiate.
• Authorities when required by law or to protect rights, safety, and property.
• Successors in a merger, acquisition, or asset sale (subject to this Policy’s commitments).

We do not sell your personal data.

7) International Transfers
Your data may be processed in countries other than where you live. Where required, we implement appropriate safeguards (e.g., contractual clauses) for cross-border transfers.

8) Data Retention
We keep personal data only as long as necessary for the purposes described above, to comply with legal obligations, or resolve disputes. Retention periods vary based on account status, transaction history, and legal requirements.

9) Your Rights & Choices
Subject to law, you may:
• Access, correct, or delete your personal data.
• Object to or restrict certain processing.
• Withdraw consent at any time (without affecting prior processing).
• Port your data in a machine-readable format (where applicable).
• Opt out of marketing communications via the unsubscribe link or in-app settings.

To exercise rights, contact support@xirfadzone.com. We may need to verify your identity.

10) Children’s Privacy
XirfadZone is not directed to children under the age required by local law (e.g., 13 or 16). We do not knowingly collect personal data from children. If you believe a child provided data to us, contact us to request deletion.

11) Security
We use administrative, technical, and physical safeguards designed to protect personal data. However, no method of transmission or storage is 100% secure.

12) Third-Party Links & Features
The Service may include links or integrations to third-party sites/services. Their privacy practices are governed by their own policies, not this one.

13) Changes to This Policy
We may update this Policy from time to time. We will notify you of material changes as required by law. Continued use after changes means you accept the updated Policy.

14) Contact
If you have questions or requests, contact support@xirfadzone.com.

Effective Date: Sep 25, 2025
Last Updated: Sep 25, 2025

NOTE: This text is provided for general informational purposes and does not constitute legal advice. Consider consulting a qualified attorney to tailor this Policy to your specific operations and jurisdiction.`;


export default function RegisterScreen({ navigation }) {
  // Toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Firebase modals
  const [emailExistsModal, setEmailExistsModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Loading
  const [loading, setLoading] = useState(false);
  const spinValue = useRef(new Animated.Value(0)).current;
  const spin = spinValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  // Terms / Privacy
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsVisible, setTermsVisible] = useState(false);
  const [activeDoc, setActiveDoc] = useState('terms');
  const [termsError, setTermsError] = useState('');
  const sheetAnim = useRef(new Animated.Value(0)).current; // 0 hidden, 1 shown
  const backdropOpacity = sheetAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const sheetTranslate = sheetAnim.interpolate({ inputRange: [0, 1], outputRange: [height * 0.9, 0] });

  // Sheet search + progress
  const [query, setQuery] = useState('');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Focus states (for pretty focus rings)
  const [focus, setFocus] = useState({ email: false, password: false, confirm: false });

  // Errors
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [generalError, setGeneralError] = useState('');

  const startSpinning = () => {
    spinValue.setValue(0);
    Animated.loop(
      Animated.timing(spinValue, { toValue: 1, duration: 1000, useNativeDriver: true })
    ).start();
  };

  // Bottom sheet open/close with animation
  const openSheet = (doc) => {
    setActiveDoc(doc);
    setTermsVisible(true);
    setQuery('');
    setScrollProgress(0);
    Animated.timing(sheetAnim, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };
  const closeSheet = () => {
    Animated.timing(sheetAnim, {
      toValue: 0,
      duration: 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setTermsVisible(false);
    });
  };

  // Validation
  const validate = () => {
    let valid = true;
    setEmailError('');
    setPasswordError('');
    setConfirmPasswordError('');
    setGeneralError('');
    setTermsError('');

    if (!email) {
      setEmailError('Email is required.');
      valid = false;
    } else if (!EMAIL_REGEX.test(email)) {
      setEmailError('Enter a valid email address.');
      valid = false;
    }

    if (!password) {
      setPasswordError('Password is required.');
      valid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      valid = false;
    }

    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password.');
      valid = false;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match.');
      valid = false;
    }

    if (!acceptedTerms) {
      setTermsError('You must accept the Terms & Conditions to continue.');
      valid = false;
    }

    return valid;
  };

  // Submit
  const handleRegister = () => {
    if (!validate()) return;
    setLoading(true);
    startSpinning();

    createUserWithEmailAndPassword(auth, email, password)
      .then(() => {
        setLoading(false);
        setShowSuccessModal(true);
      })
      .catch((error) => {
        setLoading(false);
        if (error?.code === 'auth/email-already-in-use') {
          setEmailExistsModal(true);
        } else if (error?.code === 'auth/invalid-email') {
          setEmailError('This email is not valid.');
        } else if (error?.code === 'auth/weak-password') {
          setPasswordError('Password is too weak.');
        } else {
          setGeneralError(error?.message || 'Registration failed. Please try again.');
        }
      });
  };

  // Clear field errors on change
  const onEmailChange = (v) => { setEmail(v); setEmailError(''); setGeneralError(''); };
  const onPasswordChange = (v) => { setPassword(v); setPasswordError(''); setGeneralError(''); };
  const onConfirmPasswordChange = (v) => { setConfirmPassword(v); setConfirmPasswordError(''); setGeneralError(''); };

  // Highlight helper for search
  const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const highlightText = (text, q) => {
    if (!q) return <Text style={styles.sheetBody}>{text}</Text>;
    const parts = text.split(new RegExp(`(${escapeRegExp(q)})`, 'gi'));
    return (
      <Text style={styles.sheetBody}>
        {parts.map((p, i) =>
          p.toLowerCase() === q.toLowerCase()
            ? <Text key={i} style={styles.hl}>{p}</Text>
            : <Text key={i}>{p}</Text>
        )}
      </Text>
    );
  };
  const activeText = activeDoc === 'terms' ? TERMS_TEXT : PRIVACY_TEXT;
  const resultsCount = useMemo(() => {
    if (!query) return 0;
    const m = activeText.match(new RegExp(escapeRegExp(query), 'gi'));
    return m ? m.length : 0;
  }, [query, activeText]);

  return (
    <LinearGradient colors={['#5e60b7', '#a8a9ff']} style={styles.gradient}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <Animated.Text style={styles.title}>Create Account</Animated.Text>
          <Text style={styles.subtitle}>Join the future of service</Text>

          <BlurView intensity={90} tint="light" style={styles.formCard}>
            {/* Top error banner */}
            {generalError ? (
              <View style={styles.errorBanner}>
                <Icon name="alert-circle" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.errorBannerText}>{generalError}</Text>
              </View>
            ) : null}

            {/* Email */}
            <View
              style={[
                styles.inputContainer,
                emailError && styles.inputContainerError,
                focus.email && !emailError && styles.inputContainerFocus
              ]}
            >
              <Icon
                name="email"
                size={22}
                color={emailError ? '#ff4d4f' : '#5e60b7'}
                style={styles.icon}
              />
              <TextInput
                placeholder="Email Address"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
                value={email}
                onChangeText={onEmailChange}
                editable={!loading}
                returnKeyType="next"
                onFocus={() => setFocus((f) => ({ ...f, email: true }))}
                onBlur={() => setFocus((f) => ({ ...f, email: false }))}
              />
            </View>
            {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

            {/* Password */}
            <View
              style={[
                styles.inputContainer,
                passwordError && styles.inputContainerError,
                focus.password && !passwordError && styles.inputContainerFocus
              ]}
            >
              <Icon
                name="lock"
                size={22}
                color={passwordError ? '#ff4d4f' : '#5e60b7'}
                style={styles.icon}
              />
              <TextInput
                placeholder="Create Password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                style={styles.input}
                value={password}
                onChangeText={onPasswordChange}
                editable={!loading}
                returnKeyType="next"
                onFocus={() => setFocus((f) => ({ ...f, password: true }))}
                onBlur={() => setFocus((f) => ({ ...f, password: false }))}
              />
              <TouchableOpacity onPress={() => setShowPassword((p) => !p)}>
                <Icon
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={22}
                  color={passwordError ? '#ff4d4f' : '#5e60b7'}
                />
              </TouchableOpacity>
            </View>
            {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

            {/* Confirm Password */}
            <View
              style={[
                styles.inputContainer,
                confirmPasswordError && styles.inputContainerError,
                focus.confirm && !confirmPasswordError && styles.inputContainerFocus
              ]}
            >
              <Icon
                name="lock-check"
                size={22}
                color={confirmPasswordError ? '#ff4d4f' : '#5e60b7'}
                style={styles.icon}
              />
              <TextInput
                placeholder="Confirm Password"
                placeholderTextColor="#999"
                secureTextEntry={!showConfirmPassword}
                style={styles.input}
                value={confirmPassword}
                onChangeText={onConfirmPasswordChange}
                editable={!loading}
                returnKeyType="done"
                onFocus={() => setFocus((f) => ({ ...f, confirm: true }))}
                onBlur={() => setFocus((f) => ({ ...f, confirm: false }))}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword((p) => !p)}>
                <Icon
                  name={showConfirmPassword ? 'eye-off' : 'eye'}
                  size={22}
                  color={confirmPasswordError ? '#ff4d4f' : '#5e60b7'}
                />
              </TouchableOpacity>
            </View>
            {confirmPasswordError ? (
              <Text style={styles.errorText}>{confirmPasswordError}</Text>
            ) : null}

            {/* Terms row */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                const next = !acceptedTerms;
                setAcceptedTerms(next);
                if (next) setTermsError('');
              }}
              style={styles.termsRow}
              disabled={loading}
            >
              <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
                {acceptedTerms ? <Icon name="check-bold" size={14} color="#fff" /> : null}
              </View>

              <Text style={styles.termsText}>
                I agree to the{' '}
                <Text
                  style={styles.termsLink}
                  onPress={(e) => { e.stopPropagation?.(); openSheet('terms'); }}
                >
                  Terms & Conditions
                </Text>{' '}
                and{' '}
                <Text
                  style={styles.termsLink}
                  onPress={(e) => { e.stopPropagation?.(); openSheet('privacy'); }}
                >
                  Privacy Policy
                </Text>
              </Text>
            </TouchableOpacity>
            {termsError ? <Text style={styles.errorText}>{termsError}</Text> : null}

            {/* Create Account */}
            <TouchableOpacity
              style={[styles.button, (loading || !acceptedTerms) && { opacity: 0.6 }]}
              onPress={handleRegister}
              disabled={loading || !acceptedTerms}
            >
              <Text style={styles.buttonText}>Create Account</Text>
            </TouchableOpacity>

            {/* Divider + Social */}
            <View style={styles.orContainer}>
              <View style={styles.line} />
              <Text style={styles.or}>OR</Text>
              <View style={styles.line} />
            </View>

            <Text style={styles.signUpWith}>Continue with</Text>
            <View style={styles.socialContainer}>
              {[
                { src: require('../assets/Google.png'), label: 'Google' },
                { src: require('../assets/Apple.png'), label: 'Apple' },
                { src: require('../assets/Facebook.png'), label: 'Facebook' },
              ].map((s, i) => (
                <Pressable
                  key={i}
                  style={styles.socialBtn}
                  android_ripple={{ color: 'rgba(0,0,0,0.08)', borderless: true }}
                >
                  <Image source={s.src} style={styles.iconImg} />
                </Pressable>
              ))}
            </View>

            {/* Footer */}
            <Text style={styles.footerText}>
              Already have an account?{' '}
              <Text style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
                Login
              </Text>
            </Text>
          </BlurView>

          {/* Success Modal */}
          <Modal
            visible={showSuccessModal}
            transparent
            animationType="fade"
            onRequestClose={() => setShowSuccessModal(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContainer}>
                <Icon name="check-circle" size={70} color="#5e60b7" style={{ marginBottom: 20 }} />
                <Text style={styles.modalTitle}>Registration Successful!</Text>
                <Text style={styles.modalMessage}>
                  Your account has been created. Please login to continue.
                </Text>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => {
                    setShowSuccessModal(false);
                    navigation.navigate('Login');
                  }}
                >
                  <Text style={styles.modalButtonText}>Go to Login</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Email Exists Modal */}
          <Modal
            visible={emailExistsModal}
            transparent
            animationType="fade"
            onRequestClose={() => setEmailExistsModal(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContainerError}>
                <Icon
                  name="alert-circle-outline"
                  size={70}
                  color="#ff4444"
                  style={{ marginBottom: 20 }}
                />
                <Text style={styles.modalTitleError}>Email Already Registered</Text>
                <Text style={styles.modalMessageError}>
                  This email is already linked to an account. Please use a different email to register.
                </Text>
                <TouchableOpacity
                  style={styles.modalButtonError}
                  onPress={() => setEmailExistsModal(false)}
                >
                  <Text style={styles.modalButtonTextError}>Try Another Email</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Loading Modal */}
          <Modal visible={loading} transparent animationType="fade">
            <View style={styles.loadingOverlay}>
              <View style={styles.loadingContainer}>
                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                  <Icon name="loading" size={40} color="#5e60b7" />
                </Animated.View>
                <Text style={styles.loadingText}>Processing...</Text>
              </View>
            </View>
          </Modal>

          {/* TERMS / PRIVACY Animated Bottom Sheet */}
          <Modal
            visible={termsVisible}
            transparent
            animationType="none"
            onRequestClose={closeSheet}
          >
            <Animated.View style={[styles.sheetBackdrop, { opacity: backdropOpacity }]}>
              <Pressable style={StyleSheet.absoluteFill} onPress={closeSheet} />
              <BlurView intensity={30} tint="dark" style={styles.sheetBlur} />
              <Animated.View style={[styles.sheetContainer, { transform: [{ translateY: sheetTranslate }] }]}>
                {/* Handle */}
                <View style={styles.sheetHandle} />

                {/* Header */}
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>
                    {activeDoc === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
                  </Text>
                  <TouchableOpacity
                    accessibilityLabel="Close"
                    onPress={closeSheet}
                    hitSlop={{ top: 8, left: 8, right: 8, bottom: 8 }}
                  >
                    <Icon name="close" size={22} color="#222" />
                  </TouchableOpacity>
                </View>

                {/* Segmented control with icons */}
                <View style={styles.segment}>
                  <TouchableOpacity
                    style={[styles.segmentBtn, activeDoc === 'terms' && styles.segmentBtnActive]}
                    onPress={() => { setActiveDoc('terms'); setQuery(''); }}
                  >
                    <Icon
                      name="file-document-outline"
                      size={16}
                      color={activeDoc === 'terms' ? '#fff' : '#555'}
                      style={{ marginRight: 6 }}
                    />
                    <Text style={[styles.segmentText, activeDoc === 'terms' && styles.segmentTextActive]}>
                      Terms
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.segmentBtn, activeDoc === 'privacy' && styles.segmentBtnActive]}
                    onPress={() => { setActiveDoc('privacy'); setQuery(''); }}
                  >
                    <Icon
                      name="shield-lock-outline"
                      size={16}
                      color={activeDoc === 'privacy' ? '#fff' : '#555'}
                      style={{ marginRight: 6 }}
                    />
                    <Text style={[styles.segmentText, activeDoc === 'privacy' && styles.segmentTextActive]}>
                      Privacy
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Search bar */}
                <View style={styles.searchWrap}>
                  <Icon name="magnify" size={18} color="#777" style={styles.searchIcon} />
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search in document…"
                    placeholderTextColor="#999"
                    style={styles.searchInput}
                    autoCapitalize="none"
                  />
                  {query ? (
                    <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
                      <Icon name="close-circle" size={18} color="#999" />
                    </TouchableOpacity>
                  ) : null}
                </View>
                <View style={styles.searchMetaRow}>
                  <Text style={styles.searchMeta}>
                    {query ? `${resultsCount} match${resultsCount === 1 ? '' : 'es'}` : ' '}
                  </Text>
                </View>

                {/* Progress bar */}
                <View style={styles.progressTrack}>
                  <LinearGradient
                    colors={['#5e60b7', '#a8a9ff']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[
                      styles.progressFill,
                      { width: `${Math.max(0, Math.min(100, Math.round(scrollProgress * 100)))}%` }
                    ]}
                  />
                </View>

                {/* Content */}
                <ScrollView
                  style={styles.sheetScroll}
                  contentContainerStyle={styles.sheetContent}
                  showsVerticalScrollIndicator
                  onScroll={(e) => {
                    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
                    const total = contentSize.height - layoutMeasurement.height;
                    const prog = total > 0 ? contentOffset.y / total : 0;
                    setScrollProgress(prog);
                  }}
                  scrollEventThrottle={16}
                >
                  {highlightText(activeText, query)}
                </ScrollView>

                {/* Footer actions */}
                <View style={styles.sheetFooter}>
                  <TouchableOpacity style={styles.secondaryBtn} onPress={closeSheet}>
                    <Text style={styles.secondaryBtnText}>Close</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => {
                      setAcceptedTerms(true);
                      setTermsError('');
                      closeSheet();
                    }}
                  >
                    <Icon name="check-circle" size={18} color="#fff" style={{ marginRight: 6 }} />
                    <Text style={styles.primaryBtnText}>I Agree</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </Animated.View>
          </Modal>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  /* Layout */
  gradient: { flex: 1 },
  container: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 100,
    paddingHorizontal: 20,
  },

  /* Headings */
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
    textAlign: 'center',
    textShadowColor: '#0003',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  subtitle: { fontSize: 16, color: '#eee', marginBottom: 20 },

  /* Card */
  formCard: {
    backgroundColor: '#ffffff10',
    borderRadius: 25,
    padding: 25,
    width: width * 0.92,
    borderColor: '#fff3',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    overflow: 'hidden',
  },

  /* Error banner */
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ff4d4f',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  errorBannerText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
    flex: 1,
    flexWrap: 'wrap',
  },

  /* Inputs */
  inputContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderRadius: 14,
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 12,
    height: 55,
    borderColor: '#eee',
    borderWidth: 1,
    shadowColor: '#0002',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  inputContainerFocus: {
    borderColor: '#5e60b7',
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  inputContainerError: {
    borderColor: '#ff4d4f',
    backgroundColor: '#fff5f5',
  },
  input: { flex: 1, paddingLeft: 10, paddingRight: 10, color: '#333', fontSize: 15 },
  icon: { paddingRight: 5 },
  errorText: {
    color: '#ff4d4f',
    fontSize: 13,
    marginBottom: 8,
    marginLeft: 6,
    fontWeight: '500',
  },

  /* Button */
  button: {
    backgroundColor: '#5e60b7',
    paddingVertical: 15,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    marginTop: 5,
    marginBottom: 20,
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 7,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16, textTransform: 'uppercase', letterSpacing: 1 },

  /* OR + Social */
  orContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  line: { flex: 1, height: 1.3, backgroundColor: '#ccc', marginHorizontal: 10 },
  or: { color: '#666', fontWeight: 'bold' },
  signUpWith: { color: '#555', fontSize: 14, textAlign: 'center', marginBottom: 10 },
  socialContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, paddingHorizontal: 15 },
  socialBtn: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
    // Removed elevation and shadow for a flat look
  },
  iconImg: { width: 40, height: 39, resizeMode: 'contain' },

  /* Footer */
  footerText: { textAlign: 'center', color: '#333', fontSize: 14 },
  loginLink: {
    color: '#5e60b7',
    fontWeight: 'bold',
    fontSize: 15,
    textDecorationLine: 'underline',
    textDecorationColor: '#5e60b7',
    textDecorationStyle: 'solid',
    textDecorationThickness: 1,
  },

  /* Loading modal */
  loadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    elevation: 10,
  },
  loadingText: { marginTop: 8, fontWeight: 'bold', color: '#5e60b7' },

  /* Success / Email exists modals */
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: {
    width: '80%',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#5e60b7', marginBottom: 10 },
  modalMessage: { fontSize: 15, color: '#555', textAlign: 'center', marginBottom: 25 },
  modalButton: { backgroundColor: '#5e60b7', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 30, elevation: 5 },
  modalButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  modalContainerError: {
    width: '80%',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 25,
    padding: 25,
    alignItems: 'center',
    borderColor: '#ff444450',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 15,
  },
  modalTitleError: { fontSize: 20, fontWeight: 'bold', color: '#5e60b7', marginBottom: 12 },
  modalMessageError: { fontSize: 15, color: '#555', textAlign: 'center', marginBottom: 25, lineHeight: 22 },
  modalButtonError: { backgroundColor: '#5e60b7', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 30, elevation: 6 },
  modalButtonTextError: { color: '#fff', fontSize: 15, fontWeight: 'bold' },

  /* Bottom Sheet */
  sheetBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheetBlur: {
    ...StyleSheet.absoluteFillObject,
  },
// ...existing code...
  sheetContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    paddingBottom: 14,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 16,
    maxHeight: 0.82 * height,
   width: '96%',
   alignSelf: 'center',
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#e3e3e7',
    marginBottom: 10,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: '#222' },

  /* Segment */
  segment: {
    flexDirection: 'row',
    backgroundColor: '#f2f2f6',
    borderRadius: 12,
    padding: 4,
    marginTop: 6,
    marginBottom: 10,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  segmentBtnActive: {
    backgroundColor: '#5e60b7',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 2,
  },
  segmentText: { fontSize: 13.5, fontWeight: '700', color: '#555' },
  segmentTextActive: { color: '#fff' },

  /* Search */
  searchWrap: {
    height: 40,
    borderRadius: 10,
    backgroundColor: '#f4f4f8',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  searchIcon: { marginRight: 6 },
  searchInput: { flex: 1, fontSize: 14, color: '#222' },
  clearBtn: { marginLeft: 8 },
  searchMetaRow: { marginTop: 6, marginBottom: 6, alignItems: 'flex-end' },
  searchMeta: { fontSize: 12, color: '#666' },

  /* Progress */
  progressTrack: {
    height: 8,
    backgroundColor: '#e0e4fa',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 10,
    marginTop: 2,
    borderWidth: 1,
    borderColor: '#d1d6f7',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1,
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
    // backgroundColor: '#5e60b7', // replaced by LinearGradient
  },

  /* Content */
  sheetScroll: { marginTop: 2 },
  sheetContent: { paddingVertical: 8 },
  sheetBody: { fontSize: 14, color: '#3a3a3a', lineHeight: 22 },
  hl: { backgroundColor: '#ffef9c', color: '#222', borderRadius: 3 },

  /* Footer Buttons */
  sheetFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  secondaryBtn: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: '#f0f0f5',
  },
  secondaryBtnText: { color: '#333', fontWeight: '700' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: '#5e60b7',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryBtnText: { color: '#fff', fontWeight: '800' },

  /* Terms row */
  termsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 12, paddingHorizontal: 2 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#5e60b7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    backgroundColor: '#fff',
  },
  checkboxChecked: { backgroundColor: '#5e60b7', borderColor: '#5e60b7' },
  termsText: { flex: 1, color: '#333', fontSize: 13.5 },
  termsLink: { color: '#5e60b7', fontWeight: '700', textDecorationLine: 'underline' },
});