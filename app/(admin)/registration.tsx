import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowUpCircle, CheckSquare, Plus, Square, X } from 'lucide-react-native';
import { Badge, Button, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';
import { RegistrationType, StudentStatus } from '../../src/types';
import { showAlert, showConfirm } from '../../src/utils/alerts';

type Mode = 'registrations' | 'promote' | 'status';

const STATUS_META: Record<
  StudentStatus,
  { label: string; variant: 'success' | 'warning' | 'info' | 'danger' }
> = {
  active: { label: 'ກຳລັງຮຽນ', variant: 'success' },
  transferred: { label: 'ຍ້າຍໂຮງຮຽນ', variant: 'warning' },
  graduated: { label: 'ຈົບການສຶກສາ', variant: 'info' },
  dropped: { label: 'ອອກຮຽນ', variant: 'danger' },
};

const REG_TYPE_META: Record<
  RegistrationType,
  { label: string; variant: 'primary' | 'success' | 'warning' }
> = {
  new: { label: 'ລົງທະບຽນໃໝ່', variant: 'primary' },
  promoted: { label: 'ເລື່ອນຊັ້ນ', variant: 'success' },
  repeat: { label: 'ຮຽນຊ້ຳຊັ້ນ', variant: 'warning' },
};

export default function AdminRegistrationScreen() {
  const {
    students,
    classes,
    activeAcademicYear,
    registrations,
    studentStatusRecords,
    addRegistration,
    promoteStudents,
    updateStudentStatus,
    logout,
  } = useApp();

  const [mode, setMode] = useState<Mode>('registrations');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | StudentStatus>('all');

  // Registration modal state
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [pickedStudentId, setPickedStudentId] = useState(students[0]?.id ?? 'TMX01');
  const [pickedClassId, setPickedClassId] = useState(classes[0]?.id ?? 'CLS01');
  const [pickedRegType, setPickedRegType] = useState<RegistrationType>('new');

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

  const handleSaveRegistration = () => {
    if (!pickedStudentId || !pickedClassId) return;
    addRegistration({
      studentId: pickedStudentId,
      classId: pickedClassId,
      registrationType: pickedRegType,
    });
    setRegModalOpen(false);
    showAlert(
      'ລົງທະບຽນສຳເລັດ',
      'ບັນທຶກການລົງທະບຽນນັກຮຽນເຂົ້າຫ້ອງຮຽນ ແລະ ອັບເດດຂໍ້ມູນແລ້ວ.'
    );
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
        showAlert('ເລື່ອນຊັ້ນສຳເລັດ', 'ອັບເດດຊັ້ນຮຽນ ແລະ ສ້າງບັນທຶກການລົງທະບຽນໃໝ່ແລ້ວ.');
      },
      'ຢືນຢັນ'
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ລົງທະບຽນ ແລະ ສະຖານະ"
        subtitle={`ສົກຮຽນ ${activeAcademicYear.name} • ຈັດການ D10 & D11`}
        accentColor={Colors.roles.admin.primary}
        onLogout={logout}
      />

      {/* Mode Switcher */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => setMode('registrations')}
          style={[styles.tabBtn, mode === 'registrations' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, mode === 'registrations' && styles.tabTextActive]}>
            ລົງທະບຽນ ({registrations.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMode('promote')}
          style={[styles.tabBtn, mode === 'promote' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, mode === 'promote' && styles.tabTextActive]}>
            ເລື່ອນຊັ້ນ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMode('status')}
          style={[styles.tabBtn, mode === 'status' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, mode === 'status' && styles.tabTextActive]}>
            ສະຖານະ
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* MODE 1: REGISTRATIONS (D10) */}
        {mode === 'registrations' && (
          <>
            <View style={styles.promoteToolbar}>
              <Text style={styles.toolbarInfo}>
                ບັນທຶກລົງທະບຽນທັງໝົດ ({registrations.length} ລາຍການ)
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setPickedStudentId(students[0]?.id ?? 'TMX01');
                  setPickedClassId(classes[0]?.id ?? 'CLS01');
                  setPickedRegType('new');
                  setRegModalOpen(true);
                }}
                style={styles.newRegBtn}
              >
                <Plus size={15} color={Colors.textInverse} />
                <Text style={styles.newRegBtnText}>ລົງທະບຽນໃໝ່</Text>
              </TouchableOpacity>
            </View>

            {registrations.length === 0 ? (
              <Card>
                <EmptyState title="ຍັງບໍ່ມີຂໍ້ມູນການລົງທະບຽນ" />
              </Card>
            ) : (
              <View style={styles.listGap}>
                {registrations.map((reg) => {
                  const meta = REG_TYPE_META[reg.registrationType];
                  return (
                    <Card key={reg.id} style={styles.itemCard}>
                      <View style={styles.statusHeader}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.studentName}>
                            {reg.id} • {reg.studentName} ({reg.studentCode})
                          </Text>
                          <Text style={styles.studentSub}>
                            ຫ້ອງ {reg.className} • ສົກຮຽນ {reg.academicYear} (ພາກຮຽນ{' '}
                            {reg.semester === 1 ? 'I' : 'II'})
                          </Text>
                          <Text style={styles.recordMeta}>
                            ວັນທີ {reg.registeredAt} • ບັນທຶກໂດຍ {reg.recordedBy}
                          </Text>
                        </View>
                        <Badge label={meta.label} variant={meta.variant} />
                      </View>
                    </Card>
                  );
                })}
              </View>
            )}
          </>
        )}

        {/* MODE 2: ANNUAL PROMOTION (D10) */}
        {mode === 'promote' && (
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
        )}

        {/* MODE 3: STUDENT STATUSES (D11) */}
        {mode === 'status' && (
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
                  { key: 'dropped', label: 'ອອກຮຽນ' },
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
                      {(
                        ['active', 'transferred', 'graduated', 'dropped'] as StudentStatus[]
                      ).map((st) => {
                        const isCurrent = stu.status === st;
                        return (
                          <TouchableOpacity
                            key={st}
                            onPress={() => {
                              if (!isCurrent) updateStudentStatus(stu.id, st);
                            }}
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
                              numberOfLines={1}
                            >
                              {STATUS_META[st].label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </Card>
                );
              })}
            </View>

            {/* Recent Status History (D11) */}
            <Text style={[Typography.h3, { marginTop: Spacing.xl, marginBottom: Spacing.sm }]}>
              ປະຫວັດການປ່ຽນສະຖານະຫຼ້າສຸດ ({studentStatusRecords.length})
            </Text>
            <View style={styles.listGap}>
              {studentStatusRecords.slice(0, 8).map((rec) => {
                const meta = STATUS_META[rec.status];
                return (
                  <Card key={rec.id} style={styles.itemCard}>
                    <View style={styles.statusHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.studentName}>
                          {rec.id} • {rec.studentName} ({rec.studentCode})
                        </Text>
                        <Text style={styles.studentSub}>
                          {rec.note ?? meta.label} • {rec.updatedAt}
                        </Text>
                      </View>
                      <Badge label={meta.label} variant={meta.variant} />
                    </View>
                  </Card>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      {/* New Registration Modal */}
      <Modal
        visible={regModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setRegModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={Typography.h3}>ລົງທະບຽນນັກຮຽນເຂົ້າຫ້ອງຮຽນ</Text>
              <TouchableOpacity
                onPress={() => setRegModalOpen(false)}
                style={styles.closeBtn}
              >
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>ເລືອກນັກຮຽນ</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {students.map((stu) => {
                const active = stu.id === pickedStudentId;
                return (
                  <TouchableOpacity
                    key={stu.id}
                    onPress={() => setPickedStudentId(stu.id)}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {stu.studentCode} • {stu.fullName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.modalLabel}>ເລືອກຫ້ອງຮຽນ ({activeAcademicYear.name})</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {classes.map((cls) => {
                const active = cls.id === pickedClassId;
                return (
                  <TouchableOpacity
                    key={cls.id}
                    onPress={() => setPickedClassId(cls.id)}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      ຫ້ອງ {cls.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.modalLabel}>ປະເພດການລົງທະບຽນ</Text>
            <View style={[styles.statusBtnRow, { marginBottom: Spacing.lg }]}>
              {(['new', 'promoted', 'repeat'] as RegistrationType[]).map((rt) => {
                const active = pickedRegType === rt;
                return (
                  <TouchableOpacity
                    key={rt}
                    onPress={() => setPickedRegType(rt)}
                    style={[
                      styles.statusToggleBtn,
                      active && styles.statusToggleBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusToggleText,
                        active && styles.statusToggleTextActive,
                      ]}
                    >
                      {REG_TYPE_META[rt].label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.modalActions}>
              <Button
                title="ຍົກເລີກ"
                variant="outline"
                color={Colors.roles.admin.primary}
                onPress={() => setRegModalOpen(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="ບັນທຶກການລົງທະບຽນ"
                color={Colors.roles.admin.primary}
                onPress={handleSaveRegistration}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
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
    fontSize: 12,
    lineHeight: 19,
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
    gap: Spacing.sm,
  },
  toolbarInfo: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    flex: 1,
  },
  newRegBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.roles.admin.primary,
  },
  newRegBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textInverse,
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
    marginTop: 2,
  },
  recordMeta: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
    marginTop: 2,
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
    gap: Spacing.sm,
  },
  statusBtnRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: Spacing.sm,
  },
  statusToggleBtn: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 4,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalLabel: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
});
