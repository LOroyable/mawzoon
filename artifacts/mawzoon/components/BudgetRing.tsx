import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useColors } from '@/hooks/useColors';

interface BudgetRingProps {
  percentage: number;
  spent: number;
  total: number;
}

export function BudgetRing({ percentage, spent, total }: BudgetRingProps) {
  const colors = useColors();
  const size = 200;
  const strokeWidth = 20;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safePercent = Math.min(Math.max(percentage, 0), 100);
  const strokeDashoffset = circumference - (circumference * safePercent) / 100;

  const ringColor =
    safePercent >= 95
      ? colors.destructive
      : safePercent >= 75
        ? '#f59e0b'
        : colors.primary;

  const remaining = total - spent;

  return (
    <View style={styles.wrapper}>
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={styles.svg}
      >
        {/* Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.muted}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90, ${size / 2}, ${size / 2})`}
        />
      </Svg>
      {/* Center label */}
      <View style={styles.center} pointerEvents="none">
        <Text style={[styles.pct, { color: ringColor }]}>{safePercent}%</Text>
        <Text style={[styles.spentLabel, { color: colors.mutedForeground }]}>أُنفق</Text>
        <Text style={[styles.remaining, { color: colors.foreground }]}>
          {remaining.toLocaleString('ar-SA')} ر.س
        </Text>
        <Text style={[styles.remainLabel, { color: colors.mutedForeground }]}>متبقي</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 200,
    height: 200,
  },
  svg: {
    position: 'absolute',
  },
  center: {
    alignItems: 'center',
  },
  pct: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
  },
  spentLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: -2,
  },
  remaining: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 6,
  },
  remainLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
});
