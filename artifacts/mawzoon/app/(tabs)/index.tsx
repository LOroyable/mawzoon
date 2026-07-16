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
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { GLASS_NAV_HEIGHT } from './_layout';

// ─── Extended palette ─────────────────────────────────────────────────────────
const P = {
  lavenderLight: '#C4C3E3',
  lavenderDark:  '#504E76',
  beige:         '#FDF8E2',
  green:         '#A3B565',
  peach:         '#FCDD9D',
  orange:        '#F1642E',
  navy:          '#212145',
  cream:         '#f7f5f0',
};

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userProfile, commitments, budgetCategories, checkInToday } = useApp();

  useEffect(() => {
    if (!userProfile.setupComplete) {
      router.replace('/onboarding');
      return;
    }
    checkInToday();
  }, [userProfile.setupComplete]);

  // ── Derived data ──────────────────────────────────────────────────────────
  const totalBudget       = budgetCategories.reduce((s, c) => s + c.allocated, 0);
  const totalSpent        = budgetCategories.reduce((s, c) => s + c.spent, 0);
  const remaining         = Math.max(totalBudget - totalSpent, 0);
  const spentPct          = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const totalInstallments = commitments.reduce((s, c) => s + c.amount, 0);
  const savings           = Math.round(userProfile.monthlyIncome * 0.1);

  const hour        = new Date().getHours();
  const greeting    = hour < 12 ? 'صباح الخير' : hour < 18 ? 'مساء الخير' : 'مساء النور';
  const displayName = userProfile.name || 'مستخدم';

  const cards = [
    {
      id: 'installments',
      gradient: [P.lavenderDark, '#312f5c'] as [string, string],
      accent:   P.lavenderLight,
      icon:     'card-outline' as const,
      title:    'إجمالي الأقساط',
      value:    totalInstallments.toLocaleString('en-US'),
      sub:      'ريال شهرياً',
    },
    {
      id: 'budget',
      gradient: [P.orange, '#c94e1e'] as [string, string],
      accent:   P.peach,
      icon:     'wallet-outline' as const,
      title:    'الميزانية المتبقية',
      value:    remaining.toLocaleString('en-US'),
      sub:      'ريال متاح',
    },
    {
      id: 'savings',
      gradient: [P.green, '#7a9e4a'] as [string, string],
      accent:   P.beige,
      icon:     'trending-up-outline' as const,
      title:    'المدخرات المقترحة',
      value:    savings.toLocaleString('en-US'),
      sub:      'ريال هذا الشهر',
    },
  ];

  const navPad = insets.bottom + GLASS_NAV_HEIGHT + 24;

  return (
    <View style={[styles.root, { backgroundColor: P.cream }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 20, paddingBottom: navPad },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ────────────────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.bell} activeOpacity={0.7}>
              <Ionicons name="notifications-outline" size={20} color={P.navy} />
            </TouchableOpacity>
            <LinearGradient
              colors={[P.lavenderDark, '#312f5c']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{displayName.charAt(0)}</Text>
            </LinearGradient>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.greetingLabel}>{greeting}،</Text>
            <Text style={styles.greetingName}>{displayName} 👋</Text>
          </View>
        </View>

        {/* ── Income hero pill ──────────────────────────────────────────── */}
        <LinearGradient
          colors={[P.lavenderDark, P.orange]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={styles.heroPill}
        >
          <View style={styles.heroBlobA} />
          <View style={styles.heroBlobB} />

          {/* Streak widget — left side */}
          <View style={styles.heroStreak}>
            <Ionicons name="flame" size={16} color={P.peach} />
            <Text style={styles.heroStreakNum}>{userProfile.streak}</Text>
            <Text style={styles.heroStreakLabel}>يوم متتالي</Text>
          </View>

          {/* Income — right side */}
          <View style={styles.heroContent}>
            <Text style={styles.heroLabel}>دخلك الشهري</Text>
            <View style={styles.heroValueRow}>
              <Text style={styles.heroUnit}>ر.س</Text>
              <Text style={styles.heroValue}>
                {userProfile.monthlyIncome.toLocaleString('en-US')}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Card carousel ─────────────────────────────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardsRow}
          decelerationRate="fast"
          snapToInterval={220}
          snapToAlignment="start"
          style={styles.cardsScroll}
        >
          {cards.map(card => (
            <TouchableOpacity key={card.id} activeOpacity={0.88} style={styles.cardTouch}>
              <LinearGradient
                colors={card.gradient}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.card}
              >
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

        {/* ── Spending progress ─────────────────────────────────────────── */}
        <View style={[styles.progressCard, { backgroundColor: '#ffffff' }]}>
          <View style={styles.progressHeader}>
            <View style={[
              styles.progressBadge,
              {
                backgroundColor: spentPct > 80 ? '#fff0eb' : spentPct > 50 ? '#fdf8e2' : '#edf6e4',
              },
            ]}>
              <Text style={[
                styles.progressBadgeText,
                { color: spentPct > 80 ? P.orange : spentPct > 50 ? '#b08a2e' : P.green },
              ]}>
                {spentPct > 80 ? 'تنبيه' : spentPct > 50 ? 'متوسط' : 'ممتاز'}
              </Text>
            </View>
            <View style={styles.progressHeaderRight}>
              <Text style={styles.progressPct}>{spentPct}%</Text>
              <Text style={styles.progressLabel}>نسبة الإنفاق</Text>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${spentPct}%` as `${number}%`,
                  backgroundColor: spentPct > 80 ? P.orange : spentPct > 50 ? '#f5c842' : P.green,
                },
              ]}
            />
          </View>
          <View style={styles.progressFooter}>
            <Text style={styles.progressFooterAmt}>
              {totalSpent.toLocaleString('en-US')} <Text style={{ color: colors.mutedForeground }}>مُنفق</Text>
            </Text>
            <Text style={styles.progressFooterAmt}>
              {totalBudget.toLocaleString('en-US')} <Text style={{ color: colors.mutedForeground }}>الميزانية</Text>
            </Text>
          </View>
        </View>

        {/* ── Stat tiles ────────────────────────────────────────────────── */}
        <View style={styles.tilesRow}>
          <View style={[styles.tile, { backgroundColor: '#ffffff' }]}>
            <View style={[styles.tileIconBg, { backgroundColor: `${P.lavenderLight}50` }]}>
              <Ionicons name="calendar-outline" size={16} color={P.lavenderDark} />
            </View>
            <Text style={[styles.tileValue, { color: P.navy }]}>
              {commitments.length}
            </Text>
            <Text style={[styles.tileLabel, { color: colors.mutedForeground }]}>التزامات</Text>
          </View>
          <View style={[styles.tile, { backgroundColor: '#ffffff' }]}>
            <View style={[styles.tileIconBg, { backgroundColor: `${P.green}30` }]}>
              <Ionicons name="star-outline" size={16} color={P.green} />
            </View>
            <Text style={[styles.tileValue, { color: P.green }]}>
              {userProfile.totalPoints.toLocaleString('en-US')}
            </Text>
            <Text style={[styles.tileLabel, { color: colors.mutedForeground }]}>النقاط</Text>
          </View>
          <View style={[styles.tile, { backgroundColor: '#ffffff' }]}>
            <View style={[styles.tileIconBg, { backgroundColor: `${P.peach}80` }]}>
              <Ionicons name="flame-outline" size={16} color={P.orange} />
            </View>
            <Text style={[styles.tileValue, { color: P.orange }]}>
              {userProfile.streak}
            </Text>
            <Text style={[styles.tileLabel, { color: colors.mutedForeground }]}>أيام متتالية</Text>
          </View>
        </View>

        {/* ── Budget categories ─────────────────────────────────────────── */}
        {budgetCategories.length > 0 && (
          <View style={[styles.categoriesCard, { backgroundColor: '#ffffff' }]}>
            <View style={styles.catHeader}>
              <View style={[styles.catDot, { backgroundColor: P.lavenderDark }]} />
              <Text style={[styles.sectionTitle, { color: P.navy }]}>تفاصيل الميزانية</Text>
            </View>
            {budgetCategories.map((cat, idx) => {
              const pct = cat.allocated > 0
                ? Math.min((cat.spent / cat.allocated) * 100, 100) : 0;
              const barColor =
                pct >= 95 ? P.orange
                : pct >= 75 ? '#f5c842'
                : P.green;
              return (
                <View key={cat.id}>
                  {idx > 0 && (
                    <View style={[styles.divider, { backgroundColor: `${P.lavenderLight}40` }]} />
                  )}
                  <View style={styles.catRow}>
                    <View style={styles.catAmounts}>
                      <Text style={[styles.catSpent, { color: P.navy }]}>
                        {cat.spent.toLocaleString('en-US')}
                      </Text>
                      <Text style={[styles.catTotal, { color: colors.mutedForeground }]}>
                        /{cat.allocated.toLocaleString('en-US')}
                      </Text>
                    </View>
                    <View style={styles.catInfo}>
                      <Text style={[styles.catName, { color: P.navy }]}>{cat.name}</Text>
                      <View style={[styles.barTrack, { backgroundColor: `${P.lavenderLight}40` }]}>
                        <View
                          style={[
                            styles.barFill,
                            {
                              width: `${Math.round(pct)}%` as `${number}%`,
                              backgroundColor: barColor,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* ── Quick tip banner ─────────────────────────────────────────── */}
        <View style={[styles.tipBanner, { backgroundColor: P.beige }]}>
          <Ionicons name="bulb-outline" size={18} color="#b08a2e" style={{ marginLeft: 10 }} />
          <Text style={styles.tipText}>
            تتبّع التزاماتك شهرياً يساعدك على توفير أكثر وتحقيق أهدافك بشكل أسرع.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 18, gap: 16 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerRight: { alignItems: 'flex-end' },
  bell: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#ffffff',
    alignItems: 'center', justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: '#212145', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6 },
      android: { elevation: 2 },
    }),
  },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#ffffff', fontSize: 16, fontFamily: 'Inter_700Bold' },
  greetingLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#888', textAlign: 'right' },
  greetingName:  { fontSize: 16, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },

  // Hero pill
  heroPill: {
    borderRadius: 24,
    paddingVertical: 22,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroBlobA: {
    position: 'absolute', width: 140, height: 140, borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.08)', right: -30, top: -50,
  },
  heroBlobB: {
    position: 'absolute', width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.06)', left: 40, bottom: -30,
  },
  // Income (right side)
  heroContent: {
    flex: 1,
    alignItems: 'flex-end',
    gap: 6,
  },
  heroLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.7)',
  },
  heroValueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  heroValue: {
    fontSize: 34,
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
    lineHeight: 38,
  },
  heroUnit: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: 'rgba(255,255,255,0.8)',
    paddingBottom: 4,
  },
  // Streak (left side)
  heroStreak: {
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    marginLeft: 16,
  },
  heroStreakNum:   { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#fff' },
  heroStreakLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.75)' },

  // Cards
  cardsScroll: { marginHorizontal: -18 },
  cardsRow: { flexDirection: 'row-reverse', paddingHorizontal: 18, gap: 12 },
  cardTouch: {},
  card: {
    width: 204, height: 148,
    borderRadius: 22, padding: 16,
    justifyContent: 'flex-end', overflow: 'hidden',
  },
  cardIconBg: {
    position: 'absolute', top: 14, right: 14,
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  cardBlob: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    left: -20, top: -30,
  },
  cardTitle: {
    fontSize: 10, fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.75)', textAlign: 'right', marginBottom: 3,
  },
  cardValue: {
    fontSize: 24, fontFamily: 'Inter_700Bold',
    color: '#ffffff', textAlign: 'right',
  },
  cardSub: {
    fontSize: 10, fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.6)', textAlign: 'right', marginTop: 2,
  },

  // Progress card
  progressCard: {
    borderRadius: 20, padding: 18,
    ...Platform.select({
      ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10 },
      android: { elevation: 2 },
    }),
  },
  progressHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 12,
  },
  progressHeaderRight: { alignItems: 'flex-end' },
  progressBadge: {
    paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20,
  },
  progressBadgeText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  progressLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#999', textAlign: 'right' },
  progressPct:   { fontSize: 22, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },
  progressTrack: { height: 10, borderRadius: 8, backgroundColor: `${P.lavenderLight}50`, overflow: 'hidden' },
  progressFill:  { height: '100%', borderRadius: 8 },
  progressFooter: {
    flexDirection: 'row', justifyContent: 'space-between', marginTop: 10,
  },
  progressFooterAmt: {
    fontSize: 12, fontFamily: 'Inter_600SemiBold', color: P.navy,
  },

  // Stat tiles
  tilesRow: { flexDirection: 'row-reverse', gap: 10 },
  tile: {
    flex: 1, borderRadius: 18, padding: 14,
    alignItems: 'center', gap: 6,
    ...Platform.select({
      ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
    }),
  },
  tileIconBg: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tileValue:  { fontSize: 18, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  tileLabel:  { fontSize: 10, fontFamily: 'Inter_400Regular', textAlign: 'center' },

  // Budget categories
  categoriesCard: {
    borderRadius: 20, padding: 18,
    ...Platform.select({
      ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10 },
      android: { elevation: 2 },
    }),
  },
  catHeader:    { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, marginBottom: 14 },
  catDot:       { width: 6, height: 6, borderRadius: 3 },
  sectionTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', textAlign: 'right' },
  divider:      { height: 1, marginVertical: 10 },
  catRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: 12,
  },
  catInfo:    { flex: 1, alignItems: 'flex-end', gap: 6 },
  catName:    { fontSize: 13, fontFamily: 'Inter_500Medium', textAlign: 'right' },
  barTrack:   { width: '100%', height: 6, borderRadius: 4, overflow: 'hidden' },
  barFill:    { height: '100%', borderRadius: 4 },
  catAmounts: { alignItems: 'flex-start', minWidth: 60 },
  catSpent:   { fontSize: 13, fontFamily: 'Inter_700Bold' },
  catTotal:   { fontSize: 11, fontFamily: 'Inter_400Regular' },

  // Tip banner
  tipBanner: {
    borderRadius: 16, padding: 14,
    flexDirection: 'row-reverse', alignItems: 'center', gap: 10,
  },
  tipText: {
    flex: 1, fontSize: 12, fontFamily: 'Inter_400Regular',
    color: '#7a6540', textAlign: 'right', lineHeight: 18,
  },
});
