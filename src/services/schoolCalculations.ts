import {
  AbsenceSummary,
  AttendanceRecord,
  DayOfWeek,
  NotificationItem,
  PaymentStatus,
  SchoolClass,
  SemesterSummary,
  Student,
  StudentRegistration,
  SubjectScore,
} from '../types';

export function todayISO(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function nowFormatted(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

/**
 * Formats structured Lao address fields (ບ້ານ / ເມືອງ / ແຂວງ) cleanly without duplicate prefixes.
 */
export function formatLaoAddress(
  village?: string,
  district?: string,
  province?: string,
  fallback = ''
): string {
  const parts: string[] = [];
  const v = village?.trim();
  const d = district?.trim();
  const p = province?.trim();

  if (v) {
    const cleanV = v.replace(/^ບ້ານ\s*/i, '');
    parts.push(`ບ້ານ ${cleanV}`);
  }
  if (d) {
    const cleanD = d.replace(/^ເມືອງ\s*/i, '');
    parts.push(`ເມືອງ ${cleanD}`);
  }
  if (p) {
    if (p.startsWith('ນະຄອນຫຼວງ') || p.startsWith('ແຂວງ')) {
      parts.push(p);
    } else {
      parts.push(`ແຂວງ ${p}`);
    }
  }

  return parts.length > 0 ? parts.join(', ') : fallback;
}

export function getTodayDayOfWeek(): DayOfWeek {
  const day = new Date().getDay(); // 0 Sun .. 6 Sat
  if (day === 2) return 'tue';
  if (day === 3) return 'wed';
  if (day === 4) return 'thu';
  if (day === 5) return 'fri';
  return 'mon';
}

export function classifyGpa(avg: number): 'ດີເລີດ' | 'ດີ' | 'ປານກາງ' | 'ອ່ອນ' {
  if (avg >= 8.5) return 'ດີເລີດ';
  if (avg >= 7.0) return 'ດີ';
  if (avg >= 5.0) return 'ປານກາງ';
  return 'ອ່ອນ';
}

/**
 * Dynamically recalculates each student's GPA, classRank, totalInClass,
 * and current-semester SemesterSummary from live SubjectScore records.
 */
export function recalculateStudentsAndSummaries(
  students: Student[],
  scores: SubjectScore[],
  classes: SchoolClass[],
  activeAcademicYear: string,
  activeSemester: 1 | 2
): { students: Student[]; semesterSummaries: SemesterSummary[] } {
  // 1. Compute GPA per student from their recorded scores (falling back to existing gpa if no scores yet)
  const gpaByStudent = new Map<string, { gpa: number; totalScore: number; subjectCount: number }>();

  for (const stu of students) {
    const stuScores = scores.filter((sc) => sc.studentId === stu.id);
    if (stuScores.length === 0) {
      gpaByStudent.set(stu.id, { gpa: stu.gpa, totalScore: stu.gpa * 6, subjectCount: 6 });
      continue;
    }

    // Group by subjectId and average each subject first, then average across subjects
    const bySubject = new Map<string, number[]>();
    for (const sc of stuScores) {
      const arr = bySubject.get(sc.subjectId) ?? [];
      arr.push(sc.score);
      bySubject.set(sc.subjectId, arr);
    }

    let subjectAvgSum = 0;
    bySubject.forEach((vals) => {
      const subAvg = vals.reduce((a, b) => a + b, 0) / vals.length;
      subjectAvgSum += subAvg;
    });

    const subjectCount = bySubject.size;
    const avg = subjectCount > 0 ? Number((subjectAvgSum / subjectCount).toFixed(2)) : stu.gpa;
    gpaByStudent.set(stu.id, {
      gpa: avg,
      totalScore: Number(subjectAvgSum.toFixed(1)),
      subjectCount,
    });
  }

  // 2. Group active students by classId to compute dynamic class ranks
  const byClass = new Map<string, Student[]>();
  for (const stu of students) {
    const list = byClass.get(stu.classId) ?? [];
    list.push(stu);
    byClass.set(stu.classId, list);
  }

  const rankByStudent = new Map<string, { rank: number; totalInClass: number }>();
  byClass.forEach((classList, classId) => {
    const sorted = [...classList].sort((a, b) => {
      const gpaA = gpaByStudent.get(a.id)?.gpa ?? a.gpa;
      const gpaB = gpaByStudent.get(b.id)?.gpa ?? b.gpa;
      return gpaB - gpaA;
    });
    const cls = classes.find((c) => c.id === classId);
    const total = Math.max(sorted.length, cls?.studentCount ?? sorted.length);
    sorted.forEach((stu, idx) => {
      rankByStudent.set(stu.id, { rank: idx + 1, totalInClass: total });
    });
  });

  // 3. Build updated students and dynamic semester summaries
  const updatedStudents = students.map((stu) => {
    const computed = gpaByStudent.get(stu.id);
    const ranking = rankByStudent.get(stu.id);
    return {
      ...stu,
      gpa: computed ? computed.gpa : stu.gpa,
      classRank: ranking ? ranking.rank : stu.classRank,
      totalInClass: ranking ? ranking.totalInClass : stu.totalInClass,
    };
  });

  const semesterSummaries: SemesterSummary[] = updatedStudents.map((stu) => {
    const computed = gpaByStudent.get(stu.id);
    const avg = computed ? computed.gpa : stu.gpa;
    const total = computed ? computed.totalScore : Number((stu.gpa * 6).toFixed(1));
    return {
      id: `sem-${activeSemester}-${stu.id}`,
      studentId: stu.id,
      semester: activeSemester,
      academicYear: activeAcademicYear,
      totalScore: total,
      averageScore: avg,
      rank: stu.classRank,
      totalStudents: stu.totalInClass,
      passed: avg >= 5.0,
      classification: classifyGpa(avg),
    };
  });

  return { students: updatedStudents, semesterSummaries };
}

/**
 * Computes live attendance & absence summary (counts + hours) for a student.
 */
export function computeAbsenceSummary(
  attendance: AttendanceRecord[],
  studentId?: string
): AbsenceSummary {
  if (!studentId) {
    return {
      presentCount: 0,
      excusedCount: 0,
      unexcusedCount: 0,
      lateCount: 0,
      totalAbsences: 0,
      totalAbsenceHours: 0,
      excusedHours: 0,
      unexcusedHours: 0,
    };
  }

  const records = attendance.filter((a) => a.studentId === studentId);
  let presentCount = 0;
  let excusedCount = 0;
  let unexcusedCount = 0;
  let lateCount = 0;
  let excusedHours = 0;
  let unexcusedHours = 0;

  for (const r of records) {
    const hrs = r.hours ?? 2;
    if (r.status === 'present') presentCount += 1;
    else if (r.status === 'excused') {
      excusedCount += 1;
      excusedHours += hrs;
    } else if (r.status === 'unexcused') {
      unexcusedCount += 1;
      unexcusedHours += hrs;
    } else if (r.status === 'late') {
      lateCount += 1;
    }
  }

  return {
    presentCount,
    excusedCount,
    unexcusedCount,
    lateCount,
    totalAbsences: excusedCount + unexcusedCount,
    totalAbsenceHours: excusedHours + unexcusedHours,
    excusedHours,
    unexcusedHours,
  };
}

export function getNotificationsForStudent(
  notifications: NotificationItem[],
  student: Student | null
): NotificationItem[] {
  if (!student) return [];
  return notifications.filter((n) => {
    if (n.dismissedBy?.includes(student.id)) return false;
    return (
      n.targetType === 'all' ||
      (n.targetType === 'class' && n.targetId === student.classId) ||
      (n.targetType === 'student' && n.targetId === student.id)
    );
  });
}

export function isNotificationReadByStudent(
  notification: NotificationItem,
  studentId?: string
): boolean {
  if (!studentId) return notification.isRead;
  if (Array.isArray(notification.readBy)) {
    return notification.readBy.includes(studentId);
  }
  return notification.isRead;
}

// ----------------------------------------------------------------------------
// Registration completion (Module 2 → Reports 6.3–6.5)
// A registration is "complete" (ສຳເລັດ) when its data is verified AND fees are fully paid.
// ----------------------------------------------------------------------------
export function isRegistrationComplete(
  reg: Pick<StudentRegistration, 'verificationStatus' | 'paymentStatus'>
): boolean {
  return reg.verificationStatus === 'verified' && reg.paymentStatus === 'paid';
}

export function derivePaymentStatus(amountPaid: number, amountDue: number): PaymentStatus {
  if (amountPaid <= 0) return 'unpaid';
  if (amountPaid >= amountDue) return 'paid';
  return 'partial';
}

export function formatLak(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ກີບ`;
}
