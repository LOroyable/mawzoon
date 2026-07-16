import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

const FILTERS = ['الكل', 'يومي', 'شهري', 'سنوي'];

// Height of the custom top tab bar (pills + padding)
const TOP_TAB_BAR_H = 54;

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userProfile, commitments, budgetCategories, checkInToday } = useApp();
  const [activeFilter, setActiveFilter] = useState(0);

  // Animated bottom action bar
  const btnAnim   = useRef(new Animated.Value(120)).current;
  const btnOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!userProfile.setupComplete) {
      router.replace('/onboarding');
      return;
    }
    checkInToday();
    // Slide up buttons after a short delay
    setTimeout(() => {
      Animated.parallel([
        Animated.spring(btnAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 60,
          friction: 10,
        }),
        Animated.timing(btnOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }, 600);
  }, [userProfile.setupComplete]);

  const totalBudget = budgetCategories.reduce((s, c) => s + c.allocated, 0);
  const totalSpent  = budgetCategories.reduce((s, c) => s + c.spent, 0);
  const remaining   = Math.max(totalBudget - totalSpent, 0);
  const spentPct    = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const totalInstallments = commitments.reduce((s, c) => s + c.amount, 0);
  const savings = Math.round(totalBudget * 0.1);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'صباح الخير!' : hour < 18 ? 'مساء الخير!' : 'مساء النور!';
  const displayName = userProfile.name || 'مستخدم';

  // Cards config
  const cards = [
    {
      id: 'budget',
      gradient: ['#d8673d', '#c04a25'] as [string, string],
      title: 'الميزانية الحالية',
      value: `${remaining.toLocaleString('ar-SA')} ريال`,
      sub: 'اضغط للمزيد',
    },
    {
      id: 'savings',
      gradient: ['#a3b565', '#8a9f4a'] as [string, string],
      title: 'الادخار الشهري',
      value: `${savings.toLocaleString('ar-SA')} ريال`,
      sub: 'اضغط للمزيد',
    },
    {
      id: 'installments',
      gradient: ['#3d3d7a', '#212145'] as [string, string],
      title: 'إجمالي الأقساط',
      value: `${totalInstallments.toLocaleString('ar-SA')} ريال`,
      sub: 'اضغط للمزيد',
    },
  ];

  // Parent layout already places content below the nav bar — just add breathing room
  const paddingTop = 16;
  const paddingBottom = insets.bottom + 110;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop, paddingBottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.bell} activeOpacity={0.7}>
              <Ionicons name="notifications-outline" size={20} color={colors.secondary} />
            </TouchableOpacity>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{displayName.charAt(0)}</Text>
            </View>
          </View>
          <Text style={[styles.greeting, { color: colors.secondary }]}>
            اهلًا، {greeting}
          </Text>
        </View>

        {/* ── Filter tabs ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          style={styles.filterScroll}
        >
          {FILTERS.map((f, i) => (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveFilter(i)}
              style={[
                styles.filterTab,
                i === activeFilter && { backgroundColor: colors.secondary },
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: i === activeFilter ? '#ffffff' : colors.mutedForeground },
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Colorful card carousel ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardsRow}
          decelerationRate="fast"
          snapToInterval={272}
          snapToAlignment="start"
          style={styles.cardsScroll}
        >
          {cards.map(card => (
            <TouchableOpacity key={card.id} activeOpacity={0.88} style={styles.cardTouch}>
              <LinearGradient
                colors={card.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.card}
              >
                {/* Decorative blob */}
                <View style={styles.cardBlob} />
                <TouchableOpacity style={styles.cardArrow} activeOpacity={0.7}>
                  <Ionicons name="arrow-up" size={14} color="#212145" />
                </TouchableOpacity>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardValue}>{card.value}</Text>
                <Text style={styles.cardSub}>{card.sub}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Progress bar ── */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={[styles.progressPct, { color: colors.secondary }]}>{spentPct}%</Text>
            <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
              نسبة الإنفاق الشهري
            </Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${spentPct}%` as `${number}%`,
                  backgroundColor: spentPct > 80 ? '#f5c842' : colors.primary,
                },
              ]}
            />
          </View>
        </View>

        {/* ── Stat tiles ── */}
        <View style={styles.tilesRow}>
          <View style={[styles.tile, { backgroundColor: colors.lavender }]}>
            <Text style={[styles.tileValue, { color: colors.secondary }]}>
              {userProfile.streak}
            </Text>
            <Text style={[styles.tileLabel, { color: colors.mutedForeground }]}>
              أيام متتالية
            </Text>
          </View>
          <View style={[styles.tile, { backgroundColor: colors.greenLight }]}>
            <Text style={[styles.tileValue, { color: colors.green }]}>
              {userProfile.totalPoints}
            </Text>
            <Text style={[styles.tileLabel, { color: colors.mutedForeground }]}>
              النقاط
            </Text>
          </View>
          <View style={[styles.tile, { backgroundColor: colors.accent }]}>
            <Text style={[styles.tileValue, { color: colors.primary }]}>
              {commitments.length}
            </Text>
            <Text style={[styles.tileLabel, { color: colors.mutedForeground }]}>
              التزامات
            </Text>
          </View>
        </View>

        {/* ── Budget categories ── */}
        {budgetCategories.length > 0 && (
          <View style={[styles.categoriesCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.cardSectionTitle, { color: colors.secondary }]}>
              تفاصيل الميزانية
            </Text>
            {budgetCategories.map((cat, idx) => {
              const pct = cat.allocated > 0
                ? Math.min((cat.spent / cat.allocated) * 100, 100) : 0;
              const barColor =
                pct >= 95 ? colors.destructive
                : pct >= 75 ? '#f59e0b'
                : colors.primary;
              return (
                <View key={cat.id}>
                  {idx > 0 && (
                    <View style={[styles.divider, { backgroundColor: colors.muted }]} />
                  )}
                  <View style={styles.catRow}>
                    <View style={styles.catAmounts}>
                      <Text style={[styles.catSpent, { color: colors.secondary }]}>
                        {cat.spent.toLocaleString('ar-SA')}
                      </Text>
                      <Text style={[styles.catTotal, { color: colors.mutedForeground }]}>
                        /{cat.allocated.toLocaleString('ar-SA')}
                      </Text>
                    </View>
                    <View style={styles.catInfo}>
                      <Text style={[styles.catName, { color: colors.secondary }]}>
                        {cat.name}
                      </Text>
                      <View style={[styles.barTrack, { backgroundColor: colors.muted }]}>
                        <View
                          style={[
                            styles.barFill,
                            {
                              width: `${Math.round(pct)}%` as `${number}%`,
                              backgroundColor: barColor,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* ── Animated floating action bar ── */}
      <Animated.View
        style={[
          styles.floatingBar,
          {
            paddingBottom: insets.bottom + 12,
            transform: [{ translateY: btnAnim }],
            opacity: btnOpacity,
          },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.floatingBarInner}>
          <TouchableOpacity
            style={[styles.floatBtn, styles.floatBtnPrimary]}
            activeOpacity={0.85}
          >
            <Text style={styles.floatBtnPrimaryText}>+ إضافة التزام</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.floatBtn, styles.floatBtnSecondary]}
            activeOpacity={0.85}
          >
            <Text style={[styles.floatBtnSecondaryText, { color: colors.secondary }]}>
              عرض التقرير
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 18 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bell: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#ffffff',
    alignItems: 'center', justifyContent: 'center',
  },
  avatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#212145',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#ffffff', fontSize: 15, fontFamily: 'Inter_700Bold' },
  greeting: { fontSize: 16, fontFamily: 'Inter_600SemiBold', textAlign: 'right' },

  // Filter tabs
  filterScroll: { marginBottom: 16 },
  filterRow: { flexDirection: 'row-reverse', gap: 8, paddingRight: 2 },
  filterTab: {
    paddingHorizontal: 18, paddingVertical: 7,
    borderRadius: 20, backgroundColor: '#e8e6e0',
  },
  filterText: { fontSize: 13, fontFamily: 'Inter_500Medium' },

  // Card carousel
  cardsScroll: { marginBottom: 20, marginHorizontal: -18 },
  cardsRow: {
    flexDirection: 'row-reverse',
    paddingHorizontal: 18,
    gap: 12,
  },
  cardTouch: {},
  card: {
    width: 256,
    height: 168,
    borderRadius: 22,
    padding: 20,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  cardBlob: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.13)',
    right: -30,
    top: -30,
  },
  cardArrow: {
    position: 'absolute',
    top: 16, left: 16,
    width: 30, height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center', justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'right',
    marginBottom: 4,
  },
  cardValue: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
    textAlign: 'right',
  },
  cardSub: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'right',
    marginTop: 2,
  },

  // Progress
  progressSection: { marginBottom: 18, gap: 8 },
  progressHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  progressPct: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  progressTrack: { height: 10, borderRadius: 6, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 6 },

  // Tiles
  tilesRow: { flexDirection: 'row-reverse', gap: 10, marginBottom: 18 },
  tile: { flex: 1, borderRadius: 16, padding: 14, alignItems: 'center', gap: 4 },
  tileValue: { fontSize: 16, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  tileLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', textAlign: 'center' },

  // Categories card
  categoriesCard: {
    borderRadius: 20, padding: 18,
    shadowColor: 'rgba(33,33,69,0.08)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1, shadowRadius: 8, elevation: 3,
  },
  cardSectionTitle: {
    fontSize: 15, fontFamily: 'Inter_700Bold',
    textAlign: 'right', marginBottom: 14,
  },
  divider: { height: 1, marginVertical: 10 },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  catInfo: { flex: 1, alignItems: 'flex-end', gap: 5 },
  catName: { fontSize: 13, fontFamily: 'Inter_500Medium', textAlign: 'right' },
  barTrack: { width: '100%', height: 5, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  catAmounts: { alignItems: 'flex-start', minWidth: 60 },
  catSpent: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  catTotal: { fontSize: 11, fontFamily: 'Inter_400Regular' },

  // Floating action bar
  floatingBar: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    paddingHorizontal: 18,
    paddingTop: 12,
    backgroundColor: 'transparent',
  },
  floatingBarInner: {
    flexDirection: 'row-reverse',
    gap: 10,
    backgroundColor: 'rgba(240,240,240,0.85)',
    borderRadius: 20,
    padding: 10,
    // blur-like shadow
    shadowColor: '#212145',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 10,
  },
  floatBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  floatBtnPrimary: { backgroundColor: '#d8673d' },
  floatBtnSecondary: { backgroundColor: '#ffffff' },
  floatBtnPrimaryText: {
    fontSize: 14, fontFamily: 'Inter_700Bold', color: '#ffffff',
  },
  floatBtnSecondaryText: {
    fontSize: 14, fontFamily: 'Inter_700Bold',
  },
});
