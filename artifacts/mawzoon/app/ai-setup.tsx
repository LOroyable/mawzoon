import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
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
import { API_BASE_URL } from '@/constants/api';

// ── Palette ────────────────────────────────────────────────────────────────
const NAV     = '#212145';
const PRIMARY = '#d8673d';
const BG      = '#f7f5f0';
const WHITE   = '#ffffff';
const MUTED   = '#9a9aaa';
const BORDER  = '#e4dfd8';

// ── Data ───────────────────────────────────────────────────────────────────
type PlatformKey  = 'tabby' | 'tamara' | 'fixed' | 'car' | 'subscription' | 'none';
type SpendingStyle = 'conservative' | 'balanced' | 'free';
type GoalKey      = 'save' | 'debt' | 'home' | 'travel' | 'emergency' | 'investment';
type IncomeRange  = '0-5' | '5-10' | '10-15' | '15-25' | '25+';

const PLATFORMS: { key: PlatformKey; label: string; sub?: string }[] = [
  { key: 'tabby',        label: 'أقساط تابي',           sub: 'Tabby'  },
  { key: 'tamara',       label: 'أقساط تمارا',          sub: 'Tamara' },
  { key: 'fixed',        label: 'إيجار أو أقساط ثابتة'               },
  { key: 'car',          label: 'قسط سيارة أو قرض'                   },
  { key: 'subscription', label: 'اشتراكات شهرية'                     },
  { key: 'none',         label: 'لا يوجد التزامات'                   },
];

const GOALS: { key: GoalKey; label: string }[] = [
  { key: 'save',       label: 'بناء مدخرات'    },
  { key: 'debt',       label: 'تخفيض الديون'   },
  { key: 'home',       label: 'شراء منزل'      },
  { key: 'travel',     label: 'السفر والرحلات' },
  { key: 'emergency',  label: 'صندوق طوارئ'    },
  { key: 'investment', label: 'الاستثمار'      },
];

const SPENDING_STYLES: { key: SpendingStyle; label: string; desc: string; color: string }[] = [
  { key: 'conservative', label: 'المتحفظ',       desc: 'أفضّل الادخار على الإنفاق',       color: '#504E76' },
  { key: 'balanced',     label: 'المتوازن',      desc: 'أوازن بين المتعة والادخار',        color: '#A3B565' },
  { key: 'free',         label: 'المنفق بحرية',  desc: 'أستمتع بالحياة وأنفق بشكل منفتح', color: PRIMARY  },
];

const INCOME_RANGES: { key: IncomeRange; label: string; value: number }[] = [
  { key: '0-5',   label: 'أقل من 5,000',    value: 3500  },
  { key: '5-10',  label: '5,000 – 10,000',  value: 7500  },
  { key: '10-15', label: '10,000 – 15,000', value: 12500 },
  { key: '15-25', label: '15,000 – 25,000', value: 20000 },
  { key: '25+',   label: 'أكثر من 25,000',  value: 30000 },
];

const TOTAL_STEPS = 5;

const STEP_META = [
  { q: 'ما المنصات والالتزامات النشطة لديك؟',  sub: 'الذكاء الاصطناعي سيجدول دفعاتك تلقائياً'            },
  { q: 'ما أهدافك المالية؟',                    sub: 'اختر كل ما ينطبق — سيبني الذكاء الاصطناعي خطتك'      },
  { q: 'كيف تصف أسلوب إنفاقك؟',               sub: 'نحدد نمطك المالي لتخصيص التوصيات'                      },
  { q: 'ما مستوى دخلك الشهري؟',               sub: 'لبناء ميزانية واقعية تناسبك — بالريال السعودي'           },
  { q: 'ما اسمك؟',                             sub: 'سنشخصن تجربتك — يمكنك تخطي هذه الخطوة'                },
];

// ── Screen ─────────────────────────────────────────────────────────────────
export default function AiSetupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();

  const [step,          setStep]          = useState(1);
  const [platforms,     setPlatforms]     = useState<Set<PlatformKey>>(new Set());
  const [goals,         setGoals]         = useState<Set<GoalKey>>(new Set());
  const [spendingStyle, setSpendingStyle] = useState<SpendingStyle | null>(null);
  const [incomeRange,   setIncomeRange]   = useState<IncomeRange | null>(null);
  const [name,          setName]          = useState('');
  const [loading,       setLoading]       = useState(false);
  const [loadingPhase,  setLoadingPhase]  = useState(0);

  const loadingPhrases = [
    'نحلل أهدافك المالية...',
    'نصمم ميزانيتك الذكية...',
    'نخصّص التوصيات لك...',
    'جاهز!',
  ];

  const dotOpacity = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    if (!loading) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(dotOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(dotOpacity, { toValue: 0.3, duration: 600, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [loading]);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => {
      setLoadingPhase(p => Math.min(p + 1, loadingPhrases.length - 1));
    }, 1400);
    return () => clearInterval(timer);
  }, [loading]);

  const togglePlatform = (key: PlatformKey) =>
    setPlatforms(prev => {
      const next = new Set(prev);
      if (key === 'none') return next.has('none') ? new Set() : new Set<PlatformKey>(['none']);
      next.delete('none');
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const toggleGoal = (key: GoalKey) =>
    setGoals(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const canNext = () => {
    if (step === 1) return platforms.size > 0;
    if (step === 2) return goals.size > 0;
    if (step === 3) return spendingStyle !== null;
    if (step === 4) return incomeRange !== null;
    return true;
  };

  const handleNext = async () => {
    if (step < TOTAL_STEPS) { setStep(s => s + 1); return; }
    setLoading(true);
    setLoadingPhase(0);
    const incomeValue = INCOME_RANGES.find(r => r.key === incomeRange)?.value ?? 8000;

    try {
      const res = await fetch(`${API_BASE_URL}/ai/budget`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          income:       incomeValue,
          spendingStyle: spendingStyle ?? 'balanced',
          goals:        Array.from(goals),
          platforms:    Array.from(platforms),
        }),
      });
      const data = res.ok ? await res.json() : {};
      completeOnboarding(
        name.trim() || 'مستخدم موزون',
        incomeValue,
        spendingStyle ?? 'balanced',
        Array.from(goals),
        data.categories,
      );
    } catch {
      // Fallback: complete without AI budget
      completeOnboarding(
        name.trim() || 'مستخدم موزون',
        incomeValue,
        spendingStyle ?? 'balanced',
        Array.from(goals),
      );
    }
    router.replace('/(tabs)');
  };

  const handleBack = () => (step > 1 ? setStep(s => s - 1) : router.back());
  const meta = STEP_META[step - 1];

  // ── Loading overlay ──────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={[styles.root, styles.loadingRoot, { backgroundColor: NAV }]}>
        <Image
          source={require('../assets/images/logo_trimmed.png')}
          style={styles.loadingLogo}
          resizeMode="contain"
        />
        <View style={styles.loadingDots}>
          {[0, 1, 2].map(i => (
            <Animated.View
              key={i}
              style={[styles.loadingDot, { opacity: dotOpacity, transform: [{ scale: dotOpacity }] }]}
            />
          ))}
        </View>
        <Text style={styles.loadingPhrase}>{loadingPhrases[loadingPhase]}</Text>
        <Text style={styles.loadingSub}>يولّد موزون ميزانيتك الذكية</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: BG }]}>

      {/* ── Top bar ───────────────────────────────────────────────────── */}
      <View style={[styles.topBar, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={20} color={NAV} />
        </TouchableOpacity>
        <Image
          source={require('../assets/images/logo_trimmed.png')}
          style={styles.topLogo}
          resizeMode="contain"
        />
        <View style={{ width: 36 }} />
      </View>

      {/* ── Progress bar ──────────────────────────────────────────────── */}
      <View style={styles.progressRow}>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.seg,
              i < step - 1  && styles.segDone,
              i === step - 1 && styles.segActive,
            ]}
          />
        ))}
      </View>

      {/* ── Step label ────────────────────────────────────────────────── */}
      <View style={styles.stepLabel}>
        <Text style={styles.stepCount}>{step} / {TOTAL_STEPS}</Text>
      </View>

      {/* ── Content ───────────────────────────────────────────────────── */}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 120 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.q}>{meta.q}</Text>
          <Text style={styles.qSub}>{meta.sub}</Text>

          {/* ── Step 1 — Platforms ────────────────────────────────────── */}
          {step === 1 && (
            <View style={styles.list}>
              {PLATFORMS.map(p => {
                const on = platforms.has(p.key);
                return (
                  <TouchableOpacity
                    key={p.key}
                    style={[styles.row, on && styles.rowOn]}
                    onPress={() => togglePlatform(p.key)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.cb, on && styles.cbOn]}>
                      {on && <Ionicons name="checkmark" size={12} color={WHITE} />}
                    </View>
                    <View style={styles.rowText}>
                      <Text style={[styles.rowLabel, on && styles.rowLabelOn]}>{p.label}</Text>
                      {p.sub && <Text style={styles.rowSub}>{p.sub}</Text>}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* ── Step 2 — Goals ────────────────────────────────────────── */}
          {step === 2 && (
            <View style={styles.chipGrid}>
              {GOALS.map(g => {
                const on = goals.has(g.key);
                return (
                  <TouchableOpacity
                    key={g.key}
                    style={[styles.chip, on && styles.chipOn]}
                    onPress={() => toggleGoal(g.key)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipLabel, on && styles.chipLabelOn]}>{g.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* ── Step 3 — Spending style ───────────────────────────────── */}
          {step === 3 && (
            <View style={styles.list}>
              {SPENDING_STYLES.map(s => {
                const on = spendingStyle === s.key;
                return (
                  <TouchableOpacity
                    key={s.key}
                    style={[
                      styles.styleCard,
                      on && { borderColor: s.color, backgroundColor: `${s.color}0d` },
                    ]}
                    onPress={() => setSpendingStyle(s.key)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.radio, on && { borderColor: s.color }]}>
                      {on && <View style={[styles.radioDot, { backgroundColor: s.color }]} />}
                    </View>
                    <View style={styles.styleBody}>
                      <Text style={[styles.styleLabel, on && { color: s.color }]}>{s.label}</Text>
                      <Text style={styles.styleDesc}>{s.desc}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* ── Step 4 — Income ───────────────────────────────────────── */}
          {step === 4 && (
            <View style={styles.list}>
              {INCOME_RANGES.map(r => {
                const on = incomeRange === r.key;
                return (
                  <TouchableOpacity
                    key={r.key}
                    style={[styles.row, on && styles.rowOn]}
                    onPress={() => setIncomeRange(r.key)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.radio, on && { borderColor: PRIMARY }]}>
                      {on && <View style={[styles.radioDot, { backgroundColor: PRIMARY }]} />}
                    </View>
                    <Text style={[styles.rowLabel, on && styles.rowLabelOn]}>
                      {r.label} <Text style={styles.rowSub}>ريال</Text>
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* ── Step 5 — Name ─────────────────────────────────────────── */}
          {step === 5 && (
            <View style={styles.nameWrap}>
              <View style={styles.nameCard}>
                <TextInput
                  style={styles.nameInput}
                  placeholder="اكتب اسمك هنا"
                  placeholderTextColor="#b8b0a8"
                  value={name}
                  onChangeText={setName}
                  textAlign="right"
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={handleNext}
                />
              </View>
              <TouchableOpacity onPress={handleNext} activeOpacity={0.6} style={styles.skipBtn}>
                <Text style={styles.skipText}>تخطي</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {/* ── Next button ───────────────────────────────────────────────── */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
          <TouchableOpacity
            style={[styles.nextBtn, !canNext() && styles.nextBtnOff]}
            onPress={handleNext}
            activeOpacity={0.85}
            disabled={!canNext() || loading}
          >
            {loading
              ? <ActivityIndicator color={WHITE} size="small" />
              : <Text style={styles.nextBtnText}>
                  {step < TOTAL_STEPS ? 'التالي' : 'إنشاء ميزانيتي الذكية'}
                </Text>
            }
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:  { flex: 1 },
  flex:  { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 8 },

  // Top bar
  topBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 14,
    backgroundColor: BG,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: WHITE,
    alignItems: 'center', justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: NAV, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  topLogo: { width: 120, height: 38 },

  // Progress
  progressRow: {
    flexDirection: 'row-reverse',
    paddingHorizontal: 20,
    gap: 6,
  },
  seg: {
    flex: 1, height: 3, borderRadius: 2,
    backgroundColor: '#ddd6cc',
  },
  segDone:   { backgroundColor: `${PRIMARY}60` },
  segActive: { backgroundColor: PRIMARY },

  stepLabel: {
    paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4,
    alignItems: 'flex-end',
  },
  stepCount: { fontSize: 11, fontFamily: 'Inter_400Regular', color: MUTED },

  // Question
  q: {
    fontSize: 22, fontFamily: 'Inter_700Bold',
    color: NAV, textAlign: 'right', lineHeight: 32, marginBottom: 6, marginTop: 14,
  },
  qSub: {
    fontSize: 13, fontFamily: 'Inter_400Regular',
    color: MUTED, textAlign: 'right', lineHeight: 20, marginBottom: 24,
  },

  // Generic list
  list: { gap: 10 },

  // Row option (checkbox / radio)
  row: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 14,
    backgroundColor: WHITE, borderRadius: 14,
    paddingVertical: 15, paddingHorizontal: 16,
    borderWidth: 1.5, borderColor: BORDER,
  },
  rowOn:      { borderColor: PRIMARY, backgroundColor: '#fff8f5' },
  rowText:    { flex: 1, alignItems: 'flex-end' },
  rowLabel:   { fontSize: 15, fontFamily: 'Inter_500Medium', color: '#3a3a4a', textAlign: 'right' },
  rowLabelOn: { color: NAV, fontFamily: 'Inter_600SemiBold' },
  rowSub:     { fontSize: 11, fontFamily: 'Inter_400Regular', color: MUTED },

  // Checkbox
  cb: {
    width: 22, height: 22, borderRadius: 6,
    borderWidth: 1.5, borderColor: '#c8c0b4',
    alignItems: 'center', justifyContent: 'center', backgroundColor: WHITE,
  },
  cbOn: { backgroundColor: PRIMARY, borderColor: PRIMARY },

  // Radio
  radio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: '#c8c0b4',
    alignItems: 'center', justifyContent: 'center',
  },
  radioDot: { width: 9, height: 9, borderRadius: 5 },

  // Chip grid (goals)
  chipGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10 },
  chip: {
    paddingHorizontal: 20, paddingVertical: 13,
    borderRadius: 14, backgroundColor: WHITE,
    borderWidth: 1.5, borderColor: BORDER,
  },
  chipOn:      { borderColor: PRIMARY, backgroundColor: '#fff8f5' },
  chipLabel:   { fontSize: 14, fontFamily: 'Inter_500Medium', color: '#5a5a6a' },
  chipLabelOn: { color: NAV, fontFamily: 'Inter_600SemiBold' },

  // Spending style cards
  styleCard: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 14,
    backgroundColor: WHITE, borderRadius: 14,
    paddingVertical: 18, paddingHorizontal: 16,
    borderWidth: 1.5, borderColor: BORDER,
  },
  styleBody:  { flex: 1, alignItems: 'flex-end', gap: 3 },
  styleLabel: { fontSize: 16, fontFamily: 'Inter_700Bold', color: NAV },
  styleDesc:  { fontSize: 12, fontFamily: 'Inter_400Regular', color: MUTED, textAlign: 'right' },

  // Name step
  nameWrap: { gap: 4 },
  nameCard: {
    backgroundColor: WHITE, borderRadius: 14,
    paddingHorizontal: 18, paddingVertical: 4,
    borderWidth: 1.5, borderColor: BORDER,
  },
  nameInput: {
    fontSize: 16, fontFamily: 'Inter_500Medium',
    color: NAV, paddingVertical: 16,
  },
  skipBtn:  { alignSelf: 'center', paddingVertical: 12, paddingHorizontal: 24 },
  skipText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: MUTED },

  // Loading overlay
  loadingRoot: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20,
  },
  loadingLogo: { width: 180, height: 58, tintColor: '#ffffff' },
  loadingDots: { flexDirection: 'row', gap: 10, marginTop: 8 },
  loadingDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: '#d8673d',
  },
  loadingPhrase: {
    fontSize: 18, fontFamily: 'Inter_700Bold',
    color: '#ffffff', textAlign: 'center',
  },
  loadingSub: {
    fontSize: 13, fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.5)', textAlign: 'center',
  },

  // Footer
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingTop: 12, backgroundColor: BG,
  },
  nextBtn: {
    backgroundColor: NAV, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  nextBtnOff:  { opacity: 0.35 },
  nextBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: WHITE },
});
