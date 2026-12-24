import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createInitialSeedData,
  MOCK_ACADEMIC_STAFF,
  MOCK_ACADEMIC_YEARS,
  MOCK_ATTENDANCE,
  MOCK_AUTH_ACCOUNTS,
  MOCK_CLASSES,
  MOCK_CONDUCT_LOGS,
  MOCK_GRADE_LEVELS,
  MOCK_HOMEROOM_ASSIGNMENTS,
  MOCK_LEAVE_REQUESTS,
  MOCK_NOTIFICATIONS,
  MOCK_REGISTRATIONS,
  MOCK_SCORES,
  MOCK_SEMESTER_SUMMARIES,
  MOCK_STUDENT_STATUS_RECORDS,
  MOCK_STUDENTS,
  MOCK_SUBJECTS,
  MOCK_TEACHERS,
  MOCK_TEACHING_ASSIGNMENTS,
  MOCK_TIMETABLE,
} from '../data/mockData';
import {
  computeAbsenceSummary,
  derivePaymentStatus,
  formatLaoAddress,
  getNotificationsForStudent,
  isNotificationReadByStudent,
  nowFormatted,
  recalculateStudentsAndSummaries,
  todayISO,
} from '../services/schoolCalculations';
import { CURRENT_SCHEMA_VERSION, DEFAULT_TUITION_FEE, storageService } from '../services/storageService';
import {
  AbsenceSummary,
  AcademicStaff,
  AcademicYear,
  AssessmentType,
  AttendanceRecord,
  AttendanceStatus,
  AuthAccount,
  ConductLog,
  GradeLevel,
  HomeroomAssignment,
  LeaveRequest,
  NotificationItem,
  NotificationType,
  PersistedSchoolData,
  RegistrationType,
  SchoolClass,
  SemesterSummary,
  Student,
  StudentRegistration,
  StudentStatus,
  StudentStatusRecord,
  Subject,
  SubjectScore,
  SystemUser,
  Teacher,
  TeachingAssignment,
  TimetableSlot,
} from '../types';
import {
  detectRoleFromId,
  generateNextSequentialCode,
  generateSequentialId,
  normalizeLoginId,
} from '../utils/idHelpers';

interface LoginResult {
  success: boolean;
  error?: string;
  account?: AuthAccount;
}

interface AppContextValue {
  // Hydration & Persistence
  isHydrated: boolean;
  resetAllData: () => Promise<void>;

  // Auth (D17)
  currentUser: AuthAccount | null;
  currentStudent: Student | null;
  currentTeacher: Teacher | null;
  login: (identifier: string, password: string) => LoginResult;
  logout: () => void;

  // D1–D17 Datasets
  students: Student[]; // D1 (live GPA & rank computed)
  teachers: Teacher[]; // D2
  subjects: Subject[]; // D3
  academicYears: AcademicYear[]; // D4
  activeAcademicYear: AcademicYear;
  gradeLevels: GradeLevel[]; // D5
  classes: SchoolClass[]; // D6
  homeroomAssignments: HomeroomAssignment[]; // D7
  teachingAssignments: TeachingAssignment[]; // D8
  timetable: TimetableSlot[]; // D9
  registrations: StudentRegistration[]; // D10
  studentStatusRecords: StudentStatusRecord[]; // D11
  attendance: AttendanceRecord[]; // D12
  scores: SubjectScore[]; // D13
  semesterSummaries: SemesterSummary[]; // D13 computed summaries
  conductLogs: ConductLog[]; // D14
  leaveRequests: LeaveRequest[]; // D15
  notifications: NotificationItem[]; // D16
  systemUsers: SystemUser[]; // D17
  academicStaff: AcademicStaff[]; // D17 AC profiles

  // Computed Helpers
  getStudentAbsenceSummary: (studentId?: string) => AbsenceSummary;
  getStudentNotifications: (student?: Student | null) => NotificationItem[];
  getUnreadNotificationCount: (student?: Student | null) => number;
  isNotificationRead: (noti: NotificationItem, studentId?: string) => boolean;

  // Student & Notification Actions (D15, D16)
  submitLeaveRequest: (payload: {
    studentId: string;
    startDate: string;
    endDate: string;
    reason: string;
  }) => void;
  markNotificationRead: (id: string, studentId?: string) => void;
  toggleNotificationRead: (id: string, studentId?: string) => void;
  markAllNotificationsRead: (studentId?: string) => void;
  clearReadNotifications: (studentId?: string) => void;

  // Teacher Actions (D12, D13, D14, D15, D16)
  saveAttendanceBatch: (payload: {
    classId: string;
    subjectId: string;
    subjectName: string;
    date: string;
    period: string;
    hours: number;
    notifyUnexcused?: boolean;
    entries: { studentId: string; status: AttendanceStatus; note?: string }[];
  }) => void;
  reviewLeaveRequest: (
    requestId: string,
    decision: 'approved' | 'rejected',
    reviewNote?: string
  ) => void;
  upsertScore: (payload: {
    studentId: string;
    subjectId: string;
    subjectName: string;
    month: string;
    assessmentType?: AssessmentType;
    score: number;
    teacherNote?: string;
  }) => void;
  addConductLog: (payload: {
    studentId: string;
    pointsChange: number;
    reason: string;
    notifyStudent?: boolean;
  }) => void;
  sendNotification: (payload: {
    title: string;
    message: string;
    type: NotificationType;
    targetType: 'student' | 'class' | 'all';
    targetId?: string;
  }) => void;

  // Admin Master Data & Registration Actions (D1–D11, D17)
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;

  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  updateTeacher: (teacher: Teacher) => void;
  deleteTeacher: (id: string) => void;

  addSubject: (subject: Omit<Subject, 'id'>) => void;
  updateSubject: (subject: Subject) => void;
  deleteSubject: (id: string) => void;

  addAcademicYear: (payload: Omit<AcademicYear, 'id'>) => void;
  setActiveAcademicYear: (id: string) => void;
  toggleAcademicYearSemester: (id: string) => void;
  deleteAcademicYear: (id: string) => void;

  addGradeLevel: (payload: Omit<GradeLevel, 'id'>) => void;
  updateGradeLevel: (grade: GradeLevel) => void;
  deleteGradeLevel: (id: string) => void;

  addClass: (schoolClass: Omit<SchoolClass, 'id'>) => void;
  updateClass: (schoolClass: SchoolClass) => void;
  deleteClass: (id: string) => void;

  assignHomeroomTeacher: (payload: { classId: string; teacherId: string }) => void;
  deleteHomeroomAssignment: (id: string) => void;

  addTeachingAssignment: (payload: {
    teacherId: string;
    subjectId: string;
    classId: string;
    weeklyHours?: number;
  }) => void;
  deleteTeachingAssignment: (id: string) => void;

  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  deleteTimetableSlot: (id: string) => void;

  addRegistration: (payload: {
    studentId: string;
    classId: string;
    registrationType?: RegistrationType;
    amountDue?: number;
  }) => void;
  verifyRegistration: (
    registrationId: string,
    result: 'verified' | 'rejected' | 'pending'
  ) => void;
  recordPayment: (
    registrationId: string,
    payload: { amount: number; receiptRef: string; paidAt?: string }
  ) => void;
  promoteStudents: (studentIds: string[]) => void;
  updateStudentStatus: (studentId: string, status: StudentStatus, note?: string) => void;

  addAcademicStaff: (payload: Omit<AcademicStaff, 'id'>) => void;
  updateAcademicStaff: (staff: AcademicStaff) => void;
  deleteAcademicStaff: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthAccount | null>(null);

  // D1–D17 Core State
  const [rawStudents, setRawStudents] = useState<Student[]>(MOCK_STUDENTS); // D1
  const [teachers, setTeachers] = useState<Teacher[]>(MOCK_TEACHERS); // D2
  const [subjects, setSubjects] = useState<Subject[]>(MOCK_SUBJECTS); // D3
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>(MOCK_ACADEMIC_YEARS); // D4
  const [gradeLevels, setGradeLevels] = useState<GradeLevel[]>(MOCK_GRADE_LEVELS); // D5
  const [classes, setClasses] = useState<SchoolClass[]>(MOCK_CLASSES); // D6
  const [homeroomAssignments, setHomeroomAssignments] = useState<HomeroomAssignment[]>(
    MOCK_HOMEROOM_ASSIGNMENTS
  ); // D7
  const [teachingAssignments, setTeachingAssignments] = useState<TeachingAssignment[]>(
    MOCK_TEACHING_ASSIGNMENTS
  ); // D8
  const [timetable, setTimetable] = useState<TimetableSlot[]>(MOCK_TIMETABLE); // D9
  const [registrations, setRegistrations] =
    useState<StudentRegistration[]>(MOCK_REGISTRATIONS); // D10
  const [studentStatusRecords, setStudentStatusRecords] = useState<StudentStatusRecord[]>(
    MOCK_STUDENT_STATUS_RECORDS
  ); // D11
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(MOCK_ATTENDANCE); // D12
  const [scores, setScores] = useState<SubjectScore[]>(MOCK_SCORES); // D13
  const [conductLogs, setConductLogs] = useState<ConductLog[]>(MOCK_CONDUCT_LOGS); // D14
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(MOCK_LEAVE_REQUESTS); // D15
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS); // D16
  const [academicStaff, setAcademicStaff] = useState<AcademicStaff[]>(MOCK_ACADEMIC_STAFF); // D17 AC

  const hasHydratedRef = useRef(false);

  // Live-derived D17 System Users (TMX / TCH / AC) always synchronized with D1, D2, and AC profiles
  const systemUsers = useMemo<SystemUser[]>(() => {
    const studentUsers: SystemUser[] = rawStudents.map((stu) => ({
      id: `USR-${normalizeLoginId(stu.studentCode)}`,
      role: 'student',
      identifier: normalizeLoginId(stu.studentCode),
      password: stu.password ?? '123456',
      displayName: stu.fullName,
      subtitle: `ນັກຮຽນ ຫ້ອງ ${stu.className} (ຜູ້ປົກຄອງ: ${stu.parentName})`,
      linkedEntityId: stu.id,
      isActive: stu.status === 'active',
    }));

    const teacherUsers: SystemUser[] = teachers.map((tch) => {
      const homeroom = classes.find((c) => c.id === tch.homeroomClassId);
      const posPrefix = tch.position ? `${tch.position} • ` : '';
      return {
        id: `USR-${normalizeLoginId(tch.teacherCode)}`,
        role: 'teacher',
        identifier: normalizeLoginId(tch.teacherCode),
        password: tch.password ?? '123456',
        displayName: tch.fullName,
        subtitle: homeroom
          ? `${posPrefix}ຄູປະຈຳຫ້ອງ ${homeroom.name} • ${tch.department}`
          : `${posPrefix}ພາກວິຊາ ${tch.department}`,
        linkedEntityId: tch.id,
        isActive: true,
      };
    });

    const adminUsers: SystemUser[] = academicStaff.map((staff) => ({
      id: `USR-${normalizeLoginId(staff.staffCode)}`,
      role: 'admin',
      identifier: normalizeLoginId(staff.staffCode),
      password: staff.password ?? '123456',
      displayName: staff.fullName,
      subtitle: staff.position,
      linkedEntityId: staff.id,
      isActive: true,
    }));

    return [...studentUsers, ...teacherUsers, ...adminUsers];
  }, [rawStudents, teachers, classes, academicStaff]);

  // Hydrate persisted D1–D17 state & session from AsyncStorage on startup
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [savedData, savedSession] = await Promise.all([
        storageService.loadData(),
        storageService.loadSession(),
      ]);

      if (!mounted) return;

      if (savedData) {
        if (savedData.students) setRawStudents(savedData.students);
        if (savedData.teachers) setTeachers(savedData.teachers);
        if (savedData.subjects) setSubjects(savedData.subjects);
        if (savedData.academicYears?.length) setAcademicYears(savedData.academicYears);
        if (savedData.gradeLevels?.length) setGradeLevels(savedData.gradeLevels);
        if (savedData.classes) setClasses(savedData.classes);
        if (savedData.homeroomAssignments) setHomeroomAssignments(savedData.homeroomAssignments);
        if (savedData.teachingAssignments) setTeachingAssignments(savedData.teachingAssignments);
        if (savedData.timetable) setTimetable(savedData.timetable);
        if (savedData.registrations) setRegistrations(savedData.registrations);
        if (savedData.studentStatusRecords) setStudentStatusRecords(savedData.studentStatusRecords);
        if (savedData.attendance) setAttendance(savedData.attendance);
        if (savedData.scores) setScores(savedData.scores);
        if (savedData.conductLogs) setConductLogs(savedData.conductLogs);
        if (savedData.leaveRequests) setLeaveRequests(savedData.leaveRequests);
        if (savedData.notifications) setNotifications(savedData.notifications);
        if (savedData.academicStaff?.length) setAcademicStaff(savedData.academicStaff);
      }

      if (savedSession) {
        setCurrentUser(savedSession);
      }

      hasHydratedRef.current = true;
      setIsHydrated(true);
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Persist complete D1–D17 snapshot whenever any dataset changes (post-hydration)
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    const snapshot: PersistedSchoolData = {
      version: CURRENT_SCHEMA_VERSION,
      students: rawStudents,
      teachers,
      subjects,
      academicYears,
      gradeLevels,
      classes,
      homeroomAssignments,
      teachingAssignments,
      timetable,
      registrations,
      studentStatusRecords,
      attendance,
      scores,
      conductLogs,
      leaveRequests,
      notifications,
      systemUsers,
      academicStaff,
    };
    storageService.saveData(snapshot);
  }, [
    rawStudents,
    teachers,
    subjects,
    academicYears,
    gradeLevels,
    classes,
    homeroomAssignments,
    teachingAssignments,
    timetable,
    registrations,
    studentStatusRecords,
    attendance,
    scores,
    conductLogs,
    leaveRequests,
    notifications,
    systemUsers,
    academicStaff,
  ]);

  const activeAcademicYear = useMemo(
    () => academicYears.find((y) => y.isActive) ?? academicYears[0] ?? MOCK_ACADEMIC_YEARS[0],
    [academicYears]
  );

  // Live-computed students (GPA, rank, class size) & semester summaries (D1 + D13)
  const { students, semesterSummaries } = useMemo(() => {
    const computed = recalculateStudentsAndSummaries(
      rawStudents,
      scores,
      classes,
      activeAcademicYear.name,
      activeAcademicYear.currentSemester
    );
    return {
      students: computed.students,
      semesterSummaries: [...computed.semesterSummaries, ...MOCK_SEMESTER_SUMMARIES],
    };
  }, [rawStudents, scores, classes, activeAcademicYear.name, activeAcademicYear.currentSemester]);

  const currentStudent = useMemo(() => {
    if (!currentUser || currentUser.role !== 'student') return null;
    return (
      students.find(
        (s) =>
          s.id === currentUser.linkedEntityId ||
          normalizeLoginId(s.studentCode) === normalizeLoginId(currentUser.identifier)
      ) ??
      students[0] ??
      null
    );
  }, [currentUser, students]);

  const currentTeacher = useMemo(() => {
    if (!currentUser || currentUser.role !== 'teacher') return null;
    return (
      teachers.find(
        (t) =>
          t.id === currentUser.linkedEntityId ||
          normalizeLoginId(t.teacherCode) === normalizeLoginId(currentUser.identifier)
      ) ??
      teachers[0] ??
      null
    );
  }, [currentUser, teachers]);

  const resetAllData = async () => {
    await storageService.clearData();
    const seed = createInitialSeedData();
    setRawStudents(seed.students);
    setTeachers(seed.teachers);
    setSubjects(seed.subjects);
    setAcademicYears(seed.academicYears);
    setGradeLevels(seed.gradeLevels);
    setClasses(seed.classes);
    setHomeroomAssignments(seed.homeroomAssignments);
    setTeachingAssignments(seed.teachingAssignments);
    setTimetable(seed.timetable);
    setRegistrations(seed.registrations);
    setStudentStatusRecords(seed.studentStatusRecords);
    setAttendance(seed.attendance);
    setScores(seed.scores);
    setConductLogs(seed.conductLogs);
    setLeaveRequests(seed.leaveRequests);
    setNotifications(seed.notifications);
    setAcademicStaff(seed.academicStaff);
  };

  // --- Unified Auth (D17: TMX / TCH / AC prefix role detection) ---
  const login = (identifier: string, password: string): LoginResult => {
    const normalizedId = normalizeLoginId(identifier);
    if (!normalizedId || !password.trim()) {
      return {
        success: false,
        error: 'ກະລຸນາປ້ອນລະຫັດເຂົ້າສູ່ລະບົບ ແລະ ລະຫັດຜ່ານໃຫ້ຄົບຖ້ວນ',
      };
    }

    const detected = detectRoleFromId(normalizedId);
    if (!detected.role) {
      return {
        success: false,
        error: detected.error ?? 'ຮູບແບບລະຫັດເຂົ້າສູ່ລະບົບບໍ່ຖືກຕ້ອງ',
      };
    }

    if (detected.role === 'student') {
      const stu = students.find((s) => normalizeLoginId(s.studentCode) === normalizedId);
      if (!stu) {
        return {
          success: false,
          error: `ບໍ່ພົບບັນຊີນັກຮຽນລະຫັດ "${normalizedId}" ໃນລະບົບ`,
        };
      }
      if ((stu.password ?? '123456') !== password) {
        return {
          success: false,
          error: 'ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ (ລະຫັດຜ່ານທົດລອງ: 123456)',
        };
      }
      const account: AuthAccount = {
        id: `USR-${normalizedId}`,
        role: 'student',
        identifier: normalizedId,
        password,
        displayName: stu.fullName,
        subtitle: `ນັກຮຽນ ຫ້ອງ ${stu.className} (ຜູ້ປົກຄອງ: ${stu.parentName})`,
        linkedEntityId: stu.id,
        isActive: stu.status === 'active',
      };
      setCurrentUser(account);
      storageService.saveSession(account);
      return { success: true, account };
    }

    if (detected.role === 'teacher') {
      const tch = teachers.find((t) => normalizeLoginId(t.teacherCode) === normalizedId);
      if (!tch) {
        return {
          success: false,
          error: `ບໍ່ພົບບັນຊີຄູ-ອາຈານລະຫັດ "${normalizedId}" ໃນລະບົບ`,
        };
      }
      if ((tch.password ?? '123456') !== password) {
        return {
          success: false,
          error: 'ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ (ລະຫັດຜ່ານທົດລອງ: 123456)',
        };
      }
      const homeroom = classes.find((c) => c.id === tch.homeroomClassId);
      const posPrefix = tch.position ? `${tch.position} • ` : '';
      const account: AuthAccount = {
        id: `USR-${normalizedId}`,
        role: 'teacher',
        identifier: normalizedId,
        password,
        displayName: tch.fullName,
        subtitle: homeroom
          ? `${posPrefix}ຄູປະຈຳຫ້ອງ ${homeroom.name} • ${tch.department}`
          : `${posPrefix}ພາກວິຊາ ${tch.department}`,
        linkedEntityId: tch.id,
        isActive: true,
      };
      setCurrentUser(account);
      storageService.saveSession(account);
      return { success: true, account };
    }

    // detected.role === 'admin' (AC prefix -> Academic Staff)
    const staff = academicStaff.find((a) => normalizeLoginId(a.staffCode) === normalizedId);
    if (staff) {
      if ((staff.password ?? '123456') !== password) {
        return {
          success: false,
          error: 'ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ (ລະຫັດຜ່ານທົດລອງ: 123456)',
        };
      }
      const account: AuthAccount = {
        id: `USR-${normalizedId}`,
        role: 'admin',
        identifier: normalizedId,
        password,
        displayName: staff.fullName,
        subtitle: staff.position,
        linkedEntityId: staff.id,
        isActive: true,
      };
      setCurrentUser(account);
      storageService.saveSession(account);
      return { success: true, account };
    }

    const fallbackAdmin = MOCK_AUTH_ACCOUNTS.find(
      (acc) => acc.role === 'admin' && normalizeLoginId(acc.identifier) === normalizedId
    );
    if (!fallbackAdmin) {
      return {
        success: false,
        error: `ບໍ່ພົບບັນຊີວິຊາການລະຫັດ "${normalizedId}" ໃນລະບົບ`,
      };
    }
    if (fallbackAdmin.password !== password) {
      return {
        success: false,
        error: 'ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ (ລະຫັດຜ່ານທົດລອງ: 123456)',
      };
    }

    setCurrentUser(fallbackAdmin);
    storageService.saveSession(fallbackAdmin);
    return { success: true, account: fallbackAdmin };
  };

  const logout = () => {
    setCurrentUser(null);
    storageService.saveSession(null);
  };

  // --- Computed Helpers ---
  const getStudentAbsenceSummary = (studentId?: string) =>
    computeAbsenceSummary(attendance, studentId ?? currentStudent?.id);

  const getStudentNotifications = (student?: Student | null) =>
    getNotificationsForStudent(notifications, student ?? currentStudent);

  const isNotificationRead = (noti: NotificationItem, studentId?: string) =>
    isNotificationReadByStudent(noti, studentId ?? currentStudent?.id);

  const getUnreadNotificationCount = (student?: Student | null) => {
    const target = student ?? currentStudent;
    if (!target) return 0;
    return getNotificationsForStudent(notifications, target).filter(
      (n) => !isNotificationReadByStudent(n, target.id)
    ).length;
  };

  // --- Student & Notification Actions (D15, D16) ---
  const submitLeaveRequest: AppContextValue['submitLeaveRequest'] = ({
    studentId,
    startDate,
    endDate,
    reason,
  }) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;

    setLeaveRequests((prev) => {
      const nextId = generateSequentialId(
        'LV',
        prev.map((r) => r.id)
      );
      const newReq: LeaveRequest = {
        id: nextId,
        studentId: student.id,
        studentName: student.fullName,
        classId: student.classId,
        className: student.className,
        startDate,
        endDate,
        reason,
        status: 'pending',
        submittedAt: nowFormatted(),
      };
      return [newReq, ...prev];
    });
  };

  const markNotificationRead = (id: string, studentId?: string) => {
    const sid = studentId ?? currentStudent?.id;
    setNotifications((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextReadBy = sid
          ? Array.from(new Set([...(item.readBy ?? []), sid]))
          : item.readBy ?? [];
        return { ...item, isRead: true, readBy: nextReadBy };
      })
    );
  };

  const toggleNotificationRead = (id: string, studentId?: string) => {
    const sid = studentId ?? currentStudent?.id;
    setNotifications((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (!sid) return { ...item, isRead: !item.isRead };
        const alreadyRead = (item.readBy ?? []).includes(sid);
        const nextReadBy = alreadyRead
          ? (item.readBy ?? []).filter((x) => x !== sid)
          : [...(item.readBy ?? []), sid];
        return { ...item, isRead: !alreadyRead, readBy: nextReadBy };
      })
    );
  };

  const markAllNotificationsRead = (studentId?: string) => {
    const sid = studentId ?? currentStudent?.id;
    setNotifications((prev) =>
      prev.map((item) => {
        const nextReadBy = sid
          ? Array.from(new Set([...(item.readBy ?? []), sid]))
          : item.readBy ?? [];
        return { ...item, isRead: true, readBy: nextReadBy };
      })
    );
  };

  const clearReadNotifications = (studentId?: string) => {
    const sid = studentId ?? currentStudent?.id;
    if (!sid) return;
    setNotifications((prev) =>
      prev.map((item) => {
        const read = isNotificationReadByStudent(item, sid);
        if (!read) return item;
        const nextDismissed = Array.from(new Set([...(item.dismissedBy ?? []), sid]));
        return { ...item, dismissedBy: nextDismissed };
      })
    );
  };

  // --- Teacher Actions (D12, D13, D14, D15, D16) ---
  const saveAttendanceBatch: AppContextValue['saveAttendanceBatch'] = ({
    classId,
    subjectId,
    subjectName,
    date,
    period,
    hours,
    notifyUnexcused = true,
    entries,
  }) => {
    const recorder = currentUser?.displayName ?? 'ຄູ-ອາຈານ';

    setAttendance((prev) => {
      const filtered = prev.filter(
        (rec) =>
          !(
            rec.classId === classId &&
            rec.subjectId === subjectId &&
            rec.date === date &&
            entries.some((e) => e.studentId === rec.studentId)
          )
      );

      const workingIds = prev.map((r) => r.id);
      const created: AttendanceRecord[] = entries.map((entry) => {
        const nextId = generateSequentialId('ATT', workingIds);
        workingIds.push(nextId);
        return {
          id: nextId,
          studentId: entry.studentId,
          classId,
          subjectId,
          subjectName,
          date,
          period,
          hours,
          status: entry.status,
          note: entry.note?.trim() || undefined,
          recordedBy: recorder,
        };
      });

      return [...created, ...filtered];
    });

    if (notifyUnexcused) {
      const unexcusedEntries = entries.filter((e) => e.status === 'unexcused');
      if (unexcusedEntries.length > 0) {
        setNotifications((prev) => {
          const workingIds = prev.map((n) => n.id);
          const alertNotis: NotificationItem[] = unexcusedEntries.map((entry) => {
            const stu = students.find((s) => s.id === entry.studentId);
            const nextId = generateSequentialId('NTF', workingIds);
            workingIds.push(nextId);
            return {
              id: nextId,
              title: `ແຈ້ງເຕືອນຂາດຮຽນ: ${subjectName}`,
              message: `${stu?.fullName ?? 'ນັກຮຽນ'} ຂາດຮຽນໂດຍບໍ່ມີເຫດຜົນ ວັນທີ ${date} (${period} • ${hours} ຊົ່ວໂມງ)${
                entry.note?.trim() ? ` — ${entry.note.trim()}` : ''
              }.`,
              type: 'absence',
              senderName: recorder,
              senderRole: 'teacher',
              targetType: 'student',
              targetId: entry.studentId,
              createdAt: nowFormatted(),
              isRead: false,
              readBy: [],
            };
          });
          return [...alertNotis, ...prev];
        });
      }
    }
  };

  const reviewLeaveRequest: AppContextValue['reviewLeaveRequest'] = (
    requestId,
    decision,
    reviewNote
  ) => {
    const reviewer = currentUser?.displayName ?? 'ຄູປະຈຳຫ້ອງ';
    const targetReq = leaveRequests.find((r) => r.id === requestId);

    setLeaveRequests((prev) =>
      prev.map((req) => {
        if (req.id === requestId) {
          return {
            ...req,
            status: decision,
            reviewedBy: reviewer,
            reviewNote:
              reviewNote?.trim() ||
              (decision === 'approved' ? 'ອະນຸມັດຕາມຄຳຂໍ' : 'ບໍ່ສາມາດອະນຸມັດໄດ້'),
          };
        }
        return req;
      })
    );

    if (targetReq) {
      // When approved, sync excused attendance record if none exists for that student & startDate
      if (decision === 'approved') {
        setAttendance((prev) => {
          const alreadyLogged = prev.some(
            (a) => a.studentId === targetReq.studentId && a.date === targetReq.startDate
          );
          if (alreadyLogged) return prev;
          const defaultSub = subjects[0];
          const nextAttId = generateSequentialId(
            'ATT',
            prev.map((a) => a.id)
          );
          const excusedRec: AttendanceRecord = {
            id: nextAttId,
            studentId: targetReq.studentId,
            classId: targetReq.classId,
            subjectId: defaultSub?.id ?? 'SUB01',
            subjectName: defaultSub?.name ?? 'ລາພັກຕາມໃບຄຳຮ້ອງ',
            date: targetReq.startDate,
            period: 'ຊົ່ວໂມງ 1-2',
            hours: 2,
            status: 'excused',
            note: `ລາພັກອະນຸມັດແລ້ວ: ${targetReq.reason}`,
            recordedBy: reviewer,
          };
          return [excusedRec, ...prev];
        });
      }

      const statusText = decision === 'approved' ? 'ໄດ້ຮັບການອະນຸມັດ' : 'ຖືກປະຕິເສດ';
      setNotifications((prev) => {
        const nextId = generateSequentialId(
          'NTF',
          prev.map((n) => n.id)
        );
        const noti: NotificationItem = {
          id: nextId,
          title: `ຄຳຂໍລາພັກ${statusText}`,
          message: `ຄຳຂໍລາພັກວັນທີ ${targetReq.startDate} ຂອງ ${targetReq.studentName} ${statusText}ໂດຍ ${reviewer}${
            reviewNote?.trim() ? ` (${reviewNote.trim()})` : ''
          }.`,
          type: 'leave',
          senderName: reviewer,
          senderRole: 'teacher',
          targetType: 'student',
          targetId: targetReq.studentId,
          createdAt: nowFormatted(),
          isRead: false,
          readBy: [],
        };
        return [noti, ...prev];
      });
    }
  };

  const upsertScore: AppContextValue['upsertScore'] = ({
    studentId,
    subjectId,
    subjectName,
    month,
    assessmentType,
    score,
    teacherNote,
  }) => {
    const clamped = Math.max(0, Math.min(10, Number(score.toFixed(2))));
    const inferredType: AssessmentType =
      assessmentType ?? (month.includes('ສອບເສັງ') ? 'exam' : 'monthly');

    setScores((prev) => {
      const existingIndex = prev.findIndex(
        (s) => s.studentId === studentId && s.subjectId === subjectId && s.month === month
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          score: clamped,
          assessmentType: inferredType,
          teacherNote,
        };
        return updated;
      }
      const nextId = generateSequentialId(
        'SCR',
        prev.map((s) => s.id)
      );
      return [
        {
          id: nextId,
          studentId,
          subjectId,
          subjectName,
          month,
          assessmentType: inferredType,
          semester: activeAcademicYear.currentSemester,
          score: clamped,
          maxScore: 10,
          teacherNote,
        },
        ...prev,
      ];
    });
  };

  const addConductLog: AppContextValue['addConductLog'] = ({
    studentId,
    pointsChange,
    reason,
    notifyStudent = true,
  }) => {
    const recorder = currentUser?.displayName ?? 'ຄູ-ອາຈານ';
    setConductLogs((prev) => {
      const nextId = generateSequentialId(
        'CON',
        prev.map((c) => c.id)
      );
      const log: ConductLog = {
        id: nextId,
        studentId,
        date: todayISO(),
        pointsChange,
        reason,
        recordedBy: recorder,
        category: pointsChange >= 0 ? 'positive' : 'negative',
      };
      return [log, ...prev];
    });

    setRawStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, conductScore: Math.max(0, Math.min(100, s.conductScore + pointsChange)) }
          : s
      )
    );

    if (notifyStudent) {
      const stu = students.find((s) => s.id === studentId);
      const label = pointsChange >= 0 ? `ບວກ +${pointsChange}` : `ຫັກ ${pointsChange}`;
      setNotifications((prev) => {
        const nextId = generateSequentialId(
          'NTF',
          prev.map((n) => n.id)
        );
        const noti: NotificationItem = {
          id: nextId,
          title: `ອັບເດດຄະແນນຄຸນສົມບັດ (${label} ຄະແນນ)`,
          message: `${stu?.fullName ?? 'ນັກຮຽນ'}: ${reason} (ບັນທຶກໂດຍ ${recorder}).`,
          type: 'conduct',
          senderName: recorder,
          senderRole: 'teacher',
          targetType: 'student',
          targetId: studentId,
          createdAt: nowFormatted(),
          isRead: false,
          readBy: [],
        };
        return [noti, ...prev];
      });
    }
  };

  const sendNotification: AppContextValue['sendNotification'] = ({
    title,
    message,
    type,
    targetType,
    targetId,
  }) => {
    setNotifications((prev) => {
      const nextId = generateSequentialId(
        'NTF',
        prev.map((n) => n.id)
      );
      const newNoti: NotificationItem = {
        id: nextId,
        title,
        message,
        type,
        senderName: currentUser?.displayName ?? 'ໂຮງຮຽນ ມ.ສ ຕານມີໄຊ',
        senderRole: currentUser?.role === 'admin' ? 'admin' : 'teacher',
        targetType,
        targetId,
        createdAt: nowFormatted(),
        isRead: false,
        readBy: [],
      };
      return [newNoti, ...prev];
    });
  };

  // --- D1: Students CRUD (auto-syncs D10 Registration, D11 Status, D17 SystemUser) ---
  const addStudent = (student: Omit<Student, 'id'>) => {
    const actor = currentUser
      ? `${currentUser.displayName} (${currentUser.identifier})`
      : 'ພະແນກວິຊາການ';

    const code = student.studentCode?.trim()
      ? normalizeLoginId(student.studentCode)
      : generateNextSequentialCode(
          'student',
          rawStudents.map((s) => s.studentCode)
        );

    const created: Student = {
      ...student,
      id: code,
      studentCode: code,
      password: student.password ?? '123456',
      address: formatLaoAddress(
        student.village,
        student.district,
        student.province,
        student.address
      ),
    };

    setRawStudents((prev) => [created, ...prev]);

    // Sync D10 initial registration
    setRegistrations((prev) => {
      const nextRegId = generateSequentialId(
        'REG',
        prev.map((r) => r.id)
      );
      const reg: StudentRegistration = {
        id: nextRegId,
        studentId: created.id,
        studentCode: created.studentCode,
        studentName: created.fullName,
        classId: created.classId,
        className: created.className,
        gradeLevel: created.gradeLevel,
        academicYear: activeAcademicYear.name,
        semester: activeAcademicYear.currentSemester,
        registrationType: 'new',
        registeredAt: todayISO(),
        recordedBy: actor,
        verificationStatus: 'pending',
        paymentStatus: 'unpaid',
        amountDue: DEFAULT_TUITION_FEE,
        amountPaid: 0,
      };
      return [reg, ...prev];
    });

    // Sync D11 initial student status record
    setStudentStatusRecords((prev) => {
      const nextStsId = generateSequentialId(
        'STS',
        prev.map((s) => s.id)
      );
      const rec: StudentStatusRecord = {
        id: nextStsId,
        studentId: created.id,
        studentCode: created.studentCode,
        studentName: created.fullName,
        className: created.className,
        status: created.status,
        academicYear: activeAcademicYear.name,
        updatedAt: todayISO(),
        note: 'ເພີ່ມຂໍ້ມູນນັກຮຽນໃໝ່ເຂົ້າລະບົບ',
        updatedBy: actor,
      };
      return [rec, ...prev];
    });
  };

  const updateStudent = (student: Student) => {
    const normalized: Student = {
      ...student,
      studentCode: normalizeLoginId(student.studentCode),
      address: formatLaoAddress(
        student.village,
        student.district,
        student.province,
        student.address
      ),
    };
    setRawStudents((prev) => prev.map((s) => (s.id === normalized.id ? normalized : s)));
  };

  const deleteStudent = (id: string) => {
    setRawStudents((prev) => prev.filter((s) => s.id !== id));
  };

  // --- D2: Teachers CRUD (auto-syncs D17 SystemUser) ---
  const addTeacher = (teacher: Omit<Teacher, 'id'>) => {
    const code = teacher.teacherCode?.trim()
      ? normalizeLoginId(teacher.teacherCode)
      : generateNextSequentialCode(
          'teacher',
          teachers.map((t) => t.teacherCode)
        );
    setTeachers((prev) => [
      {
        ...teacher,
        id: code,
        teacherCode: code,
        password: teacher.password ?? '123456',
        position: teacher.position?.trim() || 'ຄູສອນປະຈຳວິຊາ',
        address: formatLaoAddress(
          teacher.village,
          teacher.district,
          teacher.province,
          teacher.address
        ),
      },
      ...prev,
    ]);
  };

  const updateTeacher = (teacher: Teacher) => {
    const normalized: Teacher = {
      ...teacher,
      teacherCode: normalizeLoginId(teacher.teacherCode),
      position: teacher.position?.trim() || 'ຄູສອນປະຈຳວິຊາ',
      address: formatLaoAddress(
        teacher.village,
        teacher.district,
        teacher.province,
        teacher.address
      ),
    };
    setTeachers((prev) => prev.map((t) => (t.id === normalized.id ? normalized : t)));
  };

  const deleteTeacher = (id: string) => {
    setTeachers((prev) => prev.filter((t) => t.id !== id));
    setHomeroomAssignments((prev) => prev.filter((h) => h.teacherId !== id));
    setTeachingAssignments((prev) => prev.filter((ta) => ta.teacherId !== id));
  };

  // --- D3: Subjects CRUD ---
  const addSubject = (subject: Omit<Subject, 'id'>) => {
    setSubjects((prev) => {
      const nextCode = subject.code?.trim()
        ? normalizeLoginId(subject.code)
        : generateSequentialId(
            'SUB',
            prev.map((s) => s.id)
          );
      return [{ ...subject, id: nextCode, code: nextCode }, ...prev];
    });
  };

  const updateSubject = (subject: Subject) => {
    const normalized = { ...subject, code: normalizeLoginId(subject.code) };
    setSubjects((prev) => prev.map((s) => (s.id === normalized.id ? normalized : s)));
  };

  const deleteSubject = (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    setTeachingAssignments((prev) => prev.filter((ta) => ta.subjectId !== id));
  };

  // --- D4: Academic Years CRUD ---
  const addAcademicYear: AppContextValue['addAcademicYear'] = (payload) => {
    setAcademicYears((prev) => {
      const nextId = generateSequentialId(
        'AY',
        prev.map((y) => y.id)
      );
      const base = payload.isActive ? prev.map((y) => ({ ...y, isActive: false })) : prev;
      return [{ ...payload, id: nextId }, ...base];
    });
  };

  const setActiveAcademicYear = (id: string) => {
    setAcademicYears((prev) => prev.map((y) => ({ ...y, isActive: y.id === id })));
  };

  const toggleAcademicYearSemester = (id: string) => {
    setAcademicYears((prev) =>
      prev.map((y) =>
        y.id === id ? { ...y, currentSemester: y.currentSemester === 1 ? 2 : 1 } : y
      )
    );
  };

  const deleteAcademicYear = (id: string) => {
    setAcademicYears((prev) => {
      if (prev.length <= 1) return prev;
      const filtered = prev.filter((y) => y.id !== id);
      if (!filtered.some((y) => y.isActive) && filtered.length > 0) {
        filtered[0] = { ...filtered[0], isActive: true };
      }
      return filtered;
    });
  };

  // --- D5: Grade Levels CRUD ---
  const addGradeLevel: AppContextValue['addGradeLevel'] = (payload) => {
    setGradeLevels((prev) => {
      const nextId = generateSequentialId(
        'GR',
        prev.map((g) => g.id)
      );
      return [...prev, { ...payload, id: nextId }].sort((a, b) => a.level - b.level);
    });
  };

  const updateGradeLevel = (grade: GradeLevel) => {
    setGradeLevels((prev) =>
      prev.map((g) => (g.id === grade.id ? grade : g)).sort((a, b) => a.level - b.level)
    );
  };

  const deleteGradeLevel = (id: string) => {
    setGradeLevels((prev) => prev.filter((g) => g.id !== id));
  };

  // --- D6: Classrooms CRUD (auto-syncs D7 Homeroom) ---
  const addClass = (schoolClass: Omit<SchoolClass, 'id'>) => {
    const nextId = generateSequentialId(
      'CLS',
      classes.map((c) => c.id)
    );
    const matchingGrade = gradeLevels.find((g) => g.level === schoolClass.gradeLevel);
    const created: SchoolClass = {
      ...schoolClass,
      id: nextId,
      gradeLevelId: matchingGrade?.id ?? schoolClass.gradeLevelId,
    };
    setClasses((prev) => [created, ...prev]);

    if (created.homeroomTeacherId) {
      const tch = teachers.find((t) => t.id === created.homeroomTeacherId);
      if (tch) {
        setHomeroomAssignments((prev) => {
          const hrId = generateSequentialId(
            'HR',
            prev.map((h) => h.id)
          );
          return [
            {
              id: hrId,
              classId: created.id,
              className: created.name,
              teacherId: tch.id,
              teacherName: tch.fullName,
              academicYear: created.academicYear,
              assignedAt: todayISO(),
            },
            ...prev.filter((h) => h.classId !== created.id),
          ];
        });
        setTeachers((prev) =>
          prev.map((t) =>
            t.id === tch.id ? { ...t, homeroomClassId: created.id } : t
          )
        );
      }
    }
  };

  const updateClass = (schoolClass: SchoolClass) => {
    setClasses((prev) => prev.map((c) => (c.id === schoolClass.id ? schoolClass : c)));
    if (schoolClass.homeroomTeacherId) {
      const tch = teachers.find((t) => t.id === schoolClass.homeroomTeacherId);
      if (tch) {
        setHomeroomAssignments((prev) => {
          const existing = prev.find((h) => h.classId === schoolClass.id);
          if (existing) {
            return prev.map((h) =>
              h.classId === schoolClass.id
                ? {
                    ...h,
                    className: schoolClass.name,
                    teacherId: tch.id,
                    teacherName: tch.fullName,
                  }
                : h
            );
          }
          const hrId = generateSequentialId(
            'HR',
            prev.map((h) => h.id)
          );
          return [
            {
              id: hrId,
              classId: schoolClass.id,
              className: schoolClass.name,
              teacherId: tch.id,
              teacherName: tch.fullName,
              academicYear: schoolClass.academicYear,
              assignedAt: todayISO(),
            },
            ...prev,
          ];
        });
      }
    }
  };

  const deleteClass = (id: string) => {
    setClasses((prev) => prev.filter((c) => c.id !== id));
    setHomeroomAssignments((prev) => prev.filter((h) => h.classId !== id));
    setTeachingAssignments((prev) => prev.filter((ta) => ta.classId !== id));
  };

  // --- D7: Homeroom Assignments CRUD ---
  const assignHomeroomTeacher: AppContextValue['assignHomeroomTeacher'] = ({
    classId,
    teacherId,
  }) => {
    const cls = classes.find((c) => c.id === classId);
    const tch = teachers.find((t) => t.id === teacherId);
    if (!cls || !tch) return;

    setClasses((prev) =>
      prev.map((c) => (c.id === classId ? { ...c, homeroomTeacherId: teacherId } : c))
    );
    setTeachers((prev) =>
      prev.map((t) => {
        if (t.id === teacherId) return { ...t, homeroomClassId: classId };
        if (t.homeroomClassId === classId) return { ...t, homeroomClassId: undefined };
        return t;
      })
    );
    setHomeroomAssignments((prev) => {
      const existing = prev.find((h) => h.classId === classId);
      if (existing) {
        return prev.map((h) =>
          h.classId === classId
            ? {
                ...h,
                className: cls.name,
                teacherId: tch.id,
                teacherName: tch.fullName,
                academicYear: activeAcademicYear.name,
                assignedAt: todayISO(),
              }
            : h
        );
      }
      const nextId = generateSequentialId(
        'HR',
        prev.map((h) => h.id)
      );
      return [
        {
          id: nextId,
          classId: cls.id,
          className: cls.name,
          teacherId: tch.id,
          teacherName: tch.fullName,
          academicYear: activeAcademicYear.name,
          assignedAt: todayISO(),
        },
        ...prev,
      ];
    });
  };

  const deleteHomeroomAssignment = (id: string) => {
    const target = homeroomAssignments.find((h) => h.id === id);
    setHomeroomAssignments((prev) => prev.filter((h) => h.id !== id));
    if (target) {
      setClasses((prev) =>
        prev.map((c) =>
          c.id === target.classId ? { ...c, homeroomTeacherId: '' } : c
        )
      );
      setTeachers((prev) =>
        prev.map((t) =>
          t.id === target.teacherId && t.homeroomClassId === target.classId
            ? { ...t, homeroomClassId: undefined }
            : t
        )
      );
    }
  };

  // --- D8: Teaching Assignments CRUD ---
  const addTeachingAssignment: AppContextValue['addTeachingAssignment'] = ({
    teacherId,
    subjectId,
    classId,
    weeklyHours = 3,
  }) => {
    const tch = teachers.find((t) => t.id === teacherId);
    const sub = subjects.find((s) => s.id === subjectId);
    const cls = classes.find((c) => c.id === classId);
    if (!tch || !sub || !cls) return;

    setTeachingAssignments((prev) => {
      const duplicate = prev.find(
        (ta) =>
          ta.teacherId === teacherId &&
          ta.subjectId === subjectId &&
          ta.classId === classId &&
          ta.academicYear === activeAcademicYear.name
      );
      if (duplicate) return prev;

      const nextId = generateSequentialId(
        'TA',
        prev.map((ta) => ta.id)
      );
      const created: TeachingAssignment = {
        id: nextId,
        teacherId: tch.id,
        teacherName: tch.fullName,
        subjectId: sub.id,
        subjectName: sub.name,
        classId: cls.id,
        className: cls.name,
        academicYear: activeAcademicYear.name,
        semester: activeAcademicYear.currentSemester,
        weeklyHours,
      };
      return [created, ...prev];
    });

    setTeachers((prev) =>
      prev.map((t) =>
        t.id === teacherId
          ? { ...t, subjectIds: Array.from(new Set([...t.subjectIds, subjectId])) }
          : t
      )
    );
    setSubjects((prev) =>
      prev.map((s) => (s.id === subjectId ? { ...s, teacherId } : s))
    );
  };

  const deleteTeachingAssignment = (id: string) => {
    setTeachingAssignments((prev) => prev.filter((ta) => ta.id !== id));
  };

  // --- D9: Class Schedules CRUD ---
  const addTimetableSlot = (slot: Omit<TimetableSlot, 'id'>) => {
    setTimetable((prev) => {
      const nextId = generateSequentialId(
        'SCH',
        prev.map((t) => t.id)
      );
      return [...prev, { ...slot, id: nextId }];
    });
  };

  const deleteTimetableSlot = (id: string) => {
    setTimetable((prev) => prev.filter((t) => t.id !== id));
  };

  // --- D10: Registrations & Promotion ---
  const addRegistration: AppContextValue['addRegistration'] = ({
    studentId,
    classId,
    registrationType = 'new',
    amountDue = DEFAULT_TUITION_FEE,
  }) => {
    const stu = rawStudents.find((s) => s.id === studentId);
    const cls = classes.find((c) => c.id === classId);
    if (!stu || !cls) return;

    const actor = currentUser
      ? `${currentUser.displayName} (${currentUser.identifier})`
      : 'ພະແນກວິຊາການ';

    setRawStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              classId: cls.id,
              className: cls.name,
              gradeLevel: cls.gradeLevel,
              status: 'active',
            }
          : s
      )
    );

    setRegistrations((prev) => {
      const nextId = generateSequentialId(
        'REG',
        prev.map((r) => r.id)
      );
      const created: StudentRegistration = {
        id: nextId,
        studentId: stu.id,
        studentCode: stu.studentCode,
        studentName: stu.fullName,
        classId: cls.id,
        className: cls.name,
        gradeLevel: cls.gradeLevel,
        academicYear: activeAcademicYear.name,
        semester: activeAcademicYear.currentSemester,
        registrationType,
        registeredAt: todayISO(),
        recordedBy: actor,
        verificationStatus: 'pending',
        paymentStatus: 'unpaid',
        amountDue,
        amountPaid: 0,
      };
      return [created, ...prev];
    });
  };

  const verifyRegistration: AppContextValue['verifyRegistration'] = (registrationId, result) => {
    const actor = currentUser
      ? `${currentUser.displayName} (${currentUser.identifier})`
      : 'ພະແນກວິຊາການ';
    setRegistrations((prev) =>
      prev.map((r) =>
        r.id === registrationId
          ? {
              ...r,
              verificationStatus: result,
              verifiedBy: result === 'pending' ? undefined : actor,
              verifiedAt: result === 'pending' ? undefined : todayISO(),
            }
          : r
      )
    );
  };

  const recordPayment: AppContextValue['recordPayment'] = (
    registrationId,
    { amount, receiptRef, paidAt }
  ) => {
    if (!(amount > 0)) return;
    setRegistrations((prev) =>
      prev.map((r) => {
        if (r.id !== registrationId) return r;
        const amountPaid = Math.min(r.amountDue, r.amountPaid + amount);
        return {
          ...r,
          amountPaid,
          paymentStatus: derivePaymentStatus(amountPaid, r.amountDue),
          receiptRef: receiptRef.trim() || r.receiptRef,
          paidAt: paidAt ?? todayISO(),
        };
      })
    );
  };

  const promoteStudents = (studentIds: string[]) => {
    const actor = currentUser
      ? `${currentUser.displayName} (${currentUser.identifier})`
      : 'ພະແນກວິຊາການ';

    const promotedEntries: {
      stu: Student;
      nextGrade: number;
      nextClassId: string;
      nextClassName: string;
    }[] = [];
    const graduatedEntries: Student[] = [];

    setRawStudents((prev) =>
      prev.map((s) => {
        if (!studentIds.includes(s.id) || s.status !== 'active') return s;
        if (s.gradeLevel >= 7) {
          graduatedEntries.push(s);
          return { ...s, status: 'graduated' };
        }
        const nextGrade = s.gradeLevel + 1;
        const section = s.className.split('/')[1] ?? '1';
        const nextClassName = `ມ.${nextGrade}/${section}`;
        const matchingClass =
          classes.find((c) => c.name === nextClassName) ??
          classes.find((c) => c.gradeLevel === nextGrade);
        const resolvedClassId = matchingClass ? matchingClass.id : s.classId;
        const resolvedClassName = matchingClass ? matchingClass.name : nextClassName;

        promotedEntries.push({
          stu: s,
          nextGrade,
          nextClassId: resolvedClassId,
          nextClassName: resolvedClassName,
        });

        return {
          ...s,
          gradeLevel: nextGrade,
          className: resolvedClassName,
          classId: resolvedClassId,
        };
      })
    );

    if (promotedEntries.length > 0) {
      setRegistrations((prev) => {
        const workingIds = prev.map((r) => r.id);
        const newRegs: StudentRegistration[] = promotedEntries.map((item) => {
          const nextId = generateSequentialId('REG', workingIds);
          workingIds.push(nextId);
          return {
            id: nextId,
            studentId: item.stu.id,
            studentCode: item.stu.studentCode,
            studentName: item.stu.fullName,
            classId: item.nextClassId,
            className: item.nextClassName,
            gradeLevel: item.nextGrade,
            academicYear: activeAcademicYear.name,
            semester: activeAcademicYear.currentSemester,
            registrationType: 'promoted',
            registeredAt: todayISO(),
            recordedBy: actor,
            verificationStatus: 'pending',
            paymentStatus: 'unpaid',
            amountDue: DEFAULT_TUITION_FEE,
            amountPaid: 0,
          };
        });
        return [...newRegs, ...prev];
      });
    }

    if (graduatedEntries.length > 0) {
      setStudentStatusRecords((prev) => {
        const workingIds = prev.map((r) => r.id);
        const newStatuses: StudentStatusRecord[] = graduatedEntries.map((stu) => {
          const nextId = generateSequentialId('STS', workingIds);
          workingIds.push(nextId);
          return {
            id: nextId,
            studentId: stu.id,
            studentCode: stu.studentCode,
            studentName: stu.fullName,
            className: stu.className,
            status: 'graduated',
            academicYear: activeAcademicYear.name,
            updatedAt: todayISO(),
            note: 'ຈົບການສຶກສາຊັ້ນ ມ.7 ຕາມການເລື່ອນຊັ້ນປະຈຳປີ',
            updatedBy: actor,
          };
        });
        return [...newStatuses, ...prev];
      });
    }
  };

  // --- D11: Student Statuses ---
  const updateStudentStatus = (studentId: string, status: StudentStatus, note?: string) => {
    const stu = rawStudents.find((s) => s.id === studentId);
    if (!stu) return;

    const actor = currentUser
      ? `${currentUser.displayName} (${currentUser.identifier})`
      : 'ພະແນກວິຊາການ';

    setRawStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, status } : s))
    );

    setStudentStatusRecords((prev) => {
      const nextId = generateSequentialId(
        'STS',
        prev.map((r) => r.id)
      );
      const statusLabelMap: Record<StudentStatus, string> = {
        active: 'ກັບມາຮຽນປົກກະຕິ',
        transferred: 'ຍ້າຍໂຮງຮຽນ',
        graduated: 'ຈົບການສຶກສາ',
        suspended: 'ພັກການຮຽນຊົ່ວຄາວ',
        dropped: 'ອອກຮຽນ',
      };
      const record: StudentStatusRecord = {
        id: nextId,
        studentId: stu.id,
        studentCode: stu.studentCode,
        studentName: stu.fullName,
        className: stu.className,
        status,
        academicYear: activeAcademicYear.name,
        updatedAt: todayISO(),
        note: note?.trim() || statusLabelMap[status],
        updatedBy: actor,
      };
      return [record, ...prev];
    });
  };

  // --- D17: Academic Staff (AC01, AC02, AC03...) ---
  const addAcademicStaff = (payload: Omit<AcademicStaff, 'id'>) => {
    const code = payload.staffCode?.trim()
      ? normalizeLoginId(payload.staffCode)
      : generateNextSequentialCode(
          'admin',
          academicStaff.map((a) => a.staffCode)
        );
    setAcademicStaff((prev) => [
      {
        ...payload,
        id: code,
        staffCode: code,
        password: payload.password ?? '123456',
      },
      ...prev,
    ]);
  };

  const updateAcademicStaff = (staff: AcademicStaff) => {
    const normalized: AcademicStaff = {
      ...staff,
      staffCode: normalizeLoginId(staff.staffCode),
    };
    setAcademicStaff((prev) => prev.map((a) => (a.id === normalized.id ? normalized : a)));
  };

  const deleteAcademicStaff = (id: string) => {
    setAcademicStaff((prev) => (prev.length <= 1 ? prev : prev.filter((a) => a.id !== id)));
  };

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        resetAllData,
        currentUser,
        currentStudent,
        currentTeacher,
        login,
        logout,
        students,
        teachers,
        subjects,
        academicYears,
        activeAcademicYear,
        gradeLevels,
        classes,
        homeroomAssignments,
        teachingAssignments,
        timetable,
        registrations,
        studentStatusRecords,
        attendance,
        scores,
        semesterSummaries,
        conductLogs,
        leaveRequests,
        notifications,
        systemUsers,
        academicStaff,
        getStudentAbsenceSummary,
        getStudentNotifications,
        getUnreadNotificationCount,
        isNotificationRead,
        submitLeaveRequest,
        markNotificationRead,
        toggleNotificationRead,
        markAllNotificationsRead,
        clearReadNotifications,
        saveAttendanceBatch,
        reviewLeaveRequest,
        upsertScore,
        addConductLog,
        sendNotification,
        addStudent,
        updateStudent,
        deleteStudent,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        addSubject,
        updateSubject,
        deleteSubject,
        addAcademicYear,
        setActiveAcademicYear,
        toggleAcademicYearSemester,
        deleteAcademicYear,
        addGradeLevel,
        updateGradeLevel,
        deleteGradeLevel,
        addClass,
        updateClass,
        deleteClass,
        assignHomeroomTeacher,
        deleteHomeroomAssignment,
        addTeachingAssignment,
        deleteTeachingAssignment,
        addTimetableSlot,
        deleteTimetableSlot,
        addRegistration,
        verifyRegistration,
        recordPayment,
        promoteStudents,
        updateStudentStatus,
        addAcademicStaff,
        updateAcademicStaff,
        deleteAcademicStaff,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
};
