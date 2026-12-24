/**
 * Core TypeScript Data Models (D1–D17) for SchoolSync — Tanmixay Secondary School (ມ.ສ ຕານມີໄຊ)
 * Aligned with academic, attendance, conduct, notification, and administrative workflows.
 */

export type UserRole = 'student' | 'teacher' | 'admin';

export type StudentStatus = 'active' | 'transferred' | 'graduated' | 'suspended' | 'dropped';

export type RegistrationType = 'new' | 'returning' | 'promoted' | 'repeat';

// Registration verification (ກວດສອບຂໍ້ມູນ) and fee payment (ການຈ່າຍເງິນ) states
export type VerificationStatus = 'pending' | 'verified' | 'rejected';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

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

// ============================================================================
// D1: Students (ຂໍ້ມູນນັກຮຽນ)
// ============================================================================
export interface Student {
  id: string; // Sequential ID, e.g., "TMX01"
  studentCode: string; // e.g., "TMX01"
  password?: string; // Defaults to "123456"
  fullName: string;
  gender: 'male' | 'female';
  dateOfBirth: string;
  classId: string; // References D6 SchoolClass.id
  className: string; // e.g., "ມ.5/1"
  gradeLevel: number; // 1 to 7 (ມ.1 - ມ.7)
  status: StudentStatus; // Synced with D11 StudentStatusRecord
  gpa: number; // 0.0 - 10.0 Lao grading scale (auto-recalculated from D13)
  conductScore: number; // Base 100 (auto-updated from D14)
  classRank: number;
  totalInClass: number;
  parentName: string;
  parentPhone: string;
  village: string; // ບ້ານ (e.g., "ຕານມີໄຊ")
  district: string; // ເມືອງ (e.g., "ໄຊທານີ")
  province: string; // ແຂວງ / ນະຄອນຫຼວງ (e.g., "ນະຄອນຫຼວງວຽງຈັນ")
  address: string; // Formatted summary address
  avatarInitials: string;
}

// ============================================================================
// D2: Teachers (ຂໍ້ມູນຄູ-ອາຈານ)
// ============================================================================
export interface Teacher {
  id: string; // Sequential ID, e.g., "TCH01"
  teacherCode: string; // e.g., "TCH01"
  password?: string; // Defaults to "123456"
  fullName: string;
  gender: 'male' | 'female';
  position: string; // ຕຳແໜ່ງ (e.g., "ຫົວໜ້າຈຸງານຄະນິດສາດ", "ຄູສອນປະຈຳວິຊາ")
  phone: string;
  email: string;
  department: string;
  village: string; // ບ້ານ
  district: string; // ເມືອງ
  province: string; // ແຂວງ / ນະຄອນຫຼວງ
  address: string; // Formatted summary address
  subjectIds: string[]; // Synced with D8 TeachingAssignment
  homeroomClassId?: string; // Synced with D7 HomeroomAssignment
  avatarInitials: string;
}

// ============================================================================
// D3: Subjects (ຂໍ້ມູນວິຊາຮຽນ)
// ============================================================================
export interface Subject {
  id: string; // Sequential ID, e.g., "SUB01"
  code: string; // e.g., "SUB01"
  name: string; // e.g., "ຄະນິດສາດ"
  credits: number;
  department: string;
  teacherId: string; // Primary assigned teacher (D2)
}

// ============================================================================
// D4: Academic Years (ຂໍ້ມູນສົກຮຽນ)
// ============================================================================
export interface AcademicYear {
  id: string; // Sequential ID, e.g., "AY01"
  name: string; // e.g., "2026-2027"
  currentSemester: 1 | 2;
  isActive: boolean;
  startDate: string;
  endDate: string;
}

// ============================================================================
// D5: Grade Levels (ຂໍ້ມູນຊັ້ນຮຽນ ມ.1 - ມ.7)
// ============================================================================
export interface GradeLevel {
  id: string; // Sequential ID, e.g., "GR01" .. "GR07"
  level: number; // 1 to 7
  name: string; // e.g., "ມ.5"
  description: string; // e.g., "ຊັ້ນມັດທະຍົມສຶກສາປີທີ 5"
}

// ============================================================================
// D6: Classrooms (ຂໍ້ມູນຫ້ອງຮຽນ)
// ============================================================================
export interface SchoolClass {
  id: string; // Sequential ID, e.g., "CLS01"
  name: string; // e.g., "ມ.5/1"
  gradeLevelId?: string; // References D5 GradeLevel.id
  gradeLevel: number; // 1 to 7
  academicYear: string; // e.g., "2026-2027"
  homeroomTeacherId: string; // Synced with D7 HomeroomAssignment
  roomNumber: string; // Classroom number, e.g., "ຫ້ອງ 201"
  studentCount: number;
}

// ============================================================================
// D7: Homeroom Teachers (ຂໍ້ມູນຄູປະຈຳຫ້ອງ)
// ============================================================================
export interface HomeroomAssignment {
  id: string; // Sequential ID, e.g., "HR01"
  classId: string;
  className: string;
  teacherId: string;
  teacherName: string;
  academicYear: string;
  assignedAt: string;
}

// ============================================================================
// D8: Teaching Assignments (ຂໍ້ມູນການແບ່ງງານສອນ)
// ============================================================================
export interface TeachingAssignment {
  id: string; // Sequential ID, e.g., "TA01"
  teacherId: string;
  teacherName: string;
  subjectId: string;
  subjectName: string;
  classId: string;
  className: string;
  academicYear: string;
  semester: 1 | 2;
  weeklyHours: number;
}

// ============================================================================
// D9: Class Schedules (ຂໍ້ມູນຕາຕະລາງຮຽນ-ສອນ)
// ============================================================================
export interface TimetableSlot {
  id: string; // Sequential ID, e.g., "SCH01"
  classId: string;
  className: string;
  day: DayOfWeek;
  period: number; // 1 to 6
  timeRange: string; // e.g., "08:00 - 08:50"
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  room: string; // Classroom label, e.g., "201"
}

// ============================================================================
// D10: Registrations (ຂໍ້ມູນການລົງທະບຽນຮຽນ / ເລື່ອນຊັ້ນ)
// ============================================================================
export interface StudentRegistration {
  id: string; // Sequential ID, e.g., "REG01"
  studentId: string;
  studentCode: string;
  studentName: string;
  classId: string;
  className: string;
  gradeLevel: number;
  academicYear: string;
  semester: 1 | 2;
  registrationType: RegistrationType;
  registeredAt: string;
  recordedBy: string;
  // Verification (ກວດສອບຂໍ້ມູນ)
  verificationStatus: VerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  // Payment (ການຈ່າຍເງິນ) — amounts in LAK
  paymentStatus: PaymentStatus;
  amountDue: number;
  amountPaid: number;
  receiptRef?: string;
  paidAt?: string;
}

// ============================================================================
// D11: Student Statuses (ຂໍ້ມູນສະຖານະນັກຮຽນ)
// ============================================================================
export interface StudentStatusRecord {
  id: string; // Sequential ID, e.g., "STS01"
  studentId: string;
  studentCode: string;
  studentName: string;
  className: string;
  status: StudentStatus;
  academicYear: string;
  updatedAt: string;
  note?: string;
  updatedBy: string;
}

// ============================================================================
// D12: Attendance Records (ຂໍ້ມູນການເຊັກຊື່ / ການຂາດຮຽນ)
// ============================================================================
export interface AttendanceRecord {
  id: string; // Sequential ID, e.g., "ATT01"
  studentId: string;
  classId: string;
  subjectId: string;
  subjectName: string;
  date: string; // YYYY-MM-DD
  period: string; // e.g., "ຊົ່ວໂມງ 1-2"
  hours: number;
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

// ============================================================================
// D13: Academic Scores (ຂໍ້ມູນຄະແນນການຮຽນ ແລະ ສະຫຼຸບພາກຮຽນ)
// ============================================================================
export interface SubjectScore {
  id: string; // Sequential ID, e.g., "SCR01"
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

// ============================================================================
// D14: Conduct / Personal Scores (ຂໍ້ມູນຄະແນນຄຸນສົມບັດ)
// ============================================================================
export interface ConductLog {
  id: string; // Sequential ID, e.g., "CON01"
  studentId: string;
  date: string;
  pointsChange: number; // e.g., -5 or +5
  reason: string;
  recordedBy: string;
  category: 'positive' | 'negative';
}

// ============================================================================
// D15: Leave Requests (ຂໍ້ມູນຄຳຮ້ອງຂໍລາພັກ)
// ============================================================================
export interface LeaveRequest {
  id: string; // Sequential ID, e.g., "LV01"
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

// ============================================================================
// D16: Notifications (ຂໍ້ມູນການແຈ້ງເຕືອນ)
// ============================================================================
export interface NotificationItem {
  id: string; // Sequential ID, e.g., "NTF01"
  title: string;
  message: string;
  type: NotificationType;
  senderName: string;
  senderRole: 'teacher' | 'admin';
  targetType: 'student' | 'class' | 'all';
  targetId?: string; // studentId or classId
  createdAt: string;
  isRead: boolean;
  readBy: string[]; // studentIds that have read this notification
  dismissedBy?: string[]; // studentIds that have cleared this notification
}

// ============================================================================
// D17: System Users (ຂໍ້ມູນຜູ້ໃຊ້ລະບົບ — TMX / TCH / AC)
// ============================================================================
export interface AcademicStaff {
  id: string; // Sequential ID, e.g., "AC01"
  staffCode: string; // e.g., "AC01"
  password?: string; // Defaults to "123456"
  fullName: string;
  position: string;
  phone: string;
  email: string;
  avatarInitials: string;
}

export interface SystemUser {
  id: string; // e.g., "USR-TMX01", "USR-TCH01", "USR-AC01"
  role: UserRole;
  identifier: string; // Unified login ID: TMX01, TCH01, or AC01
  password: string;
  displayName: string;
  subtitle: string;
  linkedEntityId: string; // Maps to D1 Student.id, D2 Teacher.id, or AcademicStaff.id
  isActive?: boolean;
}

export type AuthAccount = SystemUser;

// ============================================================================
// Persisted Snapshot (D1–D17) in AsyncStorage
// ============================================================================
export interface PersistedSchoolData {
  version: number;
  students: Student[]; // D1
  teachers: Teacher[]; // D2
  subjects: Subject[]; // D3
  academicYears: AcademicYear[]; // D4
  gradeLevels: GradeLevel[]; // D5
  classes: SchoolClass[]; // D6
  homeroomAssignments: HomeroomAssignment[]; // D7
  teachingAssignments: TeachingAssignment[]; // D8
  timetable: TimetableSlot[]; // D9
  registrations: StudentRegistration[]; // D10
  studentStatusRecords: StudentStatusRecord[]; // D11
  attendance: AttendanceRecord[]; // D12
  scores: SubjectScore[]; // D13
  conductLogs: ConductLog[]; // D14
  leaveRequests: LeaveRequest[]; // D15
  notifications: NotificationItem[]; // D16
  systemUsers: SystemUser[]; // D17
  academicStaff: AcademicStaff[]; // Academic Staff profiles backing AC accounts
}
