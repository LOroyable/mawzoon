import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SeasonalBanner } from '@/components/SeasonalBanner';
import { useApp } from '@/context/AppContext';
import { GLASS_NAV_HEIGHT } from './_layout';

const P = {
  lavL:   '#C4C3E3',
  lavD:   '#504E76',
  beige:  '#FDF8E2',
  green:  '#a3b565',
  peach:  '#FCDD9D',
  orange: '#d8673d',
  navy:   '#212145',
  cream:  '#f7f5f0',
  white:  '#ffffff',
  muted:  '#9a9aaa',
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userProfile, commitments, budgetCategories, checkInToday } = useApp();

  useEffect(() => {
    if (!userProfile.setupComplete) { router.replace('/onboarding'); return; }
    checkInToday();
  }, [userProfile.setupComplete]);

  // ── All live derived from context — rerenders on every context change ──
  const totalBudget       = budgetCategories.reduce((s, c) => s + c.allocated, 0);
  const totalSpent        = budgetCategories.reduce((s, c) => s + c.spent, 0);
  const remaining         = Math.max(totalBudget - totalSpent, 0);
  const spentPct          = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const totalInstallments = commitments.reduce((s, c) => s + c.amount, 0);
  const suggestedSavings  = Math.max(userProfile.monthlyIncome - totalInstallments - totalSpent, 0);
  const instPct           = userProfile.monthlyIncome > 0 ? Math.round((totalInstallments / userProfile.monthlyIncome) * 100) : 0;
  const instColor         = instPct > 50 ? '#e85555' : instPct > 35 ? P.orange : P.green;

  const hour     = new Date().getHours();
  const greeting = hour < 12 ? 'صباح الخير' : hour < 18 ? 'مساء الخير' : 'مساء النور';
  const name     = userProfile.name || 'مستخدم';

  const cards = [
    { id: 'installments', gradient: [P.lavD, '#312f5c'] as [string, string], accent: P.lavL,  icon: 'card-outline' as const,         title: 'إجمالي الأقساط',     value: totalInstallments.toLocaleString('en-US'), sub: `ريال — ${instPct}% من دخلك` },
    { id: 'budget',       gradient: [P.orange, '#c94e1e'] as [string, string], accent: P.peach, icon: 'wallet-outline' as const,        title: 'الميزانية المتبقية', value: remaining.toLocaleString('en-US'),         sub: 'ريال متاح هذا الشهر' },
    { id: 'savings',      gradient: [P.green, '#7a9e4a'] as [string, string],  accent: P.beige, icon: 'trending-up-outline' as const,   title: 'المدخرات المقترحة', value: suggestedSavings.toLocaleString('en-US'),  sub: 'ريال هذا الشهر' },
  ];

  const navPad = insets.bottom + GLASS_NAV_HEIGHT + 24;

  return (
    <View style={[styles.root, { backgroundColor: P.cream }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 20, paddingBottom: navPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.bell} activeOpacity={0.7}>
              <Ionicons name="notifications-outline" size={20} color={P.navy} />
            </TouchableOpacity>
            <LinearGradient colors={[P.lavD, '#312f5c']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.avatar}>
              <Text style={styles.avatarText}>{name.charAt(0)}</Text>
            </LinearGradient>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.greetingLabel}>{greeting}،</Text>
            <Text style={styles.greetingName}>{name}</Text>
          </View>
        </View>

        {/* ── Income hero ─────────────────────────────────────────────── */}
        <LinearGradient colors={[P.lavD, P.orange]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.heroPill}>
          <View style={styles.heroBlobA} />
          <View style={styles.heroBlobB} />
          <View style={styles.heroStreak}>
            <Ionicons name="flame" size={16} color={P.peach} />
            <Text style={styles.heroStreakNum}>{userProfile.streak}</Text>
            <Text style={styles.heroStreakLabel}>يوم متتالي</Text>
          </View>
          <View style={styles.heroContent}>
            <Text style={styles.heroLabel}>دخلك الشهري</Text>
            <View style={styles.heroValueRow}>
              <Text style={styles.heroUnit}>ر.س</Text>
              <Text style={styles.heroValue}>{userProfile.monthlyIncome.toLocaleString('en-US')}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Card carousel ───────────────────────────────────────────── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardsRow} decelerationRate="fast" snapToInterval={216} snapToAlignment="start" style={styles.cardsScroll}>
          {cards.map(card => (
            <TouchableOpacity key={card.id} activeOpacity={0.88} style={styles.cardTouch}>
              <LinearGradient colors={card.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
                <View style={[styles.cardIconBg, { backgroundColor: `${card.accent}30` }]}>
                  <Ionicons name={card.icon} size={18} color={card.accent} />
                </View>
                <View style={[styles.cardBlob, { backgroundColor: `${card.accent}18` }]} />
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardValue}>{card.value}</Text>
                <Text style={styles.cardSub}>{card.sub}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Spending progress ───────────────────────────────────────── */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <View style={[styles.progressBadge, { backgroundColor: spentPct > 80 ? '#fff0eb' : spentPct > 50 ? '#fdf8e2' : '#edf6e4' }]}>
              <Text style={[styles.progressBadgeText, { color: spentPct > 80 ? P.orange : spentPct > 50 ? '#b08a2e' : P.green }]}>
                {spentPct > 80 ? 'تنبيه' : spentPct > 50 ? 'متوسط' : 'ممتاز'}
              </Text>
            </View>
            <View style={styles.progressHeaderRight}>
              <Text style={styles.progressPct}>{spentPct}%</Text>
              <Text style={styles.progressLabel}>نسبة الإنفاق</Text>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${spentPct}%` as `${number}%`, backgroundColor: spentPct > 80 ? P.orange : spentPct > 50 ? '#f5c842' : P.green }]} />
          </View>
          <View style={styles.progressFooter}>
            <Text style={styles.progressFooterAmt}>{totalSpent.toLocaleString('en-US')} <Text style={styles.progressMuted}>مُنفق</Text></Text>
            <Text style={styles.progressFooterAmt}>{totalBudget.toLocaleString('en-US')} <Text style={styles.progressMuted}>الميزانية</Text></Text>
          </View>
        </View>

        {/* ── Stat tiles ──────────────────────────────────────────────── */}
        <View style={styles.tilesRow}>
          <View style={styles.tile}>
            <View style={[styles.tileIconBg, { backgroundColor: `${P.lavL}50` }]}>
              <Ionicons name="calendar-outline" size={16} color={P.lavD} />
            </View>
            <Text style={[styles.tileValue, { color: P.navy }]}>{commitments.length}</Text>
            <Text style={styles.tileLabel}>التزامات</Text>
          </View>
          <View style={styles.tile}>
            <View style={[styles.tileIconBg, { backgroundColor: `${P.green}30` }]}>
              <Ionicons name="star-outline" size={16} color={P.green} />
            </View>
            <Text style={[styles.tileValue, { color: P.green }]}>{userProfile.totalPoints.toLocaleString('en-US')}</Text>
            <Text style={styles.tileLabel}>النقاط</Text>
          </View>
          <View style={styles.tile}>
            <View style={[styles.tileIconBg, { backgroundColor: `${P.peach}80` }]}>
              <Ionicons name="flame-outline" size={16} color={P.orange} />
            </View>
            <Text style={[styles.tileValue, { color: P.orange }]}>{userProfile.streak}</Text>
            <Text style={styles.tileLabel}>أيام متتالية</Text>
          </View>
        </View>

        {/* ── Seasonal banner ──────────────────────────────────────────── */}
        <SeasonalBanner />

        {/* ── AI Advisor widget ────────────────────────────────────────── */}
        <TouchableOpacity onPress={() => router.push('/(tabs)/advisor' as any)} activeOpacity={0.88}>
          <LinearGradient colors={[P.navy, '#312f5c']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.advisorWidget}>
            <View style={styles.advisorLeft}>
              <Ionicons name="arrow-back" size={18} color="rgba(255,255,255,0.35)" />
            </View>
            <View style={styles.advisorContent}>
              <Text style={styles.advisorTitle}>المستشار المالي</Text>
              <Text style={styles.advisorSub}>اسألني عن ميزانيتك أو خطة ادخارك</Text>
            </View>
            <View style={styles.advisorAvatar}>
              <Text style={styles.advisorAvatarText}>م</Text>
              <View style={styles.advisorOnline} />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* ── AI Budget categories ─────────────────────────────────────── */}
        {budgetCategories.length > 0 && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionCardHeader}>
              <View style={styles.aiChip}>
                <View style={styles.aiDot} />
                <Text style={styles.aiChipText}>مُحلَّل تلقائياً بالذكاء الاصطناعي</Text>
              </View>
              <Text style={styles.sectionTitle}>ميزانيتك الذكية</Text>
            </View>
            {budgetCategories.map((cat, idx) => {
              const p = cat.allocated > 0 ? Math.min((cat.spent / cat.allocated) * 100, 100) : 0;
              const barColor = p >= 90 ? P.orange : p >= 70 ? '#f5c842' : P.green;
              return (
                <View key={cat.id}>
                  {idx > 0 && <View style={styles.divider} />}
                  <View style={styles.catRow}>
                    <View style={styles.catAmounts}>
                      <Text style={[styles.catSpent, { color: barColor }]}>{cat.spent.toLocaleString('en-US')}</Text>
                      <Text style={styles.catTotal}>/{cat.allocated.toLocaleString('en-US')}</Text>
                    </View>
                    <View style={styles.catInfo}>
                      <Text style={styles.catName}>{cat.name}</Text>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { width: `${Math.round(p)}%` as `${number}%`, backgroundColor: barColor }]} />
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
            <View style={styles.catSummary}>
              <Text style={styles.catSummaryRight}>{totalSpent.toLocaleString('en-US')} / {totalBudget.toLocaleString('en-US')} ر</Text>
              <Text style={styles.catSummaryLabel}>إجمالي الإنفاق</Text>
            </View>
          </View>
        )}

        {/* ── Auto-detected commitments ────────────────────────────────── */}
        {commitments.length > 0 && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionCardHeader}>
              <View style={[styles.aiChip, { backgroundColor: `${P.lavD}18` }]}>
                <View style={[styles.aiDot, { backgroundColor: P.lavD }]} />
                <Text style={[styles.aiChipText, { color: P.lavD }]}>اُكتشفت تلقائياً</Text>
              </View>
              <Text style={styles.sectionTitle}>التزاماتك الشهرية</Text>
            </View>
            {commitments.slice(0, 5).map((c, i) => (
              <View key={c.id}>
                {i > 0 && <View style={styles.divider} />}
                <View style={styles.commitRow}>
                  <Text style={styles.commitAmount}>{c.amount.toLocaleString('en-US')} ر</Text>
                  <View style={styles.commitInfo}>
                    <Text style={styles.commitName}>{c.name}</Text>
                    <Text style={styles.commitMerchant}>{c.merchant}</Text>
                  </View>
                </View>
              </View>
            ))}
            {commitments.length > 5 && (
              <TouchableOpacity
                style={styles.showMoreBtn}
                onPress={() => router.replace('/(tabs)/commitments' as any)}
                activeOpacity={0.75}
              >
                <Ionicons name="arrow-back" size={13} color={P.lavD} />
                <Text style={styles.showMoreText}>عرض الكل ({commitments.length})</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 18, gap: 14 },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerRight: { alignItems: 'flex-end' },
  bell: { width: 40, height: 40, borderRadius: 20, backgroundColor: P.white, alignItems: 'center', justifyContent: 'center', ...Platform.select({ ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6 }, android: { elevation: 2 } }) },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: P.white, fontSize: 16, fontFamily: 'Inter_700Bold' },
  greetingLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', color: P.muted, textAlign: 'right' },
  greetingName:  { fontSize: 16, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },

  heroPill: { borderRadius: 24, paddingVertical: 22, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', overflow: 'hidden' },
  heroBlobA: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.08)', right: -30, top: -50 },
  heroBlobB: { position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.06)', left: 40, bottom: -30 },
  heroContent: { flex: 1, alignItems: 'flex-end', gap: 6 },
  heroLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)' },
  heroValueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  heroValue: { fontSize: 34, fontFamily: 'Inter_700Bold', color: P.white, lineHeight: 38 },
  heroUnit: { fontSize: 15, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.8)', paddingBottom: 4 },
  heroStreak: { alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 18, marginLeft: 16 },
  heroStreakNum:   { fontSize: 22, fontFamily: 'Inter_700Bold', color: P.white },
  heroStreakLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.75)' },

  cardsScroll: { marginHorizontal: -18 },
  cardsRow: { flexDirection: 'row-reverse', paddingHorizontal: 18, gap: 12 },
  cardTouch: {},
  card: { width: 204, height: 148, borderRadius: 22, padding: 16, justifyContent: 'flex-end', overflow: 'hidden' },
  cardIconBg: { position: 'absolute', top: 14, right: 14, width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardBlob: { position: 'absolute', width: 100, height: 100, borderRadius: 50, left: -20, top: -30 },
  cardTitle: { fontSize: 10, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.75)', textAlign: 'right', marginBottom: 3 },
  cardValue: { fontSize: 24, fontFamily: 'Inter_700Bold', color: P.white, textAlign: 'right' },
  cardSub: { fontSize: 9, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)', textAlign: 'right', marginTop: 2 },

  progressCard: { borderRadius: 20, padding: 18, backgroundColor: P.white, ...Platform.select({ ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10 }, android: { elevation: 2 } }) },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  progressHeaderRight: { alignItems: 'flex-end' },
  progressBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  progressBadgeText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  progressLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: P.muted, textAlign: 'right' },
  progressPct:   { fontSize: 22, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },
  progressTrack: { height: 10, borderRadius: 8, backgroundColor: `${P.lavL}50`, overflow: 'hidden' },
  progressFill:  { height: '100%', borderRadius: 8 },
  progressFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  progressFooterAmt: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: P.navy },
  progressMuted: { fontFamily: 'Inter_400Regular', color: P.muted },

  tilesRow: { flexDirection: 'row-reverse', gap: 10 },
  tile: { flex: 1, borderRadius: 18, padding: 14, backgroundColor: P.white, alignItems: 'center', gap: 6, ...Platform.select({ ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 }, android: { elevation: 2 } }) },
  tileIconBg: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tileValue:  { fontSize: 18, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  tileLabel:  { fontSize: 10, fontFamily: 'Inter_400Regular', color: P.muted, textAlign: 'center' },

  advisorWidget: { borderRadius: 20, paddingVertical: 18, paddingHorizontal: 18, flexDirection: 'row-reverse', alignItems: 'center', gap: 12, overflow: 'hidden' },
  advisorAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: P.lavD, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  advisorAvatarText: { fontSize: 18, fontFamily: 'Inter_700Bold', color: P.white },
  advisorOnline: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#4caf50', bottom: 1, left: 1, borderWidth: 2, borderColor: P.navy },
  advisorContent: { flex: 1, alignItems: 'flex-end' },
  advisorTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: P.white, textAlign: 'right' },
  advisorSub:   { fontSize: 11, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)', textAlign: 'right', marginTop: 2 },
  advisorLeft:  {},

  aiChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: `${P.green}20`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  aiChipText: { fontSize: 10, fontFamily: 'Inter_500Medium', color: P.green },
  aiDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: P.green },

  sectionCard: { borderRadius: 20, padding: 18, backgroundColor: P.white, gap: 2, ...Platform.select({ ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10 }, android: { elevation: 2 } }) },
  sectionCardHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },
  divider: { height: 1, backgroundColor: `${P.lavL}30`, marginVertical: 8 },
  catRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  catInfo: { flex: 1, alignItems: 'flex-end', gap: 5 },
  catName: { fontSize: 13, fontFamily: 'Inter_500Medium', color: P.navy, textAlign: 'right' },
  barTrack: { width: '100%', height: 5, borderRadius: 4, backgroundColor: `${P.lavL}40`, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  catAmounts: { alignItems: 'flex-start', minWidth: 60 },
  catSpent: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  catTotal: { fontSize: 10, fontFamily: 'Inter_400Regular', color: P.muted },
  catSummary: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, marginTop: 4, borderTopWidth: 1, borderTopColor: `${P.lavL}30` },
  catSummaryLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: P.muted },
  catSummaryRight: { fontSize: 13, fontFamily: 'Inter_700Bold', color: P.navy },

  commitRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  commitInfo: { flex: 1, alignItems: 'flex-end' },
  commitName: { fontSize: 13, fontFamily: 'Inter_500Medium', color: P.navy, textAlign: 'right' },
  commitMerchant: { fontSize: 11, fontFamily: 'Inter_400Regular', color: P.muted, textAlign: 'right' },
  commitAmount: { fontSize: 13, fontFamily: 'Inter_700Bold', color: P.orange },
  showMoreBtn: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 4, paddingTop: 10, marginTop: 4, borderTopWidth: 1, borderTopColor: `${P.lavL}30` },
  showMoreText: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: P.lavD },
});
