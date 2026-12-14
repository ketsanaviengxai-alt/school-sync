import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Edit3, MinusCircle, PlusCircle, X } from 'lucide-react-native';
import { Badge, Button, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { ACADEMIC_MONTHS } from '../../src/data/mockData';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';
import { Student } from '../../src/types';
import { showAlert } from '../../src/utils/alerts';

type Mode = 'scores' | 'conduct';

export default function TeacherGradingScreen() {
  const { classes, subjects, students, scores, upsertScore, addConductLog, logout } =
    useApp();

  const [mode, setMode] = useState<Mode>('scores');
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id ?? 'cls-5-1');
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id ?? 'sub-math');
  const [selectedMonth, setSelectedMonth] = useState('ທັນວາ');

  // Score Edit Modal
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [scoreInput, setScoreInput] = useState('');
  const [noteInput, setNoteInput] = useState('');

  // Conduct Modal
  const [conductStudent, setConductStudent] = useState<Student | null>(null);
  const [conductType, setConductType] = useState<'positive' | 'negative'>('positive');
  const [pointsInput, setPointsInput] = useState('5');
  const [conductReason, setConductReason] = useState('');

  const classStudents = useMemo(
    () =>
      students.filter((s) => s.classId === selectedClassId && s.status === 'active'),
    [students, selectedClassId]
  );

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);

  const getStudentScore = (studentId: string) =>
    scores.find(
      (sc) =>
        sc.studentId === studentId &&
        sc.subjectId === selectedSubjectId &&
        sc.month === selectedMonth
    );

  const openScoreModal = (stu: Student) => {
    const existing = getStudentScore(stu.id);
    setEditingStudent(stu);
    setScoreInput(existing ? String(existing.score) : '');
    setNoteInput(existing?.teacherNote ?? '');
  };

  const handleSaveScore = () => {
    if (!editingStudent) return;
    const parsed = parseFloat(scoreInput);
    if (isNaN(parsed) || parsed < 0 || parsed > 10) {
      showAlert('ຄະແນນບໍ່ຖືກຕ້ອງ', 'ກະລຸນາປ້ອນຄະແນນລະຫວ່າງ 0 ຫາ 10.');
      return;
    }

    upsertScore({
      studentId: editingStudent.id,
      subjectId: selectedSubjectId,
      subjectName: selectedSubject?.name ?? 'ວິຊາຮຽນ',
      month: selectedMonth,
      score: parsed,
      teacherNote: noteInput.trim() || undefined,
    });

    setEditingStudent(null);
    showAlert(
      'ບັນທຶກຄະແນນສຳເລັດ',
      `ອັບເດດຄະແນນຂອງ ${editingStudent.fullName} ແລະ ຄິດໄລ່ຄະແນນສະເລ່ຍ/ອັນດັບໃໝ່ແລ້ວ.`
    );
  };

  const openConductModal = (stu: Student, type: 'positive' | 'negative') => {
    setConductStudent(stu);
    setConductType(type);
    setPointsInput('5');
    setConductReason('');
  };

  const handleSaveConduct = () => {
    if (!conductStudent) return;
    const pts = parseInt(pointsInput, 10);
    if (isNaN(pts) || pts <= 0 || pts > 50) {
      showAlert('ຄະແນນບໍ່ຖືກຕ້ອງ', 'ກະລຸນາປ້ອນຈຳນວນຄະແນນລະຫວ່າງ 1 ຫາ 50.');
      return;
    }
    if (!conductReason.trim()) {
      showAlert('ກະລຸນາປ້ອນເຫດຜົນ', 'ຕ້ອງລະບຸເຫດຜົນການບວກ ຫຼື ຫັກຄະແນນຄຸນສົມບັດ.');
      return;
    }

    const delta = conductType === 'positive' ? pts : -pts;
    addConductLog({
      studentId: conductStudent.id,
      pointsChange: delta,
      reason: conductReason.trim(),
      notifyStudent: true,
    });

    setConductStudent(null);
    showAlert(
      'ບັນທຶກສຳເລັດ',
      `${delta > 0 ? `ບວກ +${delta}` : `ຫັກ ${delta}`} ຄະແນນຄຸນສົມບັດໃຫ້ ${conductStudent.fullName} ແລະ ສົ່ງແຈ້ງເຕືອນແລ້ວ.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ຄະແນນ ແລະ ຄຸນສົມບັດ"
        subtitle="ປ້ອນຄະແນນປະຈຳເດືອນ ແລະ ບວກ/ຫັກຄະແນນຄຸນສົມບັດ"
        accentColor={Colors.roles.teacher.primary}
        onLogout={logout}
      />

      {/* Mode Switcher */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => setMode('scores')}
          style={[styles.tabBtn, mode === 'scores' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, mode === 'scores' && styles.tabTextActive]}>
            ບັນທຶກຄະແນນ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMode('conduct')}
          style={[styles.tabBtn, mode === 'conduct' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, mode === 'conduct' && styles.tabTextActive]}>
            ຄະແນນຄຸນສົມບັດ
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Filters */}
        <Card style={styles.filterCard}>
          <Text style={styles.filterLabel}>ເລືອກຫ້ອງຮຽນ</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {classes.map((cls) => {
              const active = cls.id === selectedClassId;
              return (
                <TouchableOpacity
                  key={cls.id}
                  onPress={() => setSelectedClassId(cls.id)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {cls.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {mode === 'scores' ? (
            <>
              <Text style={[styles.filterLabel, { marginTop: Spacing.md }]}>ເລືອກວິຊາ</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {subjects.map((sub) => {
                  const active = sub.id === selectedSubjectId;
                  return (
                    <TouchableOpacity
                      key={sub.id}
                      onPress={() => setSelectedSubjectId(sub.id)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {sub.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={[styles.filterLabel, { marginTop: Spacing.md }]}>ເດືອນ / ການສອບເສັງ</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {ACADEMIC_MONTHS.map((m) => {
                  const active = m === selectedMonth;
                  return (
                    <TouchableOpacity
                      key={m}
                      onPress={() => setSelectedMonth(m)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {m}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </>
          ) : null}
        </Card>

        {/* Student List */}
        {classStudents.length === 0 ? (
          <Card>
            <EmptyState title="ບໍ່ມີນັກຮຽນໃນຫ້ອງນີ້" />
          </Card>
        ) : (
          <View style={styles.listGap}>
            {classStudents.map((stu) => {
              const existingScore = getStudentScore(stu.id);
              return (
                <Card key={stu.id} style={styles.studentCard}>
                  <View style={styles.studentRow}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{stu.avatarInitials}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.studentName}>{stu.fullName}</Text>
                      <Text style={styles.studentMeta}>
                        {stu.studentCode} • ສະເລ່ຍ {stu.gpa.toFixed(2)} (ອັນດັບ {stu.classRank})
                      </Text>
                    </View>

                    {mode === 'scores' ? (
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => openScoreModal(stu)}
                        style={styles.scoreEditPill}
                      >
                        <Text style={styles.scoreValText}>
                          {existingScore ? `${existingScore.score.toFixed(1)}/10` : '--/10'}
                        </Text>
                        <Edit3 size={14} color={Colors.secondary} />
                      </TouchableOpacity>
                    ) : (
                      <Badge
                        label={`${stu.conductScore}/100`}
                        variant={
                          stu.conductScore >= 85
                            ? 'success'
                            : stu.conductScore >= 70
                            ? 'warning'
                            : 'danger'
                        }
                      />
                    )}
                  </View>

                  {mode === 'scores' && existingScore?.teacherNote ? (
                    <Text style={styles.notePreview}>
                      ໝາຍເຫດ: {existingScore.teacherNote}
                    </Text>
                  ) : null}

                  {mode === 'conduct' ? (
                    <View style={styles.conductActions}>
                      <TouchableOpacity
                        style={[styles.conductBtn, { backgroundColor: Colors.successBg }]}
                        onPress={() => openConductModal(stu, 'positive')}
                      >
                        <PlusCircle size={15} color={Colors.success} />
                        <Text style={[styles.conductBtnText, { color: Colors.success }]}>
                          ບວກຄະແນນ
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.conductBtn, { backgroundColor: Colors.dangerBg }]}
                        onPress={() => openConductModal(stu, 'negative')}
                      >
                        <MinusCircle size={15} color={Colors.danger} />
                        <Text style={[styles.conductBtnText, { color: Colors.danger }]}>
                          ຫັກຄະແນນ
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Score Modal */}
      <Modal
        visible={!!editingStudent}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingStudent(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={Typography.h3}>ບັນທຶກຄະແນນ</Text>
              <TouchableOpacity
                onPress={() => setEditingStudent(null)}
                style={styles.closeBtn}
              >
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSub}>
              {editingStudent?.fullName} • {selectedSubject?.name} ({selectedMonth})
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ຄະແນນ (0 - 10)</Text>
              <TextInput
                style={styles.input}
                value={scoreInput}
                onChangeText={setScoreInput}
                placeholder="ເຊັ່ນ: 8.5"
                placeholderTextColor={Colors.textMuted}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ໝາຍເຫດຄູ (ບໍ່ບັງຄັບ)</Text>
              <TextInput
                style={styles.input}
                value={noteInput}
                onChangeText={setNoteInput}
                placeholder="ເຊັ່ນ: ຕັ້ງໃຈຮຽນດີ, ຄວນທົບທວນເພີ່ມ..."
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.modalActions}>
              <Button
                title="ຍົກເລີກ"
                variant="outline"
                color={Colors.secondary}
                onPress={() => setEditingStudent(null)}
                style={{ flex: 1 }}
              />
              <Button
                title="ບັນທຶກ"
                color={Colors.secondary}
                onPress={handleSaveScore}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Conduct Modal */}
      <Modal
        visible={!!conductStudent}
        transparent
        animationType="slide"
        onRequestClose={() => setConductStudent(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={Typography.h3}>
                {conductType === 'positive'
                  ? 'ບວກຄະແນນຄຸນສົມບັດ (+)'
                  : 'ຫັກຄະແນນຄຸນສົມບັດ (-)'}
              </Text>
              <TouchableOpacity
                onPress={() => setConductStudent(null)}
                style={styles.closeBtn}
              >
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSub}>
              {conductStudent?.fullName} • ປັດຈຸບັນ {conductStudent?.conductScore}/100
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ຈຳນວນຄະແນນ</Text>
              <TextInput
                style={styles.input}
                value={pointsInput}
                onChangeText={setPointsInput}
                placeholder="5"
                placeholderTextColor={Colors.textMuted}
                keyboardType="number-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ເຫດຜົນ</Text>
              <TextInput
                style={[styles.input, { minHeight: 76 }]}
                value={conductReason}
                onChangeText={setConductReason}
                placeholder={
                  conductType === 'positive'
                    ? 'ເຊັ່ນ: ຊ່ວຍອະນາໄມຫ້ອງຮຽນ, ຊ່ວຍເຫຼືອໝູ່ເພື່ອນ...'
                    : 'ເຊັ່ນ: ມາຊ້າ, ບໍ່ໃສ່ຊຸດນັກຮຽນຖືກລະບຽບ...'
                }
                placeholderTextColor={Colors.textMuted}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.modalActions}>
              <Button
                title="ຍົກເລີກ"
                variant="outline"
                color={conductType === 'positive' ? Colors.success : Colors.danger}
                onPress={() => setConductStudent(null)}
                style={{ flex: 1 }}
              />
              <Button
                title="ຢືນຢັນ"
                color={conductType === 'positive' ? Colors.success : Colors.danger}
                onPress={handleSaveConduct}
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
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  tabTextActive: {
    fontFamily: Fonts.semiBold,
    color: Colors.secondary,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  filterCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  filterLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  chipRow: {
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  chipText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.textInverse,
    fontFamily: Fonts.semiBold,
  },
  listGap: {
    gap: Spacing.sm,
  },
  studentCard: {
    padding: Spacing.md,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: Colors.secondarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.secondary,
  },
  studentName: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  studentMeta: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
  },
  scoreEditPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.secondarySoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.md,
  },
  scoreValText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.secondary,
  },
  notePreview: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  conductActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  conductBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: Radius.sm,
  },
  conductBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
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
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSub: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
});
