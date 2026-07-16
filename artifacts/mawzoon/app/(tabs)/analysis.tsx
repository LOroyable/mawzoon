import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { API_BASE_URL, streamSSE } from '@/constants/api';
import { GLASS_NAV_HEIGHT } from './_layout';

const P = {
  navy:   '#212145',
  orange: '#d8673d',
  green:  '#a3b565',
  cream:  '#f7f5f0',
  lavL:   '#C4C3E3',
  lavD:   '#504E76',
  white:  '#ffffff',
  muted:  '#9a9aaa',
};

function pct(value: number, total: number) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function catLabel(k: string) {
  const m: Record<string, string> = {
    tabby: 'تابي', tamara: 'تمارا',
    subscription: 'اشتراكات', loan: 'قروض', other: 'أخرى',
  };
  return m[k] || k;
}

export default function AnalysisScreen() {
  const insets = useSafeAreaInsets();
  const { userProfile, commitments, budgetCategories } = useApp();

  // Reactive key — changes when meaningful financial data changes
  const profileKey = `${userProfile.monthlyIncome}-${userProfile.spendingStyle}-${commitments.length}-${commitments.reduce((s, c) => s + c.amount, 0)}`;
  const lastFetchedKey = useRef('');

  const [aiText,    setAiText]    = useState('');
  const [aiLoading, setAiLoading] = useState(true);
  const [aiError,   setAiError]   = useState(false);
  const [dataStale, setDataStale] = useState(false);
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

  const fetchAnalysis = useCallback(() => {
    lastFetchedKey.current = profileKey;
    setAiText('');
    setAiLoading(true);
    setAiError(false);
    setDataStale(false);
    streamSSE(
      `${API_BASE_URL}/ai/analysis`,
      { profile: userProfile, commitments },
      chunk => {
        setAiLoading(false);
        setAiText(prev => prev + chunk);
      },
    )
      .catch(() => { setAiError(true); })
      .finally(() => setAiLoading(false));
  }, [profileKey, userProfile, commitments]);

  // Auto-fetch on mount and when profile changes
  useEffect(() => {
    if (profileKey === lastFetchedKey.current) return;
    fetchAnalysis();
  }, [profileKey]);

  // Mark stale when data changes after a completed fetch
  useEffect(() => {
    if (aiLoading) return;
    if (lastFetchedKey.current && profileKey !== lastFetchedKey.current) {
      setDataStale(true);
    }
  }, [profileKey, aiLoading]);

  // ── All derived stats — reactive via useMemo ─────────────────────────────
  const stats = useMemo(() => {
    const income  = userProfile.monthlyIncome || 8000;
    const monthly = commitments.reduce((s, c) => s + c.amount, 0);
    const commitRatio = pct(monthly, income);
    const saveRatio   = Math.max(0, 100 - commitRatio - 40);

    const style = userProfile.spendingStyle;
    let personality = 'المتوازن';
    let pColor = P.green;
    let pIcon  = 'scale-outline';
    let pDesc  = 'توازن بين الإنفاق والادخار بشكل جيد';
    if (style === 'conservative') { personality = 'المتحفظ';    pColor = '#4a90d9'; pIcon = 'shield-checkmark-outline'; pDesc = 'أنت حذر في إنفاقك وتُقدّم الادخار دائماً'; }
    else if (style === 'free')   { personality = 'المنفق الحر'; pColor = P.orange;  pIcon = 'rocket-outline';            pDesc = 'تستمتع بحياتك وتميل للإنفاق على التجارب'; }

    const top = [...commitments].sort((a, b) => b.amount - a.amount).slice(0, 3);

    const cats: Record<string, number> = {};
    commitments.forEach(c => { cats[c.category] = (cats[c.category] || 0) + c.amount; });
    const catBreak = Object.entries(cats)
      .map(([k, v]) => ({ key: k, label: catLabel(k), amount: v, pct: pct(v, monthly) }))
      .sort((a, b) => b.amount - a.amount);

    let risk = 'منخفض'; let rColor = P.green;
    if (commitRatio > 50) { risk = 'مرتفع'; rColor = '#e85555'; }
    else if (commitRatio > 35) { risk = 'متوسط'; rColor = '#f59e0b'; }

    const recs: { icon: string; text: string; color: string }[] = [];
    if (commitRatio > 40) recs.push({ icon: 'alert-circle-outline', text: `التزاماتك تمثل ${commitRatio}% من دخلك — حاول تقليلها لأقل من 40%`, color: '#e85555' });
    if (saveRatio < 15)   recs.push({ icon: 'trending-up-outline',   text: 'نسبة الادخار أقل من المستهدف — جرّب قاعدة 50/30/20', color: '#f59e0b' });
    if (commitments.some(c => c.category === 'subscription')) recs.push({ icon: 'refresh-circle-outline', text: 'لديك اشتراكات شهرية — راجعها وأوقف غير الضروري', color: '#4a90d9' });
    if (userProfile.streak >= 3) recs.push({ icon: 'flame-outline', text: `سلسلة ${userProfile.streak} أيام متتالية! استمر لتحصل على مكافآت`, color: P.green });
    if (recs.length === 0) recs.push({ icon: 'checkmark-circle-outline', text: 'وضعك المالي جيد! استمر في مراقبة التزاماتك شهرياً', color: P.green });

    const totalB = budgetCategories.reduce((s, c) => s + c.allocated, 0);
    const totalS = budgetCategories.reduce((s, c) => s + c.spent, 0);
    const budBreak = budgetCategories.map(c => ({
      ...c,
      usedPct: c.allocated > 0 ? Math.min(pct(c.spent, c.allocated), 100) : 0,
    }));

    return {
      income, monthly,
      commitmentRatio: commitRatio, savingsRatio: saveRatio,
      topCommitments: top, categoryBreakdown: catBreak,
      financialPersonality: personality, personalityColor: pColor, personalityIcon: pIcon, personalityDesc: pDesc,
      recommendations: recs, nextMonthTotal: Math.round(monthly * 1.05),
      riskLevel: risk, riskColor: rColor,
      totalBudget: totalB, totalSpent: totalS, budgetBreakdown: budBreak,
    };
  }, [userProfile, commitments, budgetCategories]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: P.cream }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + GLASS_NAV_HEIGHT + 24 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={[styles.refreshBtn, dataStale && styles.refreshBtnStale]}
          onPress={fetchAnalysis}
          activeOpacity={0.75}
        >
          <Ionicons name="refresh-outline" size={15} color={dataStale ? P.orange : P.muted} />
          <Text style={[styles.refreshText, dataStale && { color: P.orange }]}>
            {dataStale ? 'تحديث' : 'إعادة تحليل'}
          </Text>
        </TouchableOpacity>
        <View style={styles.titleGroup}>
          <Text style={styles.pageTitle}>تحليل السلوك المالي</Text>
          <Text style={styles.pageSubtitle}>يتحدّث تلقائياً مع كل تغيير في بياناتك</Text>
        </View>
      </View>

      {/* ── Stale banner ──────────────────────────────────────────────────── */}
      {dataStale && (
        <TouchableOpacity style={styles.staleBanner} onPress={fetchAnalysis} activeOpacity={0.85}>
          <Ionicons name="refresh-outline" size={13} color={P.orange} />
          <Text style={styles.staleBannerText}>تغيّرت بياناتك — اضغط لتحديث التحليل</Text>
          <Ionicons name="alert-circle-outline" size={13} color={P.orange} />
        </TouchableOpacity>
      )}

      {/* ── Live stats row ────────────────────────────────────────────────── */}
      <View style={styles.liveRow}>
        <LiveStat label="الدخل الشهري"      value={`${stats.income.toLocaleString('en-US')} ر`}                              color={P.navy}         />
        <View style={styles.liveDiv} />
        <LiveStat label="إجمالي الالتزامات" value={`${stats.monthly.toLocaleString('en-US')} ر`}                             color={stats.riskColor} />
        <View style={styles.liveDiv} />
        <LiveStat label="المتبقي"            value={`${Math.max(stats.income - stats.monthly, 0).toLocaleString('en-US')} ر`} color={P.green}        />
      </View>

      {/* ── AI Narrative card ─────────────────────────────────────────────── */}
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
            <Text style={styles.aiLoadingText}>يحلل موزون وضعك المالي بناءً على بياناتك...</Text>
          </View>
        ) : aiError ? (
          <TouchableOpacity onPress={fetchAnalysis} activeOpacity={0.8}>
            <Text style={styles.aiErrorText}>تعذّر الاتصال — اضغط للمحاولة مجدداً</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.aiNarrativeText}>{aiText}</Text>
        )}
      </View>

      {/* ── Personality card ──────────────────────────────────────────────── */}
      <View style={[styles.personalityCard, { backgroundColor: stats.personalityColor + '18', borderColor: stats.personalityColor + '50' }]}>
        <View style={styles.personalityTop}>
          <Ionicons name={stats.personalityIcon as any} size={28} color={stats.personalityColor} />
          <View style={styles.personalityText}>
            <Text style={[styles.personalityLabel, { color: stats.personalityColor }]}>نمطك المالي</Text>
            <Text style={[styles.personalityName, { color: P.navy }]}>{stats.financialPersonality}</Text>
          </View>
        </View>
        <Text style={styles.personalityDesc}>{stats.personalityDesc}</Text>
      </View>

      {/* ── Commitment ratio ──────────────────────────────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={[styles.ratioNum, { color: stats.riskColor }]}>{stats.commitmentRatio}%</Text>
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardTitle}>نسبة الالتزامات من الدخل</Text>
            <Text style={[styles.riskBadge, { color: stats.riskColor }]}>مستوى الخطر: {stats.riskLevel}</Text>
          </View>
        </View>
        <View style={styles.ratioBarBg}>
          <View style={[styles.ratioBarFill, { width: `${Math.min(stats.commitmentRatio, 100)}%` as `${number}%`, backgroundColor: stats.riskColor }]} />
        </View>
        <View style={styles.ratioBreakRow}>
          <RatioItem color={stats.riskColor} label="التزامات" val={`${stats.commitmentRatio}%`} />
          <RatioItem color={P.green}         label="مدخرات"   val={`${stats.savingsRatio}%`} />
          <RatioItem color="#d8d0c8"         label="معيشة"    val={`${Math.max(0, 100 - stats.commitmentRatio - stats.savingsRatio)}%`} />
        </View>
      </View>

      {/* ── Budget breakdown (AI-generated) ───────────────────────────────── */}
      {stats.budgetBreakdown.length > 0 && (
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <View style={styles.aiSmallChip}>
              <View style={[styles.aiDot, { backgroundColor: P.green }]} />
              <Text style={styles.aiSmallChipText}>مُحلَّل تلقائياً</Text>
            </View>
            <Text style={styles.cardTitle}>ميزانيتك الذكية</Text>
          </View>
          {stats.budgetBreakdown.map((cat, i) => {
            const barColor = cat.usedPct >= 90 ? '#e85555' : cat.usedPct >= 70 ? '#f59e0b' : P.green;
            return (
              <View key={cat.id}>
                {i > 0 && <View style={styles.divider} />}
                <View style={styles.budgetRow}>
                  <View style={styles.budgetAmounts}>
                    <Text style={[styles.budgetSpent, { color: barColor }]}>{cat.spent.toLocaleString('en-US')}</Text>
                    <Text style={styles.budgetAlloc}>/ {cat.allocated.toLocaleString('en-US')} ر</Text>
                  </View>
                  <View style={styles.budgetInfo}>
                    <Text style={styles.budgetName}>{cat.name}</Text>
                    <View style={styles.budgetBarBg}>
                      <View style={[styles.budgetBarFill, { width: `${cat.usedPct}%` as `${number}%`, backgroundColor: barColor }]} />
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
          <View style={styles.budgetTotalRow}>
            <Text style={styles.budgetTotalAmt}>{stats.totalSpent.toLocaleString('en-US')} / {stats.totalBudget.toLocaleString('en-US')} ر</Text>
            <Text style={styles.budgetTotalLabel}>إجمالي الإنفاق مقابل الميزانية</Text>
          </View>
        </View>
      )}

      {/* ── Top commitments ───────────────────────────────────────────────── */}
      {stats.topCommitments.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>أعلى التزاماتك تكلفةً</Text>
          {stats.topCommitments.map((c, i) => (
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

      {/* ── Category breakdown ────────────────────────────────────────────── */}
      {stats.categoryBreakdown.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>توزيع الالتزامات حسب النوع</Text>
          {stats.categoryBreakdown.map(cat => (
            <View key={cat.key} style={styles.catBreakRow}>
              <Text style={styles.catBreakPct}>{cat.pct}%</Text>
              <View style={styles.catBreakRight}>
                <View style={styles.catBreakLabelRow}>
                  <Text style={styles.catBreakAmount}>{cat.amount.toLocaleString('en-US')} ر</Text>
                  <Text style={styles.catBreakLabel}>{cat.label}</Text>
                </View>
                <View style={styles.catBreakBg}>
                  <View style={[styles.catBreakFill, { width: `${cat.pct}%` as `${number}%`, backgroundColor: P.orange }]} />
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ── Next month projection ─────────────────────────────────────────── */}
      <View style={[styles.card, styles.projectionCard]}>
        <Text style={[styles.cardTitle, { color: P.white }]}>توقع الشهر القادم</Text>
        <Text style={styles.projectionAmt}>{stats.nextMonthTotal.toLocaleString('en-US')} ر</Text>
        <Text style={styles.projectionSub}>من دخل {stats.income.toLocaleString('en-US')} ر شهرياً</Text>
      </View>

      {/* ── Recommendations ───────────────────────────────────────────────── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>توصيات موزون الذكية</Text>
        {stats.recommendations.map((rec, i) => (
          <View key={i} style={[styles.recRow, { borderRightColor: rec.color + '60' }]}>
            <Ionicons name={rec.icon as any} size={20} color={rec.color} />
            <Text style={styles.recText}>{rec.text}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function RatioItem({ color, label, val }: { color: string; label: string; val: string }) {
  return (
    <View style={styles.ratioItem}>
      <View style={[styles.ratioDot, { backgroundColor: color }]} />
      <Text style={styles.ratioItemLabel}>{label}</Text>
      <Text style={[styles.ratioItemVal, { color }]}>{val}</Text>
    </View>
  );
}

function LiveStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.liveStat}>
      <Text style={[styles.liveStatValue, { color }]}>{value}</Text>
      <Text style={styles.liveStatLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, gap: 14 },

  headerRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', justifyContent: 'space-between' },
  titleGroup: { alignItems: 'flex-end', flex: 1 },
  pageTitle: { fontSize: 22, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },
  pageSubtitle: { fontSize: 11, fontFamily: 'Inter_400Regular', color: P.muted, textAlign: 'right', marginTop: 2 },

  refreshBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: '#f0eee8', marginTop: 2 },
  refreshBtnStale: { backgroundColor: '#fff3ee' },
  refreshText: { fontSize: 11, fontFamily: 'Inter_500Medium', color: P.muted },

  staleBanner: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#fff3ee', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: `${P.orange}40` },
  staleBannerText: { flex: 1, fontSize: 12, fontFamily: 'Inter_500Medium', color: P.orange, textAlign: 'right' },

  liveRow: { flexDirection: 'row-reverse', backgroundColor: P.white, borderRadius: 20, padding: 16, alignItems: 'center' },
  liveDiv: { width: 1, height: 30, backgroundColor: '#f0eee8', marginHorizontal: 4 },
  liveStat: { flex: 1, alignItems: 'center', gap: 4 },
  liveStatValue: { fontSize: 13, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  liveStatLabel: { fontSize: 9, fontFamily: 'Inter_400Regular', color: P.muted, textAlign: 'center' },

  aiCard: { backgroundColor: P.navy, borderRadius: 20, padding: 18, gap: 12 },
  aiCardHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  aiCardTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: P.white, textAlign: 'right' },
  aiChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  aiDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: P.green },
  aiChipLabel: { fontSize: 10, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.75)' },
  aiNarrativeText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.88)', lineHeight: 24, textAlign: 'right' },
  aiLoadingRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, paddingVertical: 4 },
  aiLoadingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: P.green },
  aiLoadingText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.55)' },
  aiErrorText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.45)', textAlign: 'right' },

  aiSmallChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: `${P.green}20`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  aiSmallChipText: { fontSize: 10, fontFamily: 'Inter_500Medium', color: P.green },

  personalityCard: { borderRadius: 20, padding: 18, borderWidth: 1.5, gap: 10 },
  personalityTop: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  personalityText: { flex: 1, alignItems: 'flex-end' },
  personalityLabel: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  personalityName: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  personalityDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#5a5a6a', textAlign: 'right', lineHeight: 20 },

  card: { backgroundColor: P.white, borderRadius: 20, padding: 18, gap: 12, shadowColor: '#21214510', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  cardTitleRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  cardHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  cardHeaderText: { flex: 1, alignItems: 'flex-end' },
  cardTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },
  riskBadge: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  divider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 2 },

  ratioNum: { fontSize: 32, fontFamily: 'Inter_700Bold' },
  ratioBarBg: { height: 10, borderRadius: 6, backgroundColor: '#f0f0f0', overflow: 'hidden' },
  ratioBarFill: { height: '100%', borderRadius: 6 },
  ratioBreakRow: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  ratioItem: { alignItems: 'center', gap: 4 },
  ratioDot: { width: 8, height: 8, borderRadius: 4 },
  ratioItemLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: P.muted },
  ratioItemVal: { fontSize: 13, fontFamily: 'Inter_700Bold' },

  budgetRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  budgetInfo: { flex: 1, alignItems: 'flex-end', gap: 5 },
  budgetName: { fontSize: 13, fontFamily: 'Inter_500Medium', color: P.navy, textAlign: 'right' },
  budgetBarBg: { width: '100%', height: 6, borderRadius: 4, backgroundColor: '#f0f0f0', overflow: 'hidden' },
  budgetBarFill: { height: '100%', borderRadius: 4 },
  budgetAmounts: { alignItems: 'flex-start', minWidth: 64 },
  budgetSpent: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  budgetAlloc: { fontSize: 10, fontFamily: 'Inter_400Regular', color: P.muted },
  budgetTotalRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, borderTopWidth: 1, borderTopColor: '#f0f0f0', marginTop: 2 },
  budgetTotalLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: P.muted },
  budgetTotalAmt: { fontSize: 13, fontFamily: 'Inter_700Bold', color: P.navy },

  topRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#f0f0f0' },
  topInfo: { flex: 1, alignItems: 'flex-end' },
  topName: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: P.navy },
  topMerchant: { fontSize: 11, fontFamily: 'Inter_400Regular', color: P.muted },
  topAmount: { fontSize: 14, fontFamily: 'Inter_700Bold', color: P.orange },
  rankBadge: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#f0f0f0', alignItems: 'center', justifyContent: 'center' },
  rankBadge1: { backgroundColor: '#fef3e2' },
  rankText: { fontSize: 11, fontFamily: 'Inter_700Bold', color: P.navy },

  catBreakRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  catBreakRight: { flex: 1, gap: 4 },
  catBreakLabelRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  catBreakLabel: { fontSize: 13, fontFamily: 'Inter_500Medium', color: P.navy },
  catBreakAmount: { fontSize: 12, fontFamily: 'Inter_400Regular', color: P.muted },
  catBreakPct: { fontSize: 13, fontFamily: 'Inter_700Bold', color: P.orange, minWidth: 36 },
  catBreakBg: { height: 6, borderRadius: 4, backgroundColor: '#f0f0f0', overflow: 'hidden' },
  catBreakFill: { height: '100%', borderRadius: 4 },

  projectionCard: { backgroundColor: P.navy, alignItems: 'flex-end', gap: 6 },
  projectionAmt: { fontSize: 36, fontFamily: 'Inter_700Bold', color: P.white },
  projectionSub: { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)' },

  recRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 10, paddingRight: 10, borderRightWidth: 3 },
  recText: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular', color: '#3a3a4a', lineHeight: 20, textAlign: 'right' },
});
