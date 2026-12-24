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
import { Badge, Button, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { SCHOOL_INFO } from '../../src/data/mockData';
import {
  classifyGpa,
  formatLak,
  formatLaoAddress,
  isRegistrationComplete,
} from '../../src/services/schoolCalculations';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';
import { PaymentStatus } from '../../src/types';
import {
  PAYMENT_META,
  REG_TYPE_META,
  STATUS_META,
  VERIFY_META,
  BadgeVariant,
} from '../../src/utils/registrationMeta';
import { showAlert } from '../../src/utils/alerts';

type ReportType =
  | 'students'
  | 'teachers'
  | 'registrations'
  | 'regComplete'
  | 'regIncomplete'
  | 'academic'
  | 'absences'
  | 'statuses';

const REPORT_TYPES: { key: ReportType; label: string; filePrefix: string }[] = [
  { key: 'students', label: '6.1 ນັກຮຽນ', filePrefix: 'Tanmixay_Students_Report' },
  { key: 'teachers', label: '6.2 ຄູ-ອາຈານ', filePrefix: 'Tanmixay_Teachers_Report' },
  { key: 'registrations', label: '6.3 ການລົງທະບຽນ', filePrefix: 'Tanmixay_Registrations_Report' },
  { key: 'regComplete', label: '6.4 ລົງທະບຽນສຳເລັດ', filePrefix: 'Tanmixay_Registrations_Completed' },
  { key: 'regIncomplete', label: '6.5 ລົງທະບຽນບໍ່ສຳເລັດ', filePrefix: 'Tanmixay_Registrations_Incomplete' },
  { key: 'academic', label: '6.6 ຜົນການຮຽນ', filePrefix: 'Tanmixay_Academic_Report' },
  { key: 'absences', label: '6.7 ວັນຂາດ', filePrefix: 'Tanmixay_Absences_Report' },
  { key: 'statuses', label: '6.8 ສະຖານະນັກຮຽນ', filePrefix: 'Tanmixay_Statuses_Report' },
];

const PAY_FILTERS: { key: 'all' | PaymentStatus; label: string }[] = [
  { key: 'all', label: 'ທຸກສະຖານະຈ່າຍ' },
  { key: 'paid', label: 'ຈ່າຍຄົບ' },
  { key: 'partial', label: 'ຈ່າຍບາງສ່ວນ' },
  { key: 'unpaid', label: 'ຍັງບໍ່ຈ່າຍ' },
];

const isRegReport = (t: ReportType) =>
  t === 'registrations' || t === 'regComplete' || t === 'regIncomplete';

export default function AdminReportsScreen() {
  const {
    students,
    teachers,
    classes,
    homeroomAssignments,
    teachingAssignments,
    registrations,
    studentStatusRecords,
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

  const [payFilter, setPayFilter] = useState<'all' | PaymentStatus>('all');

  // Reports 6.3–6.5 derive from real Module 2 state (verification + payment)
  const filteredRegistrations = useMemo(
    () =>
      registrations.filter((r) => {
        if (selectedClassId !== 'all' && r.classId !== selectedClassId) return false;
        if (payFilter !== 'all' && r.paymentStatus !== payFilter) return false;
        if (reportType === 'regComplete') return isRegistrationComplete(r);
        if (reportType === 'regIncomplete') return !isRegistrationComplete(r);
        return true;
      }),
    [registrations, selectedClassId, payFilter, reportType]
  );

  const filteredTeachers = useMemo(() => {
    if (selectedClassId === 'all') return teachers;
    return teachers.filter(
      (t) =>
        t.homeroomClassId === selectedClassId ||
        teachingAssignments.some(
          (ta) => ta.teacherId === t.id && ta.classId === selectedClassId
        )
    );
  }, [teachers, teachingAssignments, selectedClassId]);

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

  const absenceTotals = useMemo(() => {
    let totalCount = 0;
    let totalHours = 0;
    filteredStudents.forEach((stu) => {
      const abs = getStudentAbsenceSummary(stu.id);
      totalCount += abs.totalAbsences;
      totalHours += abs.totalAbsenceHours;
    });
    return { totalCount, totalHours };
  }, [filteredStudents, getStudentAbsenceSummary]);

  const selectedClassName =
    selectedClassId === 'all'
      ? 'ທຸກຫ້ອງຮຽນ'
      : classes.find((c) => c.id === selectedClassId)?.name ?? '';

  const currentReportMeta =
    REPORT_TYPES.find((r) => r.key === reportType) ?? REPORT_TYPES[0];

  const itemCount =
    reportType === 'teachers'
      ? filteredTeachers.length
      : isRegReport(reportType)
      ? filteredRegistrations.length
      : filteredStudents.length;

  const summaryCells = useMemo(() => {
    if (reportType === 'students') {
      const males = filteredStudents.filter((s) => s.gender === 'male').length;
      const females = filteredStudents.filter((s) => s.gender === 'female').length;
      return [
        { caption: 'ນັກຮຽນທັງໝົດ', value: `${filteredStudents.length}` },
        { caption: 'ຊາຍ', value: `${males}` },
        { caption: 'ຍິງ', value: `${females}` },
      ];
    }
    if (reportType === 'teachers') {
      return [
        { caption: 'ຄູທັງໝົດ', value: `${filteredTeachers.length}` },
        { caption: 'ຄູປະຈຳຫ້ອງ', value: `${homeroomAssignments.length}` },
        { caption: 'ແບ່ງງານສອນ', value: `${teachingAssignments.length}` },
      ];
    }
    if (isRegReport(reportType)) {
      const paidAmt = filteredRegistrations.reduce((acc, r) => acc + r.amountPaid, 0);
      const dueAmt = filteredRegistrations.reduce((acc, r) => acc + r.amountDue, 0);
      const complete = filteredRegistrations.filter((r) => isRegistrationComplete(r)).length;
      return [
        { caption: 'ລົງທະບຽນລວມ', value: `${filteredRegistrations.length}` },
        { caption: 'ສຳເລັດ', value: `${complete}` },
        { caption: 'ເກັບແລ້ວ', value: `${formatLak(paidAmt)}` },
        { caption: 'ຄ້າງຈ່າຍ', value: `${formatLak(Math.max(dueAmt - paidAmt, 0))}` },
      ];
    }
    if (reportType === 'absences') {
      return [
        { caption: 'ບັນທຶກເຊັກຊື່', value: `${attendance.length}` },
        { caption: 'ຂາດຮຽນລວມ', value: `${absenceTotals.totalCount} ຄັ້ງ` },
        { caption: 'ຊົ່ວໂມງຂາດລວມ', value: `${absenceTotals.totalHours} ຊມ.` },
      ];
    }
    if (reportType === 'statuses') {
      const activeCnt = filteredStudents.filter((s) => s.status === 'active').length;
      const transOrDropCnt = filteredStudents.filter(
        (s) => s.status === 'transferred' || s.status === 'dropped'
      ).length;
      const gradCnt = filteredStudents.filter((s) => s.status === 'graduated').length;
      return [
        { caption: 'ກຳລັງຮຽນ', value: `${activeCnt}` },
        { caption: 'ຍ້າຍ / ອອກ', value: `${transOrDropCnt}` },
        { caption: 'ຈົບການສຶກສາ', value: `${gradCnt}` },
      ];
    }
    // academic
    const passedCnt = filteredStudents.filter((s) => s.gpa >= 5.0).length;
    return [
      { caption: 'ສະເລ່ຍ GPA', value: avgGpa.toFixed(2) },
      { caption: 'ຄຸນສົມບັດສະເລ່ຍ', value: `${avgConduct}/100` },
      { caption: 'ຜ່ານເກນ', value: `${passedCnt}/${filteredStudents.length}` },
    ];
  }, [
    reportType,
    filteredStudents,
    filteredTeachers,
    filteredRegistrations,
    homeroomAssignments.length,
    teachingAssignments.length,
    attendance.length,
    absenceTotals,
    avgGpa,
    avgConduct,
  ]);

  const buildReportText = () => {
    const headerLines = [
      `${SCHOOL_INFO.name} (${SCHOOL_INFO.location})`,
      `ລາຍງານ${currentReportMeta.label} — ${selectedClassName}`,
      `ສົກຮຽນ ${activeAcademicYear.name} • ພາກຮຽນ ${
        activeAcademicYear.currentSemester === 1 ? 'I' : 'II'
      }`,
      '----------------------------------------',
    ];

    if (reportType === 'teachers') {
      const rows = filteredTeachers.map((tch, i) => {
        const homeroom = classes.find((c) => c.id === tch.homeroomClassId);
        const taCount = teachingAssignments.filter((ta) => ta.teacherId === tch.id).length;
        const addr = formatLaoAddress(tch.village, tch.district, tch.province, tch.address);
        return `${i + 1}. ${tch.fullName} (${tch.teacherCode}) — ຕຳແໜ່ງ: ${
          tch.position || 'ຄູສອນປະຈຳວິຊາ'
        } | ພາກວິຊາ ${tch.department} | ປະຈຳຫ້ອງ: ${
          homeroom?.name ?? '-'
        } | ທີ່ຢູ່: ${addr} | ງານສອນ ${taCount} ລາຍການ`;
      });
      return [...headerLines, ...rows].join('\n');
    }

    if (isRegReport(reportType)) {
      const rows = filteredRegistrations.map((reg, i) => {
        const label = REG_TYPE_META[reg.registrationType].label;
        return `${i + 1}. [${reg.id}] ${reg.studentName} (${reg.studentCode}) — ຫ້ອງ ${
          reg.className
        } | ${label} (${reg.registeredAt}) | ${VERIFY_META[reg.verificationStatus].label} | ${
          PAYMENT_META[reg.paymentStatus].label
        } ${formatLak(reg.amountPaid)}/${formatLak(reg.amountDue)}${
          reg.receiptRef ? ` | ໃບຮັບເງິນ ${reg.receiptRef}` : ''
        }`;
      });
      return [...headerLines, ...rows].join('\n');
    }

    const rows = filteredStudents.map((stu, i) => {
      const abs = getStudentAbsenceSummary(stu.id);
      if (reportType === 'students') {
        const addr = formatLaoAddress(stu.village, stu.district, stu.province, stu.address);
        return `${i + 1}. ${stu.fullName} (${stu.studentCode}) — ຫ້ອງ ${stu.className} | ຜູ້ປົກຄອງ: ${stu.parentName} (${stu.parentPhone}) | ທີ່ຢູ່: ${addr}`;
      }
      if (reportType === 'absences') {
        return `${i + 1}. ${stu.fullName} (${stu.studentCode}) [${stu.className}] — ຂາດ ${abs.totalAbsences} ຄັ້ງ (${abs.totalAbsenceHours} ຊມ. | ມີເຫດ ${abs.excusedCount}, ບໍ່ມີເຫດ ${abs.unexcusedCount}, ຊ້າ ${abs.lateCount})`;
      }
      if (reportType === 'statuses') {
        return `${i + 1}. ${stu.fullName} (${stu.studentCode}) [${stu.className}] — ສະຖານະ: ${STATUS_META[stu.status].label}`;
      }
      return `${i + 1}. ${stu.fullName} (${stu.studentCode}) [${stu.className}] — GPA ${stu.gpa.toFixed(
        2
      )} (${classifyGpa(stu.gpa)}, ອັນດັບ ${stu.classRank}) | ຄຸນສົມບັດ ${stu.conductScore}/100`;
    });

    return [...headerLines, ...rows].join('\n');
  };

  const buildCsvContent = () => {
    if (reportType === 'teachers') {
      const header =
        'TeacherCode,FullName,Position,Department,Phone,Village,District,Province,HomeroomClass,TeachingAssignments';
      const rows = filteredTeachers.map((tch) => {
        const homeroom = classes.find((c) => c.id === tch.homeroomClassId)?.name ?? '-';
        const taCount = teachingAssignments.filter((ta) => ta.teacherId === tch.id).length;
        return `"${tch.teacherCode}","${tch.fullName}","${tch.position || 'ຄູສອນປະຈຳວິຊາ'}","${tch.department}","${tch.phone}","${tch.village}","${tch.district}","${tch.province}","${homeroom}",${taCount}`;
      });
      return `\uFEFF${header}\n${rows.join('\n')}`;
    }

    if (isRegReport(reportType)) {
      const header =
        'RegistrationId,StudentCode,StudentName,Class,AcademicYear,Type,RegisteredAt,Verification,PaymentStatus,AmountDue,AmountPaid,ReceiptRef,PaidAt,Complete';
      const rows = filteredRegistrations.map(
        (reg) =>
          `"${reg.id}","${reg.studentCode}","${reg.studentName}","${reg.className}","${reg.academicYear}","${REG_TYPE_META[reg.registrationType].label}","${reg.registeredAt}","${VERIFY_META[reg.verificationStatus].label}","${PAYMENT_META[reg.paymentStatus].label}",${reg.amountDue},${reg.amountPaid},"${reg.receiptRef ?? ''}","${reg.paidAt ?? ''}","${isRegistrationComplete(reg) ? 'Y' : 'N'}"`
      );
      return `\uFEFF${header}\n${rows.join('\n')}`;
    }

    const header =
      'StudentCode,FullName,Class,Status,ParentName,ParentPhone,Village,District,Province,GPA,Classification,ClassRank,ConductScore,TotalAbsences,TotalAbsenceHours,ExcusedCount,UnexcusedCount,LateCount';
    const rows = filteredStudents.map((stu) => {
      const abs = getStudentAbsenceSummary(stu.id);
      return `"${stu.studentCode}","${stu.fullName}","${stu.className}","${STATUS_META[stu.status].label}","${stu.parentName}","${stu.parentPhone}","${stu.village}","${stu.district}","${stu.province}",${stu.gpa.toFixed(
        2
      )},"${classifyGpa(stu.gpa)}",${stu.classRank},${stu.conductScore},${abs.totalAbsences},${
        abs.totalAbsenceHours
      },${abs.excusedCount},${abs.unexcusedCount},${abs.lateCount}`;
    });
    return `\uFEFF${header}\n${rows.join('\n')}`;
  };

  const handleExportReport = async () => {
    const fileName = `${currentReportMeta.filePrefix}_${activeAcademicYear.name}.csv`;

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
        // fallback below
      }
    }

    try {
      await Share.share({
        title: `ລາຍງານ${currentReportMeta.label} - ${SCHOOL_INFO.shortName}`,
        message: buildReportText(),
      });
    } catch {
      showAlert(`ລາຍງານ${currentReportMeta.label}`, buildReportText());
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ລາຍງານສະຫຼຸບ"
        subtitle="ນັກຮຽນ • ຄູ • ລົງທະບຽນ • ຄະແນນ • ການຂາດ • ສະຖານະ"
        accentColor={Colors.roles.admin.primary}
        onLogout={logout}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Filter Controls */}
        <Card style={styles.filterCard}>
          <Text style={styles.filterLabel}>ເລືອກປະເພດລາຍງານ</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {REPORT_TYPES.map((rt) => {
              const active = rt.key === reportType;
              return (
                <TouchableOpacity
                  key={rt.key}
                  onPress={() => setReportType(rt.key)}
                  style={[styles.typeChip, active && styles.typeChipActive]}
                >
                  <Text style={[styles.typeText, active && styles.typeTextActive]}>
                    {rt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={[styles.filterLabel, { marginTop: Spacing.md }]}>ກັ່ນຕອງຕາມຫ້ອງຮຽນ</Text>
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

          {isRegReport(reportType) ? (
            <>
              <Text style={[styles.filterLabel, { marginTop: Spacing.md }]}>
                ກັ່ນຕອງຕາມສະຖານະການຈ່າຍເງິນ
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {PAY_FILTERS.map((pf) => {
                  const active = pf.key === payFilter;
                  return (
                    <TouchableOpacity
                      key={pf.key}
                      onPress={() => setPayFilter(pf.key)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {pf.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </>
          ) : null}
        </Card>

        {/* Report Preview Card */}
        <Card style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <View style={styles.previewTitleWrap}>
              <FileSpreadsheet size={18} color={Colors.roles.admin.primary} />
              <View style={{ flex: 1 }}>
                <Text style={Typography.h3}>ລາຍງານ {currentReportMeta.label}</Text>
                <Text style={Typography.caption}>
                  {SCHOOL_INFO.shortName} • {selectedClassName} • ສົກຮຽນ{' '}
                  {activeAcademicYear.name}
                </Text>
              </View>
            </View>
            <Badge label={`${itemCount} ລາຍການ`} variant="primary" />
          </View>

          {/* Dynamic Summary Strip */}
          <View style={styles.summaryRow}>
            {summaryCells.map((cell, idx) => (
              <React.Fragment key={cell.caption}>
                {idx > 0 ? <View style={styles.summaryDivider} /> : null}
                <View style={styles.summaryBox}>
                  <Text style={styles.summaryCaption}>{cell.caption}</Text>
                  <Text style={styles.summaryVal} numberOfLines={1} adjustsFontSizeToFit>
                    {cell.value}
                  </Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          {/* Dynamic Report Rows */}
          {itemCount === 0 ? (
            <EmptyState title="ບໍ່ມີຂໍ້ມູນໃນໝວດທີ່ເລືອກ" />
          ) : reportType === 'teachers' ? (
            <View style={styles.reportList}>
              {filteredTeachers.map((tch, idx) => {
                const homeroom = classes.find((c) => c.id === tch.homeroomClassId);
                const taCount = teachingAssignments.filter(
                  (ta) => ta.teacherId === tch.id
                ).length;
                return (
                  <View
                    key={tch.id}
                    style={[
                      styles.studentRow,
                      idx < filteredTeachers.length - 1 && styles.rowDivider,
                    ]}
                  >
                    <View style={styles.studentAvatar}>
                      <Text style={styles.studentAvatarText}>{tch.avatarInitials}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.tdName} numberOfLines={1}>
                        {tch.fullName}
                      </Text>
                      <Text style={styles.tdCode}>
                        {tch.teacherCode} • {tch.position || 'ຄູສອນປະຈຳວິຊາ'} • {tch.department}
                        {homeroom ? ` • ປະຈຳຫ້ອງ ${homeroom.name}` : ''}
                      </Text>
                      <Text style={styles.tdAddress} numberOfLines={1}>
                        {formatLaoAddress(tch.village, tch.district, tch.province, tch.address)}
                      </Text>
                    </View>
                    <Badge label={`ສອນ ${taCount} ລາຍການ`} variant="secondary" />
                  </View>
                );
              })}
            </View>
          ) : isRegReport(reportType) ? (
            <View style={styles.reportList}>
              {filteredRegistrations.map((reg, idx) => {
                const meta = REG_TYPE_META[reg.registrationType];
                const payMeta = PAYMENT_META[reg.paymentStatus];
                const verMeta = VERIFY_META[reg.verificationStatus];
                return (
                  <View
                    key={reg.id}
                    style={[
                      styles.studentRow,
                      idx < filteredRegistrations.length - 1 && styles.rowDivider,
                    ]}
                  >
                    <View style={styles.studentAvatar}>
                      <Text style={styles.studentAvatarText}>{reg.id}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.tdName} numberOfLines={1}>
                        {reg.studentName} ({reg.studentCode})
                      </Text>
                      <Text style={styles.tdCode}>
                        ຫ້ອງ {reg.className} • ສົກຮຽນ {reg.academicYear} • {reg.registeredAt}
                      </Text>
                      <Text style={styles.tdAddress} numberOfLines={1}>
                        {meta.label} • {verMeta.label} • {formatLak(reg.amountPaid)}/
                        {formatLak(reg.amountDue)}
                        {reg.receiptRef ? ` • ${reg.receiptRef}` : ''}
                      </Text>
                    </View>
                    <Badge label={payMeta.label} variant={payMeta.variant} />
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.reportList}>
              {filteredStudents.map((stu, idx) => {
                const abs = getStudentAbsenceSummary(stu.id);
                const latestStatusLog = studentStatusRecords.find(
                  (r) => r.studentId === stu.id
                );

                let metricLabel = '';
                let badgeVariant: BadgeVariant =
                  'primary';
                let subLine = `${stu.studentCode} • ຫ້ອງ ${stu.className}`;

                if (reportType === 'students') {
                  metricLabel = `ຫ້ອງ ${stu.className}`;
                  badgeVariant = stu.status === 'active' ? 'primary' : 'warning';
                  subLine = `${stu.studentCode} • ຜູ້ປົກຄອງ: ${stu.parentName} (${stu.parentPhone})`;
                } else if (reportType === 'absences') {
                  metricLabel = `${abs.totalAbsences} ຄັ້ງ • ${abs.totalAbsenceHours} ຊມ.`;
                  badgeVariant =
                    abs.unexcusedCount > 0
                      ? 'danger'
                      : abs.totalAbsences > 0
                      ? 'warning'
                      : 'success';
                  subLine = `${stu.studentCode} • ມີເຫດ ${abs.excusedCount} • ບໍ່ມີເຫດ ${abs.unexcusedCount} • ຊ້າ ${abs.lateCount}`;
                } else if (reportType === 'statuses') {
                  const stMeta = STATUS_META[stu.status];
                  metricLabel = stMeta.label;
                  badgeVariant = stMeta.variant;
                  subLine = `${stu.studentCode} • ຫ້ອງ ${stu.className}${
                    latestStatusLog ? ` • ອັບເດດ ${latestStatusLog.updatedAt}` : ''
                  }`;
                } else {
                  // academic
                  metricLabel = `GPA ${stu.gpa.toFixed(2)} (${classifyGpa(stu.gpa)})`;
                  badgeVariant =
                    stu.gpa >= 8 ? 'success' : stu.gpa >= 5 ? 'primary' : 'danger';
                  subLine = `${stu.studentCode} • ຫ້ອງ ${stu.className} • ອັນດັບ ${stu.classRank} • ຄຸນສົມບັດ ${stu.conductScore}/100`;
                }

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
                      <Text style={styles.tdCode} numberOfLines={1}>
                        {subLine}
                      </Text>
                      {reportType === 'students' ? (
                        <Text style={styles.tdAddress} numberOfLines={1}>
                          {formatLaoAddress(stu.village, stu.district, stu.province, stu.address)}
                        </Text>
                      ) : null}
                    </View>
                    <Badge label={metricLabel} variant={badgeVariant} />
                  </View>
                );
              })}
            </View>
          )}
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
  typeChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typeChipActive: {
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
    gap: Spacing.sm,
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
    fontSize: 15,
    lineHeight: 22,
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
    minWidth: 38,
    height: 36,
    paddingHorizontal: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.roles.admin.soft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentAvatarText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    lineHeight: 16,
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
  tdAddress: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
    marginTop: 1,
  },
});
