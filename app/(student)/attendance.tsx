import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertCircle,
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react-native';
import { Badge, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { Colors, Fonts, Radius, Spacing } from '../../src/theme/theme';
import { AttendanceStatus } from '../../src/types';

type SubTab = 'attendance' | 'conduct';

const STATUS_META: Record<
  AttendanceStatus,
  { label: string; variant: 'success' | 'warning' | 'danger' | 'info' }
> = {
  present: { label: 'ມາຮຽນ', variant: 'success' },
  excused: { label: 'ຂາດມີເຫດຜົນ', variant: 'warning' },
  unexcused: { label: 'ຂາດບໍ່ມີເຫດຜົນ', variant: 'danger' },
  late: { label: 'ມາຊ້າ', variant: 'info' },
};

export default function StudentAttendanceScreen() {
  const {
    currentStudent,
    attendance,
    conductLogs,
    getStudentAbsenceSummary,
    logout,
  } = useApp();
  const [activeTab, setActiveTab] = useState<SubTab>('attendance');

  const records = useMemo(
    () => attendance.filter((a) => a.studentId === currentStudent?.id),
    [attendance, currentStudent?.id]
  );

  const logs = useMemo(
    () => conductLogs.filter((c) => c.studentId === currentStudent?.id),
    [conductLogs, currentStudent?.id]
  );

  const summary = getStudentAbsenceSummary(currentStudent?.id);

  if (!currentStudent) return null;

  const conductPercent = Math.min(100, Math.max(0, currentStudent.conductScore));
  const conductColor =
    conductPercent >= 85
      ? Colors.success
      : conductPercent >= 70
      ? Colors.warning
      : Colors.danger;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ການຂາດຮຽນ ແລະ ຄຸນສົມບັດ"
        subtitle={`${currentStudent.fullName} • ຫ້ອງ ${currentStudent.className}`}
        accentColor={Colors.roles.student.primary}
        onLogout={logout}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Conduct Score Banner */}
        <Card style={styles.conductBanner}>
          <View style={styles.conductTop}>
            <View style={styles.conductLeft}>
              <View style={[styles.shieldBox, { backgroundColor: Colors.successBg }]}>
                <ShieldCheck size={22} color={conductColor} />
              </View>
              <View>
                <Text style={styles.conductLabel}>ຄະແນນຄຸນສົມບັດປັດຈຸບັນ</Text>
                <Text style={[styles.conductValue, { color: conductColor }]}>
                  {currentStudent.conductScore}{' '}
                  <Text style={styles.conductMax}>/ 100 ຄະແນນ</Text>
                </Text>
              </View>
            </View>
            <Badge
              label={
                conductPercent >= 90
                  ? 'ດີເລີດ'
                  : conductPercent >= 80
                  ? 'ດີ'
                  : 'ຄວນປັບປຸງ'
              }
              variant={
                conductPercent >= 85
                  ? 'success'
                  : conductPercent >= 70
                  ? 'warning'
                  : 'danger'
              }
            />
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${conductPercent}%`, backgroundColor: conductColor },
              ]}
            />
          </View>
        </Card>

        {/* Absence Summary Banner (Count & Hours) */}
        <Card style={styles.absenceSummaryCard}>
          <View style={styles.absenceSummaryHeader}>
            <Text style={styles.absenceSummaryTitle}>ສະຫຼຸບການຂາດຮຽນລວມ</Text>
            <Badge
              label={`${summary.totalAbsences} ຄັ້ງ • ${summary.totalAbsenceHours} ຊົ່ວໂມງ`}
              variant={summary.unexcusedCount > 0 ? 'danger' : summary.totalAbsences > 0 ? 'warning' : 'success'}
            />
          </View>
          <Text style={styles.absenceSummarySub}>
            ມີເຫດຜົນ: {summary.excusedCount} ຄັ້ງ ({summary.excusedHours} ຊມ.)  •  ບໍ່ມີເຫດຜົນ: {summary.unexcusedCount} ຄັ້ງ ({summary.unexcusedHours} ຊມ.)
          </Text>
        </Card>

        {/* Attendance Summary Stats */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { borderColor: Colors.successBg }]}>
            <CheckCircle2 size={18} color={Colors.success} />
            <Text style={styles.statNum}>{summary.presentCount}</Text>
            <Text style={styles.statTitle}>ມາຮຽນ</Text>
          </View>
          <View style={[styles.statCard, { borderColor: Colors.warningBg }]}>
            <AlertCircle size={18} color={Colors.warning} />
            <Text style={styles.statNum}>{summary.excusedCount}</Text>
            <Text style={styles.statTitle}>ຂາດມີເຫດ</Text>
          </View>
          <View style={[styles.statCard, { borderColor: Colors.dangerBg }]}>
            <AlertCircle size={18} color={Colors.danger} />
            <Text style={styles.statNum}>{summary.unexcusedCount}</Text>
            <Text style={styles.statTitle}>ຂາດບໍ່ມີເຫດ</Text>
          </View>
          <View style={[styles.statCard, { borderColor: Colors.infoBg }]}>
            <Clock size={18} color={Colors.info} />
            <Text style={styles.statNum}>{summary.lateCount}</Text>
            <Text style={styles.statTitle}>ມາຊ້າ</Text>
          </View>
        </View>

        {/* Switcher */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            onPress={() => setActiveTab('attendance')}
            style={[styles.tabBtn, activeTab === 'attendance' && styles.tabBtnActive]}
          >
            <Text
              style={[styles.tabText, activeTab === 'attendance' && styles.tabTextActive]}
            >
              ປະຫວັດການມາຮຽນ ({records.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('conduct')}
            style={[styles.tabBtn, activeTab === 'conduct' && styles.tabBtnActive]}
          >
            <Text
              style={[styles.tabText, activeTab === 'conduct' && styles.tabTextActive]}
            >
              ປະຫວັດຄຸນສົມບັດ ({logs.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* List Content */}
        {activeTab === 'attendance' ? (
          records.length === 0 ? (
            <Card>
              <EmptyState title="ຍັງບໍ່ມີປະຫວັດການເຊັກຊື່" />
            </Card>
          ) : (
            <View style={styles.listGap}>
              {records.map((item) => {
                const meta = STATUS_META[item.status];
                return (
                  <Card key={item.id} style={styles.itemCard}>
                    <View style={styles.itemHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle}>{item.subjectName}</Text>
                        <Text style={styles.itemSub}>
                          ວັນທີ {item.date} • {item.period} ({item.hours ?? 2} ຊົ່ວໂມງ)
                        </Text>
                      </View>
                      <Badge label={meta.label} variant={meta.variant} />
                    </View>
                    {item.note ? (
                      <View style={styles.noteBox}>
                        <Text style={styles.noteText}>ເຫດຜົນ: {item.note}</Text>
                      </View>
                    ) : null}
                    <Text style={styles.recorderText}>ບັນທຶກໂດຍ: {item.recordedBy}</Text>
                  </Card>
                );
              })}
            </View>
          )
        ) : logs.length === 0 ? (
          <Card>
            <EmptyState title="ຍັງບໍ່ມີປະຫວັດຄະແນນຄຸນສົມບັດ" />
          </Card>
        ) : (
          <View style={styles.listGap}>
            {logs.map((log) => {
              const isPositive = log.pointsChange >= 0;
              return (
                <Card key={log.id} style={styles.itemCard}>
                  <View style={styles.conductRow}>
                    <View
                      style={[
                        styles.conductIconWrap,
                        {
                          backgroundColor: isPositive
                            ? Colors.successBg
                            : Colors.dangerBg,
                        },
                      ]}
                    >
                      {isPositive ? (
                        <ArrowUpCircle size={20} color={Colors.success} />
                      ) : (
                        <ArrowDownCircle size={20} color={Colors.danger} />
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{log.reason}</Text>
                      <Text style={styles.itemSub}>
                        ວັນທີ {log.date} • {log.recordedBy}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.pointsBadge,
                        { color: isPositive ? Colors.success : Colors.danger },
                      ]}
                    >
                      {isPositive ? `+${log.pointsChange}` : log.pointsChange}
                    </Text>
                  </View>
                </Card>
              );
            })}
          </View>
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
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  conductBanner: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  conductTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  conductLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  shieldBox: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  conductLabel: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  conductValue: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    lineHeight: 30,
    fontVariant: ['tabular-nums'],
  },
  conductMax: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.textMuted,
  },
  progressTrack: {
    height: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.full,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  absenceSummaryCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  absenceSummaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 4,
  },
  absenceSummaryTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  absenceSummarySub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  statNum: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.textPrimary,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  statTitle: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    padding: 4,
    marginBottom: Spacing.lg,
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
    color: Colors.primary,
  },
  listGap: {
    gap: Spacing.sm,
  },
  itemCard: {
    padding: Spacing.md,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  itemTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  itemSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  noteBox: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  noteText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textPrimary,
  },
  recorderText: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
  conductRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  conductIconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointsBadge: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 26,
    minWidth: 38,
    textAlign: 'right',
  },
});
