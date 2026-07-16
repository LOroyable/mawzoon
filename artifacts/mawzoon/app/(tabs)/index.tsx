import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BudgetRing } from '@/components/BudgetRing';
import { CommitmentCard } from '@/components/CommitmentCard';
import { SeasonalBanner } from '@/components/SeasonalBanner';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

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

  const totalBudget = budgetCategories.reduce((s, c) => s + c.allocated, 0);
  const totalSpent = budgetCategories.reduce((s, c) => s + c.spent, 0);
  const spentPercentage = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const today = new Date();
  const upcoming = commitments
    .filter(c => {
      const days = c.dueDay - today.getDate();
      return days >= 0 && days <= 7;
    })
    .sort((a, b) => a.dueDay - b.dueDay)
    .slice(0, 4);

  const completedTasks = 0; // shown on tasks tab

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 16),
          paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 100),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.greetingCol}>
          <Text style={[styles.greetingSmall, { color: colors.mutedForeground }]}>مرحبًا بعودتك</Text>
          <Text style={[styles.greetingName, { color: colors.foreground }]}>{userProfile.name}</Text>
        </View>
        <View style={styles.badges}>
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <Ionicons name="flame" size={13} color={colors.primary} />
            <Text style={[styles.badgeText, { color: colors.primary }]}>{userProfile.streak}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
            <Ionicons name="star" size={12} color="#f59e0b" />
            <Text style={[styles.badgeText, { color: colors.secondaryForeground }]}>
              {userProfile.totalPoints}
            </Text>
          </View>
        </View>
      </View>

      {/* ── Budget Ring Card ── */}
      <View style={[styles.ringCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>ميزانية الشهر</Text>
        <View style={styles.ringWrapper}>
          <BudgetRing percentage={spentPercentage} spent={totalSpent} total={totalBudget} />
        </View>
        <View style={styles.ringStats}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {(totalBudget - totalSpent).toLocaleString('ar-SA')}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>ريال متبقي</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {totalSpent.toLocaleString('ar-SA')}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>أُنفق</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {totalBudget.toLocaleString('ar-SA')}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>الميزانية</Text>
          </View>
        </View>
      </View>

      {/* ── Seasonal Banner ── */}
      <SeasonalBanner />

      {/* ── Upcoming Payments ── */}
      {upcoming.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            مدفوعات هذا الأسبوع
          </Text>
          {upcoming.map(c => (
            <CommitmentCard key={c.id} commitment={c} compact />
          ))}
        </View>
      )}

      {/* ── Budget Categories ── */}
      {budgetCategories.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>تفاصيل الميزانية</Text>
          <View style={[styles.categoriesCard, { backgroundColor: colors.card }]}>
            {budgetCategories.map((cat, idx) => {
              const pct = cat.allocated > 0
                ? Math.min((cat.spent / cat.allocated) * 100, 100)
                : 0;
              const barColor =
                pct >= 95 ? colors.destructive : pct >= 75 ? '#f59e0b' : colors.primary;
              return (
                <View key={cat.id}>
                  {idx > 0 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
                  <View style={styles.catRow}>
                    <View style={styles.catInfo}>
                      <Text style={[styles.catName, { color: colors.foreground }]}>{cat.name}</Text>
                      <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${Math.round(pct)}%` as `${number}%`, backgroundColor: barColor },
                          ]}
                        />
                      </View>
                    </View>
                    <View style={styles.catAmounts}>
                      <Text style={[styles.catSpent, { color: colors.foreground }]}>
                        {cat.spent.toLocaleString('ar-SA')}
                      </Text>
                      <Text style={[styles.catTotal, { color: colors.mutedForeground }]}>
                        / {cat.allocated.toLocaleString('ar-SA')}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16 },

  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greetingCol: { alignItems: 'flex-end' },
  greetingSmall: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  greetingName: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  badges: { flexDirection: 'row-reverse', gap: 8 },
  badge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeText: { fontSize: 13, fontFamily: 'Inter_700Bold' },

  ringCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#212145',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginBottom: 16,
    alignSelf: 'flex-end',
  },
  ringWrapper: { marginBottom: 20 },
  ringStats: {
    flexDirection: 'row-reverse',
    width: '100%',
    justifyContent: 'space-around',
  },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', marginTop: 2 },
  statDivider: { width: 1, height: 32, alignSelf: 'center' },

  section: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
    marginBottom: 12,
  },

  categoriesCard: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#212145',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  divider: { height: 1, marginVertical: 12 },
  catRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catInfo: { flex: 1, alignItems: 'flex-end', gap: 6 },
  catName: { fontSize: 13, fontFamily: 'Inter_500Medium', textAlign: 'right' },
  progressTrack: {
    width: '100%',
    height: 5,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4 },
  catAmounts: { alignItems: 'flex-start', marginLeft: 16 },
  catSpent: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  catTotal: { fontSize: 11, fontFamily: 'Inter_400Regular' },
});
