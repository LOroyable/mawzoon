import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { DailyTask } from '@/context/AppContext';

const TASK_ICONS: Record<DailyTask['type'], keyof typeof Ionicons.glyphMap> = {
  review: 'bar-chart-outline',
  save: 'wallet-outline',
  learn: 'book-outline',
  plan: 'calendar-outline',
  challenge: 'flash-outline',
};

const TASK_COLORS: Record<DailyTask['type'], string> = {
  review: '#6366f1',
  save: '#10b981',
  learn: '#f59e0b',
  plan: '#3b82f6',
  challenge: '#d8673d',
};

interface TaskCardProps {
  task: DailyTask;
  onComplete: (id: string) => void;
}

export function TaskCard({ task, onComplete }: TaskCardProps) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const iconColor = TASK_COLORS[task.type] ?? colors.primary;
  const iconName = TASK_ICONS[task.type] ?? 'checkmark-circle-outline';

  const handlePress = useCallback(() => {
    if (task.completed) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.96,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
    ]).start(() => {
      onComplete(task.id);
    });
  }, [task.completed, task.id, onComplete, scaleAnim]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handlePress}
        style={[
          styles.card,
          {
            backgroundColor: task.completed ? colors.muted : colors.card,
            borderColor: task.completed ? colors.border : 'transparent',
          },
        ]}
      >
        {/* Icon */}
        <View
          style={[
            styles.iconBg,
            {
              backgroundColor: task.completed ? colors.muted : `${iconColor}18`,
            },
          ]}
        >
          <Ionicons
            name={task.completed ? 'checkmark-circle' : iconName}
            size={22}
            color={task.completed ? colors.mutedForeground : iconColor}
          />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              {
                color: task.completed ? colors.mutedForeground : colors.foreground,
                textDecorationLine: task.completed ? 'line-through' : 'none',
              },
            ]}
          >
            {task.title}
          </Text>
          {!task.completed && (
            <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={1}>
              {task.description}
            </Text>
          )}
        </View>

        {/* Points */}
        <View
          style={[
            styles.pointsBadge,
            {
              backgroundColor: task.completed ? 'transparent' : colors.accent,
            },
          ]}
        >
          {!task.completed && (
            <>
              <Ionicons name="star" size={11} color={colors.primary} />
              <Text style={[styles.pointsText, { color: colors.primary }]}>+{task.points}</Text>
            </>
          )}
          {task.completed && (
            <Text style={[styles.doneText, { color: colors.mutedForeground }]}>تم</Text>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    gap: 12,
    borderWidth: 1,
    shadowColor: '#212145',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  iconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'right',
  },
  desc: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'right',
    marginTop: 2,
  },
  pointsBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 3,
    minWidth: 44,
    justifyContent: 'center',
  },
  pointsText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  doneText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
});
