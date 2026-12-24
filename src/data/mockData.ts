import {
  AcademicStaff,
  AcademicYear,
  AttendanceRecord,
  AuthAccount,
  ConductLog,
  DayOfWeek,
  GradeLevel,
  HomeroomAssignment,
  LeaveRequest,
  NotificationItem,
  PersistedSchoolData,
  SchoolClass,
  SemesterSummary,
  Student,
  StudentRegistration,
  StudentStatusRecord,
  Subject,
  SubjectScore,
  SystemUser,
  Teacher,
  TeachingAssignment,
  TimetableSlot,
} from '../types';
import { CURRENT_SCHEMA_VERSION, DEFAULT_TUITION_FEE } from '../services/storageService';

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
 * Lao Day Labels, Months, and Lesson Period Options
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

// ============================================================================
// D1: Students (ຂໍ້ມູນນັກຮຽນ — TMX01..TMX10)
// ============================================================================
export const MOCK_STUDENTS: Student[] = [
  {
    id: 'TMX01',
    studentCode: 'TMX01',
    password: '123456',
    fullName: 'ທ້າວ ສົມຊາຍ ພົມມະວົງ',
    gender: 'male',
    dateOfBirth: '2011-04-15',
    classId: 'CLS01',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 8.45,
    conductScore: 95,
    classRank: 2,
    totalInClass: 6,
    parentName: 'ທ່ານ ຄຳພັນ ພົມມະວົງ',
    parentPhone: '020 5521 3344',
    village: 'ຕານມີໄຊ',
    district: 'ໄຊທານີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ຕານມີໄຊ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ສຊ',
  },
  {
    id: 'TMX02',
    studentCode: 'TMX02',
    password: '123456',
    fullName: 'ນາງ ມະນີວັນ ສີສຸວົງ',
    gender: 'female',
    dateOfBirth: '2011-07-22',
    classId: 'CLS01',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 9.1,
    conductScore: 100,
    classRank: 1,
    totalInClass: 6,
    parentName: 'ທ່ານ ນາງ ບົວຄຳ ສີສຸວົງ',
    parentPhone: '020 5534 7788',
    village: 'ດົງໂດກ',
    district: 'ໄຊທານີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ດົງໂດກ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ມວ',
  },
  {
    id: 'TMX03',
    studentCode: 'TMX03',
    password: '123456',
    fullName: 'ທ້າວ ພູທອນ ແສງດາລາ',
    gender: 'male',
    dateOfBirth: '2011-02-08',
    classId: 'CLS01',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 7.2,
    conductScore: 85,
    classRank: 5,
    totalInClass: 6,
    parentName: 'ທ່ານ ສີທອງ ແສງດາລາ',
    parentPhone: '020 5588 1290',
    village: 'ຕານມີໄຊ',
    district: 'ໄຊທານີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ຕານມີໄຊ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ພທ',
  },
  {
    id: 'TMX04',
    studentCode: 'TMX04',
    password: '123456',
    fullName: 'ນາງ ສຸດາພອນ ອິນທະວົງ',
    gender: 'female',
    dateOfBirth: '2011-09-30',
    classId: 'CLS01',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 8.15,
    conductScore: 98,
    classRank: 3,
    totalInClass: 6,
    parentName: 'ທ່ານ ວັນໄຊ ອິນທະວົງ',
    parentPhone: '020 5545 6601',
    village: 'ໜອງວຽງຄຳ',
    district: 'ໄຊທານີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ໜອງວຽງຄຳ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ສພ',
  },
  {
    id: 'TMX05',
    studentCode: 'TMX05',
    password: '123456',
    fullName: 'ທ້າວ ອານຸສອນ ລັດຕະນະ',
    gender: 'male',
    dateOfBirth: '2011-11-11',
    classId: 'CLS01',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 5.8,
    conductScore: 78,
    classRank: 6,
    totalInClass: 6,
    parentName: 'ທ່ານ ບຸນທັນ ລັດຕະນະ',
    parentPhone: '020 5577 0921',
    village: 'ຊ້າງຄູ້',
    district: 'ໄຊທານີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ຊ້າງຄູ້, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ອສ',
  },
  {
    id: 'TMX06',
    studentCode: 'TMX06',
    password: '123456',
    fullName: 'ນາງ ດາລາວັນ ຄຳພູມີ',
    gender: 'female',
    dateOfBirth: '2011-05-03',
    classId: 'CLS01',
    className: 'ມ.5/1',
    gradeLevel: 5,
    status: 'active',
    gpa: 7.85,
    conductScore: 92,
    classRank: 4,
    totalInClass: 6,
    parentName: 'ທ່ານ ນາງ ແສງຈັນ ຄຳພູມີ',
    parentPhone: '020 5599 3104',
    village: 'ໂພນຕ້ອງ',
    district: 'ຈັນທະບູລີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ໂພນຕ້ອງ, ເມືອງ ຈັນທະບູລີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ດວ',
  },
  {
    id: 'TMX07',
    studentCode: 'TMX07',
    password: '123456',
    fullName: 'ທ້າວ ວິລະສັກ ບຸນມາ',
    gender: 'male',
    dateOfBirth: '2011-01-19',
    classId: 'CLS02',
    className: 'ມ.5/2',
    gradeLevel: 5,
    status: 'active',
    gpa: 7.6,
    conductScore: 90,
    classRank: 1,
    totalInClass: 2,
    parentName: 'ທ່ານ ຄຳສິງ ບຸນມາ',
    parentPhone: '020 5523 8871',
    village: 'ສີໄຄ',
    district: 'ສີໂຄດຕະບອງ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ສີໄຄ, ເມືອງ ສີໂຄດຕະບອງ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ວສ',
  },
  {
    id: 'TMX08',
    studentCode: 'TMX08',
    password: '123456',
    fullName: 'ນາງ ປານີ ວົງປະເສີດ',
    gender: 'female',
    dateOfBirth: '2011-06-27',
    classId: 'CLS02',
    className: 'ມ.5/2',
    gradeLevel: 5,
    status: 'transferred',
    gpa: 7.4,
    conductScore: 95,
    classRank: 2,
    totalInClass: 2,
    parentName: 'ທ່ານ ສົມບູນ ວົງປະເສີດ',
    parentPhone: '020 5567 4512',
    village: 'ວັດນາກ',
    district: 'ສີສັດຕະນາກ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ວັດນາກ, ເມືອງ ສີສັດຕະນາກ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ປນ',
  },
  {
    id: 'TMX09',
    studentCode: 'TMX09',
    password: '123456',
    fullName: 'ທ້າວ ໄຊຍະສິດ ທຳມະວົງ',
    gender: 'male',
    dateOfBirth: '2010-08-14',
    classId: 'CLS03',
    className: 'ມ.6/1',
    gradeLevel: 6,
    status: 'active',
    gpa: 8.75,
    conductScore: 96,
    classRank: 1,
    totalInClass: 1,
    parentName: 'ທ່ານ ພອນໄຊ ທຳມະວົງ',
    parentPhone: '020 5519 6723',
    village: 'ຫ້ວຍຫົງ',
    district: 'ຈັນທະບູລີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ຫ້ວຍຫົງ, ເມືອງ ຈັນທະບູລີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ຊສ',
  },
  {
    id: 'TMX10',
    studentCode: 'TMX10',
    password: '123456',
    fullName: 'ນາງ ທິບພະຈັນ ນັນທະວົງ',
    gender: 'female',
    dateOfBirth: '2009-03-09',
    classId: 'CLS04',
    className: 'ມ.7/1',
    gradeLevel: 7,
    status: 'graduated',
    gpa: 9.25,
    conductScore: 100,
    classRank: 1,
    totalInClass: 1,
    parentName: 'ທ່ານ ນາງ ວຽງຄຳ ນັນທະວົງ',
    parentPhone: '020 5540 9982',
    village: 'ທົ່ງຂັນຄຳ',
    district: 'ຈັນທະບູລີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ທົ່ງຂັນຄຳ, ເມືອງ ຈັນທະບູລີ, ນະຄອນຫຼວງວຽງຈັນ',
    avatarInitials: 'ທຈ',
  },
];

// ============================================================================
// D2: Teachers (ຂໍ້ມູນຄູ-ອາຈານ — TCH01..TCH04)
// ============================================================================
export const MOCK_TEACHERS: Teacher[] = [
  {
    id: 'TCH01',
    teacherCode: 'TCH01',
    password: '123456',
    fullName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    gender: 'male',
    position: 'ຫົວໜ້າຈຸງານຄະນິດສາດ',
    phone: '020 5541 2201',
    email: 'bounmy.x@tanmixay.edu.la',
    department: 'ຄະນິດສາດ',
    village: 'ຕານມີໄຊ',
    district: 'ໄຊທານີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ຕານມີໄຊ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    subjectIds: ['SUB01', 'SUB02'],
    homeroomClassId: 'CLS01',
    avatarInitials: 'ບມ',
  },
  {
    id: 'TCH02',
    teacherCode: 'TCH02',
    password: '123456',
    fullName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ',
    gender: 'female',
    position: 'ຄູສອນປະຈຳວິຊາ',
    phone: '020 5562 8830',
    email: 'chansamone.p@tanmixay.edu.la',
    department: 'ພາສາລາວ - ວັນນະຄະດີ',
    village: 'ດົງໂດກ',
    district: 'ໄຊທານີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ດົງໂດກ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    subjectIds: ['SUB04'],
    homeroomClassId: 'CLS02',
    avatarInitials: 'ຈສ',
  },
  {
    id: 'TCH03',
    teacherCode: 'TCH03',
    password: '123456',
    fullName: 'ອຈ. ສົມພອນ ວົງສາ',
    gender: 'male',
    position: 'ຫົວໜ້າຈຸງານວິທະຍາສາດ',
    phone: '020 5590 4412',
    email: 'somphone.v@tanmixay.edu.la',
    department: 'ວິທະຍາສາດທຳມະຊາດ',
    village: 'ຄຳຮຸ່ງ',
    district: 'ໄຊທານີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ຄຳຮຸ່ງ, ເມືອງ ໄຊທານີ, ນະຄອນຫຼວງວຽງຈັນ',
    subjectIds: ['SUB03'],
    homeroomClassId: 'CLS03',
    avatarInitials: 'ສພ',
  },
  {
    id: 'TCH04',
    teacherCode: 'TCH04',
    password: '123456',
    fullName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ',
    gender: 'female',
    position: 'ຄູສອນປະຈຳວິຊາ',
    phone: '020 5511 9076',
    email: 'keota.s@tanmixay.edu.la',
    department: 'ພາສາຕ່າງປະເທດ',
    village: 'ໂພນສະຫວ່າງ',
    district: 'ຈັນທະບູລີ',
    province: 'ນະຄອນຫຼວງວຽງຈັນ',
    address: 'ບ້ານ ໂພນສະຫວ່າງ, ເມືອງ ຈັນທະບູລີ, ນະຄອນຫຼວງວຽງຈັນ',
    subjectIds: ['SUB05', 'SUB06'],
    homeroomClassId: 'CLS04',
    avatarInitials: 'ກຕ',
  },
];

// ============================================================================
// D3: Subjects (ຂໍ້ມູນວິຊາຮຽນ — SUB01..SUB06)
// ============================================================================
export const MOCK_SUBJECTS: Subject[] = [
  {
    id: 'SUB01',
    code: 'SUB01',
    name: 'ຄະນິດສາດ',
    credits: 4,
    department: 'ຄະນິດສາດ',
    teacherId: 'TCH01',
  },
  {
    id: 'SUB02',
    code: 'SUB02',
    name: 'ຟີຊິກສາດ',
    credits: 3,
    department: 'ວິທະຍາສາດທຳມະຊາດ',
    teacherId: 'TCH01',
  },
  {
    id: 'SUB03',
    code: 'SUB03',
    name: 'ເຄມີສາດ',
    credits: 3,
    department: 'ວິທະຍາສາດທຳມະຊາດ',
    teacherId: 'TCH03',
  },
  {
    id: 'SUB04',
    code: 'SUB04',
    name: 'ພາສາລາວ - ວັນນະຄະດີ',
    credits: 3,
    department: 'ພາສາລາວ - ວັນນະຄະດີ',
    teacherId: 'TCH02',
  },
  {
    id: 'SUB05',
    code: 'SUB05',
    name: 'ພາສາອັງກິດ',
    credits: 3,
    department: 'ພາສາຕ່າງປະເທດ',
    teacherId: 'TCH04',
  },
  {
    id: 'SUB06',
    code: 'SUB06',
    name: 'ໄອຊີທີ (ຄອມພິວເຕີ)',
    credits: 2,
    department: 'ເຕັກໂນໂລຊີ',
    teacherId: 'TCH04',
  },
];

// ============================================================================
// D4: Academic Years (ຂໍ້ມູນສົກຮຽນ — AY01..AY02)
// ============================================================================
export const MOCK_ACADEMIC_YEARS: AcademicYear[] = [
  {
    id: 'AY01',
    name: '2026-2027',
    currentSemester: 1,
    isActive: true,
    startDate: '2026-09-01',
    endDate: '2027-05-31',
  },
  {
    id: 'AY02',
    name: '2025-2026',
    currentSemester: 2,
    isActive: false,
    startDate: '2025-09-01',
    endDate: '2026-05-31',
  },
];

// ============================================================================
// D5: Grade Levels (ຂໍ້ມູນຊັ້ນຮຽນ — GR01..GR07)
// ============================================================================
export const MOCK_GRADE_LEVELS: GradeLevel[] = [
  { id: 'GR01', level: 1, name: 'ມ.1', description: 'ຊັ້ນມັດທະຍົມສຶກສາຕອນຕົ້ນ ປີທີ 1' },
  { id: 'GR02', level: 2, name: 'ມ.2', description: 'ຊັ້ນມັດທະຍົມສຶກສາຕອນຕົ້ນ ປີທີ 2' },
  { id: 'GR03', level: 3, name: 'ມ.3', description: 'ຊັ້ນມັດທະຍົມສຶກສາຕອນຕົ້ນ ປີທີ 3' },
  { id: 'GR04', level: 4, name: 'ມ.4', description: 'ຊັ້ນມັດທະຍົມສຶກສາຕອນຕົ້ນ ປີທີ 4' },
  { id: 'GR05', level: 5, name: 'ມ.5', description: 'ຊັ້ນມັດທະຍົມສຶກສາຕອນປາຍ ປີທີ 5' },
  { id: 'GR06', level: 6, name: 'ມ.6', description: 'ຊັ້ນມັດທະຍົມສຶກສາຕອນປາຍ ປີທີ 6' },
  { id: 'GR07', level: 7, name: 'ມ.7', description: 'ຊັ້ນມັດທະຍົມສຶກສາຕອນປາຍ ປີທີ 7' },
];

// ============================================================================
// D6: Classrooms (ຂໍ້ມູນຫ້ອງຮຽນ — CLS01..CLS04)
// ============================================================================
export const MOCK_CLASSES: SchoolClass[] = [
  {
    id: 'CLS01',
    name: 'ມ.5/1',
    gradeLevelId: 'GR05',
    gradeLevel: 5,
    academicYear: '2026-2027',
    homeroomTeacherId: 'TCH01',
    roomNumber: 'ຫ້ອງ 201',
    studentCount: 6,
  },
  {
    id: 'CLS02',
    name: 'ມ.5/2',
    gradeLevelId: 'GR05',
    gradeLevel: 5,
    academicYear: '2026-2027',
    homeroomTeacherId: 'TCH02',
    roomNumber: 'ຫ້ອງ 202',
    studentCount: 2,
  },
  {
    id: 'CLS03',
    name: 'ມ.6/1',
    gradeLevelId: 'GR06',
    gradeLevel: 6,
    academicYear: '2026-2027',
    homeroomTeacherId: 'TCH03',
    roomNumber: 'ຫ້ອງ 301',
    studentCount: 1,
  },
  {
    id: 'CLS04',
    name: 'ມ.7/1',
    gradeLevelId: 'GR07',
    gradeLevel: 7,
    academicYear: '2026-2027',
    homeroomTeacherId: 'TCH04',
    roomNumber: 'ຫ້ອງ 401',
    studentCount: 1,
  },
];

// ============================================================================
// D7: Homeroom Teachers (ຂໍ້ມູນຄູປະຈຳຫ້ອງ — HR01..HR04)
// ============================================================================
export const MOCK_HOMEROOM_ASSIGNMENTS: HomeroomAssignment[] = [
  {
    id: 'HR01',
    classId: 'CLS01',
    className: 'ມ.5/1',
    teacherId: 'TCH01',
    teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    academicYear: '2026-2027',
    assignedAt: '2026-09-01',
  },
  {
    id: 'HR02',
    classId: 'CLS02',
    className: 'ມ.5/2',
    teacherId: 'TCH02',
    teacherName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ',
    academicYear: '2026-2027',
    assignedAt: '2026-09-01',
  },
  {
    id: 'HR03',
    classId: 'CLS03',
    className: 'ມ.6/1',
    teacherId: 'TCH03',
    teacherName: 'ອຈ. ສົມພອນ ວົງສາ',
    academicYear: '2026-2027',
    assignedAt: '2026-09-01',
  },
  {
    id: 'HR04',
    classId: 'CLS04',
    className: 'ມ.7/1',
    teacherId: 'TCH04',
    teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ',
    academicYear: '2026-2027',
    assignedAt: '2026-09-01',
  },
];

// ============================================================================
// D8: Teaching Assignments (ຂໍ້ມູນການແບ່ງງານສອນ — TA01..TA08)
// ============================================================================
export const MOCK_TEACHING_ASSIGNMENTS: TeachingAssignment[] = [
  {
    id: 'TA01',
    teacherId: 'TCH01',
    teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    subjectId: 'SUB01',
    subjectName: 'ຄະນິດສາດ',
    classId: 'CLS01',
    className: 'ມ.5/1',
    academicYear: '2026-2027',
    semester: 1,
    weeklyHours: 4,
  },
  {
    id: 'TA02',
    teacherId: 'TCH01',
    teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    subjectId: 'SUB02',
    subjectName: 'ຟີຊິກສາດ',
    classId: 'CLS01',
    className: 'ມ.5/1',
    academicYear: '2026-2027',
    semester: 1,
    weeklyHours: 3,
  },
  {
    id: 'TA03',
    teacherId: 'TCH02',
    teacherName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ',
    subjectId: 'SUB04',
    subjectName: 'ພາສາລາວ - ວັນນະຄະດີ',
    classId: 'CLS01',
    className: 'ມ.5/1',
    academicYear: '2026-2027',
    semester: 1,
    weeklyHours: 3,
  },
  {
    id: 'TA04',
    teacherId: 'TCH03',
    teacherName: 'ອຈ. ສົມພອນ ວົງສາ',
    subjectId: 'SUB03',
    subjectName: 'ເຄມີສາດ',
    classId: 'CLS01',
    className: 'ມ.5/1',
    academicYear: '2026-2027',
    semester: 1,
    weeklyHours: 3,
  },
  {
    id: 'TA05',
    teacherId: 'TCH04',
    teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ',
    subjectId: 'SUB05',
    subjectName: 'ພາສາອັງກິດ',
    classId: 'CLS01',
    className: 'ມ.5/1',
    academicYear: '2026-2027',
    semester: 1,
    weeklyHours: 3,
  },
  {
    id: 'TA06',
    teacherId: 'TCH04',
    teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ',
    subjectId: 'SUB06',
    subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)',
    classId: 'CLS01',
    className: 'ມ.5/1',
    academicYear: '2026-2027',
    semester: 1,
    weeklyHours: 2,
  },
  {
    id: 'TA07',
    teacherId: 'TCH02',
    teacherName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ',
    subjectId: 'SUB04',
    subjectName: 'ພາສາລາວ - ວັນນະຄະດີ',
    classId: 'CLS02',
    className: 'ມ.5/2',
    academicYear: '2026-2027',
    semester: 1,
    weeklyHours: 3,
  },
  {
    id: 'TA08',
    teacherId: 'TCH03',
    teacherName: 'ອຈ. ສົມພອນ ວົງສາ',
    subjectId: 'SUB03',
    subjectName: 'ເຄມີສາດ',
    classId: 'CLS03',
    className: 'ມ.6/1',
    academicYear: '2026-2027',
    semester: 1,
    weeklyHours: 3,
  },
];

// ============================================================================
// D9: Class Schedules (ຂໍ້ມູນຕາຕະລາງຮຽນ-ສອນ — SCH01..SCH19)
// ============================================================================
export const MOCK_TIMETABLE: TimetableSlot[] = [
  // Monday (ວັນຈັນ)
  { id: 'SCH01', classId: 'CLS01', className: 'ມ.5/1', day: 'mon', period: 1, timeRange: '08:00 - 08:50', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', teacherId: 'TCH01', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: '201' },
  { id: 'SCH02', classId: 'CLS01', className: 'ມ.5/1', day: 'mon', period: 2, timeRange: '09:00 - 09:50', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', teacherId: 'TCH01', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: '201' },
  { id: 'SCH03', classId: 'CLS01', className: 'ມ.5/1', day: 'mon', period: 3, timeRange: '10:00 - 10:50', subjectId: 'SUB04', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', teacherId: 'TCH02', teacherName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ', room: '201' },
  { id: 'SCH04', classId: 'CLS01', className: 'ມ.5/1', day: 'mon', period: 4, timeRange: '13:30 - 14:20', subjectId: 'SUB05', subjectName: 'ພາສາອັງກິດ', teacherId: 'TCH04', teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ', room: '201' },

  // Tuesday (ວັນອັງຄານ)
  { id: 'SCH05', classId: 'CLS01', className: 'ມ.5/1', day: 'tue', period: 1, timeRange: '08:00 - 08:50', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', teacherId: 'TCH01', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: 'Lab-01' },
  { id: 'SCH06', classId: 'CLS01', className: 'ມ.5/1', day: 'tue', period: 2, timeRange: '09:00 - 09:50', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', teacherId: 'TCH01', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: 'Lab-01' },
  { id: 'SCH07', classId: 'CLS01', className: 'ມ.5/1', day: 'tue', period: 3, timeRange: '10:00 - 10:50', subjectId: 'SUB03', subjectName: 'ເຄມີສາດ', teacherId: 'TCH03', teacherName: 'ອຈ. ສົມພອນ ວົງສາ', room: 'Lab-02' },
  { id: 'SCH08', classId: 'CLS01', className: 'ມ.5/1', day: 'tue', period: 4, timeRange: '13:30 - 14:20', subjectId: 'SUB06', subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)', teacherId: 'TCH04', teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ', room: 'ICT-01' },

  // Wednesday (ວັນພຸດ)
  { id: 'SCH09', classId: 'CLS01', className: 'ມ.5/1', day: 'wed', period: 1, timeRange: '08:00 - 08:50', subjectId: 'SUB04', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', teacherId: 'TCH02', teacherName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ', room: '201' },
  { id: 'SCH10', classId: 'CLS01', className: 'ມ.5/1', day: 'wed', period: 2, timeRange: '09:00 - 09:50', subjectId: 'SUB05', subjectName: 'ພາສາອັງກິດ', teacherId: 'TCH04', teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ', room: '201' },
  { id: 'SCH11', classId: 'CLS01', className: 'ມ.5/1', day: 'wed', period: 3, timeRange: '10:00 - 10:50', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', teacherId: 'TCH01', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: '201' },
  { id: 'SCH12', classId: 'CLS01', className: 'ມ.5/1', day: 'wed', period: 4, timeRange: '13:30 - 14:20', subjectId: 'SUB03', subjectName: 'ເຄມີສາດ', teacherId: 'TCH03', teacherName: 'ອຈ. ສົມພອນ ວົງສາ', room: '201' },

  // Thursday (ວັນພະຫັດ)
  { id: 'SCH13', classId: 'CLS01', className: 'ມ.5/1', day: 'thu', period: 1, timeRange: '08:00 - 08:50', subjectId: 'SUB05', subjectName: 'ພາສາອັງກິດ', teacherId: 'TCH04', teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ', room: '201' },
  { id: 'SCH14', classId: 'CLS01', className: 'ມ.5/1', day: 'thu', period: 2, timeRange: '09:00 - 09:50', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', teacherId: 'TCH01', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: '201' },
  { id: 'SCH15', classId: 'CLS01', className: 'ມ.5/1', day: 'thu', period: 3, timeRange: '10:00 - 10:50', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', teacherId: 'TCH01', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: '201' },
  { id: 'SCH16', classId: 'CLS01', className: 'ມ.5/1', day: 'thu', period: 4, timeRange: '13:30 - 14:20', subjectId: 'SUB06', subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)', teacherId: 'TCH04', teacherName: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ', room: 'ICT-01' },

  // Friday (ວັນສຸກ)
  { id: 'SCH17', classId: 'CLS01', className: 'ມ.5/1', day: 'fri', period: 1, timeRange: '08:00 - 08:50', subjectId: 'SUB03', subjectName: 'ເຄມີສາດ', teacherId: 'TCH03', teacherName: 'ອຈ. ສົມພອນ ວົງສາ', room: 'Lab-02' },
  { id: 'SCH18', classId: 'CLS01', className: 'ມ.5/1', day: 'fri', period: 2, timeRange: '09:00 - 09:50', subjectId: 'SUB04', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', teacherId: 'TCH02', teacherName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ', room: '201' },
  { id: 'SCH19', classId: 'CLS01', className: 'ມ.5/1', day: 'fri', period: 3, timeRange: '10:00 - 10:50', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', teacherId: 'TCH01', teacherName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ', room: '201' },
];

// ============================================================================
// D10: Registrations (ຂໍ້ມູນການລົງທະບຽນຮຽນ — REG01..REG10)
// ============================================================================
export const MOCK_REGISTRATIONS: StudentRegistration[] = MOCK_STUDENTS.map((stu, idx) => ({
  id: `REG${String(idx + 1).padStart(2, '0')}`,
  studentId: stu.id,
  studentCode: stu.studentCode,
  studentName: stu.fullName,
  classId: stu.classId,
  className: stu.className,
  gradeLevel: stu.gradeLevel,
  academicYear: stu.status === 'graduated' ? '2025-2026' : '2026-2027',
  semester: 1,
  registrationType: idx < 2 ? 'promoted' : idx % 3 === 0 ? 'returning' : 'new',
  registeredAt: stu.status === 'graduated' ? '2025-09-01' : '2026-09-02',
  recordedBy: 'ອຈ. ວິໄລພອນ ແກ້ວມະນີ (AC01)',
  // Mix of states so reports 6.3–6.5 show real, differentiated data
  verificationStatus: idx % 5 === 4 ? 'pending' : 'verified',
  verifiedBy: idx % 5 === 4 ? undefined : 'ອຈ. ວິໄລພອນ ແກ້ວມະນີ (AC01)',
  verifiedAt: idx % 5 === 4 ? undefined : '2026-09-02',
  paymentStatus: idx % 3 === 0 ? 'paid' : idx % 3 === 1 ? 'partial' : 'unpaid',
  amountDue: DEFAULT_TUITION_FEE,
  amountPaid: idx % 3 === 0 ? DEFAULT_TUITION_FEE : idx % 3 === 1 ? 250000 : 0,
  receiptRef: idx % 3 === 2 ? undefined : `RC-2026-${String(idx + 1).padStart(3, '0')}`,
  paidAt: idx % 3 === 2 ? undefined : '2026-09-03',
}));

// ============================================================================
// D11: Student Statuses (ຂໍ້ມູນສະຖານະນັກຮຽນ — STS01..STS10)
// ============================================================================
export const MOCK_STUDENT_STATUS_RECORDS: StudentStatusRecord[] = MOCK_STUDENTS.map(
  (stu, idx) => ({
    id: `STS${String(idx + 1).padStart(2, '0')}`,
    studentId: stu.id,
    studentCode: stu.studentCode,
    studentName: stu.fullName,
    className: stu.className,
    status: stu.status,
    academicYear: '2026-2027',
    updatedAt:
      stu.status === 'transferred'
        ? '2026-10-15'
        : stu.status === 'graduated'
        ? '2026-05-30'
        : '2026-09-02',
    note:
      stu.status === 'transferred'
        ? 'ຍ້າຍໄປຮຽນຕໍ່ຕ່າງເມືອງຕາມຄຳຮ້ອງຜູ້ປົກຄອງ'
        : stu.status === 'graduated'
        ? 'ສຳເລັດການສຶກສາຊັ້ນ ມ.7'
        : 'ລົງທະບຽນຮຽນປົກກະຕິ',
    updatedBy: 'ອຈ. ວິໄລພອນ ແກ້ວມະນີ (AC01)',
  })
);

// ============================================================================
// D12: Attendance Records (ຂໍ້ມູນການເຊັກຊື່ / ການຂາດຮຽນ — ATT01..ATT07)
// ============================================================================
export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'ATT01',
    studentId: 'TMX01',
    classId: 'CLS01',
    subjectId: 'SUB01',
    subjectName: 'ຄະນິດສາດ',
    date: '2026-12-11',
    period: 'ຊົ່ວໂມງ 1-2',
    hours: 2,
    status: 'present',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
  },
  {
    id: 'ATT02',
    studentId: 'TMX01',
    classId: 'CLS01',
    subjectId: 'SUB02',
    subjectName: 'ຟີຊິກສາດ',
    date: '2026-12-08',
    period: 'ຊົ່ວໂມງ 3-4',
    hours: 2,
    status: 'excused',
    note: 'ລາພັກປ່ວຍ (ມີໃບຄຳຮ້ອງຈາກຜູ້ປົກຄອງ)',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
  },
  {
    id: 'ATT03',
    studentId: 'TMX01',
    classId: 'CLS01',
    subjectId: 'SUB05',
    subjectName: 'ພາສາອັງກິດ',
    date: '2026-11-28',
    period: 'ຊົ່ວໂມງ 1',
    hours: 1,
    status: 'late',
    note: 'ມາຊ້າ 10 ນາທີ ເນື່ອງຈາກຝົນຕົກ',
    recordedBy: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ',
  },
  {
    id: 'ATT04',
    studentId: 'TMX01',
    classId: 'CLS01',
    subjectId: 'SUB03',
    subjectName: 'ເຄມີສາດ',
    date: '2026-11-18',
    period: 'ຊົ່ວໂມງ 5',
    hours: 1,
    status: 'unexcused',
    note: 'ບໍ່ໄດ້ແຈ້ງລາພັກລ່ວງໜ້າ',
    recordedBy: 'ອຈ. ສົມພອນ ວົງສາ',
  },
  {
    id: 'ATT05',
    studentId: 'TMX02',
    classId: 'CLS01',
    subjectId: 'SUB01',
    subjectName: 'ຄະນິດສາດ',
    date: '2026-12-11',
    period: 'ຊົ່ວໂມງ 1-2',
    hours: 2,
    status: 'present',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
  },
  {
    id: 'ATT06',
    studentId: 'TMX03',
    classId: 'CLS01',
    subjectId: 'SUB01',
    subjectName: 'ຄະນິດສາດ',
    date: '2026-12-11',
    period: 'ຊົ່ວໂມງ 1-2',
    hours: 2,
    status: 'late',
    note: 'ມາຊ້າ 15 ນາທີ',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
  },
  {
    id: 'ATT07',
    studentId: 'TMX05',
    classId: 'CLS01',
    subjectId: 'SUB01',
    subjectName: 'ຄະນິດສາດ',
    date: '2026-12-11',
    period: 'ຊົ່ວໂມງ 1-2',
    hours: 2,
    status: 'unexcused',
    note: 'ຂາດບໍ່ມີເຫດຜົນ',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
  },
];

// ============================================================================
// D13: Academic Scores (ຂໍ້ມູນຄະແນນການຮຽນ — SCR01..SCR31)
// ============================================================================
export const MOCK_SCORES: SubjectScore[] = [
  // TMX01 (ທ້າວ ສົມຊາຍ) - ທັນວາ (December)
  { id: 'SCR01', studentId: 'TMX01', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 9.0, maxScore: 10, teacherNote: 'ແກ້ບົດເຝິກຫັດໄດ້ດີຫຼາຍ' },
  { id: 'SCR02', studentId: 'TMX01', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.5, maxScore: 10, teacherNote: 'ເຂົ້າໃຈຫຼັກການດີ' },
  { id: 'SCR03', studentId: 'TMX01', subjectId: 'SUB03', subjectName: 'ເຄມີສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 7.5, maxScore: 10 },
  { id: 'SCR04', studentId: 'TMX01', subjectId: 'SUB04', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'SCR05', studentId: 'TMX01', subjectId: 'SUB05', subjectName: 'ພາສາອັງກິດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.5, maxScore: 10, teacherNote: 'ການອ່ານ ແລະ ຂຽນກ້າວໜ້າ' },
  { id: 'SCR06', studentId: 'TMX01', subjectId: 'SUB06', subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 9.5, maxScore: 10, teacherNote: 'ດີເລີດ' },

  // TMX01 - ສອບເສັງກາງພາກ (Midterm Exam)
  { id: 'SCR07', studentId: 'TMX01', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', month: 'ສອບເສັງກາງພາກ', assessmentType: 'exam', semester: 1, score: 8.5, maxScore: 10, teacherNote: 'ຜົນສອບເສັງກາງພາກດີ' },
  { id: 'SCR08', studentId: 'TMX01', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', month: 'ສອບເສັງກາງພາກ', assessmentType: 'exam', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'SCR09', studentId: 'TMX01', subjectId: 'SUB05', subjectName: 'ພາສາອັງກິດ', month: 'ສອບເສັງກາງພາກ', assessmentType: 'exam', semester: 1, score: 8.5, maxScore: 10 },

  // TMX01 - ພະຈິກ (November)
  { id: 'SCR10', studentId: 'TMX01', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 8.5, maxScore: 10 },
  { id: 'SCR11', studentId: 'TMX01', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'SCR12', studentId: 'TMX01', subjectId: 'SUB03', subjectName: 'ເຄມີສາດ', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 7.0, maxScore: 10 },
  { id: 'SCR13', studentId: 'TMX01', subjectId: 'SUB04', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'SCR14', studentId: 'TMX01', subjectId: 'SUB05', subjectName: 'ພາສາອັງກິດ', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'SCR15', studentId: 'TMX01', subjectId: 'SUB06', subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)', month: 'ພະຈິກ', assessmentType: 'monthly', semester: 1, score: 9.0, maxScore: 10 },

  // TMX01 - ຕຸລາ (October)
  { id: 'SCR16', studentId: 'TMX01', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'SCR17', studentId: 'TMX01', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 7.5, maxScore: 10 },
  { id: 'SCR18', studentId: 'TMX01', subjectId: 'SUB03', subjectName: 'ເຄມີສາດ', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 7.5, maxScore: 10 },
  { id: 'SCR19', studentId: 'TMX01', subjectId: 'SUB04', subjectName: 'ພາສາລາວ - ວັນນະຄະດີ', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 8.5, maxScore: 10 },
  { id: 'SCR20', studentId: 'TMX01', subjectId: 'SUB05', subjectName: 'ພາສາອັງກິດ', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'SCR21', studentId: 'TMX01', subjectId: 'SUB06', subjectName: 'ໄອຊີທີ (ຄອມພິວເຕີ)', month: 'ຕຸລາ', assessmentType: 'monthly', semester: 1, score: 9.0, maxScore: 10 },

  // Other ມ.5/1 students (for Teacher Grading & Dynamic Ranking)
  { id: 'SCR22', studentId: 'TMX02', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 9.5, maxScore: 10, teacherNote: 'ເກັ່ງຫຼາຍ' },
  { id: 'SCR23', studentId: 'TMX03', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 7.0, maxScore: 10 },
  { id: 'SCR24', studentId: 'TMX04', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.5, maxScore: 10 },
  { id: 'SCR25', studentId: 'TMX05', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 5.5, maxScore: 10, teacherNote: 'ຄວນທົບທວນບົດຮຽນເພີ່ມເຕີມ' },
  { id: 'SCR26', studentId: 'TMX06', subjectId: 'SUB01', subjectName: 'ຄະນິດສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'SCR27', studentId: 'TMX02', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 9.0, maxScore: 10 },
  { id: 'SCR28', studentId: 'TMX03', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 7.5, maxScore: 10 },
  { id: 'SCR29', studentId: 'TMX04', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 8.0, maxScore: 10 },
  { id: 'SCR30', studentId: 'TMX05', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 6.0, maxScore: 10 },
  { id: 'SCR31', studentId: 'TMX06', subjectId: 'SUB02', subjectName: 'ຟີຊິກສາດ', month: 'ທັນວາ', assessmentType: 'monthly', semester: 1, score: 7.5, maxScore: 10 },
];

export const MOCK_SEMESTER_SUMMARIES: SemesterSummary[] = [
  {
    id: 'sem-2-TMX01-prev',
    studentId: 'TMX01',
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

// ============================================================================
// D14: Conduct / Personal Scores (ຂໍ້ມູນຄະແນນຄຸນສົມບັດ — CON01..CON05)
// ============================================================================
export const MOCK_CONDUCT_LOGS: ConductLog[] = [
  {
    id: 'CON01',
    studentId: 'TMX01',
    date: '2026-12-05',
    pointsChange: 5,
    reason: 'ຊ່ວຍອະນາໄມຫ້ອງຮຽນ ແລະ ຈັດກິດຈະກຳວັນຊາດ',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    category: 'positive',
  },
  {
    id: 'CON02',
    studentId: 'TMX01',
    date: '2026-11-28',
    pointsChange: -2,
    reason: 'ມາໂຮງຮຽນຊ້າເກີນເວລາເຂົ້າແຖວ',
    recordedBy: 'ອຈ. ແກ້ວຕາ ສີຫາລາດ',
    category: 'negative',
  },
  {
    id: 'CON03',
    studentId: 'TMX01',
    date: '2026-11-18',
    pointsChange: -5,
    reason: 'ຂາດຮຽນວິຊາເຄມີສາດໂດຍບໍ່ມີເຫດຜົນ',
    recordedBy: 'ອຈ. ສົມພອນ ວົງສາ',
    category: 'negative',
  },
  {
    id: 'CON04',
    studentId: 'TMX01',
    date: '2026-10-20',
    pointsChange: 2,
    reason: 'ເປັນຕົວແທນຫ້ອງແຂ່ງຂັນຖາມ-ຕອບວິທະຍາສາດ',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    category: 'positive',
  },
  {
    id: 'CON05',
    studentId: 'TMX05',
    date: '2026-12-03',
    pointsChange: -10,
    reason: 'ໃຊ້ໂທລະສັບໃນເວລາຮຽນຫຼາຍຄັ້ງ',
    recordedBy: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    category: 'negative',
  },
];

// ============================================================================
// D15: Leave Requests (ຂໍ້ມູນຄຳຮ້ອງຂໍລາພັກ — LV01..LV04)
// ============================================================================
export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'LV01',
    studentId: 'TMX01',
    studentName: 'ທ້າວ ສົມຊາຍ ພົມມະວົງ',
    classId: 'CLS01',
    className: 'ມ.5/1',
    startDate: '2026-12-16',
    endDate: '2026-12-16',
    reason: 'ໄປກວດສຸຂະພາບປະຈຳປີຢູ່ໂຮງໝໍມະໂຫສົດ',
    status: 'pending',
    submittedAt: '2026-12-14 07:05',
  },
  {
    id: 'LV02',
    studentId: 'TMX01',
    studentName: 'ທ້າວ ສົມຊາຍ ພົມມະວົງ',
    classId: 'CLS01',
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
    id: 'LV03',
    studentId: 'TMX03',
    studentName: 'ທ້າວ ພູທອນ ແສງດາລາ',
    classId: 'CLS01',
    className: 'ມ.5/1',
    startDate: '2026-12-15',
    endDate: '2026-12-16',
    reason: 'ຕິດທຸລະຄອບຄົວຢູ່ຕ່າງແຂວງ',
    status: 'pending',
    submittedAt: '2026-12-13 16:40',
  },
  {
    id: 'LV04',
    studentId: 'TMX06',
    studentName: 'ນາງ ດາລາວັນ ຄຳພູມີ',
    classId: 'CLS01',
    className: 'ມ.5/1',
    startDate: '2026-12-17',
    endDate: '2026-12-17',
    reason: 'ຂໍລາພັກເຂົ້າຮ່ວມງານບຸນຄອບຄົວ',
    status: 'pending',
    submittedAt: '2026-12-14 06:50',
  },
];

// ============================================================================
// D16: Notifications (ຂໍ້ມູນການແຈ້ງເຕືອນ — NTF01..NTF04)
// ============================================================================
export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'NTF01',
    title: 'ແຈ້ງກຳນົດການສອບເສັງພາກຮຽນ I',
    message:
      'ການສອບເສັງພາກຮຽນ I ຂອງ ມ.ສ ຕານມີໄຊ ຈະເລີ່ມແຕ່ວັນທີ 21 ຫາ 25 ທັນວາ 2026. ຂໍໃຫ້ນັກຮຽນທຸກຄົນກະກຽມທົບທວນບົດຮຽນ.',
    type: 'exam',
    senderName: 'ພະແນກວິຊາການ',
    senderRole: 'admin',
    targetType: 'all',
    createdAt: '2026-12-14 07:30',
    isRead: false,
    readBy: [],
  },
  {
    id: 'NTF02',
    title: 'ວຽກບ້ານວິຊາຄະນິດສາດ ບົດທີ 5',
    message:
      'ຂໍໃຫ້ນັກຮຽນຫ້ອງ ມ.5/1 ແກ້ບົດເຝິກຫັດ ຂໍ້ 1-5 ໜ້າ 78 ສົ່ງໃນວັນພຸດ ວັນທີ 16 ທັນວາ.',
    type: 'homework',
    senderName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    senderRole: 'teacher',
    targetType: 'class',
    targetId: 'CLS01',
    createdAt: '2026-12-13 15:30',
    isRead: false,
    readBy: [],
  },
  {
    id: 'NTF03',
    title: 'ບວກຄະແນນຄຸນສົມບັດ +5 ຄະແນນ',
    message: 'ຊົມເຊີຍ ທ້າວ ສົມຊາຍ ທີ່ຊ່ວຍອະນາໄມຫ້ອງຮຽນ ແລະ ຈັດກິດຈະກຳວັນຊາດ.',
    type: 'conduct',
    senderName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    senderRole: 'teacher',
    targetType: 'student',
    targetId: 'TMX01',
    createdAt: '2026-12-05 16:15',
    isRead: true,
    readBy: ['TMX01'],
  },
  {
    id: 'NTF04',
    title: 'ຄຳຂໍລາພັກໄດ້ຮັບການອະນຸມັດ',
    message:
      'ຄຳຂໍລາພັກວັນທີ 08/12/2026 ຂອງ ທ້າວ ສົມຊາຍ ໄດ້ຮັບການອະນຸມັດຈາກຄູປະຈຳຫ້ອງແລ້ວ.',
    type: 'leave',
    senderName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    senderRole: 'teacher',
    targetType: 'student',
    targetId: 'TMX01',
    createdAt: '2026-12-07 20:00',
    isRead: true,
    readBy: ['TMX01'],
  },
];

// ============================================================================
// D17: System Users (ຂໍ້ມູນຜູ້ໃຊ້ລະບົບ — TMX / TCH / AC)
// ============================================================================
export const MOCK_ACADEMIC_STAFF: AcademicStaff[] = [
  {
    id: 'AC01',
    staffCode: 'AC01',
    password: '123456',
    fullName: 'ອຈ. ວິໄລພອນ ແກ້ວມະນີ',
    position: 'ຫົວໜ້າພະແນກວິຊາການ',
    phone: '020 5510 1101',
    email: 'vilaiphone.k@tanmixay.edu.la',
    avatarInitials: 'ວພ',
  },
  {
    id: 'AC02',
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
 * Featured Demo Accounts displayed as quick-fill reference on Unified Login Screen
 */
export const MOCK_AUTH_ACCOUNTS: AuthAccount[] = [
  {
    id: 'USR-TMX01',
    role: 'student',
    identifier: 'TMX01',
    password: '123456',
    displayName: 'ທ້າວ ສົມຊາຍ ພົມມະວົງ',
    subtitle: 'ນັກຮຽນ ຫ້ອງ ມ.5/1 (ຜູ້ປົກຄອງ: ທ່ານ ຄຳພັນ)',
    linkedEntityId: 'TMX01',
    isActive: true,
  },
  {
    id: 'USR-TMX02',
    role: 'student',
    identifier: 'TMX02',
    password: '123456',
    displayName: 'ນາງ ມະນີວັນ ສີສຸວົງ',
    subtitle: 'ນັກຮຽນ ຫ້ອງ ມ.5/1 (ຜູ້ປົກຄອງ: ທ່ານ ນາງ ບົວຄຳ)',
    linkedEntityId: 'TMX02',
    isActive: true,
  },
  {
    id: 'USR-TCH01',
    role: 'teacher',
    identifier: 'TCH01',
    password: '123456',
    displayName: 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
    subtitle: 'ຫົວໜ້າຈຸງານຄະນິດສາດ • ຄູປະຈຳຫ້ອງ ມ.5/1',
    linkedEntityId: 'TCH01',
    isActive: true,
  },
  {
    id: 'USR-TCH02',
    role: 'teacher',
    identifier: 'TCH02',
    password: '123456',
    displayName: 'ອຈ. ຈັນສະໝອນ ພັນທະວົງ',
    subtitle: 'ຄູສອນປະຈຳວິຊາ • ຄູປະຈຳຫ້ອງ ມ.5/2',
    linkedEntityId: 'TCH02',
    isActive: true,
  },
  {
    id: 'USR-AC01',
    role: 'admin',
    identifier: 'AC01',
    password: '123456',
    displayName: 'ອຈ. ວິໄລພອນ ແກ້ວມະນີ',
    subtitle: 'ຫົວໜ້າພະແນກວິຊາການ',
    linkedEntityId: 'AC01',
    isActive: true,
  },
  {
    id: 'USR-AC02',
    role: 'admin',
    identifier: 'AC02',
    password: '123456',
    displayName: 'ອຈ. ສຸລິຍາ ພົມມະຈັນ',
    subtitle: 'ຮອງຫົວໜ້າພະແນກວິຊາການ • ທະບຽນ-ວັດຜົນ',
    linkedEntityId: 'AC02',
    isActive: true,
  },
];

export const MOCK_SYSTEM_USERS: SystemUser[] = [
  ...MOCK_STUDENTS.map((stu) => ({
    id: `USR-${stu.studentCode}`,
    role: 'student' as const,
    identifier: stu.studentCode,
    password: stu.password ?? '123456',
    displayName: stu.fullName,
    subtitle: `ນັກຮຽນ ຫ້ອງ ${stu.className} (ຜູ້ປົກຄອງ: ${stu.parentName})`,
    linkedEntityId: stu.id,
    isActive: stu.status === 'active',
  })),
  ...MOCK_TEACHERS.map((tch) => {
    const cls = MOCK_CLASSES.find((c) => c.id === tch.homeroomClassId);
    return {
      id: `USR-${tch.teacherCode}`,
      role: 'teacher' as const,
      identifier: tch.teacherCode,
      password: tch.password ?? '123456',
      displayName: tch.fullName,
      subtitle: cls
        ? `${tch.position} • ຄູປະຈຳຫ້ອງ ${cls.name} • ${tch.department}`
        : `${tch.position} • ພາກວິຊາ ${tch.department}`,
      linkedEntityId: tch.id,
      isActive: true,
    };
  }),
  ...MOCK_ACADEMIC_STAFF.map((staff) => ({
    id: `USR-${staff.staffCode}`,
    role: 'admin' as const,
    identifier: staff.staffCode,
    password: staff.password ?? '123456',
    displayName: staff.fullName,
    subtitle: staff.position,
    linkedEntityId: staff.id,
    isActive: true,
  })),
];

export function createInitialSeedData(): PersistedSchoolData {
  return {
    version: CURRENT_SCHEMA_VERSION,
    students: MOCK_STUDENTS, // D1
    teachers: MOCK_TEACHERS, // D2
    subjects: MOCK_SUBJECTS, // D3
    academicYears: MOCK_ACADEMIC_YEARS, // D4
    gradeLevels: MOCK_GRADE_LEVELS, // D5
    classes: MOCK_CLASSES, // D6
    homeroomAssignments: MOCK_HOMEROOM_ASSIGNMENTS, // D7
    teachingAssignments: MOCK_TEACHING_ASSIGNMENTS, // D8
    timetable: MOCK_TIMETABLE, // D9
    registrations: MOCK_REGISTRATIONS, // D10
    studentStatusRecords: MOCK_STUDENT_STATUS_RECORDS, // D11
    attendance: MOCK_ATTENDANCE, // D12
    scores: MOCK_SCORES, // D13
    conductLogs: MOCK_CONDUCT_LOGS, // D14
    leaveRequests: MOCK_LEAVE_REQUESTS, // D15
    notifications: MOCK_NOTIFICATIONS, // D16
    systemUsers: MOCK_SYSTEM_USERS, // D17
    academicStaff: MOCK_ACADEMIC_STAFF,
  };
}
