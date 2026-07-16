import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Commitment } from '@/context/AppContext';

const CATEGORY_META: Record<
  string,
  { label: string; bg: string; text: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  tabby: { label: 'تابي', bg: '#fff0eb', text: '#d8673d', icon: 'card-outline' },
  tamara: { label: 'تمارا', bg: '#eef7f0', text: '#2d7a47', icon: 'card-outline' },
  subscription: { label: 'اشتراك', bg: '#ede9fe', text: '#6d28d9', icon: 'refresh-outline' },
  loan: { label: 'قرض', bg: '#fee2e2', text: '#dc2626', icon: 'cash-outline' },
  other: { label: 'أخرى', bg: '#f0f0f0', text: '#6b7280', icon: 'ellipsis-horizontal-outline' },
};

interface CommitmentCardProps {
  commitment: Commitment;
  compact?: boolean;
}

export function CommitmentCard({ commitment, compact = false }: CommitmentCardProps) {
  const colors = useColors();
  const meta = CATEGORY_META[commitment.category] ?? CATEGORY_META.other;
  const isSubscription = commitment.totalInstallments === 999;
  const progress = isSubscription ? 1 : commitment.paidInstallments / commitment.totalInstallments;
  const remaining = isSubscription ? null : commitment.totalInstallments - commitment.paidInstallments;
  const today = new Date();
  const daysUntil = commitment.dueDay - today.getDate();

  return (
    <View style={[styles.card, { backgroundColor: colors.card }, compact && styles.compact]}>
      {/* Right side: icon + names */}
      <View style={styles.row}>
        <View style={styles.info}>
          <Text
            style={[styles.name, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {commitment.name}
          </Text>
          <View style={styles.metaRow}>
            <View style={[styles.badge, { backgroundColor: meta.bg }]}>
              <Text style={[styles.badgeText, { color: meta.text }]}>{meta.label}</Text>
            </View>
            {daysUntil >= 0 && daysUntil <= 7 && (
              <View style={[styles.dueBadge, { backgroundColor: '#fff0eb' }]}>
                <Ionicons name="time-outline" size={10} color={colors.primary} />
                <Text style={[styles.dueText, { color: colors.primary }]}>
                  {daysUntil === 0 ? 'اليوم' : `${daysUntil} أيام`}
                </Text>
              </View>
            )}
          </View>
          {!compact && !isSubscription && (
            <View style={styles.progressWrapper}>
              <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${Math.round(progress * 100)}%` as `${number}%`, backgroundColor: meta.text },
                  ]}
                />
              </View>
              <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
                {commitment.paidInstallments} / {commitment.totalInstallments} قسط
              </Text>
            </View>
          )}
        </View>

        {/* Left side: amount */}
        <View style={styles.amountCol}>
          <Text style={[styles.amount, { color: colors.foreground }]}>
            {commitment.amount.toLocaleString('ar-SA')}
          </Text>
          <Text style={[styles.currency, { color: colors.mutedForeground }]}>ر.س/شهر</Text>
          {remaining !== null && (
            <Text style={[styles.remaining, { color: colors.mutedForeground }]}>
              {remaining} قسط
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#212145',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  compact: {
    padding: 12,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  info: {
    flex: 1,
    alignItems: 'flex-end',
  },
  name: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'right',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row-reverse',
    gap: 6,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  dueBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 20,
    gap: 3,
  },
  dueText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  progressWrapper: {
    width: '100%',
    marginTop: 10,
    gap: 4,
    alignItems: 'flex-end',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    textAlign: 'right',
  },
  amountCol: {
    alignItems: 'flex-start',
    marginLeft: 16,
    minWidth: 70,
  },
  amount: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    textAlign: 'left',
  },
  currency: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    textAlign: 'left',
  },
  remaining: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
    textAlign: 'left',
  },
});
