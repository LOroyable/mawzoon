import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { Slot, useRouter, useSegments } from 'expo-router';
import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';

// ── Tab config ────────────────────────────────────────────────────────────

const TABS = [
  { name: 'index',       label: 'الرئيسية',   sfSymbol: 'house' },
  { name: 'commitments', label: 'الالتزامات', sfSymbol: 'list.bullet.rectangle' },
  { name: 'tasks',       label: 'النقاط',     sfSymbol: 'checkmark.circle' },
  { name: 'rewards',     label: 'المكافآت',   sfSymbol: 'gift' },
];

// ── Native (Liquid Glass) layout ──────────────────────────────────────────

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
      <NativeTabs.Trigger name="tasks">
        <Icon sf={{ default: 'checkmark.circle', selected: 'checkmark.circle.fill' }} />
        <Label>النقاط</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="rewards">
        <Icon sf={{ default: 'gift', selected: 'gift.fill' }} />
        <Label>المكافآت</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

// ── Custom top-nav layout ─────────────────────────────────────────────────

function CustomTopNavLayout() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const segments = useSegments();

  // segments[1] is the tab name inside (tabs)
  const activeTab = segments[1] ?? 'index';
  const isIOS = Platform.OS === 'ios';

  return (
    <View style={[styles.root, { backgroundColor: '#f0f0f0' }]}>
      {/* ── Top nav bar ── */}
      <View style={[styles.navBar, { paddingTop: insets.top + 10 }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.navScrollContent}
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
                style={[styles.navPill, isActive && styles.navPillActive]}
              >
                {isIOS ? (
                  <SymbolView
                    name={tab.sfSymbol}
                    tintColor={isActive ? '#ffffff' : '#6a6a7a'}
                    size={14}
                    style={styles.navIcon}
                  />
                ) : (
                  <NavIcon name={tab.name} active={isActive} />
                )}
                <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Screen content ── */}
      <Slot />
    </View>
  );
}

function NavIcon({ name, active }: { name: string; active: boolean }) {
  const color = active ? '#ffffff' : '#6a6a7a';
  const size = 14;
  switch (name) {
    case 'index':       return <Feather name="home"         size={size} color={color} />;
    case 'commitments': return <MaterialIcons name="receipt" size={size} color={color} />;
    case 'tasks':       return <Feather name="check-circle" size={size} color={color} />;
    case 'rewards':     return <Feather name="gift"         size={size} color={color} />;
    default:            return null;
  }
}

// ── Root ──────────────────────────────────────────────────────────────────

export default function TabLayout() {
  if (isLiquidGlassAvailable()) return <NativeTabLayout />;
  return <CustomTopNavLayout />;
}

// ── Styles ────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },

  navBar: {
    backgroundColor: '#f0f0f0',
    paddingBottom: 10,
    zIndex: 10,
  },
  navScrollContent: {
    flexDirection: 'row-reverse',
    paddingHorizontal: 16,
    gap: 8,
  },
  navPill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#e2e0da',
  },
  navPillActive: {
    backgroundColor: '#212145',
  },
  navIcon: { marginLeft: 2 },
  navLabel: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: '#6a6a7a',
  },
  navLabelActive: {
    color: '#ffffff',
  },
});
