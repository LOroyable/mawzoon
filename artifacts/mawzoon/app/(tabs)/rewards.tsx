import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { GLASS_NAV_HEIGHT } from './_layout';

// ─── Palette ──────────────────────────────────────────────────────────────────
const P = {
  lavenderLight: '#C4C3E3',
  lavenderDark:  '#504E76',
  beige:         '#FDF8E2',
  green:         '#A3B565',
  peach:         '#FCDD9D',
  orange:        '#F1642E',
  navy:          '#212145',
  cream:         '#f7f5f0',
  white:         '#ffffff',
};

// ─── Level config ─────────────────────────────────────────────────────────────
const LEVELS = [
  { key: 'bronze',   label: 'برونزي',  min: 0,    max: 199,  color: '#cd7f32', emoji: '🥉' },
  { key: 'silver',   label: 'فضي',     min: 200,  max: 499,  color: '#9e9e9e', emoji: '🥈' },
  { key: 'gold',     label: 'ذهبي',    min: 500,  max: 999,  color: '#f5c842', emoji: '🥇' },
  { key: 'platinum', label: 'بلاتيني', min: 1000, max: 9999, color: P.lavenderLight, emoji: '💎' },
];

// ─── Partner emojis ───────────────────────────────────────────────────────────
const PARTNER_META: Record<string, { emoji: string; bg: string }> = {
  'نون':          { emoji: '🛍️', bg: '#fff0d4' },
  'ستاربكس':      { emoji: '☕', bg: '#d4edda' },
  'نمشي':         { emoji: '👟', bg: '#e8e0f8' },
  'SHEIN':        { emoji: '👗', bg: '#fce4ec' },
  'HungerStation':{ emoji: '🛵', bg: '#fff3e0' },
};

function getLevel(pts: number) {
  return LEVELS.find(l => pts >= l.min && pts <= l.max) ?? LEVELS[0];
}
function getNextLevel(pts: number) {
  const idx = LEVELS.findIndex(l => pts >= l.min && pts <= l.max);
  return LEVELS[idx + 1] ?? null;
}

const CATEGORIES = ['الكل', 'تسوق', 'طعام'];

export default function RewardsScreen() {
  const insets = useSafeAreaInsets();
  const { rewards, userProfile, claimReward } = useApp();
  const [activeCategory, setActiveCategory] = useState('الكل');

  const level     = getLevel(userProfile.totalPoints);
  const nextLevel = getNextLevel(userProfile.totalPoints);
  const levelPct  = nextLevel
    ? Math.round(((userProfile.totalPoints - level.min) / (nextLevel.min - level.min)) * 100)
    : 100;

  const filtered = rewards.filter(r =>
    activeCategory === 'الكل' || r.category === activeCategory,
  );
  const available = filtered.filter(r => !r.claimed && userProfile.totalPoints >= r.pointsRequired);
  const locked    = filtered.filter(r => !r.claimed && userProfile.totalPoints < r.pointsRequired);
  const claimed   = filtered.filter(r => r.claimed);

  const handleClaim = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    claimReward(id);
  };

  return (
    <View style={{ flex: 1, backgroundColor: P.cream }}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + GLASS_NAV_HEIGHT + 24,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero card ─────────────────────────────────────────────────── */}
        <LinearGradient
          colors={[P.lavenderDark, P.navy]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          {/* blobs */}
          <View style={[styles.blob, { width: 200, height: 200, right: -60, top: -60, backgroundColor: 'rgba(196,195,227,0.12)' }]} />
          <View style={[styles.blob, { width: 100, height: 100, left: 20, bottom: -30, backgroundColor: 'rgba(241,100,46,0.15)' }]} />

          {/* level badge */}
          <View style={styles.heroTop}>
            <View style={[styles.levelBadge, { backgroundColor: `${level.color}25`, borderColor: `${level.color}60` }]}>
              <Text style={styles.levelEmoji}>{level.emoji}</Text>
              <Text style={[styles.levelLabel, { color: level.color }]}>{level.label}</Text>
            </View>
            <Text style={styles.heroTitle}>نقاطي</Text>
          </View>

          {/* points */}
          <View style={styles.heroPoints}>
            <Text style={styles.heroPointsNum}>{userProfile.totalPoints.toLocaleString('en-US')}</Text>
            <Text style={styles.heroPointsLabel}>نقطة</Text>
            <Text style={styles.heroStar}>⭐</Text>
          </View>

          {/* level progress */}
          {nextLevel && (
            <View style={styles.heroProgress}>
              <View style={styles.heroProgressTrack}>
                <View style={[styles.heroProgressFill, { width: `${levelPct}%` as `${number}%`, backgroundColor: level.color }]} />
              </View>
              <Text style={styles.heroProgressLabel}>
                {(nextLevel.min - userProfile.totalPoints).toLocaleString('en-US')} نقطة للمستوى {nextLevel.emoji} {nextLevel.label}
              </Text>
            </View>
          )}
        </LinearGradient>

        {/* ── Level path ────────────────────────────────────────────────── */}
        <View style={styles.levelPath}>
          {LEVELS.map((l, i) => {
            const reached = userProfile.totalPoints >= l.min;
            const current = l.key === level.key;
            return (
              <React.Fragment key={l.key}>
                {i > 0 && (
                  <View style={[styles.levelConnector, { backgroundColor: reached ? P.lavenderDark : `${P.lavenderLight}60` }]} />
                )}
                <View style={[
                  styles.levelDot,
                  {
                    backgroundColor: current ? P.lavenderDark : reached ? `${P.lavenderDark}40` : `${P.lavenderLight}40`,
                    borderColor: current ? P.orange : reached ? P.lavenderDark : P.lavenderLight,
                    borderWidth: current ? 2.5 : 1.5,
                  },
                ]}>
                  <Text style={{ fontSize: current ? 16 : 12 }}>{l.emoji}</Text>
                </View>
              </React.Fragment>
            );
          })}
        </View>

        {/* ── Category chips ────────────────────────────────────────────── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={styles.chipsRow}>
          {CATEGORIES.map(cat => (
            <Pressable
              key={cat}
              onPress={() => setActiveCategory(cat)}
              style={[
                styles.chip,
                activeCategory === cat
                  ? { backgroundColor: P.navy }
                  : { backgroundColor: P.white },
              ]}
            >
              <Text style={[
                styles.chipText,
                { color: activeCategory === cat ? P.white : P.navy },
              ]}>{cat}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* ── Available rewards ─────────────────────────────────────────── */}
        {available.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionEmoji}>🎁</Text>
              <Text style={styles.sectionTitle}>جاهز للاستبدال</Text>
            </View>
            {available.map(r => {
              const meta = PARTNER_META[r.partnerName] ?? { emoji: '🎟️', bg: '#f0f0f0' };
              return (
                <VoucherCard
                  key={r.id}
                  reward={r}
                  meta={meta}
                  userPoints={userProfile.totalPoints}
                  state="available"
                  onClaim={() => handleClaim(r.id)}
                  accentColor={P.green}
                />
              );
            })}
          </View>
        )}

        {/* ── Locked rewards ────────────────────────────────────────────── */}
        {locked.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionEmoji}>🔒</Text>
              <Text style={styles.sectionTitle}>مكافآت قادمة</Text>
            </View>
            {locked.sort((a, b) => a.pointsRequired - b.pointsRequired).map(r => {
              const meta = PARTNER_META[r.partnerName] ?? { emoji: '🎟️', bg: '#f0f0f0' };
              const pct  = Math.round((userProfile.totalPoints / r.pointsRequired) * 100);
              return (
                <VoucherCard
                  key={r.id}
                  reward={r}
                  meta={meta}
                  userPoints={userProfile.totalPoints}
                  state="locked"
                  progressPct={pct}
                  accentColor={P.lavenderDark}
                />
              );
            })}
          </View>
        )}

        {/* ── Claimed rewards ───────────────────────────────────────────── */}
        {claimed.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionEmoji}>✅</Text>
              <Text style={styles.sectionTitle}>مستبدلة</Text>
            </View>
            {claimed.map(r => {
              const meta = PARTNER_META[r.partnerName] ?? { emoji: '🎟️', bg: '#f0f0f0' };
              return (
                <VoucherCard
                  key={r.id}
                  reward={r}
                  meta={meta}
                  userPoints={userProfile.totalPoints}
                  state="claimed"
                  accentColor="#9e9e9e"
                />
              );
            })}
          </View>
        )}

        {rewards.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🎪</Text>
            <Text style={styles.emptyText}>لا توجد مكافآت متاحة حالياً</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Voucher Card component ───────────────────────────────────────────────────
interface VoucherCardProps {
  reward: { id: string; partnerName: string; description: string; pointsRequired: number; category: string; claimed: boolean };
  meta: { emoji: string; bg: string };
  userPoints: number;
  state: 'available' | 'locked' | 'claimed';
  onClaim?: () => void;
  progressPct?: number;
  accentColor: string;
}

function VoucherCard({ reward, meta, state, onClaim, progressPct, accentColor }: VoucherCardProps) {
  const needed = reward.pointsRequired - (progressPct !== undefined ? Math.round(reward.pointsRequired * progressPct / 100) : 0);

  return (
    <View style={[styles.voucher, state === 'claimed' && styles.voucherClaimed]}>
      {/* Left accent strip with emoji */}
      <View style={[styles.voucherAccent, { backgroundColor: state === 'claimed' ? '#e0e0e0' : meta.bg }]}>
        <Text style={styles.voucherEmoji}>{meta.emoji}</Text>
        {state === 'locked' && (
          <View style={styles.lockOverlay}>
            <Text style={{ fontSize: 11 }}>🔒</Text>
          </View>
        )}
      </View>

      {/* Perforation dots */}
      <View style={styles.perforation}>
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={i} style={[styles.perforationDot, { backgroundColor: P.cream }]} />
        ))}
      </View>

      {/* Main body */}
      <View style={styles.voucherBody}>
        <View style={styles.voucherTop}>
          <View style={[styles.categoryPill, { backgroundColor: `${accentColor}20` }]}>
            <Text style={[styles.categoryPillText, { color: accentColor }]}>{reward.category}</Text>
          </View>
          <Text style={styles.voucherPartner}>{reward.partnerName}</Text>
        </View>

        <Text style={styles.voucherDesc}>{reward.description}</Text>

        <View style={styles.voucherFooter}>
          {/* Points cost */}
          <View style={styles.pointsCost}>
            <Text style={styles.pointsCostNum}>{reward.pointsRequired.toLocaleString('en-US')}</Text>
            <Text style={styles.pointsCostLabel}> نقطة ⭐</Text>
          </View>

          {/* Action */}
          {state === 'available' && (
            <TouchableOpacity
              style={[styles.claimBtn, { backgroundColor: accentColor }]}
              activeOpacity={0.8}
              onPress={onClaim}
            >
              <Text style={styles.claimBtnText}>استبدل الآن</Text>
            </TouchableOpacity>
          )}
          {state === 'locked' && progressPct !== undefined && (
            <View style={styles.lockedProgress}>
              <View style={[styles.lockedProgressTrack, { backgroundColor: `${accentColor}20` }]}>
                <View style={[
                  styles.lockedProgressFill,
                  { width: `${Math.min(progressPct, 100)}%` as `${number}%`, backgroundColor: accentColor },
                ]} />
              </View>
              <Text style={[styles.lockedPct, { color: accentColor }]}>{Math.min(progressPct, 100)}%</Text>
            </View>
          )}
          {state === 'claimed' && (
            <View style={styles.claimedBadge}>
              <Text style={styles.claimedText}>✓ مستبدلة</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, gap: 16 },

  // Hero
  hero: { borderRadius: 28, padding: 24, overflow: 'hidden', gap: 16 },
  blob: { position: 'absolute', borderRadius: 999 },
  heroTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  heroTitle: { fontSize: 14, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)', textAlign: 'right' },
  levelBadge: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1,
  },
  levelEmoji: { fontSize: 14 },
  levelLabel: { fontSize: 12, fontFamily: 'Inter_700Bold' },
  heroPoints: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 6 },
  heroPointsNum: { fontSize: 52, fontFamily: 'Inter_700Bold', color: P.white, lineHeight: 58 },
  heroPointsLabel: { fontSize: 16, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)', paddingBottom: 8 },
  heroStar: { fontSize: 28, paddingBottom: 6 },
  heroProgress: { gap: 8 },
  heroProgressTrack: { height: 6, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  heroProgressFill: { height: '100%', borderRadius: 6 },
  heroProgressLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.65)', textAlign: 'right' },

  // Level path
  levelPath: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: P.white,
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 20,
    ...Platform.select({
      ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
    }),
  },
  levelDot: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  levelConnector: { flex: 1, height: 2, marginHorizontal: 2 },

  // Category chips
  chipsScroll: { flexGrow: 0 },
  chipsRow: { flexDirection: 'row-reverse', gap: 8, paddingRight: 2 },
  chip: {
    paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20,
    ...Platform.select({
      ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 1 },
    }),
  },
  chipText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },

  // Section
  section: { gap: 10 },
  sectionHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  sectionEmoji: { fontSize: 18 },
  sectionTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },

  // Voucher
  voucher: {
    flexDirection: 'row-reverse',
    backgroundColor: P.white,
    borderRadius: 18,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 10 },
      android: { elevation: 3 },
    }),
  },
  voucherClaimed: { opacity: 0.55 },
  voucherAccent: {
    width: 76, alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  voucherEmoji: { fontSize: 30 },
  lockOverlay: {
    position: 'absolute', bottom: 10,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 10, padding: 3,
  },
  perforation: {
    width: 12, justifyContent: 'space-evenly', alignItems: 'center',
    paddingVertical: 12, backgroundColor: P.white,
  },
  perforationDot: { width: 8, height: 8, borderRadius: 4 },
  voucherBody: { flex: 1, padding: 14, gap: 8, alignItems: 'flex-end' },
  voucherTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  voucherPartner: { fontSize: 15, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },
  categoryPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  categoryPillText: { fontSize: 10, fontFamily: 'Inter_600SemiBold' },
  voucherDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#555', textAlign: 'right', lineHeight: 19, width: '100%' },
  voucherFooter: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  pointsCost: { flexDirection: 'row-reverse', alignItems: 'center' },
  pointsCostNum: { fontSize: 15, fontFamily: 'Inter_700Bold', color: P.navy },
  pointsCostLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#888' },
  claimBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14 },
  claimBtnText: { fontSize: 13, fontFamily: 'Inter_700Bold', color: P.white },
  lockedProgress: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, maxWidth: 120 },
  lockedProgressTrack: { flex: 1, height: 5, borderRadius: 4, overflow: 'hidden' },
  lockedProgressFill: { height: '100%', borderRadius: 4 },
  lockedPct: { fontSize: 11, fontFamily: 'Inter_600SemiBold', minWidth: 28, textAlign: 'left' },
  claimedBadge: { backgroundColor: '#eef7f0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  claimedText: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#2d7a47' },

  // Empty
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 15, fontFamily: 'Inter_400Regular', color: '#999' },
});
