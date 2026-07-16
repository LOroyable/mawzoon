import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

/**
 * Hardcoded seasonal alert for Eid season preparation.
 * In production this would be driven by real calendar logic + AI planning.
 */
export function SeasonalBanner() {
  const colors = useColors();

  return (
    <View style={[styles.banner, { backgroundColor: colors.secondary }]}>
      <View style={styles.row}>
        <View style={styles.textContent}>
          <Text style={[styles.title, { color: colors.secondaryForeground }]}>
            استعد لموسم العيد
          </Text>
          <Text style={[styles.subtitle, { color: `${colors.secondaryForeground}99` }]}>
            موزون يقترح توفير 500 ر.س شهريًا للوصول لميزانية العيد
          </Text>
        </View>
        <View style={[styles.iconWrapper, { backgroundColor: `${colors.primary}30` }]}>
          <Ionicons name="calendar-outline" size={24} color={colors.primary} />
        </View>
      </View>

      {/* Progress bar toward seasonal goal */}
      <View style={styles.progressSection}>
        <View style={[styles.progressTrack, { backgroundColor: `${colors.primaryForeground}20` }]}>
          <View style={[styles.progressFill, { backgroundColor: colors.primary, width: '40%' }]} />
        </View>
        <View style={styles.progressLabels}>
          <Text style={[styles.progressPct, { color: colors.primary }]}>40%</Text>
          <Text style={[styles.progressTarget, { color: `${colors.secondaryForeground}80` }]}>
            2,000 / 5,000 ر.س
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  textContent: {
    flex: 1,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'right',
    lineHeight: 18,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 14,
  },
  progressSection: {
    gap: 6,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressLabels: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressPct: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  progressTarget: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
});
