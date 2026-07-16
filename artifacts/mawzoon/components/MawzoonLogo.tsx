import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

interface Props {
  size?: 'sm' | 'md' | 'lg';
}

export function MawzoonLogo({ size = 'md' }: Props) {
  const scale = size === 'sm' ? 0.7 : size === 'lg' ? 1.4 : 1;
  const iconSize = Math.round(28 * scale);
  const textSize = Math.round(22 * scale);
  const underlineW = Math.round(130 * scale);
  const underlineH = Math.round(2.5 * scale);

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        {/* Target/meter icon */}
        <Svg width={iconSize} height={iconSize} viewBox="0 0 28 28" style={{ marginLeft: 6 }}>
          <Circle cx="14" cy="14" r="12" stroke="#212145" strokeWidth="1.8" fill="none" />
          <Circle cx="14" cy="14" r="5"  stroke="#212145" strokeWidth="1.8" fill="none" />
          <Circle cx="14" cy="14" r="1.5" fill="#212145" />
          {/* tick marks */}
          <Line x1="14" y1="2"  x2="14" y2="5"  stroke="#212145" strokeWidth="1.5" />
          <Line x1="14" y1="23" x2="14" y2="26" stroke="#212145" strokeWidth="1.5" />
          <Line x1="2"  y1="14" x2="5"  y2="14" stroke="#212145" strokeWidth="1.5" />
          <Line x1="23" y1="14" x2="26" y2="14" stroke="#212145" strokeWidth="1.5" />
        </Svg>
        <Text style={[styles.text, { fontSize: textSize }]}>موزون</Text>
      </View>
      <View style={[styles.underline, { width: underlineW, height: underlineH }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'flex-start' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  text: {
    fontFamily: 'Inter_700Bold',
    color: '#212145',
    letterSpacing: 0.5,
  },
  underline: {
    backgroundColor: '#d8673d',
    borderRadius: 2,
    marginTop: 4,
    marginRight: 2,
  },
});
