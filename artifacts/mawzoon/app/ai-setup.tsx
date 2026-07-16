import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';

// ── Types ──────────────────────────────────────────────────────────────────

type PlatformKey =
  | 'tabby'
  | 'tamara'
  | 'fixed'
  | 'car'
  | 'none';

const PLATFORMS: { key: PlatformKey; label: string; sublabel?: string }[] = [
  { key: 'tabby',  label: 'أقساط تابي',                sublabel: 'Tabby'    },
  { key: 'tamara', label: 'أقساط تمارا',               sublabel: 'Tamara'   },
  { key: 'fixed',  label: 'ايجار او اقساط شهرية ثابتة'              },
  { key: 'car',    label: 'أقساط سيارة او قروض'                     },
  { key: 'none',   label: 'لا يوجد لدي التزامات حالياً'             },
];

const TOTAL_STEPS = 3;

// ── Component ──────────────────────────────────────────────────────────────

export default function AiSetupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();

  const [step, setStep] = useState(1);
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<PlatformKey>>(new Set());
  const [name, setName] = useState('');
  const [income, setIncome] = useState('');
  const [loading, setLoading] = useState(false);

  const stepLabels = [
    'رصد الالتزامات',
    'بياناتك الشخصية',
    'تحديد الدخل الشهري',
  ];

  // ── Handlers ──────────────────────────────────────────────────────────────

  const togglePlatform = (key: PlatformKey) => {
    setSelectedPlatforms(prev => {
      const next = new Set(prev);
      if (key === 'none') {
        return next.has('none') ? new Set() : new Set<PlatformKey>(['none']);
      }
      next.delete('none');
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const canNext = () => {
    if (step === 1) return selectedPlatforms.size > 0;
    if (step === 2) return name.trim().length > 0;
    if (step === 3) return income.trim().length > 0;
    return false;
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) {
      setStep(s => s + 1);
      return;
    }
    // Final step — complete setup
    setLoading(true);
    setTimeout(() => {
      completeOnboarding(name.trim() || 'مستخدم موزون', Number(income) || 8000);
      router.replace('/(tabs)');
    }, 1200);
  };

  const handleBack = () => {
    if (step > 1) setStep(s => s - 1);
    else router.back();
  };

  const nextLabel =
    step === 1 ? 'التالي: بياناتك الشخصية'
    : step === 2 ? 'التالي: تحديد الدخل الشهري'
    : 'إنشاء ميزانيتي الذكية 🚀';

  return (
    <View style={[styles.root, { backgroundColor: '#f0f0f0' }]}>
      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>اعداد الميزانية الذكي</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* ── Progress ── */}
      <View style={styles.progressWrap}>
        <Text style={styles.progressLabel}>
          الخطوة {step} من {TOTAL_STEPS}: {stepLabels[step - 1]}
        </Text>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${(step / TOTAL_STEPS) * 100}%` as `${number}%` },
            ]}
          />
        </View>
      </View>

      {/* ── Content ── */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 120 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* STEP 1 — Platforms */}
          {step === 1 && (
            <>
              <Text style={styles.question}>
                ما هي المنصات والالتزامات النشطة لديك حالياً؟
              </Text>
              <Text style={styles.questionSub}>
                اختر المنصات ليعمل الذكاء الاصطناعي على جدولة أقساطك تلقائياً
              </Text>
              <View style={styles.optionsList}>
                {PLATFORMS.map(p => {
                  const checked = selectedPlatforms.has(p.key);
                  return (
                    <TouchableOpacity
                      key={p.key}
                      style={[styles.optionRow, checked && styles.optionRowChecked]}
                      onPress={() => togglePlatform(p.key)}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                        {checked && (
                          <Ionicons name="checkmark" size={13} color="#ffffff" />
                        )}
                      </View>
                      <View style={styles.optionTextWrap}>
                        <Text style={[styles.optionLabel, checked && styles.optionLabelChecked]}>
                          {p.label}
                        </Text>
                        {p.sublabel && (
                          <Text style={styles.optionSublabel}>({p.sublabel})</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* STEP 2 — Name */}
          {step === 2 && (
            <>
              <Text style={styles.question}>ما اسمك؟</Text>
              <Text style={styles.questionSub}>
                سنستخدم اسمك لتخصيص تجربتك مع موزون
              </Text>
              <View style={styles.inputCard}>
                <TextInput
                  style={styles.textInput}
                  placeholder="أدخل اسمك هنا"
                  placeholderTextColor="#b0a8a0"
                  value={name}
                  onChangeText={setName}
                  textAlign="right"
                  autoFocus
                  returnKeyType="next"
                />
              </View>
            </>
          )}

          {/* STEP 3 — Income */}
          {step === 3 && (
            <>
              <Text style={styles.question}>ما هو دخلك الشهري الصافي؟</Text>
              <Text style={styles.questionSub}>
                سيستخدم الذكاء الاصطناعي هذا الرقم لبناء ميزانيتك المثالية
              </Text>
              <View style={styles.inputCard}>
                <View style={styles.incomeRow}>
                  <Text style={styles.currencyLabel}>ريال</Text>
                  <TextInput
                    style={[styles.textInput, styles.incomeInput]}
                    placeholder="مثال: 8000"
                    placeholderTextColor="#b0a8a0"
                    value={income}
                    onChangeText={v => setIncome(v.replace(/[^0-9]/g, ''))}
                    keyboardType="numeric"
                    textAlign="right"
                    autoFocus
                    returnKeyType="done"
                  />
                </View>
              </View>
              <View style={styles.incomeHints}>
                {['5000', '8000', '12000', '20000'].map(hint => (
                  <TouchableOpacity
                    key={hint}
                    style={[styles.hintChip, income === hint && styles.hintChipActive]}
                    onPress={() => setIncome(hint)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.hintText,
                        income === hint && styles.hintTextActive,
                      ]}
                    >
                      {Number(hint).toLocaleString('ar-SA')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </ScrollView>

        {/* ── Next Button ── */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
          <TouchableOpacity
            style={[styles.nextBtn, !canNext() && styles.nextBtnDisabled]}
            onPress={handleNext}
            activeOpacity={0.85}
            disabled={!canNext() || loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text style={styles.nextBtnText}>{nextLabel}</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },

  // Header
  header: {
    backgroundColor: '#212145',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
    textAlign: 'center',
  },

  // Progress
  progressWrap: {
    backgroundColor: '#212145',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 8,
  },
  progressLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'right',
  },
  progressTrack: {
    height: 6,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#d8673d',
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 28,
  },

  // Question
  question: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#212145',
    textAlign: 'right',
    lineHeight: 30,
    marginBottom: 8,
  },
  questionSub: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#9a9aaa',
    textAlign: 'right',
    lineHeight: 20,
    marginBottom: 28,
  },

  // Options (Step 1)
  optionsList: { gap: 12 },
  optionRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: '#e8e4de',
  },
  optionRowChecked: {
    borderColor: '#d8673d',
    backgroundColor: '#fff8f5',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#c8c0b4',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  checkboxChecked: {
    backgroundColor: '#d8673d',
    borderColor: '#d8673d',
  },
  optionTextWrap: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  optionLabel: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: '#3a3a4a',
    textAlign: 'right',
  },
  optionLabelChecked: { color: '#212145' },
  optionSublabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#9a9aaa',
  },

  // Input card (Steps 2 & 3)
  inputCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 4,
    borderWidth: 1.5,
    borderColor: '#e8e4de',
    marginBottom: 16,
  },
  textInput: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    color: '#212145',
    paddingVertical: 16,
  },
  incomeRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  incomeInput: { flex: 1 },
  currencyLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#9a9aaa',
    paddingVertical: 16,
  },

  // Income quick-select chips
  incomeHints: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 10,
  },
  hintChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#e0dcd6',
  },
  hintChipActive: {
    backgroundColor: '#d8673d',
    borderColor: '#d8673d',
  },
  hintText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: '#5a5a6a',
  },
  hintTextActive: { color: '#ffffff' },

  // Footer button
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: '#f0f0f0',
  },
  nextBtn: {
    backgroundColor: '#d8673d',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextBtnDisabled: { opacity: 0.45 },
  nextBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
  },
});
