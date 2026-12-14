import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowUpCircle, CheckSquare, Square } from 'lucide-react-native';
import { Badge, Button, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { Colors, Fonts, Radius, Spacing } from '../../src/theme/theme';
import { StudentStatus } from '../../src/types';
import { showAlert, showConfirm } from '../../src/utils/alerts';

type Mode = 'promote' | 'status';

const STATUS_META: Record<
  StudentStatus,
  { label: string; variant: 'success' | 'warning' | 'info' }
> = {
  active: { label: 'ກຳລັງຮຽນ', variant: 'success' },
  transferred: { label: 'ຍ້າຍໂຮງຮຽນ', variant: 'warning' },
  graduated: { label: 'ຈົບການສຶກສາ', variant: 'info' },
};

export default function AdminRegistrationScreen() {
  const { students, promoteStudents, updateStudentStatus, logout } = useApp();

  const [mode, setMode] = useState<Mode>('promote');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | StudentStatus>('all');

  const activeStudents = useMemo(
    () => students.filter((s) => s.status === 'active'),
    [students]
  );

  const filteredByStatus = useMemo(
    () =>
      statusFilter === 'all'
        ? students
        : students.filter((s) => s.status === statusFilter),
    [students, statusFilter]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === activeStudents.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(activeStudents.map((s) => s.id));
    }
  };

  const handlePromote = () => {
    if (selectedIds.length === 0) {
      showAlert('ຍັງບໍ່ໄດ້ເລືອກນັກຮຽນ', 'ກະລຸນາເລືອກນັກຮຽນທີ່ຕ້ອງການເລື່ອນຊັ້ນ.');
      return;
    }

    showConfirm(
      'ຢືນຢັນການເລື່ອນຊັ້ນ',
      `ທ່ານຕ້ອງການເລື່ອນຊັ້ນນັກຮຽນ ${selectedIds.length} ຄົນ ຂຶ້ນຊັ້ນຖັດໄປແທ້ບໍ່?`,
      () => {
        promoteStudents(selectedIds);
        setSelectedIds([]);
        showAlert('ເລື່ອນຊັ້ນສຳເລັດ', 'ອັບເດດຊັ້ນຮຽນຂອງນັກຮຽນທີ່ເລືອກແລ້ວ.');
      },
      'ຢືນຢັນ'
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ເລື່ອນຊັ້ນ ແລະ ສະຖານະ"
        subtitle="ຈັດການການເລື່ອນຊັ້ນປະຈຳປີ ແລະ ສະຖານະນັກຮຽນ"
        accentColor={Colors.roles.admin.primary}
        onLogout={logout}
      />

      {/* Mode Switcher */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => setMode('promote')}
          style={[styles.tabBtn, mode === 'promote' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, mode === 'promote' && styles.tabTextActive]}>
            ເລື່ອນຊັ້ນຮຽນ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMode('status')}
          style={[styles.tabBtn, mode === 'status' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, mode === 'status' && styles.tabTextActive]}>
            ອັບເດດສະຖານະ
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {mode === 'promote' ? (
          <>
            <View style={styles.promoteToolbar}>
              <Text style={styles.toolbarInfo}>
                ນັກຮຽນກຳລັງຮຽນ ({activeStudents.length} ຄົນ) • ເລືອກແລ້ວ {selectedIds.length}
              </Text>
              <TouchableOpacity onPress={toggleSelectAll} style={styles.selectAllBtn}>
                <Text style={styles.selectAllText}>
                  {selectedIds.length === activeStudents.length
                    ? 'ຍົກເລີກທັງໝົດ'
                    : 'ເລືອກທັງໝົດ'}
                </Text>
              </TouchableOpacity>
            </View>

            {activeStudents.length === 0 ? (
              <Card>
                <EmptyState title="ບໍ່ມີນັກຮຽນທີ່ພ້ອມເລື່ອນຊັ້ນ" />
              </Card>
            ) : (
              <View style={styles.listGap}>
                {activeStudents.map((stu) => {
                  const checked = selectedIds.includes(stu.id);
                  const nextLabel =
                    stu.gradeLevel >= 7
                      ? 'ຈົບການສຶກສາ'
                      : `ມ.${stu.gradeLevel + 1}/${stu.className.split('/')[1] ?? '1'}`;
                  return (
                    <TouchableOpacity
                      key={stu.id}
                      activeOpacity={0.8}
                      onPress={() => toggleSelect(stu.id)}
                    >
                      <Card
                        style={[
                          styles.itemCard,
                          checked && {
                            borderColor: Colors.roles.admin.primary,
                            backgroundColor: '#FAF8FF',
                          },
                        ]}
                      >
                        <View style={styles.promoteRow}>
                          {checked ? (
                            <CheckSquare size={22} color={Colors.roles.admin.primary} />
                          ) : (
                            <Square size={22} color={Colors.textMuted} />
                          )}
                          <View style={{ flex: 1 }}>
                            <Text style={styles.studentName}>{stu.fullName}</Text>
                            <Text style={styles.studentSub}>
                              {stu.studentCode} • ຄະແນນສະເລ່ຍ {stu.gpa.toFixed(2)}
                            </Text>
                          </View>
                          <View style={styles.transitionPill}>
                            <Text style={styles.transitionText}>
                              {stu.className} → {nextLabel}
                            </Text>
                          </View>
                        </View>
                      </Card>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {activeStudents.length > 0 ? (
              <Button
                title={`ເລື່ອນຊັ້ນທີ່ເລືອກ (${selectedIds.length} ຄົນ)`}
                onPress={handlePromote}
                color={Colors.roles.admin.primary}
                icon={<ArrowUpCircle size={18} color={Colors.textInverse} />}
                style={{ marginTop: Spacing.xl }}
              />
            ) : null}
          </>
        ) : (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {(
                [
                  { key: 'all', label: 'ທັງໝົດ' },
                  { key: 'active', label: 'ກຳລັງຮຽນ' },
                  { key: 'transferred', label: 'ຍ້າຍໂຮງຮຽນ' },
                  { key: 'graduated', label: 'ຈົບການສຶກສາ' },
                ] as const
              ).map((item) => {
                const active = statusFilter === item.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    onPress={() => setStatusFilter(item.key)}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.listGap}>
              {filteredByStatus.map((stu) => {
                const meta = STATUS_META[stu.status];
                return (
                  <Card key={stu.id} style={styles.itemCard}>
                    <View style={styles.statusHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.studentName}>{stu.fullName}</Text>
                        <Text style={styles.studentSub}>
                          {stu.studentCode} • ຫ້ອງ {stu.className}
                        </Text>
                      </View>
                      <Badge label={meta.label} variant={meta.variant} />
                    </View>

                    <View style={styles.statusBtnRow}>
                      {(['active', 'transferred', 'graduated'] as StudentStatus[]).map(
                        (st) => {
                          const isCurrent = stu.status === st;
                          return (
                            <TouchableOpacity
                              key={st}
                              onPress={() => updateStudentStatus(stu.id, st)}
                              style={[
                                styles.statusToggleBtn,
                                isCurrent && styles.statusToggleBtnActive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusToggleText,
                                  isCurrent && styles.statusToggleTextActive,
                                ]}
                              >
                                {STATUS_META[st].label}
                              </Text>
                            </TouchableOpacity>
                          );
                        }
                      )}
                    </View>
                  </Card>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: Colors.surface,
  },
  tabText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  tabTextActive: {
    fontFamily: Fonts.semiBold,
    color: Colors.roles.admin.primary,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  promoteToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  toolbarInfo: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  selectAllBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Colors.roles.admin.soft,
  },
  selectAllText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.roles.admin.primary,
  },
  listGap: {
    gap: Spacing.sm,
  },
  itemCard: {
    padding: Spacing.md,
  },
  promoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  studentName: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  studentSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  transitionPill: {
    backgroundColor: Colors.roles.admin.soft,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  transitionText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.roles.admin.primary,
  },
  filterRow: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.roles.admin.primary,
    borderColor: Colors.roles.admin.primary,
  },
  filterChipText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: Colors.textInverse,
    fontFamily: Fonts.semiBold,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  statusBtnRow: {
    flexDirection: 'row',
    gap: 6,
  },
  statusToggleBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  statusToggleBtnActive: {
    backgroundColor: Colors.roles.admin.soft,
    borderColor: Colors.roles.admin.primary,
  },
  statusToggleText: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textSecondary,
  },
  statusToggleTextActive: {
    fontFamily: Fonts.semiBold,
    color: Colors.roles.admin.primary,
  },
});
