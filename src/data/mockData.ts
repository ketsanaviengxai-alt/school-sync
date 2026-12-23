import {
  AcademicStaff,
  AcademicYear,
  AttendanceRecord,
  AuthAccount,
  ConductLog,
  DayOfWeek,
  LeaveRequest,
  NotificationItem,
  PersistedSchoolData,
  SchoolClass,
  SemesterSummary,
  Student,
  Subject,
  SubjectScore,
  Teacher,
  TimetableSlot,
} from '../types';
import { CURRENT_SCHEMA_VERSION } from '../services/storageService';

/**
 * School Metadata (ໂຮງຮຽນມັດທະຍົມສຶກສາສົມບູນຕານມີໄຊ — ນະຄອນຫຼວງວຽງຈັນ)
 */
export const SCHOOL_INFO = {
  name: 'ໂຮງຮຽນມັດທະຍົມສຶກສາສົມບູນຕານມີໄຊ',
  shortName: 'ມ.ສ ຕານມີໄຊ',
  location: 'ນະຄອນຫຼວງວຽງຈັນ',
  academicYear: '2026-2027',
  currentSemester: 1 as const,
  currentMonth: 'ທັນວາ',
};

/**
 * Academic Staff / Admin Profiles (ພະນັກງານວິຊາການ / ຜູ້ບໍລິຫານ — AC01, AC02...)
 */
export const MOCK_ACADEMIC_STAFF: AcademicStaff[] = [
  {
    id: 'ac-1',
    staffCode: 'AC01',
    password: '123456',
    fullName: 'ອຈ. ວິໄລພອນ ແກ້ວມະນີ',
    position: 'ຫົວໜ້າພະແນກວິຊາການ',
    phone: '020 5510 1101',
    email: 'vilaiphone.k@tanmixay.edu.la',
    avatarInitials: 'ວພ',
  },
  {
    id: 'ac-2',
    staffCode: 'AC02',
    password: '123456',
    fullName: 'ອຈ. ສຸລິຍາ ພົມມະຈັນ',
    position: 'ຮອງຫົວໜ້າພະແນກວິຊາການ • ທະບຽນ-ວັດຜົນ',
    phone: '020 5510 1102',
    email: 'souliya.p@tanmixay.edu.la',
    avatarInitials: 'ສຍ',
  },
];

/**
 * Initial Seeded Demo Login Accounts (TMX01/TMX02, TCH01/TCH02, AC01/AC02)
 */
export const MOCK_AUTH_ACCOUNTS: AuthAccount[] = [
  {
    id: 'auth-student-1',
    role: 'student',
    identifier: 'TMX01',
    password: '123456',
    displayName: 'ທ້າວ ສົມຊາຍ ພົມມະວົງ',
    subtitle: 'ນັກຮຽນ ຫ້ອງ ມ.5/1 (ຜູ້ປົກຄອງ: ທ່ານ ຄຳພັນ)',
    linkedEntityId: 'stu-1',
  },
  {
    id: 'auth-student-2',
    role: 'student',
    identifier: 'TMX02',
    password: '123456',
    displayName: 'ນາງ ມະນີວັນ ສີສຸວົງ',
    subtitle: 'ນັກຮຽນ ຫ້ອງ ມ.5/1 (ຜູ້ປົກຄອງ: ທ່ານ ນາງ ບົວຄຳ)',
    linkedEntityId: 'stu-2',
  },
  {
    id: 'auth-teacher-1',
    role: 'teacher',
    identifier: 'TCH01',
    password: '123456',
    displayName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    subtitle: 'ຄູປະຈຳຫ້ອງ ມ.5/1 • ພາກວິຊາ ຄະນິດສາດ',
    linkedEntityId: 'tch-1',
  },
  {
    id: 'auth-teacher-2',
    role: 'teacher',
    identifier: 'TCH02',
    password: '123456',
    displayName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ',
    subtitle: 'ຄູປະຈຳຫ້ອງ ມ.5/2 • ພາກວິຊາ ພາສາລາວ - ວັນນະຄະດີ',
    linkedEntityId: 'tch-2',
  },
  {
    id: 'auth-admin-1',
    role: 'admin',
    identifier: 'AC01',
    password: '123456',
    displayName: 'ອຈ. ວິໄລພອນ ແກ້ວມະນີ',
    subtitle: 'ຫົວໜ້າພະແນກວິຊາການ',
    linkedEntityId: 'ac-1',
  },
  {
    id: 'auth-admin-2',
    role: 'admin',
    identifier: 'AC02',
    password: '123456',
    displayName: 'ອຈ. ສຸລິຍາ ພົມມະຈັນ',
    subtitle: 'ຮອງຫົວໜ້າພະແນກວິຊາການ • ທະບຽນ-ວັດຜົນ',
    linkedEntityId: 'ac-2',
  },
];

/**
 * Academic Years (ສົກຮຽນ)
 */
export const MOCK_ACADEMIC_YEARS: AcademicYear[] = [
  {
    id: 'ay-2026-2027',
    name: '2026-2027',
    currentSemester: 1,
    isActive: true,
    startDate: '2026-09-01',
    endDate: '2027-05-31',
  },
  {
    id: 'ay-2025-2026',
    name: '2025-2026',
    currentSemester: 2,
    isActive: false,
    startDate: '2025-09-01',
    endDate: '2026-05-31',
  },
];

/**
 * Lao Day Labels, Months, and Exam Periods
 */
export const DAY_LABELS: Record<DayOfWeek, { short: string; full: string }> = {
  mon: { short: 'ຈັນ', full: 'ວັນຈັນ' },
  tue: { short: 'ຄານ', full: 'ວັນອັງຄານ' },
  wed: { short: 'ພຸດ', full: 'ວັນພຸດ' },
  thu: { short: 'ພະຫັດ', full: 'ວັນພະຫັດ' },
  fri: { short: 'ສຸກ', full: 'ວັນສຸກ' },
};

export const ACADEMIC_MONTHS = [
  'ກັນຍາ',
  'ຕຸລາ',
  'ພະຈິກ',
  'ທັນວາ',
  'ສອບເສັງກາງພາກ',
  'ສອບເສັງທ້າຍພາກ',
];

export const PERIOD_OPTIONS = [
  { label: 'ຊົ່ວໂມງ 1-2', hours: 2 },
  { label: 'ຊົ່ວໂມງ 3-4', hours: 2 },
  { label: 'ຊົ່ວໂມງ 5-6', hours: 2 },
  { label: 'ຊົ່ວໂມງ 1', hours: 1 },
  { label: 'ຊົ່ວໂມງ 5', hours: 1 },
];

/**
 * Classes (ຫ້ອງຮຽນ)
 */
export const MOCK_CLASSES: SchoolClass[] = [
  {
    id: 'cls-5-1',
    name: 'ມ.5/1',
    gradeLevel: 5,
    academicYear: '2026-2027',
    homeroomTeacherId: 'tch-1',
    roomNumber: 'ອາຄານ A - 201',
    studentCount: 6,
  },
  {
    id: 'cls-5-2',
    name: 'ມ.5/2',
    gradeLevel: 5,
    academicYear: '2026-2027',
    homeroomTeacherId: 'tch-2',
    roomNumber: 'ອາຄານ A - 202',
    studentCount: 2,
  },
  {
    id: 'cls-6-1',
    name: 'ມ.6/1',
    gradeLevel: 6,
    academicYear: '2026-2027',
    homeroomTeacherId: 'tch-3',
    roomNumber: 'ອາຄານ B - 301',
    studentCount: 1,
  },
  {
    id: 'cls-7-1',
    name: 'ມ.7/1',
    gradeLevel: 7,
    academicYear: '2026-2027',
    homeroomTeacherId: 'tch-4',
    roomNumber: 'ອາຄານ B - 401',
    studentCount: 1,
  },
];

/**
 * Teachers (ຄູ-ອາຈານ — TCH01, TCH02...)
 */
export const MOCK_TEACHERS: Teacher[] = [
  {
    id: 'tch-1',
    teacherCode: 'TCH01',
    password: '123456',
    fullName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    gender: 'male',
    phone: '020 5541 2201',
    email: 'bounmy.x@tanmixay.edu.la',
    department: 'ຄະນິດສາດ',
    subjectIds: ['sub-math', 'sub-phys'],
    homeroomClassId: 'cls-5-1',
    avatarInitials: 'ບມ',
  },
  {
    id: 'tch-2',
    teacherCode: 'TCH02',
    password: '123456',
    fullName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ',
    gender: 'female',
    phone: '020 5562 8830',
    email: 'chansamone.p@tanmixay.edu.la',
    department: 'ພາສາລາວ - ວັນນະຄະດີ',
    subjectIds: ['sub-lao'],
    homeroomClassId: 'cls-5-2',
    avatarInitials: 'ຈສ',
  },
  {
    id: 'tch-3',
    teacherCode: 'TCH03',
    password: '123456',
    fullName: 'ອຈ. ສົມພອນ ວົງສາ',
    gender: 'male',
    phone: '020 5590 4412',
    email: 'somphone.v@tanmixay.edu.la',
    department: 'ວິທະຍາສາດທຳມະຊາດ',
    subjectIds: ['sub-chem', 'sub-bio'],
    homeroomClassId: 'cls-6-1',
    avatarInitials: 'ສພ',
  },
  {
    id: 'tch-4',
    teacherCode: 'TCH04',
    password: '123456',
    fullName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ',
    gender: 'female',
    phone: '020 5511 9076',
    email: 'keota.s@tanmixay.edu.la',
    department: 'ພາສາຕ່າງປະເທດ',
    subjectIds: ['sub-eng', 'sub-ict'],
    homeroomClassId: 'cls-7-1',
    avatarInitials: 'ກຕ',
  },
];

/**
 * Subjects (ວິຊາຮຽນ)
 */
export const MOCK_SUBJECTS: Subject[] = [
  {
    id: 'sub-math',
    code: 'MATH-501',
    name: 'ຄະນິດສາດ',
    credits: 4,
    department: 'ຄະນິດສາດ',
    teacherId: 'tch-1',
  },
  {
    id: 'sub-phys',
    code: 'PHYS-502',
    name: 'ຟີຊິກສາດ',
    credits: 3,
    department: 'ວິທະຍາສາດທຳມະຊາດ',
    teacherId: 'tch-1',
  },
  {
    id: 'sub-chem',
    code: 'CHEM-503',
    name: 'ເຄມີສາດ',
    credits: 3,
    department: 'ວິທະຍາສາດທຳມະຊາດ',
    teacherId: 'tch-3',
  },
  {
    id: 'sub-lao',
    code: 'LAO-504',
    name: 'ພາສາລາວ - ວັນນະຄະດີ',
    credits: 3,
    department: 'ພາສາລາວ - ວັນນະຄະດີ',
    teacherId: 'tch-2',
  },
  {
    id: 'sub-eng',
    code: 'ENG-505',
    name: 'ພາສາອັງກິດ',
    credits: 3,
    department: 'ພາສາຕ່າງປະເທດ',
    teacherId: 'tch-4',
  },
  {
    id: 'sub-ict',
    code: 'ICT-506',
    name: 'ໄອຊີທີ (ຄອມພິວເຕີ)',
    credits: 2,
    department: 'ເຕັກໂນໂລຊີ',
    teacherId: 'tch-4',
  },
];

/**
 * Students (ນັກຮຽນ — TMX01, TMX02...)
 */
export const MOCK_STUDENTS: Student[] = [
  {
    id: 'stu-1',
    studentCode: 'TMX01',
    password: '123456',
    fullName: 'ທ້າວ ສົມຊາຍ ພົມມະວົງ',
    gender: 'male',
    dateOfBirth: '2011-04-15',
    classId: 'cls-5-1',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 8.45,
    conductScore: 95,
    classRank: 2,
    totalInClass: 6,
    parentName: 'ທ່ານ ຄຳພັນ ພົມມະວົງ',
    parentPhone: '020 5521 3344',
    address: 'ບ້ານ ຕານມີໄຊ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ສຊ',
  },
  {
    id: 'stu-2',
    studentCode: 'TMX02',
    password: '123456',
    fullName: 'ນາງ ມະນີວັນ ສີສຸວົງ',
    gender: 'female',
    dateOfBirth: '2011-07-22',
    classId: 'cls-5-1',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 9.1,
    conductScore: 100,
    classRank: 1,
    totalInClass: 6,
    parentName: 'ທ່ານ ນາງ ບົວຄຳ ສີສຸວົງ',
    parentPhone: '020 5534 7788',
    address: 'ບ້ານ ດົງໂດກ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ມວ',
  },
  {
    id: 'stu-3',
    studentCode: 'TMX03',
    password: '123456',
    fullName: 'ທ້າວ ພູທອນ ແສງດາລາ',
    gender: 'male',
    dateOfBirth: '2011-02-08',
    classId: 'cls-5-1',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 7.2,
    conductScore: 85,
    classRank: 5,
    totalInClass: 6,
    parentName: 'ທ່ານ ສີທອງ ແສງດາລາ',
    parentPhone: '020 5588 1290',
    address: 'ບ້ານ ຕານມີໄຊ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ພທ',
  },
  {
    id: 'stu-4',
    studentCode: 'TMX04',
    password: '123456',
    fullName: 'ນາງ ສຸດາພອນ ອິນທະວົງ',
    gender: 'female',
    dateOfBirth: '2011-09-30',
    classId: 'cls-5-1',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 8.15,
    conductScore: 98,
    classRank: 3,
    totalInClass: 6,
    parentName: 'ທ່ານ ວັນໄຊ ອິນທະວົງ',
    parentPhone: '020 5545 6601',
    address: 'ບ້ານ ໜອງວຽງຄຳ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ສພ',
  },
  {
    id: 'stu-5',
    studentCode: 'TMX05',
    password: '123456',
    fullName: 'ທ້າວ ອານຸສອນ ລັດຕະນະ',
    gender: 'male',
    dateOfBirth: '2011-11-11',
    classId: 'cls-5-1',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 5.8,
    conductScore: 78,
    classRank: 6,
    totalInClass: 6,
    parentName: 'ທ່ານ ບຸນທັນ ລັດຕະນະ',
    parentPhone: '020 5577 0921',
    address: 'ບ້ານ ຊ້າງຄູ້, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ອສ',
  },
  {
    id: 'stu-6',
    studentCode: 'TMX06',
    password: '123456',
    fullName: 'ນາງ ດາລາວັນ ຄຳພູມີ',
    gender: 'female',
    dateOfBirth: '2011-05-03',
    classId: 'cls-5-1',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 7.85,
    conductScore: 92,
    classRank: 4,
    totalInClass: 6,
    parentName: 'ທ່ານ ນາງ ແສງຈັນ ຄຳພູມີ',
    parentPhone: '020 5599 3104',
    address: 'ບ້ານ ໂພນຕ້ອງ, ເມືອງ ຈັນທະບູລີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ດວ',
  },
  {
    id: 'stu-7',
    studentCode: 'TMX07',
    password: '123456',
    fullName: 'ທ້າວ ວິລະສັກ ບຸນມາ',
    gender: 'male',
    dateOfBirth: '2011-01-19',
    classId: 'cls-5-2',
    className: 'ມ.5/2',
    gradeLevel: 5,
    status: 'active',
    gpa: 7.6,
    conductScore: 90,
    classRank: 1,
    totalInClass: 2,
    parentName: 'ທ່ານ ຄຳສິງ ບຸນມາ',
    parentPhone: '020 5523 8871',
    address: 'ບ້ານ ສີໄຄ, ເມືອງ ສີໂຄດຕະບອງ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ວສ',
  },
  {
    id: 'stu-8',
    studentCode: 'TMX08',
    password: '123456',
    fullName: 'ນາງ ປານີ ວົງປະເສີດ',
    gender: 'female',
    dateOfBirth: '2011-06-27',
    classId: 'cls-5-2',
    className: 'ມ.5/2',
    gradeLevel: 5,
    status: 'transferred',
    gpa: 7.4,
    conductScore: 95,
    classRank: 2,
    totalInClass: 2,
    parentName: 'ທ່ານ ສົມບູນ ວົງປະເສີດ',
    parentPhone: '020 5567 4512',
    address: 'ບ້ານ ວັດນາກ, ເມືອງ ສີສັດຕະນາກ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ປນ',
  },
  {
    id: 'stu-9',
    studentCode: 'TMX09',
    password: '123456',
    fullName: 'ທ້າວ ໄຊຍະສິດ ທຳມະວົງ',
    gender: 'male',
    dateOfBirth: '2010-08-14',
    classId: 'cls-6-1',
    className: 'ມ.6/1',
    gradeLevel: 6,
    status: 'active',
    gpa: 8.75,
    conductScore: 96,
    classRank: 1,
    totalInClass: 1,
    parentName: 'ທ່ານ ພອນໄຊ ທຳມະວົງ',
    parentPhone: '020 5519 6723',
    address: 'ບ້ານ ຫ້ວຍຫົງ, ເມືອງ ຈັນທະບູລີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ຊສ',
  },
  {
    id: 'stu-10',
    studentCode: 'TMX10',
    password: '123456',
    fullName: 'ນາງ ທິບພະຈັນ ນັນທະວົງ',
    gender: 'female',
    dateOfBirth: '2009-03-09',
    classId: 'cls-7-1',
    className: 'ມ.7/1',
    gradeLevel: 7,
    status: 'graduated',
    gpa: 9.25,
    conductScore: 100,
    classRank: 1,
    totalInClass: 1,
    parentName: 'ທ່ານ ນາງ ວຽງຄຳ ນັນທະວົງ',
    parentPhone: '020 5540 9982',
    address: 'ບ້ານ ທົ່ງຂັນຄຳ, ເມືອງ ຈັນທະບູລີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ທຈ',
  },
];

/**
 * Monthly & Exam Subject Scores (ຄະແນນປະຈຳເດືອນ & ສອບເສັງ — ລະບົບ 10 ຄະແນນ)
 */
export const MOCK_SCORES: SubjectScore[] = [
  // Student 1 (ທ້າວ ສົມຊາຍ) - ທັນວາ (December)
  { id: 'sc-1', studentId: 'stu-1', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 9.0, maxScore: 10, teacherNote: 'ແກ້ບົດເຝິກຫັດໄດ້ດີຫຼາຍ' },
  { id: 'sc-2', studentId: 'stu-1', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.5, maxScore: 10, teacherNote: 'ເຂົ້າໃຈຫຼັກການດີ' },
  { id: 'sc-3', studentId: 'stu-1', subjectId: 'sub-chem', subjectName: 'ເຄມີສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 7.5, maxScore: 10 },
  { id: 'sc-4', studentId: 'stu-1', subjectId: 'sub-lao', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'sc-5', studentId: 'stu-1', subjectId: 'sub-eng', subjectName: 'ພາສາອັງກິດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.5, maxScore: 10, teacherNote: 'ການອ່ານ ແລະ ຂຽນກ້າວໜ້າ' },
  { id: 'sc-6', studentId: 'stu-1', subjectId: 'sub-ict', subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 9.5, maxScore: 10, teacherNote: 'ດີເລີດ' },

  // Student 1 - ສອບເສັງກາງພາກ (Midterm Exam)
  { id: 'sc-m1', studentId: 'stu-1', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', month: 'ສອບເສັງກາງພາກ', assessmentType: 'exam', semester: 1, score: 8.5, maxScore: 10, teacherNote: 'ຜົນສອບເສັງກາງພາກດີ' },
  { id: 'sc-m2', studentId: 'stu-1', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', month: 'ສອບເສັງກາງພາກ', assessmentType: 'exam', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'sc-m3', studentId: 'stu-1', subjectId: 'sub-eng', subjectName: 'ພາສາອັງກິດ', month: 'ສອບເສັງກາງພາກ', assessmentType: 'exam', semester: 1, score: 8.5, maxScore: 10 },

  // Student 1 - ພະຈິກ (November)
  { id: 'sc-7', studentId: 'stu-1', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 8.5, maxScore: 10 },
  { id: 'sc-8', studentId: 'stu-1', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'sc-9', studentId: 'stu-1', subjectId: 'sub-chem', subjectName: 'ເຄມີສາດ', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 7.0, maxScore: 10 },
  { id: 'sc-10', studentId: 'stu-1', subjectId: 'sub-lao', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'sc-11', studentId: 'stu-1', subjectId: 'sub-eng', subjectName: 'ພາສາອັງກິດ', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'sc-12', studentId: 'stu-1', subjectId: 'sub-ict', subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 9.0, maxScore: 10 },

  // Student 1 - ຕຸລາ (October)
  { id: 'sc-13', studentId: 'stu-1', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'sc-14', studentId: 'stu-1', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 7.5, maxScore: 10 },
  { id: 'sc-15', studentId: 'stu-1', subjectId: 'sub-chem', subjectName: 'ເຄມີສາດ', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 7.5, maxScore: 10 },
  { id: 'sc-16', studentId: 'stu-1', subjectId: 'sub-lao', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 8.5, maxScore: 10 },
  { id: 'sc-17', studentId: 'stu-1', subjectId: 'sub-eng', subjectName: 'ພາສາອັງກິດ', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'sc-18', studentId: 'stu-1', subjectId: 'sub-ict', subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 9.0, maxScore: 10 },

  // Other ມ.5/1 students (for Teacher Grading & Dynamic Ranking)
  { id: 'sc-19', studentId: 'stu-2', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 9.5, maxScore: 10, teacherNote: 'ເກັ່ງຫຼາຍ' },
  { id: 'sc-20', studentId: 'stu-3', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 7.0, maxScore: 10 },
  { id: 'sc-21', studentId: 'stu-4', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.5, maxScore: 10 },
  { id: 'sc-22', studentId: 'stu-5', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 5.5, maxScore: 10, teacherNote: 'ຄວນທົບທວນບົດຮຽນເພີ່ມເຕີມ' },
  { id: 'sc-23', studentId: 'stu-6', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'sc-24', studentId: 'stu-2', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 9.0, maxScore: 10 },
  { id: 'sc-25', studentId: 'stu-3', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 7.5, maxScore: 10 },
  { id: 'sc-26', studentId: 'stu-4', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'sc-27', studentId: 'stu-5', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 6.0, maxScore: 10 },
  { id: 'sc-28', studentId: 'stu-6', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 7.5, maxScore: 10 },
];

/**
 * Historical Semester Summaries (ຜົນການຮຽນປີຜ່ານມາ)
 */
export const MOCK_SEMESTER_SUMMARIES: SemesterSummary[] = [
  {
    id: 'sem-2-stu-1-prev',
    studentId: 'stu-1',
    semester: 2,
    academicYear: '2025-2026',
    totalScore: 49.5,
    averageScore: 8.25,
    rank: 3,
    totalStudents: 32,
    passed: true,
    classification: 'ດີ',
  },
];

/**
 * Attendance Records (ບັນທຶກການມາຮຽນ / ຂາດຮຽນ)
 */
export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'att-1',
    studentId: 'stu-1',
    classId: 'cls-5-1',
    subjectId: 'sub-math',
    subjectName: 'ຄະນິດສາດ',
    date: '2026-12-11',
    period: 'ຊົ່ວໂມງ 1-2',
    hours: 2,
    status: 'present',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
  },
  {
    id: 'att-2',
    studentId: 'stu-1',
    classId: 'cls-5-1',
    subjectId: 'sub-phys',
    subjectName: 'ຟີຊິກສາດ',
    date: '2026-12-08',
    period: 'ຊົ່ວໂມງ 3-4',
    hours: 2,
    status: 'excused',
    note: 'ລາພັກປ່ວຍ (ມີໃບຄຳຮ້ອງຈາກຜູ້ປົກຄອງ)',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
  },
  {
    id: 'att-3',
    studentId: 'stu-1',
    classId: 'cls-5-1',
    subjectId: 'sub-eng',
    subjectName: 'ພາສາອັງກິດ',
    date: '2026-11-28',
    period: 'ຊົ່ວໂມງ 1',
    hours: 1,
    status: 'late',
    note: 'ມາຊ້າ 10 ນາທີ ເນື່ອງຈາກຝົນຕົກ',
    recordedBy: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ',
  },
  {
    id: 'att-4',
    studentId: 'stu-1',
    classId: 'cls-5-1',
    subjectId: 'sub-chem',
    subjectName: 'ເຄມີສາດ',
    date: '2026-11-18',
    period: 'ຊົ່ວໂມງ 5',
    hours: 1,
    status: 'unexcused',
    note: 'ບໍ່ໄດ້ແຈ້ງລາພັກລ່ວງໜ້າ',
    recordedBy: 'ອຈ. ສົມພອນ ວົງສາ',
  },
  {
    id: 'att-5',
    studentId: 'stu-2',
    classId: 'cls-5-1',
    subjectId: 'sub-math',
    subjectName: 'ຄະນິດສາດ',
    date: '2026-12-11',
    period: 'ຊົ່ວໂມງ 1-2',
    hours: 2,
    status: 'present',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
  },
  {
    id: 'att-6',
    studentId: 'stu-3',
    classId: 'cls-5-1',
    subjectId: 'sub-math',
    subjectName: 'ຄະນິດສາດ',
    date: '2026-12-11',
    period: 'ຊົ່ວໂມງ 1-2',
    hours: 2,
    status: 'late',
    note: 'ມາຊ້າ 15 ນາທີ',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
  },
  {
    id: 'att-7',
    studentId: 'stu-5',
    classId: 'cls-5-1',
    subjectId: 'sub-math',
    subjectName: 'ຄະນິດສາດ',
    date: '2026-12-11',
    period: 'ຊົ່ວໂມງ 1-2',
    hours: 2,
    status: 'unexcused',
    note: 'ຂາດບໍ່ມີເຫດຜົນ',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
  },
];

/**
 * Conduct Score Logs (ປະຫວັດຄະແນນຄຸນສົມບັດ)
 */
export const MOCK_CONDUCT_LOGS: ConductLog[] = [
  {
    id: 'con-1',
    studentId: 'stu-1',
    date: '2026-12-05',
    pointsChange: 5,
    reason: 'ຊ່ວຍອະນາໄມຫ້ອງຮຽນ ແລະ ຈັດກິດຈະກຳວັນຊາດ',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    category: 'positive',
  },
  {
    id: 'con-2',
    studentId: 'stu-1',
    date: '2026-11-28',
    pointsChange: -2,
    reason: 'ມາໂຮງຮຽນຊ້າເກີນເວລາເຂົ້າແຖວ',
    recordedBy: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ',
    category: 'negative',
  },
  {
    id: 'con-3',
    studentId: 'stu-1',
    date: '2026-11-18',
    pointsChange: -5,
    reason: 'ຂາດຮຽນວິຊາເຄມີສາດໂດຍບໍ່ມີເຫດຜົນ',
    recordedBy: 'ອຈ. ສົມພອນ ວົງສາ',
    category: 'negative',
  },
  {
    id: 'con-4',
    studentId: 'stu-1',
    date: '2026-10-20',
    pointsChange: 2,
    reason: 'ເປັນຕົວແທນຫ້ອງແຂ່ງຂັນຖາມ-ຕອບວິທະຍາສາດ',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    category: 'positive',
  },
  {
    id: 'con-5',
    studentId: 'stu-5',
    date: '2026-12-03',
    pointsChange: -10,
    reason: 'ໃຊ້ໂທລະສັບໃນເວລາຮຽນຫຼາຍຄັ້ງ',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    category: 'negative',
  },
];

/**
 * Weekly Timetable (ຕາຕະລາງຮຽນ ມ.5/1 — ວັນຈັນ ຫາ ວັນສຸກ)
 */
export const MOCK_TIMETABLE: TimetableSlot[] = [
  // Monday (ວັນຈັນ)
  { id: 'tt-1', classId: 'cls-5-1', className: 'ມ.5/1', day: 'mon', period: 1, timeRange: '08:00 - 08:50', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', teacherId: 'tch-1', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: 'A-201' },
  { id: 'tt-2', classId: 'cls-5-1', className: 'ມ.5/1', day: 'mon', period: 2, timeRange: '09:00 - 09:50', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', teacherId: 'tch-1', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: 'A-201' },
  { id: 'tt-3', classId: 'cls-5-1', className: 'ມ.5/1', day: 'mon', period: 3, timeRange: '10:00 - 10:50', subjectId: 'sub-lao', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', teacherId: 'tch-2', teacherName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ', room: 'A-201' },
  { id: 'tt-4', classId: 'cls-5-1', className: 'ມ.5/1', day: 'mon', period: 4, timeRange: '13:30 - 14:20', subjectId: 'sub-eng', subjectName: 'ພາສາອັງກິດ', teacherId: 'tch-4', teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ', room: 'A-201' },

  // Tuesday (ວັນອັງຄານ)
  { id: 'tt-5', classId: 'cls-5-1', className: 'ມ.5/1', day: 'tue', period: 1, timeRange: '08:00 - 08:50', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', teacherId: 'tch-1', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: 'Lab-01' },
  { id: 'tt-6', classId: 'cls-5-1', className: 'ມ.5/1', day: 'tue', period: 2, timeRange: '09:00 - 09:50', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', teacherId: 'tch-1', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: 'Lab-01' },
  { id: 'tt-7', classId: 'cls-5-1', className: 'ມ.5/1', day: 'tue', period: 3, timeRange: '10:00 - 10:50', subjectId: 'sub-chem', subjectName: 'ເຄມີສາດ', teacherId: 'tch-3', teacherName: 'ອຈ. ສົມພອນ ວົງສາ', room: 'Lab-02' },
  { id: 'tt-8', classId: 'cls-5-1', className: 'ມ.5/1', day: 'tue', period: 4, timeRange: '13:30 - 14:20', subjectId: 'sub-ict', subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)', teacherId: 'tch-4', teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ', room: 'ICT-01' },

  // Wednesday (ວັນພຸດ)
  { id: 'tt-9', classId: 'cls-5-1', className: 'ມ.5/1', day: 'wed', period: 1, timeRange: '08:00 - 08:50', subjectId: 'sub-lao', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', teacherId: 'tch-2', teacherName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ', room: 'A-201' },
  { id: 'tt-10', classId: 'cls-5-1', className: 'ມ.5/1', day: 'wed', period: 2, timeRange: '09:00 - 09:50', subjectId: 'sub-eng', subjectName: 'ພາສາອັງກິດ', teacherId: 'tch-4', teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ', room: 'A-201' },
  { id: 'tt-11', classId: 'cls-5-1', className: 'ມ.5/1', day: 'wed', period: 3, timeRange: '10:00 - 10:50', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', teacherId: 'tch-1', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: 'A-201' },
  { id: 'tt-12', classId: 'cls-5-1', className: 'ມ.5/1', day: 'wed', period: 4, timeRange: '13:30 - 14:20', subjectId: 'sub-chem', subjectName: 'ເຄມີສາດ', teacherId: 'tch-3', teacherName: 'ອຈ. ສົມພອນ ວົງສາ', room: 'A-201' },

  // Thursday (ວັນພະຫັດ)
  { id: 'tt-13', classId: 'cls-5-1', className: 'ມ.5/1', day: 'thu', period: 1, timeRange: '08:00 - 08:50', subjectId: 'sub-eng', subjectName: 'ພາສາອັງກິດ', teacherId: 'tch-4', teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ', room: 'A-201' },
  { id: 'tt-14', classId: 'cls-5-1', className: 'ມ.5/1', day: 'thu', period: 2, timeRange: '09:00 - 09:50', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', teacherId: 'tch-1', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: 'A-201' },
  { id: 'tt-15', classId: 'cls-5-1', className: 'ມ.5/1', day: 'thu', period: 3, timeRange: '10:00 - 10:50', subjectId: 'sub-phys', subjectName: 'ຟີຊິກສາດ', teacherId: 'tch-1', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: 'A-201' },
  { id: 'tt-16', classId: 'cls-5-1', className: 'ມ.5/1', day: 'thu', period: 4, timeRange: '13:30 - 14:20', subjectId: 'sub-ict', subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)', teacherId: 'tch-4', teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ', room: 'ICT-01' },

  // Friday (ວັນສຸກ)
  { id: 'tt-17', classId: 'cls-5-1', className: 'ມ.5/1', day: 'fri', period: 1, timeRange: '08:00 - 08:50', subjectId: 'sub-chem', subjectName: 'ເຄມີສາດ', teacherId: 'tch-3', teacherName: 'ອຈ. ສົມພອນ ວົງສາ', room: 'Lab-02' },
  { id: 'tt-18', classId: 'cls-5-1', className: 'ມ.5/1', day: 'fri', period: 2, timeRange: '09:00 - 09:50', subjectId: 'sub-lao', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', teacherId: 'tch-2', teacherName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ', room: 'A-201' },
  { id: 'tt-19', classId: 'cls-5-1', className: 'ມ.5/1', day: 'fri', period: 3, timeRange: '10:00 - 10:50', subjectId: 'sub-math', subjectName: 'ຄະນິດສາດ', teacherId: 'tch-1', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: 'A-201' },
];

/**
 * Leave Requests (ຄຳຂໍລາພັກ)
 */
export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'lr-1',
    studentId: 'stu-1',
    studentName: 'ທ້າວ ສົມຊາຍ ພົມມະວົງ',
    classId: 'cls-5-1',
    className: 'ມ.5/1',
    startDate: '2026-12-16',
    endDate: '2026-12-16',
    reason: 'ໄປກວດສຸຂະພາບປະຈຳປີຢູ່ໂຮງໝໍມະໂຫສົດ',
    status: 'pending',
    submittedAt: '2026-12-14 07:05',
  },
  {
    id: 'lr-2',
    studentId: 'stu-1',
    studentName: 'ທ້າວ ສົມຊາຍ ພົມມະວົງ',
    classId: 'cls-5-1',
    className: 'ມ.5/1',
    startDate: '2026-12-08',
    endDate: '2026-12-08',
    reason: 'ເປັນໄຂ້ຫວັດໃຫຍ່ ຕ້ອງພັກຜ່ອນຢູ່ເຮືອນ',
    status: 'approved',
    submittedAt: '2026-12-07 19:20',
    reviewedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    reviewNote: 'ອະນຸມັດແລ້ວ ຂໍໃຫ້ຫາຍດີໄວໆ',
  },
  {
    id: 'lr-3',
    studentId: 'stu-3',
    studentName: 'ທ້າວ ພູທອນ ແສງດາລາ',
    classId: 'cls-5-1',
    className: 'ມ.5/1',
    startDate: '2026-12-15',
    endDate: '2026-12-16',
    reason: 'ຕິດທຸລະຄອບຄົວຢູ່ຕ່າງແຂວງ',
    status: 'pending',
    submittedAt: '2026-12-13 16:40',
  },
  {
    id: 'lr-4',
    studentId: 'stu-6',
    studentName: 'ນາງ ດາລາວັນ ຄຳພູມີ',
    classId: 'cls-5-1',
    className: 'ມ.5/1',
    startDate: '2026-12-17',
    endDate: '2026-12-17',
    reason: 'ຂໍລາພັກເຂົ້າຮ່ວມງານບຸນຄອບຄົວ',
    status: 'pending',
    submittedAt: '2026-12-14 06:50',
  },
];

/**
 * Notifications (ແຈ້ງເຕືອນຈາກຄູ ແລະ ໂຮງຮຽນ)
 */
export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'noti-1',
    title: 'ແຈ້ງກຳນົດການສອບເສັງພາກຮຽນ I',
    message: 'ການສອບເສັງພາກຮຽນ I ຂອງ ມ.ສ ຕານມີໄຊ ຈະເລີ່ມແຕ່ວັນທີ 21 ຫາ 25 ທັນວາ 2026. ຂໍໃຫ້ນັກຮຽນທຸກຄົນກະກຽມທົບທວນບົດຮຽນ.',
    type: 'exam',
    senderName: 'ພະແນກວິຊາການ',
    senderRole: 'admin',
    targetType: 'all',
    createdAt: '2026-12-14 07:30',
    isRead: false,
    readBy: [],
  },
  {
    id: 'noti-2',
    title: 'ວຽກບ້ານວິຊາຄະນິດສາດ ບົດທີ 5',
    message: 'ຂໍໃຫ້ນັກຮຽນຫ້ອງ ມ.5/1 ແກ້ບົດເຝິກຫັດ ຂໍ້ 1-5 ໜ້າ 78 ສົ່ງໃນວັນພຸດ ວັນທີ 16 ທັນວາ.',
    type: 'homework',
    senderName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    senderRole: 'teacher',
    targetType: 'class',
    targetId: 'cls-5-1',
    createdAt: '2026-12-13 15:30',
    isRead: false,
    readBy: [],
  },
  {
    id: 'noti-3',
    title: 'ບວກຄະແນນຄຸນສົມບັດ +5 ຄະແນນ',
    message: 'ຊົມເຊີຍ ທ້າວ ສົມຊາຍ ທີ່ຊ່ວຍອະນາໄມຫ້ອງຮຽນ ແລະ ຈັດກິດຈະກຳວັນຊາດ.',
    type: 'conduct',
    senderName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    senderRole: 'teacher',
    targetType: 'student',
    targetId: 'stu-1',
    createdAt: '2026-12-05 16:15',
    isRead: true,
    readBy: ['stu-1'],
  },
  {
    id: 'noti-4',
    title: 'ຄຳຂໍລາພັກໄດ້ຮັບການອະນຸມັດ',
    message: 'ຄຳຂໍລາພັກວັນທີ 08/12/2026 ຂອງ ທ້າວ ສົມຊາຍ ໄດ້ຮັບການອະນຸມັດຈາກຄູປະຈຳຫ້ອງແລ້ວ.',
    type: 'leave',
    senderName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    senderRole: 'teacher',
    targetType: 'student',
    targetId: 'stu-1',
    createdAt: '2026-12-07 20:00',
    isRead: true,
    readBy: ['stu-1'],
  },
];

export function createInitialSeedData(): PersistedSchoolData {
  return {
    version: CURRENT_SCHEMA_VERSION,
    academicYears: MOCK_ACADEMIC_YEARS,
    students: MOCK_STUDENTS,
    teachers: MOCK_TEACHERS,
    academicStaff: MOCK_ACADEMIC_STAFF,
    classes: MOCK_CLASSES,
    subjects: MOCK_SUBJECTS,
    scores: MOCK_SCORES,
    attendance: MOCK_ATTENDANCE,
    conductLogs: MOCK_CONDUCT_LOGS,
    timetable: MOCK_TIMETABLE,
    leaveRequests: MOCK_LEAVE_REQUESTS,
    notifications: MOCK_NOTIFICATIONS,
  };
}
