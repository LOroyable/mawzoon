import { BlurView } from 'expo-blur';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { Slot, useRouter, useSegments } from 'expo-router';
import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const GLASS_NAV_HEIGHT = 56;

export const TABS = [
  { name: 'index',       label: 'الرئيسية'   },
  { name: 'commitments', label: 'الالتزامات' },
  { name: 'advisor',     label: 'المستشار'   },
  { name: 'analysis',    label: 'التحليل'    },
  { name: 'tasks',       label: 'النقاط'     },
  { name: 'rewards',     label: 'المكافآت'   },
];

// Only on real iOS 26+ device — never web/Android
function NativeTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: 'house', selected: 'house.fill' }} />
        <Label>الرئيسية</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="commitments">
        <Icon sf={{ default: 'list.bullet.rectangle', selected: 'list.bullet.rectangle.fill' }} />
        <Label>الالتزامات</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="advisor">
        <Icon sf={{ default: 'bubble.left.and.text.bubble.right', selected: 'bubble.left.and.text.bubble.right.fill' }} />
        <Label>المستشار</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="analysis">
        <Icon sf={{ default: 'chart.bar.xaxis', selected: 'chart.bar.xaxis.ascending.badge.clock' }} />
        <Label>التحليل</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="tasks">
        <Icon sf={{ default: 'star.circle', selected: 'star.circle.fill' }} />
        <Label>النقاط</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="rewards">
        <Icon sf={{ default: 'gift', selected: 'gift.fill' }} />
        <Label>المكافآت</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function GlassNavLayout() {
  const insets    = useSafeAreaInsets();
  const router    = useRouter();
  const segments  = useSegments();
  const activeTab = (segments[1] as string | undefined) ?? 'index';
  const isIOS     = Platform.OS === 'ios';

  const navBottomPad = insets.bottom + 6;
  const navTotalH    = GLASS_NAV_HEIGHT + navBottomPad;

  return (
    <View style={styles.root}>
      <Slot />

      {/* All 6 tabs always visible — each takes equal flex width */}
      <BlurView
        intensity={isIOS ? 72 : 55}
        tint="light"
        style={[styles.glass, { paddingBottom: navBottomPad, height: navTotalH }]}
        experimentalBlurMethod={isIOS ? 'dimezisBlurView' : undefined}
      >
        <View style={styles.navRow}>
          {TABS.map(tab => {
            const isActive = activeTab === tab.name;
            return (
              <TouchableOpacity
                key={tab.name}
                onPress={() =>
                  router.replace(
                    tab.name === 'index' ? '/(tabs)' : (`/(tabs)/${tab.name}` as any),
                  )
                }
                activeOpacity={0.75}
                style={styles.navItem}
              >
                <View style={[styles.pill, isActive && styles.pillActive]}>
                  <Text style={[styles.navLabel, isActive && styles.navLabelActive]} numberOfLines={1}>
                    {tab.label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}

export default function TabLayout() {
  if (Platform.OS === 'ios' && isLiquidGlassAvailable()) return <NativeTabLayout />;
  return <GlassNavLayout />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f7f5f0' },

  glass: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.6)',
    shadowColor: '#212145',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 20,
    overflow: 'hidden',
  },

  navRow: {
    flex: 1,
    flexDirection: 'row-reverse',   // RTL: الرئيسية on the right
    alignItems: 'center',
    paddingHorizontal: 4,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pill: {
    paddingHorizontal: 4,
    paddingVertical: 6,
    borderRadius: 14,
    alignItems: 'center',
    width: '100%',
  },
  pillActive: { backgroundColor: '#212145' },

  navLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: '#6a6a7a',
    textAlign: 'center',
  },
  navLabelActive: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
  },
});
