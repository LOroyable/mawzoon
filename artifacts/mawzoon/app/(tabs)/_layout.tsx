import { BlurView } from 'expo-blur';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { Slot, useRouter, useSegments } from 'expo-router';
import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ── Shared nav height consumed by every tab screen ────────────────────────
export const GLASS_NAV_HEIGHT = 60;

// ── Tab config ────────────────────────────────────────────────────────────
export const TABS = [
  { name: 'index',       label: 'الرئيسية',   sf: 'house'                              },
  { name: 'commitments', label: 'الالتزامات', sf: 'list.bullet.rectangle'              },
  { name: 'advisor',     label: 'المستشار',   sf: 'bubble.left.and.text.bubble.right'  },
  { name: 'analysis',    label: 'التحليل',    sf: 'chart.bar.xaxis'                    },
  { name: 'tasks',       label: 'النقاط',     sf: 'star.circle'                        },
  { name: 'rewards',     label: 'المكافآت',   sf: 'gift'                               },
];

// ── Native (Liquid Glass / iOS 26+) ──────────────────────────────────────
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

// ── Glass bottom nav layout ───────────────────────────────────────────────
function GlassNavLayout() {
  const insets   = useSafeAreaInsets();
  const router   = useRouter();
  const segments = useSegments();
  const activeTab = (segments[1] as string | undefined) ?? 'index';
  const isIOS = Platform.OS === 'ios';

  const navBottomPad = insets.bottom + 6;
  const navTotalH    = GLASS_NAV_HEIGHT + navBottomPad;

  return (
    <View style={styles.root}>
      <Slot />

      {/* Floating glass nav – horizontally scrollable */}
      <BlurView
        intensity={isIOS ? 72 : 55}
        tint="light"
        style={[styles.glass, { paddingBottom: navBottomPad, height: navTotalH }]}
        experimentalBlurMethod={isIOS ? 'dimezisBlurView' : undefined}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.navRow}
          style={styles.navScroll}
        >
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
                  <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                    {tab.label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </BlurView>
    </View>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────
export default function TabLayout() {
  if (isLiquidGlassAvailable()) return <NativeTabLayout />;
  return <GlassNavLayout />;
}

// ── Styles ────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f0f0f0' },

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

  navScroll: {
    flex: 1,
  },

  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 6,
    minWidth: '100%',
    justifyContent: 'center',
  },

  navItem: {
    alignItems: 'center',
  },

  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    alignItems: 'center',
  },
  pillActive: {
    backgroundColor: '#212145',
  },

  navLabel: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: '#6a6a7a',
  },
  navLabelActive: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
  },
});
