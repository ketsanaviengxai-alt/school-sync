import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createInitialSeedData,
  MOCK_ACADEMIC_STAFF,
  MOCK_ACADEMIC_YEARS,
  MOCK_ATTENDANCE,
  MOCK_AUTH_ACCOUNTS,
  MOCK_CLASSES,
  MOCK_CONDUCT_LOGS,
  MOCK_LEAVE_REQUESTS,
  MOCK_NOTIFICATIONS,
  MOCK_SCORES,
  MOCK_SEMESTER_SUMMARIES,
  MOCK_STUDENTS,
  MOCK_SUBJECTS,
  MOCK_TEACHERS,
  MOCK_TIMETABLE,
} from '../data/mockData';
import {
  computeAbsenceSummary,
  getNotificationsForStudent,
  isNotificationReadByStudent,
  nowFormatted,
  recalculateStudentsAndSummaries,
  todayISO,
} from '../services/schoolCalculations';
import { CURRENT_SCHEMA_VERSION, storageService } from '../services/storageService';
import {
  AbsenceSummary,
  AcademicStaff,
  AcademicYear,
  AssessmentType,
  AttendanceRecord,
  AttendanceStatus,
  AuthAccount,
  ConductLog,
  LeaveRequest,
  NotificationItem,
  NotificationType,
  PersistedSchoolData,
  SchoolClass,
  SemesterSummary,
  Student,
  StudentStatus,
  Subject,
  SubjectScore,
  Teacher,
  TimetableSlot,
} from '../types';
import { detectRoleFromId, normalizeLoginId } from '../utils/idHelpers';

interface LoginResult {
  success: boolean;
  error?: string;
  account?: AuthAccount;
}

interface AppContextValue {
  // Hydration & Persistence
  isHydrated: boolean;
  resetAllData: () => Promise<void>;

  // Auth
  currentUser: AuthAccount | null;
  currentStudent: Student | null;
  currentTeacher: Teacher | null;
  login: (identifier: string, password: string) => LoginResult;
  logout: () => void;

  // Academic Year
  academicYears: AcademicYear[];
  activeAcademicYear: AcademicYear;
  addAcademicYear: (payload: Omit<AcademicYear, 'id'>) => void;
  setActiveAcademicYear: (id: string) => void;
  toggleAcademicYearSemester: (id: string) => void;

  // Datasets (students & semesterSummaries are live-computed from scores/classes)
  students: Student[];
  teachers: Teacher[];
  academicStaff: AcademicStaff[];
  classes: SchoolClass[];
  subjects: Subject[];
  scores: SubjectScore[];
  semesterSummaries: SemesterSummary[];
  attendance: AttendanceRecord[];
  conductLogs: ConductLog[];
  timetable: TimetableSlot[];
  leaveRequests: LeaveRequest[];
  notifications: NotificationItem[];

  // Computed Helpers
  getStudentAbsenceSummary: (studentId?: string) => AbsenceSummary;
  getStudentNotifications: (student?: Student | null) => NotificationItem[];
  getUnreadNotificationCount: (student?: Student | null) => number;
  isNotificationRead: (noti: NotificationItem, studentId?: string) => boolean;

  // Student & Notification Actions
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

  // Teacher Actions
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

  // Admin Master Data CRUD & Registration Actions
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  updateStudentStatus: (studentId: string, status: StudentStatus) => void;
  promoteStudents: (studentIds: string[]) => void;

  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  updateTeacher: (teacher: Teacher) => void;
  deleteTeacher: (id: string) => void;

  addClass: (schoolClass: Omit<SchoolClass, 'id'>) => void;
  updateClass: (schoolClass: SchoolClass) => void;
  deleteClass: (id: string) => void;

  addSubject: (subject: Omit<Subject, 'id'>) => void;
  updateSubject: (subject: Subject) => void;
  deleteSubject: (id: string) => void;

  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  deleteTimetableSlot: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthAccount | null>(null);

  const [academicYears, setAcademicYears] = useState<AcademicYear[]>(MOCK_ACADEMIC_YEARS);
  const [rawStudents, setRawStudents] = useState<Student[]>(MOCK_STUDENTS);
  const [teachers, setTeachers] = useState<Teacher[]>(MOCK_TEACHERS);
  const [academicStaff, setAcademicStaff] = useState<AcademicStaff[]>(MOCK_ACADEMIC_STAFF);
  const [classes, setClasses] = useState<SchoolClass[]>(MOCK_CLASSES);
  const [subjects, setSubjects] = useState<Subject[]>(MOCK_SUBJECTS);
  const [scores, setScores] = useState<SubjectScore[]>(MOCK_SCORES);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(MOCK_ATTENDANCE);
  const [conductLogs, setConductLogs] = useState<ConductLog[]>(MOCK_CONDUCT_LOGS);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(MOCK_TIMETABLE);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(MOCK_LEAVE_REQUESTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);

  const hasHydratedRef = useRef(false);

  // Hydrate persisted state & session from AsyncStorage on startup
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [savedData, savedSession] = await Promise.all([
        storageService.loadData(),
        storageService.loadSession(),
      ]);

      if (!mounted) return;

      if (savedData) {
        if (savedData.academicYears?.length) setAcademicYears(savedData.academicYears);
        if (savedData.students) setRawStudents(savedData.students);
        if (savedData.teachers) setTeachers(savedData.teachers);
        if (savedData.academicStaff?.length) setAcademicStaff(savedData.academicStaff);
        if (savedData.classes) setClasses(savedData.classes);
        if (savedData.subjects) setSubjects(savedData.subjects);
        if (savedData.scores) setScores(savedData.scores);
        if (savedData.attendance) setAttendance(savedData.attendance);
        if (savedData.conductLogs) setConductLogs(savedData.conductLogs);
        if (savedData.timetable) setTimetable(savedData.timetable);
        if (savedData.leaveRequests) setLeaveRequests(savedData.leaveRequests);
        if (savedData.notifications) setNotifications(savedData.notifications);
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

  // Persist school data snapshot whenever any dataset changes (post-hydration)
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    const snapshot: PersistedSchoolData = {
      version: CURRENT_SCHEMA_VERSION,
      academicYears,
      students: rawStudents,
      teachers,
      academicStaff,
      classes,
      subjects,
      scores,
      attendance,
      conductLogs,
      timetable,
      leaveRequests,
      notifications,
    };
    storageService.saveData(snapshot);
  }, [
    academicYears,
    rawStudents,
    teachers,
    academicStaff,
    classes,
    subjects,
    scores,
    attendance,
    conductLogs,
    timetable,
    leaveRequests,
    notifications,
  ]);

  const activeAcademicYear = useMemo(
    () => academicYears.find((y) => y.isActive) ?? academicYears[0] ?? MOCK_ACADEMIC_YEARS[0],
    [academicYears]
  );

  // Live-computed students (GPA, rank, class size) & semester summaries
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
    return students.find((s) => s.id === currentUser.linkedEntityId) ?? students[0] ?? null;
  }, [currentUser, students]);

  const currentTeacher = useMemo(() => {
    if (!currentUser || currentUser.role !== 'teacher') return null;
    return teachers.find((t) => t.id === currentUser.linkedEntityId) ?? teachers[0] ?? null;
  }, [currentUser, teachers]);

  const resetAllData = async () => {
    await storageService.clearData();
    const seed = createInitialSeedData();
    setAcademicYears(seed.academicYears);
    setRawStudents(seed.students);
    setTeachers(seed.teachers);
    setAcademicStaff(seed.academicStaff ?? MOCK_ACADEMIC_STAFF);
    setClasses(seed.classes);
    setSubjects(seed.subjects);
    setScores(seed.scores);
    setAttendance(seed.attendance);
    setConductLogs(seed.conductLogs);
    setTimetable(seed.timetable);
    setLeaveRequests(seed.leaveRequests);
    setNotifications(seed.notifications);
  };

  // --- Unified Auth (automatic role detection from TMX / TCH / AC ID prefixes) ---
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
      const stu = students.find(
        (s) => normalizeLoginId(s.studentCode) === normalizedId
      );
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
        id: `auth-${stu.id}`,
        role: 'student',
        identifier: normalizeLoginId(stu.studentCode),
        password,
        displayName: stu.fullName,
        subtitle: `ນັກຮຽນ ຫ້ອງ ${stu.className} (ຜູ້ປົກຄອງ: ${stu.parentName})`,
        linkedEntityId: stu.id,
      };
      setCurrentUser(account);
      storageService.saveSession(account);
      return { success: true, account };
    }

    if (detected.role === 'teacher') {
      const tch = teachers.find(
        (t) => normalizeLoginId(t.teacherCode) === normalizedId
      );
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
      const account: AuthAccount = {
        id: `auth-${tch.id}`,
        role: 'teacher',
        identifier: normalizeLoginId(tch.teacherCode),
        password,
        displayName: tch.fullName,
        subtitle: homeroom
          ? `ຄູປະຈຳຫ້ອງ ${homeroom.name} • ${tch.department}`
          : `ພາກວິຊາ ${tch.department}`,
        linkedEntityId: tch.id,
      };
      setCurrentUser(account);
      storageService.saveSession(account);
      return { success: true, account };
    }

    // detected.role === 'admin' (AC prefix -> Academic Staff / Admin)
    const staff = academicStaff.find(
      (a) => normalizeLoginId(a.staffCode) === normalizedId
    );
    if (staff) {
      if ((staff.password ?? '123456') !== password) {
        return {
          success: false,
          error: 'ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ (ລະຫັດຜ່ານທົດລອງ: 123456)',
        };
      }
      const account: AuthAccount = {
        id: `auth-${staff.id}`,
        role: 'admin',
        identifier: normalizeLoginId(staff.staffCode),
        password,
        displayName: staff.fullName,
        subtitle: staff.position,
        linkedEntityId: staff.id,
      };
      setCurrentUser(account);
      storageService.saveSession(account);
      return { success: true, account };
    }

    const fallbackAdmin = MOCK_AUTH_ACCOUNTS.find(
      (acc) =>
        acc.role === 'admin' &&
        normalizeLoginId(acc.identifier) === normalizedId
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

  // --- Student Actions ---
  const submitLeaveRequest: AppContextValue['submitLeaveRequest'] = ({
    studentId,
    startDate,
    endDate,
    reason,
  }) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;

    const newReq: LeaveRequest = {
      id: `lr-${Date.now()}`,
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

    setLeaveRequests((prev) => [newReq, ...prev]);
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

  // --- Teacher Actions ---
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
    const stamp = Date.now();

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

      const created: AttendanceRecord[] = entries.map((entry, idx) => ({
        id: `att-${stamp}-${idx}`,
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
      }));

      return [...created, ...filtered];
    });

    if (notifyUnexcused) {
      const unexcusedEntries = entries.filter((e) => e.status === 'unexcused');
      if (unexcusedEntries.length > 0) {
        const alertNotis: NotificationItem[] = unexcusedEntries.map((entry, idx) => {
          const stu = students.find((s) => s.id === entry.studentId);
          return {
            id: `noti-abs-${stamp}-${idx}`,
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
        setNotifications((prev) => [...alertNotis, ...prev]);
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
      const statusText = decision === 'approved' ? 'ໄດ້ຮັບການອະນຸມັດ' : 'ຖືກປະຕິເສດ';
      const noti: NotificationItem = {
        id: `noti-${Date.now()}`,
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
      setNotifications((prev) => [noti, ...prev]);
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
      return [
        {
          id: `sc-${Date.now()}`,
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
    const stamp = Date.now();
    const log: ConductLog = {
      id: `con-${stamp}`,
      studentId,
      date: todayISO(),
      pointsChange,
      reason,
      recordedBy: recorder,
      category: pointsChange >= 0 ? 'positive' : 'negative',
    };
    setConductLogs((prev) => [log, ...prev]);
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
      const noti: NotificationItem = {
        id: `noti-con-${stamp}`,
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
      setNotifications((prev) => [noti, ...prev]);
    }
  };

  const sendNotification: AppContextValue['sendNotification'] = ({
    title,
    message,
    type,
    targetType,
    targetId,
  }) => {
    const newNoti: NotificationItem = {
      id: `noti-${Date.now()}`,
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
    setNotifications((prev) => [newNoti, ...prev]);
  };

  // --- Academic Year Management ---
  const addAcademicYear: AppContextValue['addAcademicYear'] = (payload) => {
    const newId = `ay-${Date.now()}`;
    setAcademicYears((prev) => {
      const base = payload.isActive ? prev.map((y) => ({ ...y, isActive: false })) : prev;
      return [{ ...payload, id: newId }, ...base];
    });
  };

  const setActiveAcademicYear = (id: string) => {
    setAcademicYears((prev) =>
      prev.map((y) => ({ ...y, isActive: y.id === id }))
    );
  };

  const toggleAcademicYearSemester = (id: string) => {
    setAcademicYears((prev) =>
      prev.map((y) =>
        y.id === id ? { ...y, currentSemester: y.currentSemester === 1 ? 2 : 1 } : y
      )
    );
  };

  // --- Admin Master Data CRUD ---
  const addStudent = (student: Omit<Student, 'id'>) => {
    setRawStudents((prev) => [
      {
        ...student,
        studentCode: normalizeLoginId(student.studentCode),
        password: student.password ?? '123456',
        id: `stu-${Date.now()}`,
      },
      ...prev,
    ]);
  };
  const updateStudent = (student: Student) => {
    const normalized = {
      ...student,
      studentCode: normalizeLoginId(student.studentCode),
    };
    setRawStudents((prev) => prev.map((s) => (s.id === normalized.id ? normalized : s)));
  };
  const deleteStudent = (id: string) => {
    setRawStudents((prev) => prev.filter((s) => s.id !== id));
  };
  const updateStudentStatus = (studentId: string, status: StudentStatus) => {
    setRawStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, status } : s))
    );
  };
  const promoteStudents = (studentIds: string[]) => {
    setRawStudents((prev) =>
      prev.map((s) => {
        if (!studentIds.includes(s.id) || s.status !== 'active') return s;
        if (s.gradeLevel >= 7) {
          return { ...s, status: 'graduated' };
        }
        const nextGrade = s.gradeLevel + 1;
        const section = s.className.split('/')[1] ?? '1';
        const nextClassName = `ມ.${nextGrade}/${section}`;
        const matchingClass = classes.find((c) => c.name === nextClassName);
        return {
          ...s,
          gradeLevel: nextGrade,
          className: nextClassName,
          classId: matchingClass ? matchingClass.id : s.classId,
        };
      })
    );
  };

  const addTeacher = (teacher: Omit<Teacher, 'id'>) => {
    setTeachers((prev) => [
      {
        ...teacher,
        teacherCode: normalizeLoginId(teacher.teacherCode),
        password: teacher.password ?? '123456',
        id: `tch-${Date.now()}`,
      },
      ...prev,
    ]);
  };
  const updateTeacher = (teacher: Teacher) => {
    const normalized = {
      ...teacher,
      teacherCode: normalizeLoginId(teacher.teacherCode),
    };
    setTeachers((prev) => prev.map((t) => (t.id === normalized.id ? normalized : t)));
  };
  const deleteTeacher = (id: string) => {
    setTeachers((prev) => prev.filter((t) => t.id !== id));
  };

  const addClass = (schoolClass: Omit<SchoolClass, 'id'>) => {
    setClasses((prev) => [{ ...schoolClass, id: `cls-${Date.now()}` }, ...prev]);
  };
  const updateClass = (schoolClass: SchoolClass) => {
    setClasses((prev) => prev.map((c) => (c.id === schoolClass.id ? schoolClass : c)));
  };
  const deleteClass = (id: string) => {
    setClasses((prev) => prev.filter((c) => c.id !== id));
  };

  const addSubject = (subject: Omit<Subject, 'id'>) => {
    setSubjects((prev) => [{ ...subject, id: `sub-${Date.now()}` }, ...prev]);
  };
  const updateSubject = (subject: Subject) => {
    setSubjects((prev) => prev.map((s) => (s.id === subject.id ? subject : s)));
  };
  const deleteSubject = (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  const addTimetableSlot = (slot: Omit<TimetableSlot, 'id'>) => {
    setTimetable((prev) => [...prev, { ...slot, id: `tt-${Date.now()}` }]);
  };
  const deleteTimetableSlot = (id: string) => {
    setTimetable((prev) => prev.filter((t) => t.id !== id));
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
        academicYears,
        activeAcademicYear,
        addAcademicYear,
        setActiveAcademicYear,
        toggleAcademicYearSemester,
        students,
        teachers,
        academicStaff,
        classes,
        subjects,
        scores,
        semesterSummaries,
        attendance,
        conductLogs,
        timetable,
        leaveRequests,
        notifications,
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
        updateStudentStatus,
        promoteStudents,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        addClass,
        updateClass,
        deleteClass,
        addSubject,
        updateSubject,
        deleteSubject,
        addTimetableSlot,
        deleteTimetableSlot,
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
