import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

const STEPS = 5;

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [income, setIncome] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;

  const animateStep = (nextStep: number) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
    setTimeout(() => setStep(nextStep), 180);
  };

  const handleNext = () => {
    Haptics.selectionAsync().catch(() => {});
    if (step < STEPS - 1) {
      animateStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) animateStep(step - 1);
  };

  const handleFinish = () => {
    const parsedIncome = parseFloat(income.replace(/,/g, '')) || 8000;
    setLoading(true);
    setTimeout(() => {
      completeOnboarding(name.trim() || 'مستخدم موزون', parsedIncome);
      setLoading(false);
      setDone(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setTimeout(() => router.replace('/(tabs)'), 1600);
    }, 2200);
  };

  // ── Welcom step ──
  if (step === 0) {
    return (
      <LinearGradient
        colors={['#212145', '#2e2e6e', '#212145']}
        style={[styles.fullScreen, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 30 }]}
      >
        <Animated.View style={[styles.centered, { opacity: fadeAnim }]}>
          <View style={[styles.logoCircle, { backgroundColor: `${colors.primary}30` }]}>
            <Ionicons name="analytics" size={52} color={colors.primary} />
          </View>
          <Text style={[styles.appName, { color: '#ffffff' }]}>موزون</Text>
          <Text style={[styles.tagline, { color: 'rgba(255,255,255,0.75)' }]}>
            مرشدك المالي الذكي
          </Text>
          <Text style={[styles.welcomeDesc, { color: 'rgba(255,255,255,0.6)' }]}>
            نجمع التزاماتك المالية في مكان واحد ونبني ميزانيتك الشخصية بمساعدة الذكاء الاصطناعي
          </Text>
        </Animated.View>
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          onPress={handleNext}
        >
          <Text style={[styles.primaryBtnText, { color: colors.primaryForeground }]}>ابدأ رحلتك المالية</Text>
          <Ionicons name="arrow-back" size={18} color={colors.primaryForeground} />
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  // ── Building budget loading ──
  if (step === 4) {
    if (done) {
      return (
        <LinearGradient
          colors={['#212145', '#2e2e6e', '#212145']}
          style={[styles.fullScreen, { paddingTop: insets.top + 40 }]}
        >
          <View style={styles.centered}>
            <View style={[styles.doneCircle, { backgroundColor: `${colors.primary}30` }]}>
              <Ionicons name="checkmark-circle" size={64} color={colors.primary} />
            </View>
            <Text style={[styles.doneTitle, { color: '#ffffff' }]}>ميزانيتك جاهزة!</Text>
            <Text style={[styles.doneSubtitle, { color: 'rgba(255,255,255,0.7)' }]}>
              مرحبًا {name.trim() || 'بك'}، لنبدأ رحلتنا معًا
            </Text>
          </View>
        </LinearGradient>
      );
    }
    if (loading) {
      return (
        <LinearGradient
          colors={['#212145', '#2e2e6e', '#212145']}
          style={[styles.fullScreen, { paddingTop: insets.top + 40 }]}
        >
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: '#ffffff' }]}>يتم بناء ميزانيتك...</Text>
            <Text style={[styles.loadingSubtext, { color: 'rgba(255,255,255,0.6)' }]}>
              نحلل بياناتك ونجهز ميزانية مخصصة لك
            </Text>
          </View>
        </LinearGradient>
      );
    }
    return (
      <LinearGradient
        colors={['#212145', '#2e2e6e', '#212145']}
        style={[
          styles.fullScreen,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 30 },
        ]}
      >
        <Animated.View style={[styles.stepContainer, { opacity: fadeAnim }]}>
          <ProgressDots total={STEPS - 1} current={step - 1} color={colors.primary} />
          <Text style={[styles.stepQuestion, { color: '#ffffff' }]}>
            هل أنت مستعد لبناء ميزانيتك؟
          </Text>
          <Text style={[styles.stepSubtext, { color: 'rgba(255,255,255,0.65)' }]}>
            سنضيف بعض التزامات نموذجية لمساعدتك على البدء، ويمكنك تعديلها لاحقًا
          </Text>
        </Animated.View>
        <View style={styles.navRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.backBtn, { borderColor: 'rgba(255,255,255,0.3)' }]}
            onPress={handleBack}
          >
            <Ionicons name="arrow-forward" size={20} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.primaryBtn, { backgroundColor: colors.primary, flex: 1, marginLeft: 12 }]}
            onPress={handleFinish}
          >
            <Text style={[styles.primaryBtnText, { color: colors.primaryForeground }]}>
              ابنِ ميزانيتي
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  // ── Question steps ──
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#212145', '#2e2e6e', '#212145']}
        style={[
          styles.fullScreen,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 30 },
        ]}
      >
        <Animated.View style={[styles.stepContainer, { opacity: fadeAnim }]}>
          <ProgressDots total={STEPS - 1} current={step - 1} color={colors.primary} />

          {step === 1 && (
            <>
              <Text style={[styles.stepQuestion, { color: '#ffffff' }]}>ما اسمك؟</Text>
              <Text style={[styles.stepSubtext, { color: 'rgba(255,255,255,0.65)' }]}>
                سنستخدمه لتخصيص تجربتك
              </Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: 'rgba(255,255,255,0.1)', color: '#ffffff' }]}
                placeholder="أدخل اسمك..."
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={name}
                onChangeText={setName}
                textAlign="right"
                autoFocus
              />
            </>
          )}

          {step === 2 && (
            <>
              <Text style={[styles.stepQuestion, { color: '#ffffff' }]}>ما دخلك الشهري؟</Text>
              <Text style={[styles.stepSubtext, { color: 'rgba(255,255,255,0.65)' }]}>
                نحتاجه لبناء ميزانيتك بشكل دقيق
              </Text>
              <View style={styles.inputWithSuffix}>
                <TextInput
                  style={[styles.textInput, { backgroundColor: 'rgba(255,255,255,0.1)', color: '#ffffff', flex: 1 }]}
                  placeholder="8,000"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={income}
                  onChangeText={setIncome}
                  keyboardType="numeric"
                  textAlign="right"
                  autoFocus
                />
                <Text style={[styles.suffix, { color: 'rgba(255,255,255,0.7)' }]}>ر.س</Text>
              </View>
            </>
          )}

          {step === 3 && (
            <>
              <Text style={[styles.stepQuestion, { color: '#ffffff' }]}>هل تستخدم تطبيقات الأقساط؟</Text>
              <Text style={[styles.stepSubtext, { color: 'rgba(255,255,255,0.65)' }]}>
                مثل تابي وتمارا وبنك التقسيط
              </Text>
              <View style={styles.optionsGrid}>
                {['تابي', 'تمارا', 'بنك التقسيط', 'لا أستخدم'].map(opt => (
                  <TouchableOpacity
                    key={opt}
                    style={[
                      styles.optionChip,
                      { backgroundColor: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)' },
                    ]}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                    }}
                  >
                    <Text style={{ color: '#ffffff', fontSize: 14, fontFamily: 'Inter_500Medium' }}>
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </Animated.View>

        <View style={styles.navRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.backBtn, { borderColor: 'rgba(255,255,255,0.3)' }]}
            onPress={handleBack}
          >
            <Ionicons name="arrow-forward" size={20} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.primaryBtn, { backgroundColor: colors.primary, flex: 1, marginLeft: 12 }]}
            onPress={handleNext}
            disabled={step === 1 && !name.trim()}
          >
            <Text style={[styles.primaryBtnText, { color: colors.primaryForeground }]}>
              {step === STEPS - 2 ? 'تأكيد' : 'التالي'}
            </Text>
            <Ionicons name="arrow-back" size={18} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

function ProgressDots({
  total,
  current,
  color,
}: {
  total: number;
  current: number;
  color: string;
}) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            {
              backgroundColor: i === current ? color : 'rgba(255,255,255,0.3)',
              width: i === current ? 20 : 8,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  appName: {
    fontSize: 48,
    fontFamily: 'Inter_700Bold',
  },
  tagline: {
    fontSize: 18,
    fontFamily: 'Inter_500Medium',
  },
  welcomeDesc: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 22,
    marginHorizontal: 10,
  },
  primaryBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 16,
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  stepContainer: {
    flex: 1,
    paddingTop: 20,
    gap: 16,
  },
  dots: {
    flexDirection: 'row-reverse',
    gap: 6,
    marginBottom: 20,
    justifyContent: 'flex-end',
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  stepQuestion: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
    lineHeight: 36,
  },
  stepSubtext: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'right',
    lineHeight: 22,
  },
  textInput: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 18,
    fontFamily: 'Inter_400Regular',
    marginTop: 12,
    width: '100%',
  },
  inputWithSuffix: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    width: '100%',
  },
  suffix: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  },
  optionsGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  optionChip: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  navRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingTop: 16,
  },
  backBtn: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  loadingText: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
    marginTop: 24,
  },
  loadingSubtext: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: 8,
  },
  doneCircle: {
    width: 110,
    height: 110,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  doneTitle: {
    fontSize: 30,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
  },
  doneSubtitle: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: 8,
  },
});
