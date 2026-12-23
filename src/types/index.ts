/**
 * Core TypeScript Interfaces for SchoolSync — Tanmixay Secondary School
 * Covers Student/Parent, Teacher, and Admin/Academic Staff modules.
 */

export type UserRole = 'student' | 'teacher' | 'admin';

export type StudentStatus = 'active' | 'transferred' | 'graduated';

export type AttendanceStatus = 'present' | 'excused' | 'unexcused' | 'late';

export type LeaveRequestStatus = 'pending' | 'approved' | 'rejected';

export type NotificationType =
  | 'absence'
  | 'homework'
  | 'exam'
  | 'announcement'
  | 'academic'
  | 'conduct'
  | 'leave';

export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

export type AssessmentType = 'monthly' | 'exam';

export interface AuthAccount {
  id: string;
  role: UserRole;
  identifier: string; // Unified login ID: TMX01 (Student/Parent), TCH01 (Teacher), or AC01 (Academic Staff)
  password: string;
  displayName: string;
  subtitle: string;
  linkedEntityId: string; // Maps to Student.id, Teacher.id, or AcademicStaff.id
}

export interface AcademicYear {
  id: string;
  name: string; // e.g., "2026-2027"
  currentSemester: 1 | 2;
  isActive: boolean;
  startDate: string;
  endDate: string;
}

export interface SchoolClass {
  id: string;
  name: string; // e.g., "ມ.5/1"
  gradeLevel: number; // 1 to 7 (ມ.1 - ມ.7)
  academicYear: string; // e.g., "2026-2027"
  homeroomTeacherId: string;
  roomNumber: string;
  studentCount: number;
}

export interface Subject {
  id: string;
  code: string;
  name: string; // e.g., "ຄະນິດສາດ"
  credits: number;
  department: string;
  teacherId: string;
}

export interface Student {
  id: string;
  studentCode: string; // e.g., "TMX01"
  password?: string; // Defaults to "123456"
  fullName: string;
  gender: 'male' | 'female';
  dateOfBirth: string;
  classId: string;
  className: string;
  gradeLevel: number;
  status: StudentStatus;
  gpa: number; // 0.0 - 10.0 Lao grading scale (auto-recalculated from scores)
  conductScore: number; // Base 100
  classRank: number;
  totalInClass: number;
  parentName: string;
  parentPhone: string;
  address: string;
  avatarInitials: string;
}

export interface Teacher {
  id: string;
  teacherCode: string; // e.g., "TCH01"
  password?: string; // Defaults to "123456"
  fullName: string;
  gender: 'male' | 'female';
  phone: string;
  email: string;
  department: string;
  subjectIds: string[];
  homeroomClassId?: string;
  avatarInitials: string;
}

export interface AcademicStaff {
  id: string;
  staffCode: string; // e.g., "AC01"
  password?: string; // Defaults to "123456"
  fullName: string;
  position: string;
  phone: string;
  email: string;
  avatarInitials: string;
}

export interface SubjectScore {
  id: string;
  studentId: string;
  subjectId: string;
  subjectName: string;
  month: string; // e.g., "ກັນຍາ", "ຕຸລາ", "ພະຈິກ", "ທັນວາ", "ສອບເສັງກາງພາກ", "ສອບເສັງທ້າຍພາກ"
  assessmentType?: AssessmentType;
  semester: 1 | 2;
  score: number; // 0 - 10
  maxScore: number; // 10
  teacherNote?: string;
}

export interface SemesterSummary {
  id: string;
  studentId: string;
  semester: 1 | 2;
  academicYear: string;
  totalScore: number;
  averageScore: number;
  rank: number;
  totalStudents: number;
  passed: boolean;
  classification: 'ດີເລີດ' | 'ດີ' | 'ປານກາງ' | 'ອ່ອນ';
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  subjectId: string;
  subjectName: string;
  date: string; // YYYY-MM-DD
  period: string; // e.g., "ຊົ່ວໂມງ 1-2"
  hours: number; // e.g., 1 or 2
  status: AttendanceStatus;
  note?: string;
  recordedBy: string;
}

export interface AbsenceSummary {
  presentCount: number;
  excusedCount: number;
  unexcusedCount: number;
  lateCount: number;
  totalAbsences: number; // excused + unexcused
  totalAbsenceHours: number;
  excusedHours: number;
  unexcusedHours: number;
}

export interface ConductLog {
  id: string;
  studentId: string;
  date: string;
  pointsChange: number; // e.g., -5 or +5
  reason: string;
  recordedBy: string;
  category: 'positive' | 'negative';
}

export interface TimetableSlot {
  id: string;
  classId: string;
  className: string;
  day: DayOfWeek;
  period: number; // 1 to 6
  timeRange: string; // e.g., "08:00 - 08:50"
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  room: string;
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveRequestStatus;
  submittedAt: string;
  reviewedBy?: string;
  reviewNote?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  senderName: string;
  senderRole: 'teacher' | 'admin';
  targetType: 'student' | 'class' | 'all';
  targetId?: string; // studentId or classId
  createdAt: string;
  isRead: boolean; // legacy fallback
  readBy: string[]; // studentIds that have read this notification
  dismissedBy?: string[]; // studentIds that have cleared this notification
}

export interface PersistedSchoolData {
  version: number;
  academicYears: AcademicYear[];
  students: Student[];
  teachers: Teacher[];
  academicStaff?: AcademicStaff[];
  classes: SchoolClass[];
  subjects: Subject[];
  scores: SubjectScore[];
  attendance: AttendanceRecord[];
  conductLogs: ConductLog[];
  timetable: TimetableSlot[];
  leaveRequests: LeaveRequest[];
  notifications: NotificationItem[];
}
