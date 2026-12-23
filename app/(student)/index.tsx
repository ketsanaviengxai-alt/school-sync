import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Award,
  Bell,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FilePlus2,
  MapPin,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react-native';
import { Badge, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { DAY_LABELS, SCHOOL_INFO } from '../../src/data/mockData';
import { formatLaoAddress, getTodayDayOfWeek } from '../../src/services/schoolCalculations';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';

export default function StudentHomeScreen() {
  const router = useRouter();
  const {
    currentStudent,
    activeAcademicYear,
    scores,
    timetable,
    getStudentAbsenceSummary,
    getStudentNotifications,
    isNotificationRead,
    logout,
    markNotificationRead,
  } = useApp();

  const student = currentStudent;
  const todayDay = getTodayDayOfWeek();

  const absenceSummary = getStudentAbsenceSummary(student?.id);

  const recentScores = useMemo(
    () => scores.filter((s) => s.studentId === student?.id).slice(0, 4),
    [scores, student?.id]
  );

  const studentNotifications = useMemo(
    () => getStudentNotifications(student).slice(0, 3),
    [getStudentNotifications, student]
  );

  const todaySlots = useMemo(
    () =>
      timetable
        .filter((t) => t.classId === student?.classId && t.day === todayDay)
        .sort((a, b) => a.period - b.period),
    [timetable, student?.classId, todayDay]
  );

  if (!student) return null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ໜ້າຫຼັກນັກຮຽນ"
        subtitle={`${SCHOOL_INFO.shortName} • ສົກຮຽນ ${activeAcademicYear.name}`}
        accentColor={Colors.roles.student.primary}
        onLogout={logout}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Student Profile Hero Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{student.avatarInitials}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.studentName} numberOfLines={1}>
                {student.fullName}
              </Text>
              <Text style={styles.studentMeta}>
                ລະຫັດ: {student.studentCode}  •  ຫ້ອງ {student.className}
              </Text>
              <Text style={styles.parentMeta} numberOfLines={1}>
                ຜູ້ປົກຄອງ: {student.parentName}
              </Text>
              <View style={styles.addressMetaRow}>
                <MapPin size={12} color="rgba(255,255,255,0.8)" />
                <Text style={styles.addressMeta} numberOfLines={1}>
                  {formatLaoAddress(
                    student.village,
                    student.district,
                    student.province,
                    student.address
                  )}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.profileFooter}>
            <View style={styles.rankBadge}>
              <TrendingUp size={14} color={Colors.textInverse} />
              <Text style={styles.rankText}>
                ອັນດັບທີ {student.classRank} ຈາກ {student.totalInClass} ຄົນ
              </Text>
            </View>
            <View style={styles.semesterPill}>
              <Text style={styles.semesterText}>
                ພາກຮຽນ {activeAcademicYear.currentSemester === 1 ? 'I' : 'II'}
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Summary KPI Cards */}
        <View style={styles.kpiRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.kpiCard}
            onPress={() => router.push('/(student)/scores')}
          >
            <View style={[styles.kpiIcon, { backgroundColor: Colors.primarySoft }]}>
              <Award size={18} color={Colors.primary} />
            </View>
            <Text style={styles.kpiValue}>{student.gpa.toFixed(2)}</Text>
            <Text style={styles.kpiLabel}>ຄະແນນສະເລ່ຍ</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.kpiCard}
            onPress={() => router.push('/(student)/attendance')}
          >
            <View style={[styles.kpiIcon, { backgroundColor: Colors.warningBg }]}>
              <ClipboardCheck size={18} color={Colors.warning} />
            </View>
            <Text style={styles.kpiValue}>{absenceSummary.totalAbsences} ຄັ້ງ</Text>
            <Text style={styles.kpiLabel}>
              ຂາດ {absenceSummary.totalAbsenceHours} ຊົ່ວໂມງ
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.kpiCard}
            onPress={() => router.push('/(student)/attendance')}
          >
            <View style={[styles.kpiIcon, { backgroundColor: Colors.successBg }]}>
              <ShieldCheck size={18} color={Colors.success} />
            </View>
            <Text style={styles.kpiValue}>{student.conductScore}/100</Text>
            <Text style={styles.kpiLabel}>ຄຸນສົມບັດ</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.quickActionBtn}
            onPress={() => router.push('/(student)/schedule')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.primarySoft }]}>
              <FilePlus2 size={18} color={Colors.primary} />
            </View>
            <Text style={styles.quickActionText}>ຂໍລາພັກ</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.quickActionBtn}
            onPress={() => router.push('/(student)/scores')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.secondarySoft }]}>
              <Award size={18} color={Colors.secondary} />
            </View>
            <Text style={styles.quickActionText}>ເບິ່ງຜົນການຮຽນ</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Scores Preview */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Award size={17} color={Colors.primary} />
            <Text style={Typography.h3}>ຄະແນນຫຼ້າສຸດ</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(student)/scores')}
            style={styles.seeAllBtn}
          >
            <Text style={styles.seeAllText}>ເບິ່ງທັງໝົດ</Text>
            <ChevronRight size={15} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        <Card style={styles.sectionCard}>
          {recentScores.length === 0 ? (
            <EmptyState title="ຍັງບໍ່ມີຄະແນນທີ່ບັນທຶກ" />
          ) : (
            recentScores.map((sc, idx) => (
              <View
                key={sc.id}
                style={[
                  styles.scheduleRow,
                  idx < recentScores.length - 1 && styles.rowDivider,
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.scheduleSubject}>{sc.subjectName}</Text>
                  <Text style={styles.scheduleMeta}>
                    {sc.month} {sc.teacherNote ? `• ${sc.teacherNote}` : ''}
                  </Text>
                </View>
                <Badge
                  label={`${sc.score.toFixed(1)} / 10`}
                  variant={sc.score >= 8 ? 'success' : sc.score >= 5 ? 'primary' : 'danger'}
                />
              </View>
            ))
          )}
        </Card>

        {/* Today's Schedule Preview */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <CalendarDays size={17} color={Colors.primary} />
            <Text style={Typography.h3}>ຕາຕະລາງຮຽນ ({DAY_LABELS[todayDay].full})</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(student)/schedule')}
            style={styles.seeAllBtn}
          >
            <Text style={styles.seeAllText}>ເບິ່ງທັງໝົດ</Text>
            <ChevronRight size={15} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        <Card style={styles.sectionCard}>
          {todaySlots.length === 0 ? (
            <EmptyState title="ບໍ່ມີຊົ່ວໂມງຮຽນໃນມື້ນີ້" />
          ) : (
            todaySlots.slice(0, 3).map((slot, idx) => (
              <View
                key={slot.id}
                style={[
                  styles.scheduleRow,
                  idx < Math.min(todaySlots.length, 3) - 1 && styles.rowDivider,
                ]}
              >
                <View style={styles.periodBadge}>
                  <Text style={styles.periodBadgeText}>ຊມ.{slot.period}</Text>
                </View>
                <View style={styles.scheduleInfo}>
                  <Text style={styles.scheduleSubject}>{slot.subjectName}</Text>
                  <View style={styles.scheduleMetaRow}>
                    <Clock size={12} color={Colors.textMuted} />
                    <Text style={styles.scheduleMeta}>
                      {slot.timeRange} • ຫ້ອງ {slot.room}
                    </Text>
                  </View>
                </View>
                <Text style={styles.teacherChip} numberOfLines={1}>
                  {slot.teacherName.replace('ອຈ. ', '')}
                </Text>
              </View>
            ))
          )}
        </Card>

        {/* Recent Notifications Preview */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Bell size={17} color={Colors.primary} />
            <Text style={Typography.h3}>ແຈ້ງເຕືອນຫຼ້າສຸດ</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(student)/notifications')}
            style={styles.seeAllBtn}
          >
            <Text style={styles.seeAllText}>ທັງໝົດ</Text>
            <ChevronRight size={15} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.notiList}>
          {studentNotifications.length === 0 ? (
            <Card>
              <EmptyState title="ຍັງບໍ່ມີແຈ້ງເຕືອນ" />
            </Card>
          ) : (
            studentNotifications.map((item) => {
              const read = isNotificationRead(item, student.id);
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    markNotificationRead(item.id, student.id);
                    router.push('/(student)/notifications');
                  }}
                >
                  <Card
                    style={[
                      styles.notiCard,
                      !read && {
                        borderLeftWidth: 3,
                        borderLeftColor: Colors.primary,
                        backgroundColor: '#FAFCFF',
                      },
                    ]}
                  >
                    <View style={styles.notiHeader}>
                      <View style={styles.notiTitleWrap}>
                        {!read ? <View style={styles.unreadDot} /> : null}
                        <Text style={styles.notiTitle} numberOfLines={1}>
                          {item.title}
                        </Text>
                      </View>
                      <Badge
                        label={read ? 'ອ່ານແລ້ວ' : 'ໃໝ່'}
                        variant={read ? 'neutral' : 'primary'}
                      />
                    </View>
                    <Text style={styles.notiMessage} numberOfLines={2}>
                      {item.message}
                    </Text>
                    <Text style={styles.notiFooter}>
                      {item.senderName} • {item.createdAt}
                    </Text>
                  </Card>
                </TouchableOpacity>
              );
            })
          )}
        </View>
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
  profileCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatarCircle: {
    width: 58,
    height: 58,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 28,
    color: Colors.textInverse,
  },
  profileInfo: {
    flex: 1,
  },
  studentName: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.textInverse,
  },
  studentMeta: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.9)',
  },
  parentMeta: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.78)',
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
    color: 'rgba(255,255,255,0.78)',
    flex: 1,
  },
  profileFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rankText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textInverse,
  },
  semesterPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  semesterText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textInverse,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  kpiIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  kpiValue: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  kpiLabel: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  quickActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickActionIcon: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.primary,
  },
  sectionCard: {
    padding: Spacing.md,
    marginBottom: Spacing.xl,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.md,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  periodBadge: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    minWidth: 46,
    alignItems: 'center',
  },
  periodBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.primary,
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleSubject: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  scheduleMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  scheduleMeta: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  teacherChip: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
    maxWidth: 90,
    textAlign: 'right',
  },
  notiList: {
    gap: Spacing.sm,
  },
  notiCard: {
    padding: Spacing.md,
  },
  notiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: 4,
  },
  notiTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
  },
  notiTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
    flex: 1,
  },
  notiMessage: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  notiFooter: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
    marginTop: 6,
  },
});
