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
import { TaskCard } from '@/components/TaskCard';
import { useApp } from '@/context/AppContext';
import { GLASS_NAV_HEIGHT } from './_layout';

const P = {
  navy:   '#212145',
  orange: '#d8673d',
  green:  '#a3b565',
  cream:  '#f7f5f0',
  lavL:   '#C4C3E3',
  lavD:   '#504E76',
  white:  '#ffffff',
  muted:  '#9a9aaa',
  beige:  '#FDF8E2',
};

const LEVELS = [
  { key: 'bronze',   label: 'برونزي',  min: 0,    max: 199,  color: '#cd7f32' },
  { key: 'silver',   label: 'فضي',     min: 200,  max: 499,  color: '#9e9e9e' },
  { key: 'gold',     label: 'ذهبي',    min: 500,  max: 999,  color: '#f5c842' },
  { key: 'platinum', label: 'بلاتيني', min: 1000, max: 9999, color: P.lavL   },
];

const PARTNER_BG: Record<string, string> = {
  'نون': '#fff0d4', 'ستاربكس': '#d4edda', 'نمشي': '#e8e0f8',
  'SHEIN': '#fce4ec', 'HungerStation': '#fff3e0',
};

function getLevel(pts: number) {
  return LEVELS.find(l => pts >= l.min && pts <= l.max) ?? LEVELS[0];
}
function getNextLevel(pts: number) {
  const idx = LEVELS.findIndex(l => pts >= l.min && pts <= l.max);
  return LEVELS[idx + 1] ?? null;
}

const REWARD_CATS = ['الكل', 'تسوق', 'طعام'];

export default function TasksAndRewardsScreen() {
  const insets = useSafeAreaInsets();
  const { tasks, rewards, userProfile, completeTask, claimReward } = useApp();
  const [section,    setSection]    = useState<'tasks' | 'rewards'>('tasks');
  const [rewardsCat, setRewardsCat] = useState('الكل');

  // Tasks
  const done         = tasks.filter(t => t.completed).length;
  const total        = tasks.length;
  const progress     = total > 0 ? done / total : 0;
  const pointsToday  = tasks.filter(t => t.completed).reduce((s, t) => s + t.points, 0);
  const pendingPts   = tasks.filter(t => !t.completed).reduce((s, t) => s + t.points, 0);

  // Rewards
  const level     = getLevel(userProfile.totalPoints);
  const nextLevel = getNextLevel(userProfile.totalPoints);
  const levelPct  = nextLevel
    ? Math.round(((userProfile.totalPoints - level.min) / (nextLevel.min - level.min)) * 100)
    : 100;

  const filtered  = rewards.filter(r => rewardsCat === 'الكل' || r.category === rewardsCat);
  const available = filtered.filter(r => !r.claimed && userProfile.totalPoints >= r.pointsRequired);
  const locked    = filtered.filter(r => !r.claimed && userProfile.totalPoints < r.pointsRequired);
  const claimed   = filtered.filter(r => r.claimed);

  const handleClaim = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    claimReward(id);
  };

  const navPad = insets.bottom + GLASS_NAV_HEIGHT + 24;

  return (
    <View style={{ flex: 1, backgroundColor: P.cream }}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 20, paddingBottom: navPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ────────────────────────────────────────────────────── */}
        <LinearGradient
          colors={[P.lavD, P.navy]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={[styles.blob, { width: 200, height: 200, right: -60, top: -60, backgroundColor: 'rgba(196,195,227,0.12)' }]} />
          <View style={[styles.blob, { width: 100, height: 100, left: 20, bottom: -30, backgroundColor: 'rgba(209,103,61,0.12)' }]} />

          <View style={styles.heroTop}>
            <View style={[styles.levelBadge, { backgroundColor: `${level.color}25`, borderColor: `${level.color}60` }]}>
              <Text style={[styles.levelLabel, { color: level.color }]}>{level.label}</Text>
            </View>
            <View style={styles.heroRight}>
              <Text style={styles.heroLabel}>نقاطي</Text>
              <View style={styles.heroPointsRow}>
                <Text style={styles.heroPointsNum}>{userProfile.totalPoints.toLocaleString('en-US')}</Text>
                <Text style={styles.heroPointsUnit}>نقطة</Text>
              </View>
            </View>
          </View>

          {nextLevel && (
            <View style={styles.levelProgress}>
              <View style={styles.levelProgressTrack}>
                <View style={[styles.levelProgressFill, { width: `${levelPct}%` as `${number}%`, backgroundColor: level.color }]} />
              </View>
              <Text style={styles.levelProgressLabel}>
                {(nextLevel.min - userProfile.totalPoints).toLocaleString('en-US')} نقطة للمستوى {nextLevel.label}
              </Text>
            </View>
          )}

          <View style={styles.heroStats}>
            <HeroStat label="مهام منجزة"   value={`${done}/${total}`} />
            <View style={styles.heroStatDiv} />
            <HeroStat label="أيام متتالية" value={String(userProfile.streak)} />
            <View style={styles.heroStatDiv} />
            <HeroStat label="نقاط متاحة"   value={`+${pendingPts}`} color={P.orange} />
          </View>
        </LinearGradient>

        {/* ── Level path ──────────────────────────────────────────────── */}
        <View style={styles.levelPath}>
          {LEVELS.map((l, i) => {
            const reached = userProfile.totalPoints >= l.min;
            const current = l.key === level.key;
            return (
              <React.Fragment key={l.key}>
                {i > 0 && <View style={[styles.levelConnector, { backgroundColor: reached ? P.lavD : `${P.lavL}50` }]} />}
                <View style={[
                  styles.levelDot,
                  {
                    backgroundColor: current ? P.lavD : reached ? `${P.lavD}40` : `${P.lavL}40`,
                    borderColor: current ? P.orange : reached ? P.lavD : P.lavL,
                    borderWidth: current ? 2.5 : 1.5,
                  },
                ]}>
                  <Text style={[styles.levelDotLabel, { color: current ? P.white : P.muted, fontSize: current ? 9 : 8 }]}>
                    {l.label}
                  </Text>
                </View>
              </React.Fragment>
            );
          })}
        </View>

        {/* ── Segmented control ───────────────────────────────────────── */}
        <View style={styles.segControl}>
          <Pressable
            style={[styles.segBtn, section === 'rewards' && styles.segBtnActive]}
            onPress={() => setSection('rewards')}
          >
            <Ionicons name="gift-outline" size={14} color={section === 'rewards' ? P.white : P.muted} />
            <Text style={[styles.segLabel, section === 'rewards' && styles.segLabelActive]}>المكافآت</Text>
          </Pressable>
          <Pressable
            style={[styles.segBtn, section === 'tasks' && styles.segBtnActive]}
            onPress={() => setSection('tasks')}
          >
            <Ionicons name="checkbox-outline" size={14} color={section === 'tasks' ? P.white : P.muted} />
            <Text style={[styles.segLabel, section === 'tasks' && styles.segLabelActive]}>مهامي اليومية</Text>
          </Pressable>
        </View>

        {/* ══════════ TASKS ══════════ */}
        {section === 'tasks' && (
          <>
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={[styles.progressCount, { color: P.orange }]}>{done} / {total}</Text>
                <Text style={styles.progressTitle}>تقدم اليوم</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` as `${number}%` }]} />
              </View>
              {done > 0 && <Text style={styles.earnedText}>كسبت {pointsToday} نقطة اليوم</Text>}
              {done === total && total > 0 && (
                <View style={styles.allDoneBanner}>
                  <Ionicons name="trophy" size={14} color={P.orange} />
                  <Text style={styles.allDoneText}>أتممت جميع المهام اليوم</Text>
                </View>
              )}
            </View>

            {tasks.filter(t => !t.completed).length > 0 ? (
              <View style={styles.taskSection}>
                <Text style={styles.sectionTitle}>المهام</Text>
                {tasks.filter(t => !t.completed).map(task => (
                  <TaskCard key={task.id} task={task} onComplete={completeTask} />
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle" size={48} color={P.orange} />
                <Text style={styles.emptyTitle}>أحسنت!</Text>
                <Text style={styles.emptyDesc}>أنجزت جميع مهام اليوم. عد غداً للمزيد</Text>
              </View>
            )}

            {tasks.some(t => t.completed) && (
              <View style={styles.taskSection}>
                <Text style={[styles.sectionTitle, { color: P.muted }]}>مكتملة</Text>
                {tasks.filter(t => t.completed).map(task => (
                  <TaskCard key={task.id} task={task} onComplete={completeTask} />
                ))}
              </View>
            )}

            <View style={styles.tipCard}>
              <Ionicons name="bulb-outline" size={15} color="#b08a2e" />
              <Text style={styles.tipText}>
                القاعدة 50-30-20: خصص 50% للضروريات، 30% للرغبات، 20% للادخار.
              </Text>
            </View>
          </>
        )}

        {/* ══════════ REWARDS ══════════ */}
        {section === 'rewards' && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.chipsRow}>
              {REWARD_CATS.map(cat => (
                <Pressable
                  key={cat}
                  onPress={() => setRewardsCat(cat)}
                  style={[styles.chip, rewardsCat === cat && styles.chipActive]}
                >
                  <Text style={[styles.chipText, rewardsCat === cat && styles.chipTextActive]}>{cat}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {available.length > 0 && (
              <View style={styles.rewardSection}>
                <Text style={styles.rewardSectionTitle}>جاهز للاستبدال</Text>
                {available.map(r => (
                  <VoucherCard key={r.id} reward={r} bg={PARTNER_BG[r.partnerName] ?? '#f0f0f0'}
                    state="available" onClaim={() => handleClaim(r.id)} accent={P.green} />
                ))}
              </View>
            )}

            {locked.length > 0 && (
              <View style={styles.rewardSection}>
                <Text style={styles.rewardSectionTitle}>مكافآت قادمة</Text>
                {locked.sort((a, b) => a.pointsRequired - b.pointsRequired).map(r => (
                  <VoucherCard key={r.id} reward={r} bg={PARTNER_BG[r.partnerName] ?? '#f0f0f0'}
                    state="locked" progressPct={Math.round((userProfile.totalPoints / r.pointsRequired) * 100)} accent={P.lavD} />
                ))}
              </View>
            )}

            {claimed.length > 0 && (
              <View style={styles.rewardSection}>
                <Text style={styles.rewardSectionTitle}>مستبدلة</Text>
                {claimed.map(r => (
                  <VoucherCard key={r.id} reward={r} bg={PARTNER_BG[r.partnerName] ?? '#f0f0f0'}
                    state="claimed" accent="#9e9e9e" />
                ))}
              </View>
            )}

            {rewards.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons name="gift-outline" size={48} color={P.lavD} />
                <Text style={styles.emptyTitle}>لا توجد مكافآت بعد</Text>
                <Text style={styles.emptyDesc}>أكمل المهام اليومية لكسب النقاط</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function HeroStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.heroStat}>
      <Text style={[styles.heroStatValue, { color: color ?? '#fff' }]}>{value}</Text>
      <Text style={styles.heroStatLabel}>{label}</Text>
    </View>
  );
}

interface VoucherProps {
  reward: { id: string; partnerName: string; description: string; pointsRequired: number; category: string; claimed: boolean };
  bg: string; state: 'available' | 'locked' | 'claimed';
  onClaim?: () => void; progressPct?: number; accent: string;
}

function VoucherCard({ reward, bg, state, onClaim, progressPct, accent }: VoucherProps) {
  return (
    <View style={[styles.voucher, state === 'claimed' && styles.voucherClaimed]}>
      <View style={[styles.voucherAccent, { backgroundColor: state === 'claimed' ? '#e8e8e8' : bg }]}>
        <Text style={styles.voucherInitial}>{reward.partnerName.charAt(0)}</Text>
        {state === 'locked' && (
          <View style={styles.lockBadge}><Ionicons name="lock-closed" size={9} color={P.muted} /></View>
        )}
      </View>
      <View style={styles.perf}>
        {Array.from({ length: 5 }).map((_, i) => <View key={i} style={styles.perfDot} />)}
      </View>
      <View style={styles.voucherBody}>
        <View style={styles.voucherTop}>
          <View style={[styles.catPill, { backgroundColor: `${accent}20` }]}>
            <Text style={[styles.catPillText, { color: accent }]}>{reward.category}</Text>
          </View>
          <Text style={styles.voucherPartner}>{reward.partnerName}</Text>
        </View>
        <Text style={styles.voucherDesc}>{reward.description}</Text>
        <View style={styles.voucherFooter}>
          <View style={styles.pointsCost}>
            <Text style={styles.pointsNum}>{reward.pointsRequired.toLocaleString('en-US')}</Text>
            <Text style={styles.pointsLbl}> نقطة</Text>
          </View>
          {state === 'available' && (
            <TouchableOpacity style={[styles.claimBtn, { backgroundColor: accent }]} onPress={onClaim} activeOpacity={0.8}>
              <Text style={styles.claimBtnText}>استبدل</Text>
            </TouchableOpacity>
          )}
          {state === 'locked' && progressPct !== undefined && (
            <View style={styles.lockedProgress}>
              <View style={[styles.lockedTrack, { backgroundColor: `${accent}20` }]}>
                <View style={[styles.lockedFill, { width: `${Math.min(progressPct, 100)}%` as `${number}%`, backgroundColor: accent }]} />
              </View>
              <Text style={[styles.lockedPct, { color: accent }]}>{Math.min(progressPct, 100)}%</Text>
            </View>
          )}
          {state === 'claimed' && (
            <View style={styles.claimedBadge}>
              <Ionicons name="checkmark-circle" size={12} color="#2d7a47" />
              <Text style={styles.claimedText}>مستبدلة</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, gap: 14 },

  hero: { borderRadius: 28, padding: 22, overflow: 'hidden', gap: 14 },
  blob: { position: 'absolute', borderRadius: 999 },
  heroTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroRight: { alignItems: 'flex-end', gap: 4 },
  heroLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.65)', textAlign: 'right' },
  heroPointsRow: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 6 },
  heroPointsNum: { fontSize: 44, fontFamily: 'Inter_700Bold', color: '#fff', lineHeight: 50 },
  heroPointsUnit: { fontSize: 14, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.65)', paddingBottom: 6 },
  levelBadge: { flexDirection: 'row-reverse', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  levelLabel: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  levelProgress: { gap: 6 },
  levelProgressTrack: { height: 5, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  levelProgressFill: { height: '100%', borderRadius: 5 },
  levelProgressLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)', textAlign: 'right' },
  heroStats: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 14, padding: 12 },
  heroStat: { flex: 1, alignItems: 'center', gap: 3 },
  heroStatValue: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  heroStatLabel: { fontSize: 9, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)' },
  heroStatDiv: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.2)' },

  levelPath: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', backgroundColor: P.white, borderRadius: 20, paddingVertical: 14, paddingHorizontal: 16, ...Platform.select({ ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 }, android: { elevation: 2 } }) },
  levelDot: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  levelDotLabel: { fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  levelConnector: { flex: 1, height: 2, marginHorizontal: 2 },

  segControl: { flexDirection: 'row-reverse', backgroundColor: '#ece9e3', borderRadius: 16, padding: 3, gap: 3 },
  segBtn: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 10, borderRadius: 13 },
  segBtnActive: { backgroundColor: P.navy },
  segLabel: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: P.muted },
  segLabelActive: { color: P.white },

  progressCard: { backgroundColor: P.white, borderRadius: 18, padding: 18, gap: 10, ...Platform.select({ ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 }, android: { elevation: 2 } }) },
  progressHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  progressTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: P.navy, textAlign: 'right' },
  progressCount: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  progressTrack: { height: 8, borderRadius: 8, backgroundColor: '#f0eee8', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: P.orange },
  earnedText: { fontSize: 12, fontFamily: 'Inter_400Regular', color: P.muted, textAlign: 'right' },
  allDoneBanner: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10, backgroundColor: `${P.orange}18` },
  allDoneText: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: P.orange },

  taskSection: { gap: 8 },
  sectionTitle: { fontSize: 14, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },
  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: P.navy },
  emptyDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', color: P.muted, textAlign: 'center' },
  tipCard: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 10, backgroundColor: P.beige, borderRadius: 14, padding: 14 },
  tipText: { flex: 1, fontSize: 12, fontFamily: 'Inter_400Regular', color: '#7a6540', textAlign: 'right', lineHeight: 18 },

  chipsRow: { flexDirection: 'row-reverse', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: P.white, ...Platform.select({ ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 }, android: { elevation: 1 } }) },
  chipActive: { backgroundColor: P.navy },
  chipText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: P.navy },
  chipTextActive: { color: P.white },

  rewardSection: { gap: 10 },
  rewardSectionTitle: { fontSize: 14, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },

  voucher: { flexDirection: 'row-reverse', backgroundColor: P.white, borderRadius: 18, overflow: 'hidden', ...Platform.select({ ios: { shadowColor: P.navy, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 10 }, android: { elevation: 3 } }) },
  voucherClaimed: { opacity: 0.55 },
  voucherAccent: { width: 70, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  voucherInitial: { fontSize: 24, fontFamily: 'Inter_700Bold', color: P.navy },
  lockBadge: { position: 'absolute', bottom: 10, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 8, padding: 3 },
  perf: { width: 10, justifyContent: 'space-evenly', alignItems: 'center', paddingVertical: 10, backgroundColor: P.white },
  perfDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#f7f5f0' },
  voucherBody: { flex: 1, padding: 14, gap: 6, alignItems: 'flex-end' },
  voucherTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  voucherPartner: { fontSize: 15, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },
  catPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  catPillText: { fontSize: 10, fontFamily: 'Inter_600SemiBold' },
  voucherDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#666', textAlign: 'right', lineHeight: 18, width: '100%' },
  voucherFooter: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  pointsCost: { flexDirection: 'row-reverse', alignItems: 'center' },
  pointsNum: { fontSize: 14, fontFamily: 'Inter_700Bold', color: P.navy },
  pointsLbl: { fontSize: 11, fontFamily: 'Inter_400Regular', color: P.muted },
  claimBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 12 },
  claimBtnText: { fontSize: 12, fontFamily: 'Inter_700Bold', color: P.white },
  lockedProgress: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, maxWidth: 110 },
  lockedTrack: { flex: 1, height: 4, borderRadius: 4, overflow: 'hidden' },
  lockedFill: { height: '100%', borderRadius: 4 },
  lockedPct: { fontSize: 10, fontFamily: 'Inter_600SemiBold', minWidth: 26, textAlign: 'left' },
  claimedBadge: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, backgroundColor: '#eef7f0', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  claimedText: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: '#2d7a47' },
});
