import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  BellRing,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Clock,
  FileCheck2,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react-native';
import { Badge, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { DAY_LABELS, SCHOOL_INFO } from '../../src/data/mockData';
import { formatLaoAddress, getTodayDayOfWeek } from '../../src/services/schoolCalculations';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';

export default function TeacherDashboardScreen() {
  const router = useRouter();
  const {
    currentTeacher,
    activeAcademicYear,
    timetable,
    leaveRequests,
    students,
    classes,
    logout,
  } = useApp();

  const teacher = currentTeacher;
  const todayDay = getTodayDayOfWeek();

  const homeroomClass = useMemo(
    () => classes.find((c) => c.id === teacher?.homeroomClassId),
    [classes, teacher?.homeroomClassId]
  );

  const todaySchedule = useMemo(
    () =>
      timetable
        .filter((t) => t.teacherId === teacher?.id && t.day === todayDay)
        .sort((a, b) => a.period - b.period),
    [timetable, teacher?.id, todayDay]
  );

  const pendingLeavesCount = useMemo(
    () => leaveRequests.filter((r) => r.status === 'pending').length,
    [leaveRequests]
  );

  const homeroomStudentCount = useMemo(
    () => students.filter((s) => s.classId === teacher?.homeroomClassId).length,
    [students, teacher?.homeroomClassId]
  );

  if (!teacher) return null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ໜ້າຫຼັກຄູ-ອາຈານ"
        subtitle={`${SCHOOL_INFO.shortName} • ສົກຮຽນ ${activeAcademicYear.name}`}
        accentColor={Colors.roles.teacher.primary}
        onLogout={logout}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Teacher Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{teacher.avatarInitials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.teacherName} numberOfLines={1}>
                {teacher.fullName}
              </Text>
              <Text style={styles.teacherMeta}>
                ລະຫັດ: {teacher.teacherCode} • ຕຳແໜ່ງ: {teacher.position || 'ຄູສອນປະຈຳວິຊາ'}
              </Text>
              <Text style={styles.homeroomText}>
                ພາກວິຊາ {teacher.department}
                {homeroomClass
                  ? ` • ຄູປະຈຳຫ້ອງ ${homeroomClass.name} (${homeroomClass.roomNumber})`
                  : ''}
              </Text>
              <View style={styles.addressMetaRow}>
                <MapPin size={12} color="rgba(255,255,255,0.8)" />
                <Text style={styles.addressMeta} numberOfLines={1}>
                  {formatLaoAddress(
                    teacher.village,
                    teacher.district,
                    teacher.province,
                    teacher.address
                  )}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatNum}>{todaySchedule.length}</Text>
              <Text style={styles.heroStatLabel}>ຊົ່ວໂມງມື້ນີ້</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatNum}>{homeroomStudentCount}</Text>
              <Text style={styles.heroStatLabel}>ນັກຮຽນປະຈຳຫ້ອງ</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatNum}>{pendingLeavesCount}</Text>
              <Text style={styles.heroStatLabel}>ລໍຖ້າອະນຸມັດລາ</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={[Typography.h3, { marginBottom: Spacing.sm }]}>
          ເມນູດ່ວນສຳລັບຄູ
        </Text>
        <View style={styles.quickGrid}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.quickTile}
            onPress={() => router.push('/(teacher)/attendance')}
          >
            <View style={[styles.quickIcon, { backgroundColor: Colors.secondarySoft }]}>
              <ClipboardList size={20} color={Colors.secondary} />
            </View>
            <Text style={styles.quickTitle}>ເຊັກຊື່ນັກຮຽນ</Text>
            <Text style={styles.quickSub}>ບັນທຶກການມາຮຽນ</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.quickTile}
            onPress={() => router.push('/(teacher)/grading')}
          >
            <View style={[styles.quickIcon, { backgroundColor: Colors.primarySoft }]}>
              <GraduationCap size={20} color={Colors.primary} />
            </View>
            <Text style={styles.quickTitle}>ບັນທຶກຄະແນນ</Text>
            <Text style={styles.quickSub}>ຄະແນນ & ຄຸນສົມບັດ</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.quickTile}
            onPress={() => router.push('/(teacher)/send-notification')}
          >
            <View style={[styles.quickIcon, { backgroundColor: Colors.infoBg }]}>
              <BellRing size={20} color={Colors.info} />
            </View>
            <Text style={styles.quickTitle}>ສົ່ງແຈ້ງເຕືອນ</Text>
            <Text style={styles.quickSub}>ແຈ້ງນັກຮຽນ / ຫ້ອງ</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.quickTile}
            onPress={() => router.push('/(teacher)/leave-approvals')}
          >
            <View style={[styles.quickIcon, { backgroundColor: Colors.warningBg }]}>
              <FileCheck2 size={20} color={Colors.warning} />
            </View>
            <View style={styles.quickTitleRow}>
              <Text style={styles.quickTitle}>ອະນຸມັດລາພັກ</Text>
              {pendingLeavesCount > 0 ? (
                <Badge label={`${pendingLeavesCount}`} variant="warning" />
              ) : null}
            </View>
            <Text style={styles.quickSub}>ກວດສອບຄຳຂໍລາ</Text>
          </TouchableOpacity>
        </View>

        {/* Today's Teaching Schedule */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <CalendarDays size={17} color={Colors.secondary} />
            <Text style={Typography.h3}>ຕາຕະລາງສອນມື້ນີ້ ({DAY_LABELS[todayDay].full})</Text>
          </View>
          <Text style={Typography.caption}>{todaySchedule.length} ຊົ່ວໂມງ</Text>
        </View>

        {todaySchedule.length === 0 ? (
          <Card style={{ marginBottom: Spacing.xl }}>
            <EmptyState
              icon={<BookOpen size={32} color={Colors.textMuted} />}
              title="ບໍ່ມີຊົ່ວໂມງສອນໃນມື້ນີ້"
            />
          </Card>
        ) : (
          <View style={[styles.listGap, { marginBottom: Spacing.xl }]}>
            {todaySchedule.map((slot) => (
              <Card key={slot.id} style={styles.scheduleCard}>
                <View style={styles.scheduleRow}>
                  <View style={styles.periodCol}>
                    <Text style={styles.periodNum}>ຊມ.{slot.period}</Text>
                    <Text style={styles.periodStart}>
                      {slot.timeRange.split(' - ')[0]}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.subjectRow}>
                      <Text style={styles.subjectText}>{slot.subjectName}</Text>
                      <Badge label={`ຫ້ອງ ${slot.className}`} variant="secondary" />
                    </View>
                    <View style={styles.metaRow}>
                      <Clock size={12} color={Colors.textMuted} />
                      <Text style={styles.metaText}>{slot.timeRange}</Text>
                      <MapPin size={12} color={Colors.textMuted} style={{ marginLeft: 8 }} />
                      <Text style={styles.metaText}>{slot.room}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.scheduleActions}>
                  <TouchableOpacity
                    style={styles.inlineBtn}
                    onPress={() => router.push('/(teacher)/attendance')}
                  >
                    <ClipboardList size={14} color={Colors.secondary} />
                    <Text style={styles.inlineBtnText}>ເຊັກຊື່ຫ້ອງນີ້</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.inlineBtn}
                    onPress={() => router.push('/(teacher)/grading')}
                  >
                    <GraduationCap size={14} color={Colors.primary} />
                    <Text style={[styles.inlineBtnText, { color: Colors.primary }]}>
                      ໃສ່ຄະແນນ
                    </Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Homeroom Directory Shortcut */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push('/(teacher)/students')}
        >
          <Card style={styles.directoryBanner}>
            <View style={[styles.quickIcon, { backgroundColor: Colors.secondarySoft }]}>
              <Users size={20} color={Colors.secondary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.quickTitle}>ລາຍຊື່ນັກຮຽນ ແລະ ຂໍ້ມູນຜູ້ປົກຄອງ</Text>
              <Text style={styles.quickSub}>
                ຄົ້ນຫາເບີໂທຜູ້ປົກຄອງ ແລະ ຂໍ້ມູນນັກຮຽນທັງໝົດ ({students.length} ຄົນ)
              </Text>
            </View>
            <ChevronRight size={18} color={Colors.textMuted} />
          </Card>
        </TouchableOpacity>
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
  heroCard: {
    backgroundColor: Colors.secondary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: Fonts.bold,
    fontSize: 19,
    lineHeight: 27,
    color: Colors.textInverse,
  },
  teacherName: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.textInverse,
  },
  teacherMeta: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.9)',
  },
  homeroomText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  addressMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  addressMeta: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 17,
    color: 'rgba(255,255,255,0.8)',
    flex: 1,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  heroStatNum: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 28,
    color: Colors.textInverse,
    fontVariant: ['tabular-nums'],
  },
  heroStatLabel: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: 'rgba(255,255,255,0.85)',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  quickTile: {
    width: '48.5%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  quickTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  quickTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  quickSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    marginTop: 2,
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
  scheduleCard: {
    padding: Spacing.md,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  periodCol: {
    backgroundColor: Colors.secondarySoft,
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
    color: Colors.secondary,
  },
  periodStart: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textSecondary,
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  subjectText: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  metaText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  scheduleActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  inlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceSubtle,
  },
  inlineBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.secondary,
  },
  directoryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
  },
});
