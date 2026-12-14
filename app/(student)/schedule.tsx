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
import {
  CalendarDays,
  Clock,
  FilePlus2,
  MapPin,
  User,
  X,
} from 'lucide-react-native';
import { Badge, Button, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { DAY_LABELS } from '../../src/data/mockData';
import { getTodayDayOfWeek, todayISO } from '../../src/services/schoolCalculations';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';
import { DayOfWeek, LeaveRequestStatus } from '../../src/types';
import { showAlert } from '../../src/utils/alerts';

const DAYS: DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri'];

const LEAVE_STATUS_META: Record<
  LeaveRequestStatus,
  { label: string; variant: 'warning' | 'success' | 'danger' }
> = {
  pending: { label: 'ລໍຖ້າອະນຸມັດ', variant: 'warning' },
  approved: { label: 'ອະນຸມັດແລ້ວ', variant: 'success' },
  rejected: { label: 'ປະຕິເສດ', variant: 'danger' },
};

export default function StudentScheduleScreen() {
  const { currentStudent, timetable, leaveRequests, submitLeaveRequest, logout } = useApp();

  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(getTodayDayOfWeek());
  const [modalVisible, setModalVisible] = useState(false);
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(todayISO());
  const [reason, setReason] = useState('');

  const daySlots = useMemo(
    () =>
      timetable
        .filter((t) => t.classId === currentStudent?.classId && t.day === selectedDay)
        .sort((a, b) => a.period - b.period),
    [timetable, currentStudent?.classId, selectedDay]
  );

  const myRequests = useMemo(
    () => leaveRequests.filter((r) => r.studentId === currentStudent?.id),
    [leaveRequests, currentStudent?.id]
  );

  const handleSubmitLeave = () => {
    if (!currentStudent) return;
    if (!startDate.trim() || !endDate.trim() || !reason.trim()) {
      showAlert('ຂໍ້ມູນບໍ່ຄົບຖ້ວນ', 'ກະລຸນາປ້ອນວັນທີ ແລະ ເຫດຜົນການລາພັກໃຫ້ຄົບ.');
      return;
    }

    submitLeaveRequest({
      studentId: currentStudent.id,
      startDate: startDate.trim(),
      endDate: endDate.trim(),
      reason: reason.trim(),
    });

    setReason('');
    setModalVisible(false);
    showAlert('ສົ່ງຄຳຂໍສຳເລັດ', 'ຄຳຂໍລາພັກຂອງທ່ານຖືກສົ່ງໄປຫາຄູປະຈຳຫ້ອງແລ້ວ.');
  };

  if (!currentStudent) return null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ຕາຕະລາງຮຽນ ແລະ ຂໍລາພັກ"
        subtitle={`ຫ້ອງ ${currentStudent.className} • ວັນຈັນ - ວັນສຸກ`}
        accentColor={Colors.roles.student.primary}
        onLogout={logout}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Day Selector Pills */}
        <View style={styles.dayRow}>
          {DAYS.map((day) => {
            const active = day === selectedDay;
            return (
              <TouchableOpacity
                key={day}
                onPress={() => setSelectedDay(day)}
                style={[styles.dayPill, active && styles.dayPillActive]}
              >
                <Text style={[styles.dayPillText, active && styles.dayPillTextActive]}>
                  {DAY_LABELS[day].short}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Timetable Section */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <CalendarDays size={17} color={Colors.primary} />
            <Text style={Typography.h3}>{DAY_LABELS[selectedDay].full}</Text>
          </View>
          <Text style={Typography.caption}>{daySlots.length} ຊົ່ວໂມງ</Text>
        </View>

        {daySlots.length === 0 ? (
          <Card style={{ marginBottom: Spacing.xl }}>
            <EmptyState title="ບໍ່ມີຊົ່ວໂມງຮຽນໃນມື້ນີ້" />
          </Card>
        ) : (
          <View style={[styles.listGap, { marginBottom: Spacing.xl }]}>
            {daySlots.map((slot) => (
              <Card key={slot.id} style={styles.slotCard}>
                <View style={styles.slotRow}>
                  <View style={styles.periodCol}>
                    <Text style={styles.periodNum}>ຊມ.{slot.period}</Text>
                    <Text style={styles.periodTime}>{slot.timeRange.split(' - ')[0]}</Text>
                  </View>
                  <View style={styles.slotBody}>
                    <Text style={styles.slotSubject}>{slot.subjectName}</Text>
                    <View style={styles.slotMetaRow}>
                      <Clock size={12} color={Colors.textMuted} />
                      <Text style={styles.slotMeta}>{slot.timeRange}</Text>
                    </View>
                    <View style={styles.slotMetaRow}>
                      <User size={12} color={Colors.textMuted} />
                      <Text style={styles.slotMeta}>{slot.teacherName}</Text>
                    </View>
                  </View>
                  <View style={styles.roomBadge}>
                    <MapPin size={12} color={Colors.primary} />
                    <Text style={styles.roomText}>{slot.room}</Text>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Leave Requests Section */}
        <View style={styles.sectionHeader}>
          <Text style={Typography.h3}>ຄຳຂໍລາພັກຂອງຂ້ອຍ ({myRequests.length})</Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setModalVisible(true)}
            style={styles.newLeaveBtn}
          >
            <FilePlus2 size={15} color={Colors.textInverse} />
            <Text style={styles.newLeaveText}>ຂໍລາພັກ</Text>
          </TouchableOpacity>
        </View>

        {myRequests.length === 0 ? (
          <Card>
            <EmptyState
              title="ຍັງບໍ່ມີຄຳຂໍລາພັກ"
              description="ກົດປຸ່ມ 'ຂໍລາພັກ' ດ້ານເທິງເພື່ອສົ່ງຄຳຮ້ອງຫາຄູປະຈຳຫ້ອງ."
            />
          </Card>
        ) : (
          <View style={styles.listGap}>
            {myRequests.map((req) => {
              const meta = LEAVE_STATUS_META[req.status];
              return (
                <Card key={req.id} style={styles.leaveCard}>
                  <View style={styles.leaveHeader}>
                    <Text style={styles.leaveDate}>
                      {req.startDate === req.endDate
                        ? `ວັນທີ ${req.startDate}`
                        : `${req.startDate} ຫາ ${req.endDate}`}
                    </Text>
                    <Badge label={meta.label} variant={meta.variant} />
                  </View>
                  <Text style={styles.leaveReason}>{req.reason}</Text>
                  <Text style={styles.leaveMeta}>ສົ່ງເມື່ອ: {req.submittedAt}</Text>
                  {req.reviewNote ? (
                    <View style={styles.reviewNoteBox}>
                      <Text style={styles.reviewNoteText}>
                        ຄຳເຫັນຄູ ({req.reviewedBy}): {req.reviewNote}
                      </Text>
                    </View>
                  ) : null}
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Submit Leave Request Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={Typography.h3}>ສົ່ງຄຳຂໍລາພັກ</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeBtn}
              >
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ວັນທີເລີ່ມລາ (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={startDate}
                onChangeText={setStartDate}
                placeholder="2026-12-12"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ຫາວັນທີ (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={endDate}
                onChangeText={setEndDate}
                placeholder="2026-12-12"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ເຫດຜົນການລາພັກ</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={reason}
                onChangeText={setReason}
                placeholder="ເຊັ່ນ: ເປັນໄຂ້ຫວັດ, ໄປກວດສຸຂະພາບ, ຕິດທຸລະຄອບຄົວ..."
                placeholderTextColor={Colors.textMuted}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.modalActions}>
              <Button
                title="ຍົກເລີກ"
                variant="outline"
                onPress={() => setModalVisible(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="ສົ່ງຄຳຂໍ"
                onPress={handleSubmitLeave}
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
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  dayRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  dayPill: {
    flex: 1,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  dayPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dayPillText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  dayPillTextActive: {
    color: Colors.textInverse,
    fontFamily: Fonts.semiBold,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  listGap: {
    gap: Spacing.sm,
  },
  slotCard: {
    padding: Spacing.md,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  periodCol: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm + 2,
    alignItems: 'center',
    minWidth: 56,
  },
  periodNum: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.primary,
  },
  periodTime: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textSecondary,
  },
  slotBody: {
    flex: 1,
  },
  slotSubject: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  slotMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  slotMeta: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  roomBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceSubtle,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  roomText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.primary,
  },
  newLeaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.full,
  },
  newLeaveText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textInverse,
  },
  leaveCard: {
    padding: Spacing.md,
  },
  leaveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  leaveDate: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  leaveReason: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  leaveMeta: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
    marginTop: 6,
  },
  reviewNoteBox: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
  },
  reviewNoteText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.primaryDark,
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
  textArea: {
    minHeight: 88,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
});
