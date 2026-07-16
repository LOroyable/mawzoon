import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { API_BASE_URL, streamSSE } from '@/constants/api';
import { GLASS_NAV_HEIGHT } from './_layout';

// ── Helpers ───────────────────────────────────────────────────────────────

function pct(value: number, total: number) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

// ── Component ─────────────────────────────────────────────────────────────

export default function AnalysisScreen() {
  const insets = useSafeAreaInsets();
  const { userProfile, commitments, budgetCategories } = useApp();

  // ── AI Narrative ─────────────────────────────────────────────────────────
  const [aiText,    setAiText]    = useState('');
  const [aiLoading, setAiLoading] = useState(true);
  const [aiError,   setAiError]   = useState(false);
  const dotAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (!aiLoading) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 0.3, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [aiLoading]);

  useEffect(() => {
    setAiText('');
    setAiLoading(true);
    setAiError(false);
    streamSSE(
      `${API_BASE_URL}/ai/analysis`,
      { profile: userProfile, commitments },
      chunk => {
        setAiLoading(false);
        setAiText(prev => prev + chunk);
      },
    )
      .catch(() => setAiError(true))
      .finally(() => setAiLoading(false));
  }, []);

  const {
    commitmentRatio,
    savingsRatio,
    topCommitments,
    categoryBreakdown,
    financialPersonality,
    personalityColor,
    personalityIcon,
    personalityDesc,
    recommendations,
    nextMonthTotal,
    riskLevel,
    riskColor,
  } = useMemo(() => {
    const income  = userProfile.monthlyIncome || 8000;
    const monthly = commitments.reduce((s, c) => s + c.amount, 0);
    const commitRatio = pct(monthly, income);
    const saveRatio   = Math.max(0, 100 - commitRatio - 40); // rough: 40% living

    const style = userProfile.spendingStyle;
    let personality = 'المتوازن';
    let pColor      = '#a3b565';
    let pIcon       = 'scale-outline';
    let pDesc       = 'تُوازن بين الإنفاق والادخار بشكل جيد';

    if (style === 'conservative') {
      personality = 'المتحفظ 🛡️';
      pColor = '#4a90d9';
      pIcon  = 'shield-checkmark-outline';
      pDesc  = 'أنت حذر في إنفاقك وتُقدّم الادخار دائماً';
    } else if (style === 'free') {
      personality = 'المنفق الحر 🚀';
      pColor = '#d8673d';
      pIcon  = 'rocket-outline';
      pDesc  = 'تستمتع بحياتك وتميل للإنفاق على التجارب';
    }

    // Top 3 commitments by amount
    const top = [...commitments]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3);

    // Category breakdown by type
    const cats: Record<string, number> = {};
    commitments.forEach(c => {
      cats[c.category] = (cats[c.category] || 0) + c.amount;
    });
    const catBreak = Object.entries(cats)
      .map(([k, v]) => ({ key: k, label: catLabel(k), amount: v, pct: pct(v, monthly) }))
      .sort((a, b) => b.amount - a.amount);

    // Risk assessment
    let risk = 'منخفض';
    let rColor = '#a3b565';
    if (commitRatio > 50) { risk = 'مرتفع'; rColor = '#e85555'; }
    else if (commitRatio > 35) { risk = 'متوسط'; rColor = '#f59e0b'; }

    // Automated recommendations
    const recs: { icon: string; text: string; color: string }[] = [];

    if (commitRatio > 40) {
      recs.push({
        icon: 'alert-circle-outline',
        text: `التزاماتك تمثل ${commitRatio}% من دخلك — حاول تقليلها لأقل من 40%`,
        color: '#e85555',
      });
    }
    if (saveRatio < 15) {
      recs.push({
        icon: 'trending-up-outline',
        text: 'نسبة الادخار أقل من المستهدف — جرّب قاعدة 50/30/20',
        color: '#f59e0b',
      });
    }
    if (commitments.some(c => c.category === 'subscription')) {
      recs.push({
        icon: 'refresh-circle-outline',
        text: 'لديك اشتراكات شهرية — راجعها وأوقف غير الضروري',
        color: '#4a90d9',
      });
    }
    if (userProfile.streak >= 3) {
      recs.push({
        icon: 'flame-outline',
        text: `سلسلة ${userProfile.streak} أيام متتالية! استمر لتحصل على مكافآت`,
        color: '#a3b565',
      });
    }
    if (recs.length === 0) {
      recs.push({
        icon: 'checkmark-circle-outline',
        text: 'وضعك المالي جيد! استمر في مراقبة التزاماتك شهرياً',
        color: '#a3b565',
      });
    }

    // Next month projection (same commitments + 5% buffer)
    const nextMonth = Math.round(monthly * 1.05);

    return {
      commitmentRatio: commitRatio,
      savingsRatio: saveRatio,
      topCommitments: top,
      categoryBreakdown: catBreak,
      financialPersonality: personality,
      personalityColor: pColor,
      personalityIcon: pIcon,
      personalityDesc: pDesc,
      recommendations: recs,
      nextMonthTotal: nextMonth,
      riskLevel: risk,
      riskColor: rColor,
    };
  }, [userProfile, commitments, budgetCategories]);

  const income  = userProfile.monthlyIncome || 8000;
  const monthly = commitments.reduce((s, c) => s + c.amount, 0);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#f0f0f0' }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 20, paddingBottom: insets.bottom + GLASS_NAV_HEIGHT + 24 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Page title ── */}
      <Text style={styles.pageTitle}>تحليل السلوك المالي</Text>
      <Text style={styles.pageSubtitle}>مُحلَّل تلقائياً من بياناتك</Text>

      {/* ── AI Narrative card ──────────────────────────────────────────── */}
      <View style={styles.aiCard}>
        <View style={styles.aiCardHeader}>
          <View style={styles.aiChip}>
            <View style={styles.aiDot} />
            <Text style={styles.aiChipLabel}>ذكاء اصطناعي</Text>
          </View>
          <Text style={styles.aiCardTitle}>تقريرك المالي</Text>
        </View>
        {aiLoading && aiText === '' ? (
          <View style={styles.aiLoadingRow}>
            <Animated.View style={[styles.aiLoadingDot, { opacity: dotAnim }]} />
            <Text style={styles.aiLoadingText}>يحلل موزون وضعك المالي...</Text>
          </View>
        ) : aiError ? (
          <Text style={styles.aiErrorText}>تعذّر الاتصال. تحقق من الشبكة.</Text>
        ) : (
          <Text style={styles.aiNarrativeText}>{aiText}</Text>
        )}
      </View>

      {/* ── Personality card ── */}
      <View style={[styles.personalityCard, { backgroundColor: personalityColor + '1a', borderColor: personalityColor + '55' }]}>
        <View style={styles.personalityTop}>
          <Ionicons name={personalityIcon as any} size={28} color={personalityColor} />
          <View style={styles.personalityText}>
            <Text style={[styles.personalityLabel, { color: personalityColor }]}>
              نمطك المالي
            </Text>
            <Text style={[styles.personalityName, { color: '#212145' }]}>
              {financialPersonality}
            </Text>
          </View>
        </View>
        <Text style={styles.personalityDesc}>{personalityDesc}</Text>
      </View>

      {/* ── Commitment ratio ── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={[styles.ratioNum, { color: riskColor }]}>{commitmentRatio}%</Text>
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardTitle}>نسبة الالتزامات</Text>
            <Text style={[styles.riskBadge, { color: riskColor }]}>مستوى الخطر: {riskLevel}</Text>
          </View>
        </View>

        {/* Ratio bar */}
        <View style={styles.ratioBarBg}>
          <View style={[styles.ratioBarFill, {
            width: `${Math.min(commitmentRatio, 100)}%` as `${number}%`,
            backgroundColor: riskColor,
          }]} />
        </View>

        {/* Breakdown row */}
        <View style={styles.ratioBreakRow}>
          <RatioItem color={riskColor}        label="التزامات"  val={`${commitmentRatio}%`} />
          <RatioItem color="#a3b565"           label="مدخرات"   val={`${savingsRatio}%`}    />
          <RatioItem color="#d8d0c8"           label="معيشة"    val={`${Math.max(0, 100 - commitmentRatio - savingsRatio)}%`} />
        </View>
      </View>

      {/* ── Top commitments ── */}
      {topCommitments.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>أعلى التزاماتك تكلفةً</Text>
          {topCommitments.map((c, i) => (
            <View key={c.id} style={styles.topRow}>
              <Text style={styles.topAmount}>{c.amount.toLocaleString('en-US')} ر</Text>
              <View style={styles.topInfo}>
                <Text style={styles.topName}>{c.name}</Text>
                <Text style={styles.topMerchant}>{c.merchant}</Text>
              </View>
              <View style={[styles.rankBadge, i === 0 && styles.rankBadge1]}>
                <Text style={styles.rankText}>#{i + 1}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ── Category breakdown ── */}
      {categoryBreakdown.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>توزيع الالتزامات حسب النوع</Text>
          {categoryBreakdown.map(cat => (
            <View key={cat.key} style={styles.catBreakRow}>
              <Text style={styles.catBreakPct}>{cat.pct}%</Text>
              <View style={styles.catBreakRight}>
                <View style={styles.catBreakLabelRow}>
                  <Text style={styles.catBreakAmount}>{cat.amount.toLocaleString('en-US')} ر</Text>
                  <Text style={styles.catBreakLabel}>{cat.label}</Text>
                </View>
                <View style={styles.catBreakBg}>
                  <View style={[styles.catBreakFill, {
                    width: `${cat.pct}%` as `${number}%`,
                    backgroundColor: '#d8673d',
                  }]} />
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ── Next month projection ── */}
      <View style={[styles.card, styles.projectionCard]}>
        <Text style={[styles.cardTitle, { color: '#ffffff' }]}>توقع الشهر القادم</Text>
        <Text style={styles.projectionAmt}>
          {nextMonthTotal.toLocaleString('en-US')} ر
        </Text>
        <Text style={styles.projectionSub}>
          من دخل {income.toLocaleString('en-US')} ر شهرياً
        </Text>
      </View>

      {/* ── AI Recommendations ── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>توصيات موزون الذكية</Text>
        {recommendations.map((rec, i) => (
          <View key={i} style={styles.recRow}>
            <Ionicons name={rec.icon as any} size={20} color={rec.color} />
            <Text style={[styles.recText, { borderRightColor: rec.color + '50' }]}>
              {rec.text}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────

function RatioItem({ color, label, val }: { color: string; label: string; val: string }) {
  return (
    <View style={styles.ratioItem}>
      <View style={[styles.ratioDot, { backgroundColor: color }]} />
      <Text style={styles.ratioItemLabel}>{label}</Text>
      <Text style={[styles.ratioItemVal, { color }]}>{val}</Text>
    </View>
  );
}

function catLabel(k: string) {
  const m: Record<string, string> = {
    tabby: 'تابي', tamara: 'تمارا',
    subscription: 'اشتراكات', loan: 'قروض', other: 'أخرى',
  };
  return m[k] || k;
}

// ── Styles ────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, gap: 14 },

  pageTitle: {
    fontSize: 22, fontFamily: 'Inter_700Bold',
    color: '#212145', textAlign: 'right',
  },
  pageSubtitle: {
    fontSize: 12, fontFamily: 'Inter_400Regular',
    color: '#9a9aaa', textAlign: 'right', marginTop: -8,
  },

  personalityCard: {
    borderRadius: 20, padding: 18, borderWidth: 1.5, gap: 10,
  },
  personalityTop: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  personalityText: { flex: 1, alignItems: 'flex-end' },
  personalityLabel: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  personalityName: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  personalityDesc: {
    fontSize: 13, fontFamily: 'Inter_400Regular',
    color: '#5a5a6a', textAlign: 'right', lineHeight: 20,
  },

  card: {
    backgroundColor: '#ffffff', borderRadius: 20, padding: 18, gap: 12,
    shadowColor: '#21214510',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1, shadowRadius: 8, elevation: 2,
  },
  cardHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  cardHeaderText: { flex: 1, alignItems: 'flex-end' },
  cardTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#212145', textAlign: 'right' },
  riskBadge: { fontSize: 11, fontFamily: 'Inter_500Medium' },

  ratioNum: { fontSize: 32, fontFamily: 'Inter_700Bold' },
  ratioBarBg: { height: 10, borderRadius: 6, backgroundColor: '#f0f0f0', overflow: 'hidden' },
  ratioBarFill: { height: '100%', borderRadius: 6 },
  ratioBreakRow: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  ratioItem: { alignItems: 'center', gap: 4 },
  ratioDot: { width: 8, height: 8, borderRadius: 4 },
  ratioItemLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: '#9a9aaa' },
  ratioItemVal: { fontSize: 13, fontFamily: 'Inter_700Bold' },

  topRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 10,
    paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#f0f0f0',
  },
  topInfo: { flex: 1, alignItems: 'flex-end' },
  topName: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#212145' },
  topMerchant: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#9a9aaa' },
  topAmount: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#d8673d' },
  rankBadge: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: '#f0f0f0', alignItems: 'center', justifyContent: 'center',
  },
  rankBadge1: { backgroundColor: '#fef3e2' },
  rankText: { fontSize: 11, fontFamily: 'Inter_700Bold', color: '#212145' },

  catBreakRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  catBreakRight: { flex: 1, gap: 4 },
  catBreakLabelRow: {
    flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center',
  },
  catBreakLabel: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#212145' },
  catBreakAmount: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#9a9aaa' },
  catBreakPct: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#d8673d', minWidth: 36 },
  catBreakBg: { height: 6, borderRadius: 4, backgroundColor: '#f0f0f0', overflow: 'hidden' },
  catBreakFill: { height: '100%', borderRadius: 4 },

  projectionCard: {
    backgroundColor: '#212145', alignItems: 'flex-end', gap: 6,
  },
  projectionAmt: {
    fontSize: 36, fontFamily: 'Inter_700Bold', color: '#ffffff',
  },
  projectionSub: {
    fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)',
  },

  recRow: {
    flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 10,
    paddingRight: 4, borderRightWidth: 3, borderRightColor: '#f0f0f0',
  },
  recText: {
    flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular',
    color: '#3a3a4a', lineHeight: 20, textAlign: 'right',
  },

  // AI Narrative card
  aiCard: {
    backgroundColor: '#212145',
    borderRadius: 20,
    padding: 18,
    gap: 12,
  },
  aiCardHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aiCardTitle: {
    fontSize: 15, fontFamily: 'Inter_700Bold', color: '#ffffff', textAlign: 'right',
  },
  aiChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  aiDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: '#a3b565',
  },
  aiChipLabel: {
    fontSize: 10, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.75)',
  },
  aiNarrativeText: {
    fontSize: 14, fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.88)', lineHeight: 24, textAlign: 'right',
  },
  aiLoadingRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 8,
    paddingVertical: 4,
  },
  aiLoadingDot: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: '#a3b565',
  },
  aiLoadingText: {
    fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.55)',
  },
  aiErrorText: {
    fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.45)', textAlign: 'right',
  },
});
