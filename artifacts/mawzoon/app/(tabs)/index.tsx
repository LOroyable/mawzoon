import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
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

const FILTERS = ['الكل', 'يومي', 'شهري', 'سنوي'];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userProfile, commitments, budgetCategories, checkInToday } = useApp();
  const [activeFilter, setActiveFilter] = useState(0);

  useEffect(() => {
    if (!userProfile.setupComplete) {
      router.replace('/onboarding');
      return;
    }
    checkInToday();
  }, [userProfile.setupComplete]);

  const totalBudget = budgetCategories.reduce((s, c) => s + c.allocated, 0);
  const totalSpent  = budgetCategories.reduce((s, c) => s + c.spent, 0);
  const remaining   = totalBudget - totalSpent;
  const spentPct    = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const totalInstallments = commitments.reduce((s, c) => s + c.amount, 0);
  const paidInstallments  = commitments.reduce((s, c) =>
    s + Math.round((c.paidInstallments / Math.max(c.totalInstallments, 1)) * c.amount), 0);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'صباح الخير!' : hour < 18 ? 'مساء الخير!' : 'مساء النور!';

  const displayName = userProfile.name || 'مستخدم';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 20),
          paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 110),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ── */}
      <View style={styles.header}>
        {/* Avatar + bell (left) */}
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.bell} activeOpacity={0.7}>
            <Ionicons name="notifications-outline" size={20} color={colors.secondary} />
          </TouchableOpacity>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {displayName.charAt(0)}
            </Text>
          </View>
        </View>
        {/* Greeting (right) */}
        <Text style={[styles.greeting, { color: colors.secondary }]}>
          اهلًا، {greeting}
        </Text>
      </View>

      {/* ── Section title ── */}
      <View style={styles.sectionHeader}>
        <TouchableOpacity activeOpacity={0.7}>
          <Feather name="grid" size={20} color={colors.secondary} />
        </TouchableOpacity>
        <Text style={[styles.sectionTitle, { color: colors.secondary }]}>الميزانية</Text>
      </View>

      {/* ── Filter tabs ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        {FILTERS.map((f, i) => (
          <TouchableOpacity
            key={f}
            onPress={() => setActiveFilter(i)}
            style={[
              styles.filterTab,
              i === activeFilter && { backgroundColor: colors.secondary },
            ]}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.filterText,
                { color: i === activeFilter ? '#ffffff' : colors.mutedForeground },
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── Budget Card ── */}
      <LinearGradient
        colors={['#d8673d', '#c45530', '#b84428']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.budgetCard}
      >
        {/* Decorative blob */}
        <View style={styles.blob} />

        <View style={styles.budgetCardInner}>
          <View style={styles.budgetCardTop}>
            <TouchableOpacity style={styles.arrowBtn} activeOpacity={0.7}>
              <Ionicons name="chevron-up" size={16} color={colors.secondary} />
            </TouchableOpacity>
            <Text style={styles.budgetLabel}>current budget</Text>
          </View>
          <Text style={styles.budgetAmount}>
            {remaining > 0 ? remaining.toLocaleString('ar-SA') : '0'} ريال
          </Text>
          <Text style={styles.budgetSub}>اضغط لتفاصيل أكثر</Text>
        </View>
      </LinearGradient>

      {/* ── Progress bar ── */}
      <View style={styles.progressSection}>
        <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
          نسبة الإنفاق
        </Text>
        <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${spentPct}%` as `${number}%`,
                backgroundColor: spentPct > 80 ? '#f5c842' : colors.primary,
              },
            ]}
          />
        </View>
      </View>

      {/* ── Stat tiles ── */}
      <View style={styles.tilesRow}>
        <View style={[styles.tile, { backgroundColor: colors.lavender }]}>
          <Text style={[styles.tileValue, { color: colors.secondary }]}>
            {totalInstallments > 0
              ? `${totalInstallments.toLocaleString('ar-SA')}`
              : '—'}
          </Text>
          <Text style={[styles.tileLabel, { color: colors.mutedForeground }]}>
            إجمالي الأقساط
          </Text>
        </View>
        <View style={[styles.tile, { backgroundColor: colors.lavender }]}>
          <Text style={[styles.tileValue, { color: colors.secondary }]}>
            {spentPct}%
          </Text>
          <Text style={[styles.tileLabel, { color: colors.mutedForeground }]}>
            نسبة الإنفاق
          </Text>
        </View>
        <View style={[styles.tile, { backgroundColor: colors.lavender }]}>
          <Text style={[styles.tileValue, { color: colors.secondary }]}>
            {userProfile.totalPoints}
          </Text>
          <Text style={[styles.tileLabel, { color: colors.mutedForeground }]}>
            النقاط
          </Text>
        </View>
      </View>

      {/* ── Create new ── */}
      <TouchableOpacity
        style={[styles.createBtn, { backgroundColor: colors.secondary }]}
        activeOpacity={0.85}
      >
        <Text style={styles.createBtnText}>+ إضافة التزام جديد</Text>
      </TouchableOpacity>

      {/* ── CTA ── */}
      <TouchableOpacity
        style={[styles.ctaBtn, { backgroundColor: colors.primary }]}
        activeOpacity={0.85}
      >
        <Ionicons name="chevron-forward" size={18} color="#fff" />
        <Text style={styles.ctaBtnText}>ابدأ رحلتك المالية</Text>
      </TouchableOpacity>

      {/* ── Budget categories ── */}
      {budgetCategories.length > 0 && (
        <View style={[styles.categoriesCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.cardTitle, { color: colors.secondary }]}>
            تفاصيل الميزانية
          </Text>
          {budgetCategories.map((cat, idx) => {
            const pct =
              cat.allocated > 0
                ? Math.min((cat.spent / cat.allocated) * 100, 100)
                : 0;
            const barColor =
              pct >= 95 ? colors.destructive
              : pct >= 75 ? '#f59e0b'
              : colors.primary;
            return (
              <View key={cat.id}>
                {idx > 0 && (
                  <View style={[styles.divider, { backgroundColor: colors.muted }]} />
                )}
                <View style={styles.catRow}>
                  <View style={styles.catAmounts}>
                    <Text style={[styles.catSpent, { color: colors.secondary }]}>
                      {cat.spent.toLocaleString('ar-SA')}
                    </Text>
                    <Text style={[styles.catTotal, { color: colors.mutedForeground }]}>
                      /{cat.allocated.toLocaleString('ar-SA')}
                    </Text>
                  </View>
                  <View style={styles.catInfo}>
                    <Text style={[styles.catName, { color: colors.secondary }]}>
                      {cat.name}
                    </Text>
                    <View style={[styles.barTrack, { backgroundColor: colors.muted }]}>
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 18 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bell: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#212145',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  greeting: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'right',
  },

  // Section header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
  },

  // Filters
  filterScroll: { marginBottom: 16 },
  filterRow: {
    flexDirection: 'row-reverse',
    gap: 8,
    paddingRight: 2,
  },
  filterTab: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#e8e6e0',
  },
  filterText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },

  // Budget card
  budgetCard: {
    borderRadius: 20,
    padding: 22,
    marginBottom: 16,
    overflow: 'hidden',
    minHeight: 160,
    justifyContent: 'flex-end',
  },
  blob: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.12)',
    right: -40,
    top: -40,
  },
  budgetCardInner: { gap: 4 },
  budgetCardTop: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  budgetLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Inter_400Regular',
  },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetAmount: {
    fontSize: 34,
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
    textAlign: 'right',
  },
  budgetSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    fontFamily: 'Inter_400Regular',
    textAlign: 'right',
  },

  // Progress
  progressSection: { marginBottom: 18, gap: 8 },
  progressLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', textAlign: 'right' },
  progressTrack: { height: 10, borderRadius: 6, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 6 },

  // Tiles
  tilesRow: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginBottom: 16,
  },
  tile: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  tileValue: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
  },
  tileLabel: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },

  // Buttons
  createBtn: {
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 12,
  },
  createBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  ctaBtn: {
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  ctaBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },

  // Categories card
  categoriesCard: {
    borderRadius: 20,
    padding: 18,
    shadowColor: 'rgba(33,33,69,0.08)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
    gap: 0,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
    marginBottom: 14,
  },
  divider: { height: 1, marginVertical: 10 },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  catInfo: { flex: 1, alignItems: 'flex-end', gap: 5 },
  catName: { fontSize: 13, fontFamily: 'Inter_500Medium', textAlign: 'right' },
  barTrack: { width: '100%', height: 5, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  catAmounts: { alignItems: 'flex-start', minWidth: 60 },
  catSpent: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  catTotal: { fontSize: 11, fontFamily: 'Inter_400Regular' },
});
