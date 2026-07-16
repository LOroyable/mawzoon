import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommitmentCard } from '@/components/CommitmentCard';
import { useApp, type CommitmentCategory } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { GLASS_NAV_HEIGHT } from './_layout';

const CATEGORIES = [
  { key: 'tabby' as CommitmentCategory, label: 'تابي' },
  { key: 'tamara' as CommitmentCategory, label: 'تمارا' },
  { key: 'subscription' as CommitmentCategory, label: 'اشتراك' },
  { key: 'loan' as CommitmentCategory, label: 'قرض' },
  { key: 'other' as CommitmentCategory, label: 'أخرى' },
];

export default function CommitmentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { commitments, addCommitment } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newDueDay, setNewDueDay] = useState('');
  const [newCategory, setNewCategory] = useState<CommitmentCategory>('other');
  const [newTotal, setNewTotal] = useState('');

  const totalMonthly = commitments.reduce((s, c) => s + c.amount, 0);

  const grouped = {
    tabby: commitments.filter(c => c.category === 'tabby'),
    tamara: commitments.filter(c => c.category === 'tamara'),
    subscription: commitments.filter(c => c.category === 'subscription'),
    loan: commitments.filter(c => c.category === 'loan'),
    other: commitments.filter(c => c.category === 'other'),
  };

  const handleAdd = () => {
    const amount = parseFloat(newAmount);
    const dueDay = parseInt(newDueDay, 10);
    const total = parseInt(newTotal, 10) || 999;

    if (!newName.trim() || isNaN(amount) || isNaN(dueDay)) {
      Alert.alert('تنبيه', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    addCommitment({
      name: newName.trim(),
      merchant: CATEGORIES.find(c => c.key === newCategory)?.label ?? newCategory,
      amount,
      dueDay,
      category: newCategory,
      totalInstallments: total,
      paidInstallments: 0,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setShowModal(false);
    setNewName('');
    setNewAmount('');
    setNewDueDay('');
    setNewTotal('');
    setNewCategory('other');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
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
        {/* Page heading */}
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>التزاماتي</Text>

        {/* Summary card */}
        <View style={[styles.summaryCard, { backgroundColor: colors.secondary }]}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={[styles.summaryLabel, { color: `${colors.secondaryForeground}80` }]}>
                إجمالي الأقساط الشهرية
              </Text>
              <Text style={[styles.summaryAmount, { color: colors.secondaryForeground }]}>
                {totalMonthly.toLocaleString('ar-SA')} ر.س
              </Text>
            </View>
            <View style={[styles.countBadge, { backgroundColor: `${colors.primaryForeground}15` }]}>
              <Text style={[styles.countText, { color: colors.primary }]}>
                {commitments.length}
              </Text>
              <Text style={[styles.countLabel, { color: `${colors.secondaryForeground}80` }]}>
                التزام
              </Text>
            </View>
          </View>
        </View>

        {/* Grouped lists */}
        {Object.entries(grouped).map(([cat, items]) => {
          if (items.length === 0) return null;
          const catLabel = CATEGORIES.find(c => c.key === cat)?.label ?? cat;
          return (
            <View key={cat} style={styles.group}>
              <Text style={[styles.groupTitle, { color: colors.mutedForeground }]}>{catLabel}</Text>
              {items.map(c => (
                <CommitmentCard key={c.id} commitment={c} />
              ))}
            </View>
          );
        })}

        {commitments.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              لا توجد التزامات مضافة
            </Text>
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        activeOpacity={0.85}
        style={[
          styles.fab,
          {
            backgroundColor: colors.primary,
            bottom: insets.bottom + (Platform.OS === 'web' ? 34 : 90),
          },
        ]}
        onPress={() => setShowModal(true)}
      >
        <Ionicons name="add" size={26} color={colors.primaryForeground} />
      </TouchableOpacity>

      {/* Add Commitment Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>إضافة التزام جديد</Text>

            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground }]}
              placeholder="اسم المنتج أو الخدمة"
              placeholderTextColor={colors.mutedForeground}
              value={newName}
              onChangeText={setNewName}
              textAlign="right"
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground }]}
              placeholder="المبلغ الشهري (ر.س)"
              placeholderTextColor={colors.mutedForeground}
              value={newAmount}
              onChangeText={setNewAmount}
              keyboardType="numeric"
              textAlign="right"
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground }]}
              placeholder="تاريخ الاستحقاق (يوم من 1-28)"
              placeholderTextColor={colors.mutedForeground}
              value={newDueDay}
              onChangeText={setNewDueDay}
              keyboardType="numeric"
              textAlign="right"
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground }]}
              placeholder="عدد الأقساط (اتركه فارغًا للاشتراك)"
              placeholderTextColor={colors.mutedForeground}
              value={newTotal}
              onChangeText={setNewTotal}
              keyboardType="numeric"
              textAlign="right"
            />

            {/* Category selector */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.key}
                  onPress={() => setNewCategory(cat.key)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor:
                        newCategory === cat.key ? colors.primary : colors.muted,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: newCategory === cat.key ? colors.primaryForeground : colors.foreground,
                      fontSize: 13,
                      fontFamily: 'Inter_500Medium',
                    }}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
                onPress={handleAdd}
              >
                <Text style={[styles.modalBtnText, { color: colors.primaryForeground }]}>إضافة</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: colors.muted }]}
                onPress={() => setShowModal(false)}
              >
                <Text style={[styles.modalBtnText, { color: colors.foreground }]}>إلغاء</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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

  summaryCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', textAlign: 'right' },
  summaryAmount: { fontSize: 26, fontFamily: 'Inter_700Bold', textAlign: 'right', marginTop: 4 },
  countBadge: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  countText: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  countLabel: { fontSize: 11, fontFamily: 'Inter_400Regular' },

  group: { marginBottom: 8 },
  groupTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'right',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: { fontSize: 15, fontFamily: 'Inter_400Regular' },

  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
    marginBottom: 8,
  },
  input: {
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  catScroll: { marginVertical: 4 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 8,
  },
  modalActions: { flexDirection: 'row-reverse', gap: 10, marginTop: 4 },
  modalBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
});
