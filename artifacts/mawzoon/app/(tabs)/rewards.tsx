import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RewardCard } from '@/components/RewardCard';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

export default function RewardsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rewards, userProfile, claimReward } = useApp();

  const available = rewards.filter(r => !r.claimed && userProfile.totalPoints >= r.pointsRequired);
  const locked = rewards.filter(r => !r.claimed && userProfile.totalPoints < r.pointsRequired);
  const claimed = rewards.filter(r => r.claimed);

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
      {/* Page heading */}
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>مكافآتي</Text>

      {/* Points balance card */}
      <View style={[styles.balanceCard, { backgroundColor: colors.secondary }]}>
        <View style={styles.balanceContent}>
          <View>
            <Text style={[styles.balanceLabel, { color: `${colors.secondaryForeground}80` }]}>
              رصيد نقاطك
            </Text>
            <View style={styles.balanceRow}>
              <Ionicons name="star" size={28} color={colors.primary} />
              <Text style={[styles.balanceAmount, { color: colors.secondaryForeground }]}>
                {userProfile.totalPoints.toLocaleString('ar-SA')}
              </Text>
            </View>
            <Text style={[styles.balanceSubtitle, { color: `${colors.secondaryForeground}70` }]}>
              أكمل مهامك اليومية لكسب المزيد
            </Text>
          </View>
          <View style={[styles.trophyCircle, { backgroundColor: `${colors.primary}25` }]}>
            <Ionicons name="trophy" size={32} color={colors.primary} />
          </View>
        </View>

        {/* Progress to next reward */}
        {locked.length > 0 && (
          <View style={styles.nextRewardSection}>
            <Text style={[styles.nextRewardLabel, { color: `${colors.secondaryForeground}80` }]}>
              المكافأة التالية: {locked.sort((a, b) => a.pointsRequired - b.pointsRequired)[0]?.pointsRequired} نقطة
            </Text>
            <View style={[styles.nextProgressTrack, { backgroundColor: `${colors.primaryForeground}20` }]}>
              <View
                style={[
                  styles.nextProgressFill,
                  {
                    backgroundColor: colors.primary,
                    width: `${Math.min(
                      (userProfile.totalPoints /
                        (locked.sort((a, b) => a.pointsRequired - b.pointsRequired)[0]?.pointsRequired || 1)) *
                        100,
                      100,
                    )}%` as `${number}%`,
                  },
                ]}
              />
            </View>
          </View>
        )}
      </View>

      {/* Available rewards */}
      {available.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionDot, { backgroundColor: '#10b981' }]} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              متاح للاستبدال
            </Text>
          </View>
          {available.map(r => (
            <RewardCard key={r.id} reward={r} userPoints={userProfile.totalPoints} onClaim={claimReward} />
          ))}
        </View>
      )}

      {/* Locked rewards */}
      {locked.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionDot, { backgroundColor: colors.mutedForeground }]} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              مكافآت قادمة
            </Text>
          </View>
          {locked
            .sort((a, b) => a.pointsRequired - b.pointsRequired)
            .map(r => (
              <RewardCard key={r.id} reward={r} userPoints={userProfile.totalPoints} onClaim={claimReward} />
            ))}
        </View>
      )}

      {/* Claimed rewards */}
      {claimed.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionDot, { backgroundColor: colors.border }]} />
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              مكافآت مستبدلة
            </Text>
          </View>
          {claimed.map(r => (
            <RewardCard key={r.id} reward={r} userPoints={userProfile.totalPoints} onClaim={claimReward} />
          ))}
        </View>
      )}

      {rewards.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="gift-outline" size={48} color={colors.mutedForeground} />
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            لا توجد مكافآت متاحة حاليًا
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16 },

  pageTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
    marginBottom: 16,
  },

  balanceCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    gap: 16,
  },
  balanceContent: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', textAlign: 'right' },
  balanceRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginVertical: 4,
  },
  balanceAmount: { fontSize: 38, fontFamily: 'Inter_700Bold' },
  balanceSubtitle: { fontSize: 11, fontFamily: 'Inter_400Regular', textAlign: 'right' },
  trophyCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextRewardSection: { gap: 8 },
  nextRewardLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', textAlign: 'right' },
  nextProgressTrack: { height: 6, borderRadius: 6, overflow: 'hidden', width: '100%' },
  nextProgressFill: { height: '100%', borderRadius: 6 },

  section: { marginBottom: 8 },
  sectionHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionDot: { width: 8, height: 8, borderRadius: 4 },
  sectionTitle: { fontSize: 16, fontFamily: 'Inter_700Bold' },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: { fontSize: 15, fontFamily: 'Inter_400Regular' },
});
