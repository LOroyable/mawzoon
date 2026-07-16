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
const GREEN   = '#a3b565';

// ── Types ───────────────────────────────────────────────────────────────────
type GoalKey      = 'save' | 'debt' | 'home' | 'travel' | 'emergency' | 'investment';
type SpendingStyle = 'conservative' | 'balanced' | 'free';

const GOALS: { key: GoalKey; label: string; desc: string }[] = [
  { key: 'save',       label: 'بناء مدخرات',     desc: 'ادخار منتظم ومنضبط'          },
  { key: 'debt',       label: 'تخفيض الديون',     desc: 'سداد الأقساط بأسرع ما يمكن' },
  { key: 'home',       label: 'شراء منزل',         desc: 'مدخرات لدفعة أولى'          },
  { key: 'travel',     label: 'السفر',             desc: 'ميزانية للرحلات والترفيه'   },
  { key: 'emergency',  label: 'صندوق طوارئ',       desc: '3-6 أشهر من المصاريف'       },
  { key: 'investment', label: 'الاستثمار',          desc: 'أسهم أو صناديق أو عقارات'  },
];

const SPENDING_STYLES: { key: SpendingStyle; label: string; desc: string; color: string }[] = [
  { key: 'conservative', label: 'المتحفظ',      desc: 'الادخار أولوية — أقلل الإنفاق قدر الإمكان',    color: '#504E76' },
  { key: 'balanced',     label: 'المتوازن',     desc: 'أوازن بين المتعة والمسؤولية المالية',           color: GREEN    },
  { key: 'free',         label: 'المنفق بحرية', desc: 'أستمتع بالحياة وأنفق بارتياح — وأوفّر الباقي', color: PRIMARY  },
];

const TOTAL_STEPS = 6;

const STEP_META = [
  { q: 'أهلاً! ما اسمك؟',                          sub: 'سنخاطبك باسمك طوال تجربتك في موزون'                       },
  { q: 'كم راتبك الشهري الصافي؟',                   sub: 'المبلغ الفعلي بالريال السعودي — بعد خصم الضرائب والتأمين'  },
  { q: 'ما مصاريفك الثابتة الشهرية؟',               sub: 'السكن والمواصلات — أدخل الصفر إن لم ينطبق عليك'           },
  { q: 'كم تدفع على الأقساط والاشتراكات شهرياً؟',  sub: 'تابي وتمارا وأي خدمات مشتركة — أدخل الصفر إن لم ينطبق'   },
  { q: 'ما أهدافك المالية للعام القادم؟',           sub: 'اختر كل ما ينطبق — سيبني موزون خطتك بناءً عليها'          },
  { q: 'كيف تصف أسلوبك في الإنفاق؟',               sub: 'لا يوجد إجابة خاطئة — نحن نخصص التوصيات لأسلوبك'          },
];

// ── Helpers ─────────────────────────────────────────────────────────────────
function AmountField({
  label, placeholder, value, onChange, color,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  color?: string;
}) {
  return (
    <View style={af.wrap}>
      <Text style={[af.label, color ? { color } : {}]}>{label}</Text>
      <View style={af.inputWrap}>
        <Text style={af.currency}>ر.س</Text>
        <TextInput
          style={af.input}
          placeholder={placeholder ?? '0'}
          placeholderTextColor="#c0bab4"
          value={value}
          onChangeText={t => onChange(t.replace(/[^0-9]/g, ''))}
          keyboardType="numeric"
          textAlign="right"
        />
      </View>
    </View>
  );
}

const af = StyleSheet.create({
  wrap:      { gap: 6 },
  label:     { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: NAV, textAlign: 'right' },
  inputWrap: {
    flexDirection: 'row-reverse', alignItems: 'center',
    backgroundColor: WHITE, borderRadius: 12,
    borderWidth: 1.5, borderColor: BORDER,
    paddingHorizontal: 14, paddingVertical: 2,
    gap: 8,
  },
  currency: { fontSize: 13, fontFamily: 'Inter_500Medium', color: MUTED },
  input:    { flex: 1, fontSize: 17, fontFamily: 'Inter_600SemiBold', color: NAV, paddingVertical: 13 },
});

// ── Screen ──────────────────────────────────────────────────────────────────
export default function AiSetupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();

  // Step state
  const [step, setStep] = useState(1);

  // Step 1 — Name
  const [name, setName] = useState('');

  // Step 2 — Income
  const [incomeAmount, setIncomeAmount] = useState('');

  // Step 3 — Fixed costs
  const [rentAmount, setRentAmount]         = useState('');
  const [carAmount, setCarAmount]           = useState('');
  const [otherFixedAmount, setOtherFixed]   = useState('');

  // Step 4 — Installments & subscriptions
  const [tabbyAmount, setTabbyAmount]       = useState('');
  const [tamaraAmount, setTamaraAmount]     = useState('');
  const [subAmount, setSubAmount]           = useState('');

  // Step 5 — Goals
  const [goals, setGoals] = useState<Set<GoalKey>>(new Set());

  // Step 6 — Spending style
  const [spendingStyle, setSpendingStyle] = useState<SpendingStyle | null>(null);

  // Loading overlay
  const [loading, setLoading]         = useState(false);
  const [loadingPhase, setLoadingPhase] = useState(0);

  const loadingPhrases = [
    'نحلل دخلك والتزاماتك...',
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
    const timer = setInterval(() => setLoadingPhase(p => Math.min(p + 1, loadingPhrases.length - 1)), 1400);
    return () => clearInterval(timer);
  }, [loading]);

  // Derived totals
  const fixedTotal = (parseInt(rentAmount) || 0) + (parseInt(carAmount) || 0) + (parseInt(otherFixedAmount) || 0);
  const installmentsTotal = (parseInt(tabbyAmount) || 0) + (parseInt(tamaraAmount) || 0) + (parseInt(subAmount) || 0);
  const income = parseInt(incomeAmount) || 0;
  const commitmentRatio = income > 0 ? Math.round(((fixedTotal + installmentsTotal) / income) * 100) : 0;

  const toggleGoal = (key: GoalKey) =>
    setGoals(prev => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n; });

  const canNext = () => {
    if (step === 1) return name.trim().length >= 2;
    if (step === 2) return income >= 500;
    if (step === 3) return true; // all optional (can be zero)
    if (step === 4) return true; // all optional
    if (step === 5) return goals.size > 0;
    if (step === 6) return spendingStyle !== null;
    return true;
  };

  const handleNext = async () => {
    if (step < TOTAL_STEPS) { setStep(s => s + 1); return; }

    setLoading(true);
    setLoadingPhase(0);

    // Build detailed payload for AI
    const platforms: string[] = [];
    if (parseInt(tabbyAmount) > 0)   platforms.push('tabby');
    if (parseInt(tamaraAmount) > 0)  platforms.push('tamara');
    if (parseInt(subAmount) > 0)     platforms.push('subscription');
    if (parseInt(rentAmount) > 0)    platforms.push('rent');
    if (parseInt(carAmount) > 0)     platforms.push('car');

    try {
      const res = await fetch(`${API_BASE_URL}/ai/budget`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          income,
          spendingStyle: spendingStyle ?? 'balanced',
          goals: Array.from(goals),
          platforms,
          fixedCosts: {
            rent:       parseInt(rentAmount)  || 0,
            car:        parseInt(carAmount)   || 0,
            other:      parseInt(otherFixedAmount) || 0,
          },
          installments: {
            tabby:        parseInt(tabbyAmount)  || 0,
            tamara:       parseInt(tamaraAmount) || 0,
            subscriptions: parseInt(subAmount)  || 0,
          },
        }),
      });
      const data = res.ok ? await res.json() : {};
      completeOnboarding(
        name.trim() || 'مستخدم موزون',
        income,
        spendingStyle ?? 'balanced',
        Array.from(goals),
        data.categories,
      );
    } catch {
      completeOnboarding(
        name.trim() || 'مستخدم موزون',
        income,
        spendingStyle ?? 'balanced',
        Array.from(goals),
      );
    }
    // Don't navigate manually — the auth guard in _layout.tsx watches
    // setupComplete and redirects to /(tabs) after the state is committed.
  };

  const handleBack = () => (step > 1 ? setStep(s => s - 1) : router.back());
  const meta = STEP_META[step - 1];

  // ── Loading overlay ────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={[styles.root, styles.loadingRoot, { backgroundColor: NAV }]}>
        <Image source={require('../assets/images/logo_trimmed.png')} style={styles.loadingLogo} resizeMode="contain" />
        <View style={styles.loadingDots}>
          {[0, 1, 2].map(i => (
            <Animated.View key={i} style={[styles.loadingDot, { opacity: dotOpacity, transform: [{ scale: dotOpacity }] }]} />
          ))}
        </View>
        <Text style={styles.loadingPhrase}>{loadingPhrases[loadingPhase]}</Text>
        <Text style={styles.loadingSub}>يولّد موزون ميزانيتك الذكية</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: BG }]}>

      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <View style={[styles.topBar, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={20} color={NAV} />
        </TouchableOpacity>
        <Image source={require('../assets/images/logo_trimmed.png')} style={styles.topLogo} resizeMode="contain" />
        <View style={{ width: 36 }} />
      </View>

      {/* ── Progress bar ─────────────────────────────────────────────────── */}
      <View style={styles.progressRow}>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <View
            key={i}
            style={[styles.seg, i < step - 1 && styles.segDone, i === step - 1 && styles.segActive]}
          />
        ))}
      </View>

      {/* ── Step label ───────────────────────────────────────────────────── */}
      <View style={styles.stepLabel}>
        <Text style={styles.stepCount}>{step} / {TOTAL_STEPS}</Text>
      </View>

      {/* ── Content ─────────────────────────────────────────────────────── */}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 130 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.q}>{meta.q}</Text>
          <Text style={styles.qSub}>{meta.sub}</Text>

          {/* ── Step 1 — Name ─────────────────────────────────────────── */}
          {step === 1 && (
            <View style={styles.nameWrap}>
              <View style={styles.nameCard}>
                <TextInput
                  style={styles.nameInput}
                  placeholder="اكتب اسمك هنا"
                  placeholderTextColor="#c0bab4"
                  value={name}
                  onChangeText={setName}
                  textAlign="right"
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={() => canNext() && handleNext()}
                />
              </View>
              <Text style={styles.nameHint}>مثال: أحمد، سارة، خالد</Text>
            </View>
          )}

          {/* ── Step 2 — Income ───────────────────────────────────────── */}
          {step === 2 && (
            <View style={styles.list}>
              <AmountField
                label="الراتب الشهري الصافي"
                placeholder="مثال: 8000"
                value={incomeAmount}
                onChange={setIncomeAmount}
              />
              {income > 0 && (
                <View style={styles.infoCard}>
                  <Ionicons name="information-circle" size={15} color={GREEN} />
                  <Text style={styles.infoText}>
                    موزون سيبني ميزانية واقعية تناسب دخلك البالغ {income.toLocaleString('en-US')} ر.س
                  </Text>
                </View>
              )}
              <Text style={styles.privacyNote}>
                بياناتك محفوظة على جهازك فقط ولا تُشارك مع أي طرف
              </Text>
            </View>
          )}

          {/* ── Step 3 — Fixed costs ──────────────────────────────────── */}
          {step === 3 && (
            <View style={styles.list}>
              <AmountField
                label="الإيجار الشهري أو قسط المنزل"
                placeholder="0"
                value={rentAmount}
                onChange={setRentAmount}
                color="#2d7a47"
              />
              <AmountField
                label="قسط السيارة"
                placeholder="0"
                value={carAmount}
                onChange={setCarAmount}
                color="#504E76"
              />
              <AmountField
                label="مصاريف ثابتة أخرى (مدرسة، والدين، إلخ)"
                placeholder="0"
                value={otherFixedAmount}
                onChange={setOtherFixed}
                color="#6d28d9"
              />
              {fixedTotal > 0 && income > 0 && (
                <View style={[styles.summaryCard, { borderColor: fixedTotal / income > 0.5 ? '#dc2626' : BORDER }]}>
                  <Text style={styles.summaryCardLabel}>نسبة المصاريف الثابتة من دخلك</Text>
                  <Text style={[
                    styles.summaryCardValue,
                    { color: fixedTotal / income > 0.5 ? '#dc2626' : fixedTotal / income > 0.35 ? PRIMARY : GREEN },
                  ]}>
                    {Math.round((fixedTotal / income) * 100)}%
                  </Text>
                  <Text style={styles.summaryCardSub}>
                    {fixedTotal / income > 0.5
                      ? 'مرتفع — موزون سيساعدك على إعادة التوازن'
                      : fixedTotal / income > 0.35
                        ? 'معتدل — يوجد مجال للتحسين'
                        : 'ممتاز — لديك مرونة مالية جيدة'}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* ── Step 4 — Installments ─────────────────────────────────── */}
          {step === 4 && (
            <View style={styles.list}>
              <AmountField
                label="إجمالي أقساط تابي شهرياً"
                placeholder="0"
                value={tabbyAmount}
                onChange={setTabbyAmount}
                color="#d8673d"
              />
              <AmountField
                label="إجمالي أقساط تمارا شهرياً"
                placeholder="0"
                value={tamaraAmount}
                onChange={setTamaraAmount}
                color="#2d7a47"
              />
              <AmountField
                label="الاشتراكات الشهرية (نتفليكس، STC، جيم، إلخ)"
                placeholder="0"
                value={subAmount}
                onChange={setSubAmount}
                color="#6d28d9"
              />
              {installmentsTotal > 0 && income > 0 && (
                <View style={styles.summaryCard}>
                  <Text style={styles.summaryCardLabel}>إجمالي الالتزامات (ثابتة + أقساط)</Text>
                  <Text style={[
                    styles.summaryCardValue,
                    { color: commitmentRatio > 60 ? '#dc2626' : commitmentRatio > 40 ? PRIMARY : GREEN },
                  ]}>
                    {commitmentRatio}% من دخلك
                  </Text>
                  <Text style={styles.summaryCardSub}>
                    {(fixedTotal + installmentsTotal).toLocaleString('en-US')} ر.س من أصل {income.toLocaleString('en-US')} ر.س
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* ── Step 5 — Goals ────────────────────────────────────────── */}
          {step === 5 && (
            <View style={styles.list}>
              {GOALS.map(g => {
                const on = goals.has(g.key);
                return (
                  <TouchableOpacity
                    key={g.key}
                    style={[styles.goalRow, on && styles.goalRowOn]}
                    onPress={() => toggleGoal(g.key)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.cb, on && styles.cbOn]}>
                      {on && <Ionicons name="checkmark" size={12} color={WHITE} />}
                    </View>
                    <View style={styles.goalText}>
                      <Text style={[styles.goalLabel, on && styles.goalLabelOn]}>{g.label}</Text>
                      <Text style={styles.goalDesc}>{g.desc}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* ── Step 6 — Spending style ───────────────────────────────── */}
          {step === 6 && (
            <View style={styles.list}>
              {SPENDING_STYLES.map(s => {
                const on = spendingStyle === s.key;
                return (
                  <TouchableOpacity
                    key={s.key}
                    style={[styles.styleCard, on && { borderColor: s.color, backgroundColor: `${s.color}0d` }]}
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
        </ScrollView>

        {/* ── Next button ─────────────────────────────────────────────── */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
          {/* Show live remaining amount on step 3 & 4 */}
          {(step === 3 || step === 4) && income > 0 && (
            <View style={styles.remainingBar}>
              <Text style={styles.remainingText}>
                المتبقي للإنفاق والادخار:
                <Text style={{ color: (income - fixedTotal - installmentsTotal) < 0 ? '#dc2626' : GREEN }}>
                  {' '}{(income - fixedTotal - installmentsTotal).toLocaleString('en-US')} ر.س
                </Text>
              </Text>
            </View>
          )}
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

// ── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:   { flex: 1 },
  flex:   { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 8 },

  topBar: {
    flexDirection: 'row-reverse', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 18, paddingBottom: 14,
    backgroundColor: BG,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: WHITE, alignItems: 'center', justifyContent: 'center',
    ...Platform.select({
      ios:     { shadowColor: NAV, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  topLogo: { width: 120, height: 38 },

  progressRow: { flexDirection: 'row-reverse', paddingHorizontal: 20, gap: 5 },
  seg:         { flex: 1, height: 3, borderRadius: 2, backgroundColor: '#ddd6cc' },
  segDone:     { backgroundColor: `${PRIMARY}60` },
  segActive:   { backgroundColor: PRIMARY },

  stepLabel:  { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4, alignItems: 'flex-end' },
  stepCount:  { fontSize: 11, fontFamily: 'Inter_400Regular', color: MUTED },

  q:    { fontSize: 22, fontFamily: 'Inter_700Bold', color: NAV, textAlign: 'right', lineHeight: 32, marginBottom: 6, marginTop: 14 },
  qSub: { fontSize: 13, fontFamily: 'Inter_400Regular', color: MUTED, textAlign: 'right', lineHeight: 20, marginBottom: 24 },

  list: { gap: 14 },

  // Name step
  nameWrap: { gap: 10 },
  nameCard: {
    backgroundColor: WHITE, borderRadius: 14,
    paddingHorizontal: 18, paddingVertical: 4,
    borderWidth: 1.5, borderColor: BORDER,
  },
  nameInput: { fontSize: 20, fontFamily: 'Inter_600SemiBold', color: NAV, paddingVertical: 16 },
  nameHint:  { fontSize: 13, fontFamily: 'Inter_400Regular', color: MUTED, textAlign: 'right' },

  // Income step helpers
  infoCard: {
    flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 8,
    backgroundColor: `${GREEN}15`, borderRadius: 12, padding: 12,
  },
  infoText:    { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular', color: NAV, textAlign: 'right', lineHeight: 20 },
  privacyNote: { fontSize: 11, fontFamily: 'Inter_400Regular', color: MUTED, textAlign: 'center', marginTop: 4 },

  // Summary card (steps 3 & 4)
  summaryCard: {
    backgroundColor: WHITE, borderRadius: 14, padding: 16,
    borderWidth: 1.5, borderColor: BORDER, alignItems: 'flex-end', gap: 4,
  },
  summaryCardLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', color: MUTED },
  summaryCardValue: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  summaryCardSub:   { fontSize: 12, fontFamily: 'Inter_400Regular', color: MUTED, textAlign: 'right' },

  // Goals step
  goalRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 14,
    backgroundColor: WHITE, borderRadius: 14,
    paddingVertical: 14, paddingHorizontal: 16,
    borderWidth: 1.5, borderColor: BORDER,
  },
  goalRowOn:    { borderColor: PRIMARY, backgroundColor: '#fff8f5' },
  goalText:     { flex: 1, alignItems: 'flex-end', gap: 2 },
  goalLabel:    { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#3a3a4a', textAlign: 'right' },
  goalLabelOn:  { color: NAV, fontFamily: 'Inter_700Bold' },
  goalDesc:     { fontSize: 11, fontFamily: 'Inter_400Regular', color: MUTED, textAlign: 'right' },

  cb:    { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: '#c8c0b4', alignItems: 'center', justifyContent: 'center', backgroundColor: WHITE },
  cbOn:  { backgroundColor: PRIMARY, borderColor: PRIMARY },

  // Spending style step
  styleCard: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 14,
    backgroundColor: WHITE, borderRadius: 14,
    paddingVertical: 18, paddingHorizontal: 16,
    borderWidth: 1.5, borderColor: BORDER,
  },
  styleBody:  { flex: 1, alignItems: 'flex-end', gap: 4 },
  styleLabel: { fontSize: 16, fontFamily: 'Inter_700Bold', color: NAV },
  styleDesc:  { fontSize: 12, fontFamily: 'Inter_400Regular', color: MUTED, textAlign: 'right' },

  radio:     { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#c8c0b4', alignItems: 'center', justifyContent: 'center' },
  radioDot:  { width: 9, height: 9, borderRadius: 5 },

  // Loading overlay
  loadingRoot:   { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  loadingLogo:   { width: 180, height: 58, tintColor: '#ffffff' },
  loadingDots:   { flexDirection: 'row', gap: 10, marginTop: 8 },
  loadingDot:    { width: 10, height: 10, borderRadius: 5, backgroundColor: PRIMARY },
  loadingPhrase: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#ffffff', textAlign: 'center' },
  loadingSub:    { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.5)', textAlign: 'center' },

  // Footer
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingTop: 12, backgroundColor: BG, gap: 8,
  },
  remainingBar: {
    backgroundColor: WHITE, borderRadius: 10, padding: 10,
    borderWidth: 1, borderColor: BORDER,
  },
  remainingText: {
    fontSize: 13, fontFamily: 'Inter_500Medium', color: NAV, textAlign: 'right',
  },
  nextBtn:    { backgroundColor: NAV, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  nextBtnOff: { opacity: 0.35 },
  nextBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: WHITE },
});
