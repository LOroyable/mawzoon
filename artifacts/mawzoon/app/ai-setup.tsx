import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';

// ── Types ──────────────────────────────────────────────────────────────────

type PlatformKey = 'tabby' | 'tamara' | 'fixed' | 'car' | 'subscription' | 'none';
type SpendingStyle = 'conservative' | 'balanced' | 'free';
type GoalKey = 'save' | 'debt' | 'home' | 'travel' | 'emergency' | 'investment';
type IncomeRange = '0-5' | '5-10' | '10-15' | '15-25' | '25+';

const PLATFORMS: { key: PlatformKey; label: string; icon: string; sub?: string }[] = [
  { key: 'tabby',        label: 'أقساط تابي',              icon: '💳', sub: 'Tabby' },
  { key: 'tamara',       label: 'أقساط تمارا',             icon: '💳', sub: 'Tamara' },
  { key: 'fixed',        label: 'إيجار أو أقساط ثابتة',    icon: '🏠' },
  { key: 'car',          label: 'قسط سيارة أو قرض',        icon: '🚗' },
  { key: 'subscription', label: 'اشتراكات شهرية',          icon: '📱' },
  { key: 'none',         label: 'لا يوجد التزامات',         icon: '✅' },
];

const GOALS: { key: GoalKey; label: string; icon: string }[] = [
  { key: 'save',       label: 'بناء مدخرات',     icon: '🏦' },
  { key: 'debt',       label: 'تخفيض الديون',    icon: '📉' },
  { key: 'home',       label: 'شراء منزل',       icon: '🏡' },
  { key: 'travel',     label: 'السفر والرحلات',  icon: '✈️' },
  { key: 'emergency',  label: 'صندوق طوارئ',     icon: '🛡️' },
  { key: 'investment', label: 'الاستثمار',       icon: '📈' },
];

const SPENDING_STYLES: { key: SpendingStyle; label: string; desc: string; icon: string; color: string }[] = [
  {
    key: 'conservative',
    label: 'المتحفظ',
    desc: 'أُفضّل الادخار على الإنفاق',
    icon: '🛡️',
    color: '#4a90d9',
  },
  {
    key: 'balanced',
    label: 'المتوازن',
    desc: 'أوازن بين المتعة والادخار',
    icon: '⚖️',
    color: '#a3b565',
  },
  {
    key: 'free',
    label: 'المنفق بحرية',
    desc: 'أستمتع بالحياة وأُنفق بشكل منفتح',
    icon: '🚀',
    color: '#d8673d',
  },
];

const INCOME_RANGES: { key: IncomeRange; label: string; value: number }[] = [
  { key: '0-5',  label: 'أقل من 5,000',   value: 3500  },
  { key: '5-10', label: '5,000 – 10,000', value: 7500  },
  { key: '10-15',label: '10,000 – 15,000',value: 12500 },
  { key: '15-25',label: '15,000 – 25,000',value: 20000 },
  { key: '25+',  label: 'أكثر من 25,000', value: 30000 },
];

const TOTAL_STEPS = 5;

// ── Component ──────────────────────────────────────────────────────────────

export default function AiSetupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();

  const [step, setStep] = useState(1);
  const [platforms,     setPlatforms]     = useState<Set<PlatformKey>>(new Set());
  const [goals,         setGoals]         = useState<Set<GoalKey>>(new Set());
  const [spendingStyle, setSpendingStyle] = useState<SpendingStyle | null>(null);
  const [incomeRange,   setIncomeRange]   = useState<IncomeRange | null>(null);
  const [name,          setName]          = useState('');
  const [loading,       setLoading]       = useState(false);

  // ── Toggling helpers ───────────────────────────────────────────────────

  const togglePlatform = (key: PlatformKey) => {
    setPlatforms(prev => {
      const next = new Set(prev);
      if (key === 'none') return next.has('none') ? new Set() : new Set<PlatformKey>(['none']);
      next.delete('none');
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const toggleGoal = (key: GoalKey) => {
    setGoals(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const canNext = () => {
    if (step === 1) return platforms.size > 0;
    if (step === 2) return goals.size > 0;
    if (step === 3) return spendingStyle !== null;
    if (step === 4) return incomeRange !== null;
    if (step === 5) return true; // name is optional
    return false;
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) { setStep(s => s + 1); return; }
    setLoading(true);
    const incomeValue = INCOME_RANGES.find(r => r.key === incomeRange)?.value ?? 8000;
    setTimeout(() => {
      completeOnboarding(
        name.trim() || 'مستخدم موزون',
        incomeValue,
        spendingStyle ?? 'balanced',
        Array.from(goals),
      );
      router.replace('/(tabs)');
    }, 1400);
  };

  const handleBack = () => (step > 1 ? setStep(s => s - 1) : router.back());

  const stepMeta = [
    { label: 'منصاتك المالية' },
    { label: 'أهدافك المالية' },
    { label: 'نمط إنفاقك' },
    { label: 'مستوى دخلك' },
    { label: 'شخصيّتك' },
  ];

  const nextLabel =
    step < TOTAL_STEPS ? 'التالي' : 'إنشاء ميزانيتي الذكية 🚀';

  return (
    <View style={[styles.root, { backgroundColor: '#f0f0f0' }]}>
      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إعداد الميزانية الذكية</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* ── Progress ── */}
      <View style={styles.progressWrap}>
        <View style={styles.progressTop}>
          <Text style={styles.progressStep}>
            {step}/{TOTAL_STEPS}
          </Text>
          <Text style={styles.progressLabel}>{stepMeta[step - 1].label}</Text>
        </View>
        <View style={styles.progressDots}>
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i < step && styles.dotActive, i === step - 1 && styles.dotCurrent]}
            />
          ))}
        </View>
      </View>

      {/* ── Content ── */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 130 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* STEP 1 — Platforms */}
          {step === 1 && (
            <>
              <Text style={styles.q}>ما المنصات والالتزامات النشطة لديك؟</Text>
              <Text style={styles.qSub}>الذكاء الاصطناعي سيجدول دفعاتك تلقائياً</Text>
              <View style={styles.optList}>
                {PLATFORMS.map(p => {
                  const on = platforms.has(p.key);
                  return (
                    <TouchableOpacity
                      key={p.key}
                      style={[styles.optRow, on && styles.optRowOn]}
                      onPress={() => togglePlatform(p.key)}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.cb, on && styles.cbOn]}>
                        {on && <Ionicons name="checkmark" size={13} color="#fff" />}
                      </View>
                      <View style={styles.optTextWrap}>
                        <Text style={styles.optIcon}>{p.icon}</Text>
                        <Text style={[styles.optLabel, on && styles.optLabelOn]}>{p.label}</Text>
                        {p.sub && <Text style={styles.optSub}>({p.sub})</Text>}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* STEP 2 — Goals */}
          {step === 2 && (
            <>
              <Text style={styles.q}>ما أهدافك المالية؟</Text>
              <Text style={styles.qSub}>اختر كل ما ينطبق — سيبني الذكاء الاصطناعي خطتك</Text>
              <View style={styles.chipGrid}>
                {GOALS.map(g => {
                  const on = goals.has(g.key);
                  return (
                    <TouchableOpacity
                      key={g.key}
                      style={[styles.goalChip, on && styles.goalChipOn]}
                      onPress={() => toggleGoal(g.key)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.goalIcon}>{g.icon}</Text>
                      <Text style={[styles.goalLabel, on && styles.goalLabelOn]}>{g.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* STEP 3 — Spending style */}
          {step === 3 && (
            <>
              <Text style={styles.q}>كيف تصف إنفاقك الشهري؟</Text>
              <Text style={styles.qSub}>سنحدد نمطك المالي لتخصيص التوصيات</Text>
              <View style={styles.optList}>
                {SPENDING_STYLES.map(s => {
                  const on = spendingStyle === s.key;
                  return (
                    <TouchableOpacity
                      key={s.key}
                      style={[styles.styleCard, on && { borderColor: s.color, backgroundColor: s.color + '12' }]}
                      onPress={() => setSpendingStyle(s.key)}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.styleRadio, on && { backgroundColor: s.color, borderColor: s.color }]}>
                        {on && <View style={styles.styleRadioDot} />}
                      </View>
                      <View style={styles.styleText}>
                        <View style={styles.styleLabelRow}>
                          <Text style={styles.styleIcon}>{s.icon}</Text>
                          <Text style={[styles.styleLabel, on && { color: s.color }]}>{s.label}</Text>
                        </View>
                        <Text style={styles.styleDesc}>{s.desc}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* STEP 4 — Income (chip selection only) */}
          {step === 4 && (
            <>
              <Text style={styles.q}>ما مستوى دخلك الشهري؟</Text>
              <Text style={styles.qSub}>لبناء ميزانية واقعية تناسبك</Text>
              <View style={styles.optList}>
                {INCOME_RANGES.map(r => {
                  const on = incomeRange === r.key;
                  return (
                    <TouchableOpacity
                      key={r.key}
                      style={[styles.incomeRow, on && styles.incomeRowOn]}
                      onPress={() => setIncomeRange(r.key)}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.incomeRadio, on && styles.incomeRadioOn]}>
                        {on && <View style={styles.incomeRadioDot} />}
                      </View>
                      <Text style={[styles.incomeLabel, on && styles.incomeLabelOn]}>
                        {r.label} ريال
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* STEP 5 — Name */}
          {step === 5 && (
            <>
              <Text style={styles.q}>ما اسمك؟</Text>
              <Text style={styles.qSub}>سنشخصن تجربتك — يمكنك تخطي هذه الخطوة</Text>
              <View style={styles.nameCard}>
                <TextInput
                  style={styles.nameInput}
                  placeholder="اكتب اسمك هنا"
                  placeholderTextColor="#b0a8a0"
                  value={name}
                  onChangeText={setName}
                  textAlign="right"
                  autoFocus
                  returnKeyType="done"
                />
              </View>
              <TouchableOpacity onPress={handleNext} activeOpacity={0.6} style={styles.skipBtn}>
                <Text style={styles.skipText}>تخطي</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>

        {/* ── Next Button ── */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
          <TouchableOpacity
            style={[styles.nextBtn, !canNext() && styles.nextBtnOff]}
            onPress={handleNext}
            activeOpacity={0.85}
            disabled={!canNext() || loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.nextBtnText}>{nextLabel}</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },

  header: {
    backgroundColor: '#212145',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17, fontFamily: 'Inter_700Bold', color: '#ffffff', textAlign: 'center',
  },

  progressWrap: {
    backgroundColor: '#212145',
    paddingHorizontal: 20, paddingBottom: 20, gap: 10,
  },
  progressTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: 13, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.85)', textAlign: 'right' },
  progressStep: { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.5)' },
  progressDots: { flexDirection: 'row-reverse', gap: 6 },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.2)' },
  dotActive: { backgroundColor: 'rgba(216,103,61,0.6)' },
  dotCurrent: { backgroundColor: '#d8673d' },

  scroll: { paddingHorizontal: 20, paddingTop: 24 },

  q: {
    fontSize: 20, fontFamily: 'Inter_700Bold',
    color: '#212145', textAlign: 'right', lineHeight: 30, marginBottom: 6,
  },
  qSub: {
    fontSize: 13, fontFamily: 'Inter_400Regular',
    color: '#9a9aaa', textAlign: 'right', lineHeight: 20, marginBottom: 24,
  },

  // Options list
  optList: { gap: 10 },
  optRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 12,
    backgroundColor: '#ffffff', borderRadius: 16,
    paddingVertical: 14, paddingHorizontal: 16,
    borderWidth: 1.5, borderColor: '#e8e4de',
  },
  optRowOn: { borderColor: '#d8673d', backgroundColor: '#fff8f5' },
  cb: {
    width: 22, height: 22, borderRadius: 6,
    borderWidth: 1.5, borderColor: '#c8c0b4',
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff',
  },
  cbOn: { backgroundColor: '#d8673d', borderColor: '#d8673d' },
  optTextWrap: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  optIcon: { fontSize: 16 },
  optLabel: { fontSize: 15, fontFamily: 'Inter_500Medium', color: '#3a3a4a', flex: 1, textAlign: 'right' },
  optLabelOn: { color: '#212145' },
  optSub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#9a9aaa' },

  // Goal chips grid
  chipGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10 },
  goalChip: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 6,
    paddingHorizontal: 16, paddingVertical: 12,
    borderRadius: 16, backgroundColor: '#ffffff',
    borderWidth: 1.5, borderColor: '#e8e4de',
  },
  goalChipOn: { borderColor: '#d8673d', backgroundColor: '#fff8f5' },
  goalIcon: { fontSize: 16 },
  goalLabel: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#5a5a6a' },
  goalLabelOn: { color: '#212145', fontFamily: 'Inter_600SemiBold' },

  // Spending style cards
  styleCard: {
    flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 14,
    backgroundColor: '#ffffff', borderRadius: 16,
    paddingVertical: 16, paddingHorizontal: 16,
    borderWidth: 2, borderColor: '#e8e4de',
  },
  styleRadio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: '#c8c0b4',
    alignItems: 'center', justifyContent: 'center', marginTop: 1,
  },
  styleRadioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ffffff' },
  styleText: { flex: 1, alignItems: 'flex-end', gap: 4 },
  styleLabelRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  styleIcon: { fontSize: 18 },
  styleLabel: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#212145' },
  styleDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#9a9aaa', textAlign: 'right' },

  // Income chips
  incomeRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 14,
    backgroundColor: '#ffffff', borderRadius: 16,
    paddingVertical: 16, paddingHorizontal: 18,
    borderWidth: 1.5, borderColor: '#e8e4de',
  },
  incomeRowOn: { borderColor: '#d8673d', backgroundColor: '#fff8f5' },
  incomeRadio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: '#c8c0b4',
    alignItems: 'center', justifyContent: 'center',
  },
  incomeRadioOn: { borderColor: '#d8673d' },
  incomeRadioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#d8673d' },
  incomeLabel: { fontSize: 15, fontFamily: 'Inter_500Medium', color: '#3a3a4a' },
  incomeLabelOn: { color: '#212145', fontFamily: 'Inter_600SemiBold' },

  // Name
  nameCard: {
    backgroundColor: '#ffffff', borderRadius: 16,
    paddingHorizontal: 18, paddingVertical: 4,
    borderWidth: 1.5, borderColor: '#e8e4de', marginBottom: 14,
  },
  nameInput: {
    fontSize: 16, fontFamily: 'Inter_500Medium', color: '#212145', paddingVertical: 16,
  },
  skipBtn: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 20 },
  skipText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#9a9aaa' },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingTop: 12, backgroundColor: '#f0f0f0',
  },
  nextBtn: {
    backgroundColor: '#d8673d', borderRadius: 14, paddingVertical: 16, alignItems: 'center',
  },
  nextBtnOff: { opacity: 0.4 },
  nextBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#ffffff' },
});
