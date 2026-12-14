import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Calendar, CheckCheck, Save } from 'lucide-react-native';
import { Badge, Button, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { PERIOD_OPTIONS } from '../../src/data/mockData';
import { todayISO } from '../../src/services/schoolCalculations';
import { Colors, Fonts, Radius, Spacing } from '../../src/theme/theme';
import { AttendanceStatus } from '../../src/types';
import { showAlert } from '../../src/utils/alerts';

const STATUS_BUTTONS: {
  status: AttendanceStatus;
  shortLabel: string;
  activeBg: string;
  activeText: string;
}[] = [
  { status: 'present', shortLabel: 'ມາ', activeBg: Colors.success, activeText: '#FFFFFF' },
  { status: 'excused', shortLabel: 'ຂາດມີເຫດ', activeBg: Colors.warning, activeText: '#FFFFFF' },
  { status: 'unexcused', shortLabel: 'ຂາດບໍ່ມີເຫດ', activeBg: Colors.danger, activeText: '#FFFFFF' },
  { status: 'late', shortLabel: 'ມາຊ້າ', activeBg: Colors.info, activeText: '#FFFFFF' },
];

export default function TeacherAttendanceScreen() {
  const {
    classes,
    subjects,
    students,
    attendance,
    getStudentAbsenceSummary,
    saveAttendanceBatch,
    logout,
  } = useApp();

  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id ?? 'cls-5-1');
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id ?? 'sub-math');
  const [selectedPeriodIdx, setSelectedPeriodIdx] = useState(0);
  const [date, setDate] = useState(todayISO());
  const [notifyUnexcused, setNotifyUnexcused] = useState(true);
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>({});
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});

  const classStudents = useMemo(
    () =>
      students.filter((s) => s.classId === selectedClassId && s.status === 'active'),
    [students, selectedClassId]
  );

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);
  const selectedPeriod = PERIOD_OPTIONS[selectedPeriodIdx] ?? PERIOD_OPTIONS[0];

  // Hydrate statusMap & noteMap from existing attendance records for (class, subject, date)
  useEffect(() => {
    const existingRecords = attendance.filter(
      (rec) =>
        rec.classId === selectedClassId &&
        rec.subjectId === selectedSubjectId &&
        rec.date === date.trim()
    );

    const nextStatus: Record<string, AttendanceStatus> = {};
    const nextNotes: Record<string, string> = {};

    classStudents.forEach((s) => {
      const found = existingRecords.find((r) => r.studentId === s.id);
      nextStatus[s.id] = found ? found.status : 'present';
      nextNotes[s.id] = found?.note ?? '';
    });

    setStatusMap(nextStatus);
    setNoteMap(nextNotes);
  }, [selectedClassId, selectedSubjectId, date, classStudents, attendance]);

  const counts = useMemo(() => {
    const c = { present: 0, excused: 0, unexcused: 0, late: 0 };
    classStudents.forEach((s) => {
      const st = statusMap[s.id] ?? 'present';
      c[st] += 1;
    });
    return c;
  }, [classStudents, statusMap]);

  const markAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {};
    classStudents.forEach((s) => {
      next[s.id] = 'present';
    });
    setStatusMap(next);
  };

  const handleSave = () => {
    if (classStudents.length === 0) return;
    const cleanDate = date.trim() || todayISO();

    saveAttendanceBatch({
      classId: selectedClassId,
      subjectId: selectedSubjectId,
      subjectName: selectedSubject?.name ?? 'ວິຊາຮຽນ',
      date: cleanDate,
      period: selectedPeriod.label,
      hours: selectedPeriod.hours,
      notifyUnexcused,
      entries: classStudents.map((s) => ({
        studentId: s.id,
        status: statusMap[s.id] ?? 'present',
        note: noteMap[s.id]?.trim() || undefined,
      })),
    });

    const alertSuffix =
      notifyUnexcused && counts.unexcused > 0
        ? `\n\nສົ່ງແຈ້ງເຕືອນຂາດຮຽນຫານັກຮຽນ/ຜູ້ປົກຄອງ ${counts.unexcused} ຄົນ ອັດຕະໂນມັດແລ້ວ.`
        : '';

    showAlert(
      'ບັນທຶກການເຊັກຊື່ສຳເລັດ',
      `ວັນທີ ${cleanDate} (${selectedPeriod.label})\nມາ ${counts.present} • ຂາດມີເຫດ ${counts.excused} • ຂາດບໍ່ມີເຫດ ${counts.unexcused} • ມາຊ້າ ${counts.late}${alertSuffix}`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ເຊັກຊື່ນັກຮຽນ"
        subtitle="ເລືອກຫ້ອງ, ວິຊາ, ວັນທີ ແລະ ອັບເດດສະຫຼຸບການຂາດຮຽນ"
        accentColor={Colors.roles.teacher.primary}
        onLogout={logout}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Filter Card */}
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

          <Text style={[styles.filterLabel, { marginTop: Spacing.md }]}>ຊົ່ວໂມງຮຽນ</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {PERIOD_OPTIONS.map((opt, idx) => {
              const active = idx === selectedPeriodIdx;
              return (
                <TouchableOpacity
                  key={opt.label}
                  onPress={() => setSelectedPeriodIdx(idx)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {opt.label} ({opt.hours} ຊມ.)
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.dateRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.filterLabel, { marginTop: Spacing.md }]}>ວັນທີ</Text>
              <View style={styles.dateInputWrap}>
                <Calendar size={16} color={Colors.textMuted} />
                <TextInput
                  style={styles.dateInput}
                  value={date}
                  onChangeText={setDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
            </View>
            <TouchableOpacity style={styles.markAllBtn} onPress={markAllPresent}>
              <CheckCheck size={16} color={Colors.secondary} />
              <Text style={styles.markAllText}>ມາທັງໝົດ</Text>
            </TouchableOpacity>
          </View>

          {/* Auto-notify toggle */}
          <View style={styles.notifyToggleRow}>
            <View style={styles.notifyToggleLeft}>
              <Bell size={15} color={Colors.secondary} />
              <Text style={styles.notifyToggleText}>
                ແຈ້ງເຕືອນຜູ້ປົກຄອງອັດຕະໂນມັດເມື່ອຂາດບໍ່ມີເຫດ
              </Text>
            </View>
            <Switch
              value={notifyUnexcused}
              onValueChange={setNotifyUnexcused}
              trackColor={{ false: Colors.border, true: Colors.roles.teacher.border }}
              thumbColor={notifyUnexcused ? Colors.secondary : Colors.textMuted}
            />
          </View>
        </Card>

        {/* Live Summary Strip */}
        <View style={styles.summaryStrip}>
          <View style={[styles.sumPill, { backgroundColor: Colors.successBg }]}>
            <Text style={[styles.sumText, { color: Colors.success }]}>
              ມາ: {counts.present}
            </Text>
          </View>
          <View style={[styles.sumPill, { backgroundColor: Colors.warningBg }]}>
            <Text style={[styles.sumText, { color: Colors.warning }]}>
              ມີເຫດ: {counts.excused}
            </Text>
          </View>
          <View style={[styles.sumPill, { backgroundColor: Colors.dangerBg }]}>
            <Text style={[styles.sumText, { color: Colors.danger }]}>
              ບໍ່ມີເຫດ: {counts.unexcused}
            </Text>
          </View>
          <View style={[styles.sumPill, { backgroundColor: Colors.infoBg }]}>
            <Text style={[styles.sumText, { color: Colors.info }]}>
              ຊ້າ: {counts.late}
            </Text>
          </View>
        </View>

        {/* Student List */}
        {classStudents.length === 0 ? (
          <Card>
            <EmptyState title="ບໍ່ມີນັກຮຽນກຳລັງຮຽນໃນຫ້ອງນີ້" />
          </Card>
        ) : (
          <View style={styles.listGap}>
            {classStudents.map((stu, index) => {
              const currentStatus = statusMap[stu.id] ?? 'present';
              const absSummary = getStudentAbsenceSummary(stu.id);
              return (
                <Card key={stu.id} style={styles.studentCard}>
                  <View style={styles.studentTop}>
                    <View style={styles.indexCircle}>
                      <Text style={styles.indexText}>{index + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.studentName}>{stu.fullName}</Text>
                      <Text style={styles.studentCode}>
                        {stu.studentCode} • ຂາດສະສົມ: {absSummary.totalAbsences} ຄັ້ງ ({absSummary.totalAbsenceHours} ຊມ.)
                      </Text>
                    </View>
                    {absSummary.unexcusedCount > 0 ? (
                      <Badge
                        label={`ບໍ່ມີເຫດ ${absSummary.unexcusedCount}`}
                        variant="danger"
                      />
                    ) : null}
                  </View>

                  <View style={styles.statusBtnRow}>
                    {STATUS_BUTTONS.map((btn) => {
                      const selected = currentStatus === btn.status;
                      return (
                        <TouchableOpacity
                          key={btn.status}
                          activeOpacity={0.8}
                          onPress={() =>
                            setStatusMap((prev) => ({
                              ...prev,
                              [stu.id]: btn.status,
                            }))
                          }
                          style={[
                            styles.statusToggleBtn,
                            selected && {
                              backgroundColor: btn.activeBg,
                              borderColor: btn.activeBg,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusToggleText,
                              selected && {
                                color: btn.activeText,
                                fontFamily: Fonts.semiBold,
                              },
                            ]}
                            numberOfLines={1}
                          >
                            {btn.shortLabel}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {currentStatus !== 'present' ? (
                    <TextInput
                      style={styles.noteInput}
                      value={noteMap[stu.id] ?? ''}
                      onChangeText={(txt) =>
                        setNoteMap((prev) => ({ ...prev, [stu.id]: txt }))
                      }
                      placeholder="ໝາຍເຫດເພີ່ມເຕີມ (ເຊັ່ນ: ປ່ວຍ, ມາຊ້າ 10 ນາທີ...)"
                      placeholderTextColor={Colors.textMuted}
                    />
                  ) : null}
                </Card>
              );
            })}
          </View>
        )}

        {classStudents.length > 0 ? (
          <Button
            title="ບັນທຶກການເຊັກຊື່"
            onPress={handleSave}
            color={Colors.secondary}
            icon={<Save size={18} color={Colors.textInverse} />}
            style={{ marginTop: Spacing.xl }}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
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
    paddingVertical: 7,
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
  dateRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  dateInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 42,
  },
  dateInput: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.secondarySoft,
    borderWidth: 1,
    borderColor: Colors.roles.teacher.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 42,
  },
  markAllText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.secondary,
  },
  notifyToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  notifyToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  notifyToggleText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    flex: 1,
  },
  summaryStrip: {
    flexDirection: 'row',
    gap: Spacing.xs + 2,
    marginBottom: Spacing.md,
  },
  sumPill: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  sumText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    lineHeight: 16,
  },
  listGap: {
    gap: Spacing.sm,
  },
  studentCard: {
    padding: Spacing.md,
  },
  studentTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  indexCircle: {
    width: 30,
    height: 30,
    borderRadius: Radius.full,
    backgroundColor: Colors.secondarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  indexText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.secondary,
  },
  studentName: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  studentCode: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
  },
  statusBtnRow: {
    flexDirection: 'row',
    gap: 6,
  },
  statusToggleBtn: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceSubtle,
    alignItems: 'center',
  },
  statusToggleText: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textSecondary,
  },
  noteInput: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textPrimary,
  },
});
