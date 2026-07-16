import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TaskCard } from '@/components/TaskCard';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { GLASS_NAV_HEIGHT } from './_layout';

export default function TasksScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { tasks, userProfile, completeTask } = useApp();

  const completed = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const progress = total > 0 ? completed / total : 0;
  const pointsToday = tasks
    .filter(t => t.completed)
    .reduce((s, t) => s + t.points, 0);
  const pendingPoints = tasks
    .filter(t => !t.completed)
    .reduce((s, t) => s + t.points, 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + GLASS_NAV_HEIGHT + 24,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Page heading */}
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>مهامي اليومية</Text>

      {/* Streak + Points header */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <Ionicons name="flame" size={22} color={colors.primary} />
          <Text style={[styles.statNumber, { color: colors.foreground }]}>
            {userProfile.streak}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>يوم متتالي</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <Ionicons name="star" size={22} color="#f59e0b" />
          <Text style={[styles.statNumber, { color: colors.foreground }]}>
            {userProfile.totalPoints}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>إجمالي النقاط</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <Ionicons name="flash" size={22} color="#6366f1" />
          <Text style={[styles.statNumber, { color: colors.foreground }]}>+{pendingPoints}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>نقاط متاحة</Text>
        </View>
      </View>

      {/* Daily progress card */}
      <View style={[styles.progressCard, { backgroundColor: colors.secondary }]}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressTitle, { color: colors.secondaryForeground }]}>
            تقدم اليوم
          </Text>
          <Text style={[styles.progressCount, { color: colors.primary }]}>
            {completed} / {total}
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: `${colors.primaryForeground}20` }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.primary,
                width: `${Math.round(progress * 100)}%` as `${number}%`,
              },
            ]}
          />
        </View>
        {completed > 0 && (
          <Text style={[styles.earnedText, { color: `${colors.secondaryForeground}90` }]}>
            كسبت {pointsToday} نقطة اليوم
          </Text>
        )}
        {completed === total && total > 0 && (
          <View style={[styles.allDoneBanner, { backgroundColor: `${colors.primary}25` }]}>
            <Ionicons name="trophy" size={16} color={colors.primary} />
            <Text style={[styles.allDoneText, { color: colors.primary }]}>
              أتممت جميع المهام اليوم
            </Text>
          </View>
        )}
      </View>

      {/* Task list */}
      <View style={styles.tasksSection}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>المهام</Text>

        {tasks.filter(t => !t.completed).length === 0 && tasks.length > 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-circle" size={48} color={colors.primary} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>أحسنت!</Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              أنجزت جميع مهام اليوم. عد غدًا للمزيد
            </Text>
          </View>
        ) : (
          tasks
            .filter(t => !t.completed)
            .map(task => (
              <TaskCard key={task.id} task={task} onComplete={completeTask} />
            ))
        )}

        {tasks.some(t => t.completed) && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground, marginTop: 12 }]}>
              مكتملة
            </Text>
            {tasks.filter(t => t.completed).map(task => (
              <TaskCard key={task.id} task={task} onComplete={completeTask} />
            ))}
          </>
        )}
      </View>

      {/* Financial tip */}
      <View style={[styles.tipCard, { backgroundColor: colors.card, borderLeftColor: colors.primary }]}>
        <Text style={[styles.tipTitle, { color: colors.foreground }]}>نصيحة مالية</Text>
        <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
          القاعدة 50-30-20: خصص 50٪ للضروريات، 30٪ للرغبات، 20٪ للادخار. هذه القاعدة البسيطة تساعدك على بناء ثروة مستدامة.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16 },

  pageTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
    marginBottom: 16,
  },

  statsRow: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 4,
    shadowColor: '#212145',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', textAlign: 'center' },

  progressCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
    gap: 10,
  },
  progressHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  progressCount: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 8 },
  earnedText: { fontSize: 12, fontFamily: 'Inter_400Regular', textAlign: 'right' },
  allDoneBanner: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  allDoneText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },

  tasksSection: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
    marginBottom: 12,
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  emptyDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', textAlign: 'center' },

  tipCard: {
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#212145',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  tipTitle: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
    marginBottom: 6,
  },
  tipText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'right',
    lineHeight: 20,
  },
});
