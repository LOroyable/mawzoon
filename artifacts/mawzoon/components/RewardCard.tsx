import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Reward } from '@/context/AppContext';

interface RewardCardProps {
  reward: Reward;
  userPoints: number;
  onClaim: (id: string) => void;
}

export function RewardCard({ reward, userPoints, onClaim }: RewardCardProps) {
  const colors = useColors();
  const canClaim = !reward.claimed && userPoints >= reward.pointsRequired;
  const locked = !reward.claimed && userPoints < reward.pointsRequired;
  const needed = reward.pointsRequired - userPoints;

  const handleClaim = () => {
    if (!canClaim) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onClaim(reward.id);
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: reward.claimed ? colors.border : canClaim ? `${colors.primary}40` : colors.border,
          borderWidth: canClaim ? 1.5 : 1,
          opacity: reward.claimed ? 0.55 : 1,
        },
      ]}
    >
      {/* Header row */}
      <View style={styles.header}>
        <View style={[styles.partnerBadge, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.partnerText, { color: colors.secondaryForeground }]}>
            {reward.partnerName}
          </Text>
        </View>

        <View style={[styles.categoryBadge, { backgroundColor: colors.muted }]}>
          <Text style={[styles.categoryText, { color: colors.mutedForeground }]}>
            {reward.category}
          </Text>
        </View>
      </View>

      {/* Description */}
      <Text style={[styles.description, { color: colors.foreground }]}>
        {reward.description}
      </Text>

      {/* Footer row */}
      <View style={styles.footer}>
        {/* Points cost */}
        <View style={styles.pointsRow}>
          <Ionicons
            name="star"
            size={14}
            color={locked ? colors.mutedForeground : colors.primary}
          />
          <Text
            style={[
              styles.points,
              { color: locked ? colors.mutedForeground : colors.primary },
            ]}
          >
            {reward.pointsRequired.toLocaleString('ar-SA')} نقطة
          </Text>
        </View>

        {/* Action */}
        {reward.claimed ? (
          <View style={[styles.claimedBadge, { backgroundColor: '#eef7f0' }]}>
            <Ionicons name="checkmark-circle" size={14} color="#2d7a47" />
            <Text style={[styles.claimedText, { color: '#2d7a47' }]}>تم الاستبدال</Text>
          </View>
        ) : locked ? (
          <View style={[styles.lockedBadge, { backgroundColor: colors.muted }]}>
            <Ionicons name="lock-closed-outline" size={12} color={colors.mutedForeground} />
            <Text style={[styles.lockedText, { color: colors.mutedForeground }]}>
              تحتاج {needed} نقطة
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleClaim}
            style={[styles.claimBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.claimText, { color: colors.primaryForeground }]}>استبدل</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#212145',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  partnerBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  partnerText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  description: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'right',
    marginBottom: 14,
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pointsRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  points: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  claimedBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  claimedText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  lockedBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  lockedText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  claimBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  claimText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
});
