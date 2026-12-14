import React, { useMemo, useState } from 'react';
import {
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Download, FileSpreadsheet, Share2 } from 'lucide-react-native';
import { Badge, Button, Card, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { SCHOOL_INFO } from '../../src/data/mockData';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';
import { showAlert } from '../../src/utils/alerts';

type ReportType = 'academic' | 'attendance' | 'conduct';

const REPORT_TYPES: { key: ReportType; label: string; filePrefix: string }[] = [
  { key: 'academic', label: 'ຜົນການຮຽນ', filePrefix: 'Tanmixay_Academic_Report' },
  { key: 'attendance', label: 'ການມາຮຽນ', filePrefix: 'Tanmixay_Attendance_Report' },
  { key: 'conduct', label: 'ຄຸນສົມບັດ', filePrefix: 'Tanmixay_Conduct_Report' },
];

export default function AdminReportsScreen() {
  const {
    students,
    classes,
    attendance,
    activeAcademicYear,
    getStudentAbsenceSummary,
    logout,
  } = useApp();

  const [reportType, setReportType] = useState<ReportType>('academic');
  const [selectedClassId, setSelectedClassId] = useState<string>('all');

  const filteredStudents = useMemo(
    () =>
      selectedClassId === 'all'
        ? students
        : students.filter((s) => s.classId === selectedClassId),
    [students, selectedClassId]
  );

  const avgGpa = useMemo(() => {
    if (filteredStudents.length === 0) return 0;
    const sum = filteredStudents.reduce((acc, s) => acc + s.gpa, 0);
    return sum / filteredStudents.length;
  }, [filteredStudents]);

  const avgConduct = useMemo(() => {
    if (filteredStudents.length === 0) return 0;
    const sum = filteredStudents.reduce((acc, s) => acc + s.conductScore, 0);
    return Math.round(sum / filteredStudents.length);
  }, [filteredStudents]);

  const selectedClassName =
    selectedClassId === 'all'
      ? 'ທຸກຫ້ອງຮຽນ'
      : classes.find((c) => c.id === selectedClassId)?.name ?? '';

  const buildReportText = () => {
    const meta = REPORT_TYPES.find((r) => r.key === reportType) ?? REPORT_TYPES[0];
    const lines = [
      `${SCHOOL_INFO.name} (${SCHOOL_INFO.location})`,
      `ລາຍງານ${meta.label} — ${selectedClassName}`,
      `ສົກຮຽນ ${activeAcademicYear.name} • ພາກຮຽນ ${activeAcademicYear.currentSemester === 1 ? 'I' : 'II'}`,
      `ຈຳນວນນັກຮຽນ: ${filteredStudents.length} ຄົນ | ສະເລ່ຍ GPA: ${avgGpa.toFixed(2)} | ຄຸນສົມບັດສະເລ່ຍ: ${avgConduct}/100`,
      '----------------------------------------',
      ...filteredStudents.map((stu, i) => {
        const abs = getStudentAbsenceSummary(stu.id);
        const metric =
          reportType === 'academic'
            ? `GPA ${stu.gpa.toFixed(2)} (ອັນດັບ ${stu.classRank})`
            : reportType === 'conduct'
            ? `ຄຸນສົມບັດ ${stu.conductScore}/100`
            : `ຂາດ ${abs.totalAbsences} ຄັ້ງ (${abs.totalAbsenceHours} ຊມ.)`;
        return `${i + 1}. ${stu.fullName} (${stu.studentCode}) [${stu.className}] — ${metric}`;
      }),
    ];
    return lines.join('\n');
  };

  const buildCsvContent = () => {
    const header = 'StudentCode,FullName,Class,Status,GPA,ClassRank,ConductScore,TotalAbsences,TotalAbsenceHours';
    const rows = filteredStudents.map((stu) => {
      const abs = getStudentAbsenceSummary(stu.id);
      return `"${stu.studentCode}","${stu.fullName}","${stu.className}","${stu.status}",${stu.gpa.toFixed(2)},${stu.classRank},${stu.conductScore},${abs.totalAbsences},${abs.totalAbsenceHours}`;
    });
    return `\uFEFF${header}\n${rows.join('\n')}`;
  };

  const handleExportReport = async () => {
    const meta = REPORT_TYPES.find((r) => r.key === reportType) ?? REPORT_TYPES[0];
    const fileName = `${meta.filePrefix}_${activeAcademicYear.name}.csv`;

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      try {
        const csv = buildCsvContent();
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showAlert('ດາວໂຫຼດລາຍງານສຳເລັດ', `ບັນທຶກໄຟລ໌ ${fileName} ແລ້ວ.`);
        return;
      } catch {
        // fallback to alert preview
      }
    }

    try {
      await Share.share({
        title: `ລາຍງານ${meta.label} - ${SCHOOL_INFO.shortName}`,
        message: buildReportText(),
      });
    } catch {
      showAlert(`ລາຍງານ${meta.label}`, buildReportText());
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ລາຍງານສະຫຼຸບ"
        subtitle="ກັ່ນຕອງຂໍ້ມູນ ແລະ ສົ່ງອອກ/ແຊຣ໌ລາຍງານ"
        accentColor={Colors.roles.admin.primary}
        onLogout={logout}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Filter Controls */}
        <Card style={styles.filterCard}>
          <Text style={styles.filterLabel}>ປະເພດລາຍງານ</Text>
          <View style={styles.typeRow}>
            {REPORT_TYPES.map((rt) => {
              const active = rt.key === reportType;
              return (
                <TouchableOpacity
                  key={rt.key}
                  onPress={() => setReportType(rt.key)}
                  style={[styles.typeBtn, active && styles.typeBtnActive]}
                >
                  <Text style={[styles.typeText, active && styles.typeTextActive]}>
                    {rt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.filterLabel, { marginTop: Spacing.md }]}>ຫ້ອງຮຽນ</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            <TouchableOpacity
              onPress={() => setSelectedClassId('all')}
              style={[styles.chip, selectedClassId === 'all' && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedClassId === 'all' && styles.chipTextActive,
                ]}
              >
                ທັງໝົດ
              </Text>
            </TouchableOpacity>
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
        </Card>

        {/* Report Preview Card */}
        <Card style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <View style={styles.previewTitleWrap}>
              <FileSpreadsheet size={18} color={Colors.roles.admin.primary} />
              <View>
                <Text style={Typography.h3}>
                  ລາຍງານ{REPORT_TYPES.find((r) => r.key === reportType)?.label}
                </Text>
                <Text style={Typography.caption}>
                  {SCHOOL_INFO.shortName} • {selectedClassName} • ສົກຮຽນ {activeAcademicYear.name}
                </Text>
              </View>
            </View>
            <Badge label={`${filteredStudents.length} ຄົນ`} variant="primary" />
          </View>

          {/* Summary Strip */}
          <View style={styles.summaryRow}>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryCaption}>ຄະແນນສະເລ່ຍລວມ</Text>
              <Text style={styles.summaryVal}>{avgGpa.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryBox}>
              <Text style={styles.summaryCaption}>ຄຸນສົມບັດສະເລ່ຍ</Text>
              <Text style={styles.summaryVal}>{avgConduct}/100</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryBox}>
              <Text style={styles.summaryCaption}>ບັນທຶກເຊັກຊື່</Text>
              <Text style={styles.summaryVal}>{attendance.length}</Text>
            </View>
          </View>

          {/* Scannable Mobile Student Summary List */}
          <View style={styles.reportList}>
            {filteredStudents.map((stu, idx) => {
              const abs = getStudentAbsenceSummary(stu.id);
              const badgeVariant =
                reportType === 'academic'
                  ? stu.gpa >= 8
                    ? 'success'
                    : stu.gpa >= 5
                    ? 'primary'
                    : 'danger'
                  : reportType === 'conduct'
                  ? stu.conductScore >= 85
                    ? 'success'
                    : stu.conductScore >= 70
                    ? 'warning'
                    : 'danger'
                  : abs.unexcusedCount > 0
                  ? 'danger'
                  : abs.totalAbsences > 0
                  ? 'warning'
                  : 'success';

              const metricLabel =
                reportType === 'academic'
                  ? `GPA ${stu.gpa.toFixed(2)}`
                  : reportType === 'conduct'
                  ? `${stu.conductScore}/100`
                  : `${abs.totalAbsences} ຄັ້ງ • ${abs.totalAbsenceHours} ຊມ.`;

              return (
                <View
                  key={stu.id}
                  style={[
                    styles.studentRow,
                    idx < filteredStudents.length - 1 && styles.rowDivider,
                  ]}
                >
                  <View style={styles.studentAvatar}>
                    <Text style={styles.studentAvatarText}>{stu.avatarInitials}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.tdName} numberOfLines={1}>
                      {stu.fullName}
                    </Text>
                    <Text style={styles.tdCode}>
                      {stu.studentCode} • ຫ້ອງ {stu.className}
                    </Text>
                  </View>
                  <Badge label={metricLabel} variant={badgeVariant} />
                </View>
              );
            })}
          </View>
        </Card>

        <Button
          title={
            Platform.OS === 'web'
              ? 'ສົ່ງອອກລາຍງານ CSV (Export CSV)'
              : 'ສົ່ງອອກ / ແຊຣ໌ລາຍງານ (Share Report)'
          }
          onPress={handleExportReport}
          color={Colors.roles.admin.primary}
          icon={
            Platform.OS === 'web' ? (
              <Download size={18} color={Colors.textInverse} />
            ) : (
              <Share2 size={18} color={Colors.textInverse} />
            )
          }
          style={{ marginTop: Spacing.lg }}
        />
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
    marginBottom: Spacing.lg,
  },
  filterLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  typeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  typeBtnActive: {
    backgroundColor: Colors.roles.admin.soft,
    borderColor: Colors.roles.admin.primary,
  },
  typeText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  typeTextActive: {
    fontFamily: Fonts.semiBold,
    color: Colors.roles.admin.primary,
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
    backgroundColor: Colors.roles.admin.primary,
    borderColor: Colors.roles.admin.primary,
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
  previewCard: {
    padding: Spacing.lg,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  previewTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.lg,
  },
  summaryBox: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 26,
    backgroundColor: Colors.border,
  },
  summaryCaption: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textSecondary,
  },
  summaryVal: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 23,
    color: Colors.textPrimary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  reportList: {
    marginTop: 2,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm + 3,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  studentAvatar: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.roles.admin.soft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentAvatarText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.roles.admin.primary,
  },
  tdName: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  tdCode: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
});
