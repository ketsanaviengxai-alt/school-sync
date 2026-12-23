import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, Edit3, MapPin, Plus, Search, Trash2, X } from 'lucide-react-native';
import { Badge, Button, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { DAY_LABELS } from '../../src/data/mockData';
import { formatLaoAddress } from '../../src/services/schoolCalculations';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';
import { DayOfWeek } from '../../src/types';
import { showAlert, showConfirm } from '../../src/utils/alerts';
import {
  generateNextSequentialCode,
  generateSequentialId,
  isValidRoleCode,
  normalizeLoginId,
} from '../../src/utils/idHelpers';

type EntityTab =
  | 'students' // D1
  | 'teachers' // D2
  | 'subjects' // D3
  | 'academicYears' // D4
  | 'gradeLevels' // D5
  | 'classes' // D6
  | 'homerooms' // D7
  | 'teachingAssignments' // D8
  | 'timetable' // D9
  | 'systemUsers'; // D17

const ENTITY_TABS: { key: EntityTab; label: string }[] = [
  { key: 'students', label: 'ນັກຮຽນ' },
  { key: 'teachers', label: 'ຄູ-ອາຈານ' },
  { key: 'subjects', label: 'ວິຊາຮຽນ' },
  { key: 'academicYears', label: 'ສົກຮຽນ' },
  { key: 'gradeLevels', label: 'ຊັ້ນຮຽນ' },
  { key: 'classes', label: 'ຫ້ອງຮຽນ' },
  { key: 'homerooms', label: 'ຄູປະຈຳຫ້ອງ' },
  { key: 'teachingAssignments', label: 'ແບ່ງງານສອນ' },
  { key: 'timetable', label: 'ຕາຕະລາງ' },
  { key: 'systemUsers', label: 'ຜູ້ໃຊ້ລະບົບ' },
];

const DAYS: DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri'];

export default function AdminMasterDataScreen() {
  const {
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
    systemUsers,
    academicStaff,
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
    addAcademicStaff,
    updateAcademicStaff,
    deleteAcademicStaff,
    logout,
  } = useApp();

  const [activeTab, setActiveTab] = useState<EntityTab>('students');
  const [search, setSearch] = useState('');

  // Shared modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form fields
  const [field1, setField1] = useState('');
  const [field2, setField2] = useState('');
  const [field3, setField3] = useState('');
  const [field4, setField4] = useState('');
  const [teacherPosition, setTeacherPosition] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [province, setProvince] = useState('');

  // Relational pickers
  const [pickedClassId, setPickedClassId] = useState(classes[0]?.id ?? 'CLS01');
  const [pickedTeacherId, setPickedTeacherId] = useState(teachers[0]?.id ?? 'TCH01');
  const [pickedSubjectId, setPickedSubjectId] = useState(subjects[0]?.id ?? 'SUB01');
  const [pickedGradeLevel, setPickedGradeLevel] = useState<number>(
    gradeLevels[4]?.level ?? 5
  );
  const [pickedDay, setPickedDay] = useState<DayOfWeek>('mon');

  const q = search.trim().toLowerCase();

  const filteredStudents = useMemo(
    () =>
      students.filter(
        (s) =>
          !q ||
          s.fullName.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          s.className.toLowerCase().includes(q) ||
          s.village?.toLowerCase().includes(q) ||
          s.district?.toLowerCase().includes(q) ||
          s.province?.toLowerCase().includes(q)
      ),
    [students, q]
  );

  const filteredTeachers = useMemo(
    () =>
      teachers.filter(
        (t) =>
          !q ||
          t.fullName.toLowerCase().includes(q) ||
          t.teacherCode.toLowerCase().includes(q) ||
          t.department.toLowerCase().includes(q) ||
          t.position?.toLowerCase().includes(q) ||
          t.village?.toLowerCase().includes(q) ||
          t.district?.toLowerCase().includes(q) ||
          t.province?.toLowerCase().includes(q)
      ),
    [teachers, q]
  );

  const filteredSubjects = useMemo(
    () =>
      subjects.filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q)
      ),
    [subjects, q]
  );

  const filteredYears = useMemo(
    () =>
      academicYears.filter(
        (y) => !q || y.name.toLowerCase().includes(q) || y.id.toLowerCase().includes(q)
      ),
    [academicYears, q]
  );

  const filteredGrades = useMemo(
    () =>
      gradeLevels.filter(
        (g) =>
          !q ||
          g.name.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          g.id.toLowerCase().includes(q)
      ),
    [gradeLevels, q]
  );

  const filteredClasses = useMemo(
    () =>
      classes.filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.roomNumber.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q)
      ),
    [classes, q]
  );

  const filteredHomerooms = useMemo(
    () =>
      homeroomAssignments.filter(
        (h) =>
          !q ||
          h.className.toLowerCase().includes(q) ||
          h.teacherName.toLowerCase().includes(q) ||
          h.id.toLowerCase().includes(q)
      ),
    [homeroomAssignments, q]
  );

  const filteredTeachingAssignments = useMemo(
    () =>
      teachingAssignments.filter(
        (ta) =>
          !q ||
          ta.teacherName.toLowerCase().includes(q) ||
          ta.subjectName.toLowerCase().includes(q) ||
          ta.className.toLowerCase().includes(q) ||
          ta.id.toLowerCase().includes(q)
      ),
    [teachingAssignments, q]
  );

  const filteredTimetable = useMemo(
    () =>
      timetable.filter(
        (t) =>
          !q ||
          t.subjectName.toLowerCase().includes(q) ||
          t.className.toLowerCase().includes(q) ||
          t.teacherName.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q)
      ),
    [timetable, q]
  );

  const filteredSystemUsers = useMemo(
    () =>
      systemUsers.filter(
        (u) =>
          !q ||
          u.identifier.toLowerCase().includes(q) ||
          u.displayName.toLowerCase().includes(q) ||
          u.subtitle.toLowerCase().includes(q)
      ),
    [systemUsers, q]
  );

  const nextSuggestedStudentCode = generateNextSequentialCode(
    'student',
    students.map((s) => s.studentCode)
  );
  const nextSuggestedTeacherCode = generateNextSequentialCode(
    'teacher',
    teachers.map((t) => t.teacherCode)
  );
  const nextSuggestedSubjectCode = generateSequentialId(
    'SUB',
    subjects.map((s) => s.code)
  );
  const nextSuggestedStaffCode = generateNextSequentialCode(
    'admin',
    academicStaff.map((a) => a.staffCode)
  );

  const openAddModal = () => {
    setEditingId(null);
    setField1('');
    setField2('');
    setField3('');
    setField4('');
    setTeacherPosition('');
    setVillage('');
    setDistrict('');
    setProvince('');
    setPickedClassId(classes[0]?.id ?? 'CLS01');
    setPickedTeacherId(teachers[0]?.id ?? 'TCH01');
    setPickedSubjectId(subjects[0]?.id ?? 'SUB01');
    setPickedGradeLevel(gradeLevels[4]?.level ?? 5);
    setPickedDay('mon');
    setModalOpen(true);
  };

  const openEditModal = (
    id: string,
    f1: string,
    f2: string,
    f3 = '',
    f4 = '',
    rel?: {
      classId?: string;
      teacherId?: string;
      gradeLevel?: number;
      position?: string;
      village?: string;
      district?: string;
      province?: string;
    }
  ) => {
    setEditingId(id);
    setField1(f1);
    setField2(f2);
    setField3(f3);
    setField4(f4);
    setTeacherPosition(rel?.position ?? '');
    setVillage(rel?.village ?? '');
    setDistrict(rel?.district ?? '');
    setProvince(rel?.province ?? '');
    if (rel?.classId) setPickedClassId(rel.classId);
    if (rel?.teacherId) setPickedTeacherId(rel.teacherId);
    if (rel?.gradeLevel) setPickedGradeLevel(rel.gradeLevel);
    setModalOpen(true);
  };

  const confirmDelete = (label: string, onConfirm: () => void) => {
    showConfirm(
      'ຢືນຢັນການລຶບ',
      `ທ່ານຕ້ອງການລຶບ "${label}" ແທ້ບໍ່?`,
      onConfirm,
      'ລຶບ',
      true
    );
  };

  const requiresField1 =
    activeTab !== 'timetable' &&
    activeTab !== 'homerooms' &&
    activeTab !== 'teachingAssignments';

  const handleSave = () => {
    if (requiresField1 && !field1.trim()) {
      showAlert('ຂໍ້ມູນບໍ່ຄົບຖ້ວນ', 'ກະລຸນາປ້ອນຂໍ້ມູນຫຼັກໃຫ້ຄົບ.');
      return;
    }

    if (activeTab === 'students') {
      const targetClass = classes.find((c) => c.id === pickedClassId) ?? classes[0];
      if (editingId) {
        const existing = students.find((s) => s.id === editingId);
        if (existing) {
          const codeToUse = field2.trim()
            ? normalizeLoginId(field2)
            : normalizeLoginId(existing.studentCode);
          if (!isValidRoleCode('student', codeToUse)) {
            showAlert(
              'ລະຫັດນັກຮຽນບໍ່ຖືກຕ້ອງ',
              'ລະຫັດນັກຮຽນຕ້ອງຂຶ້ນຕົ້ນດ້ວຍ TMX ຕາມດ້ວຍຕົວເລກລຳດັບ ເຊັ່ນ: TMX01'
            );
            return;
          }
          const duplicate = students.some(
            (s) => s.id !== editingId && normalizeLoginId(s.studentCode) === codeToUse
          );
          if (duplicate) {
            showAlert('ລະຫັດຊ້ຳກັນ', `ລະຫັດນັກຮຽນ "${codeToUse}" ມີຢູ່ໃນລະບົບແລ້ວ.`);
            return;
          }
          const nextVillage = village.trim() || existing.village || 'ຕານມີໄຊ';
          const nextDistrict = district.trim() || existing.district || 'ໄຊທານີ';
          const nextProvince =
            province.trim() || existing.province || 'ນະຄອນຫຼວງວຽງຈັນ';
          updateStudent({
            ...existing,
            fullName: field1.trim(),
            studentCode: codeToUse,
            parentName: field3.trim() || existing.parentName,
            parentPhone: field4.trim() || existing.parentPhone,
            village: nextVillage,
            district: nextDistrict,
            province: nextProvince,
            address: formatLaoAddress(nextVillage, nextDistrict, nextProvince),
            classId: targetClass?.id ?? existing.classId,
            className: targetClass?.name ?? existing.className,
            gradeLevel: targetClass?.gradeLevel ?? existing.gradeLevel,
          });
        }
      } else {
        const codeToUse = field2.trim()
          ? normalizeLoginId(field2)
          : nextSuggestedStudentCode;
        if (!isValidRoleCode('student', codeToUse)) {
          showAlert(
            'ລະຫັດນັກຮຽນບໍ່ຖືກຕ້ອງ',
            `ລະຫັດນັກຮຽນຕ້ອງຂຶ້ນຕົ້ນດ້ວຍ TMX ຕາມດ້ວຍຕົວເລກລຳດັບ ເຊັ່ນ: ${nextSuggestedStudentCode}`
          );
          return;
        }
        const duplicate = students.some(
          (s) => normalizeLoginId(s.studentCode) === codeToUse
        );
        if (duplicate) {
          showAlert('ລະຫັດຊ້ຳກັນ', `ລະຫັດນັກຮຽນ "${codeToUse}" ມີຢູ່ໃນລະບົບແລ້ວ.`);
          return;
        }
        const nextVillage = village.trim() || 'ຕານມີໄຊ';
        const nextDistrict = district.trim() || 'ໄຊທານີ';
        const nextProvince = province.trim() || 'ນະຄອນຫຼວງວຽງຈັນ';
        addStudent({
          studentCode: codeToUse,
          password: '123456',
          fullName: field1.trim(),
          gender: 'male',
          dateOfBirth: '2011-01-01',
          classId: targetClass?.id ?? 'CLS01',
          className: targetClass?.name ?? 'ມ.5/1',
          gradeLevel: targetClass?.gradeLevel ?? 5,
          status: 'active',
          gpa: 7.5,
          conductScore: 100,
          classRank: students.length + 1,
          totalInClass: 32,
          parentName: field3.trim() || 'ຜູ້ປົກຄອງນັກຮຽນ',
          parentPhone: field4.trim() || '020 5500 0000',
          village: nextVillage,
          district: nextDistrict,
          province: nextProvince,
          address: formatLaoAddress(nextVillage, nextDistrict, nextProvince),
          avatarInitials: field1.trim().slice(0, 2),
        });
      }
    } else if (activeTab === 'teachers') {
      if (editingId) {
        const existing = teachers.find((t) => t.id === editingId);
        if (existing) {
          const codeToUse = field2.trim()
            ? normalizeLoginId(field2)
            : normalizeLoginId(existing.teacherCode);
          if (!isValidRoleCode('teacher', codeToUse)) {
            showAlert(
              'ລະຫັດຄູ-ອາຈານບໍ່ຖືກຕ້ອງ',
              'ລະຫັດຄູ-ອາຈານຕ້ອງຂຶ້ນຕົ້ນດ້ວຍ TCH ຕາມດ້ວຍຕົວເລກລຳດັບ ເຊັ່ນ: TCH01'
            );
            return;
          }
          const duplicate = teachers.some(
            (t) => t.id !== editingId && normalizeLoginId(t.teacherCode) === codeToUse
          );
          if (duplicate) {
            showAlert('ລະຫັດຊ້ຳກັນ', `ລະຫັດຄູ-ອາຈານ "${codeToUse}" ມີຢູ່ໃນລະບົບແລ້ວ.`);
            return;
          }
          const nextVillage = village.trim() || existing.village || 'ຕານມີໄຊ';
          const nextDistrict = district.trim() || existing.district || 'ໄຊທານີ';
          const nextProvince =
            province.trim() || existing.province || 'ນະຄອນຫຼວງວຽງຈັນ';
          updateTeacher({
            ...existing,
            fullName: field1.trim(),
            teacherCode: codeToUse,
            position: teacherPosition.trim() || existing.position || 'ຄູສອນປະຈຳວິຊາ',
            department: field3.trim() || existing.department,
            phone: field4.trim() || existing.phone,
            village: nextVillage,
            district: nextDistrict,
            province: nextProvince,
            address: formatLaoAddress(nextVillage, nextDistrict, nextProvince),
          });
        }
      } else {
        const codeToUse = field2.trim()
          ? normalizeLoginId(field2)
          : nextSuggestedTeacherCode;
        if (!isValidRoleCode('teacher', codeToUse)) {
          showAlert(
            'ລະຫັດຄູ-ອາຈານບໍ່ຖືກຕ້ອງ',
            `ລະຫັດຄູ-ອາຈານຕ້ອງຂຶ້ນຕົ້ນດ້ວຍ TCH ຕາມດ້ວຍຕົວເລກລຳດັບ ເຊັ່ນ: ${nextSuggestedTeacherCode}`
          );
          return;
        }
        const duplicate = teachers.some(
          (t) => normalizeLoginId(t.teacherCode) === codeToUse
        );
        if (duplicate) {
          showAlert('ລະຫັດຊ້ຳກັນ', `ລະຫັດຄູ-ອາຈານ "${codeToUse}" ມີຢູ່ໃນລະບົບແລ້ວ.`);
          return;
        }
        const nextVillage = village.trim() || 'ຕານມີໄຊ';
        const nextDistrict = district.trim() || 'ໄຊທານີ';
        const nextProvince = province.trim() || 'ນະຄອນຫຼວງວຽງຈັນ';
        addTeacher({
          teacherCode: codeToUse,
          password: '123456',
          fullName: field1.trim(),
          gender: 'female',
          position: teacherPosition.trim() || 'ຄູສອນປະຈຳວິຊາ',
          department: field3.trim() || 'ວິຊາທົ່ວໄປ',
          phone: field4.trim() || '020 5510 0000',
          email: `${codeToUse.toLowerCase()}@tanmixay.edu.la`,
          village: nextVillage,
          district: nextDistrict,
          province: nextProvince,
          address: formatLaoAddress(nextVillage, nextDistrict, nextProvince),
          subjectIds: [],
          avatarInitials: field1.trim().slice(0, 2),
        });
      }
    } else if (activeTab === 'subjects') {
      const credits = parseInt(field3, 10) || 3;
      if (editingId) {
        const existing = subjects.find((s) => s.id === editingId);
        if (existing) {
          updateSubject({
            ...existing,
            name: field1.trim(),
            code: field2.trim() ? normalizeLoginId(field2) : existing.code,
            credits,
            department: field4.trim() || existing.department,
            teacherId: pickedTeacherId,
          });
        }
      } else {
        addSubject({
          name: field1.trim(),
          code: field2.trim() ? normalizeLoginId(field2) : nextSuggestedSubjectCode,
          credits,
          department: field4.trim() || 'ວິຊາທົ່ວໄປ',
          teacherId: pickedTeacherId,
        });
      }
    } else if (activeTab === 'academicYears') {
      addAcademicYear({
        name: field1.trim(),
        startDate: field2.trim() || '2027-09-01',
        endDate: field3.trim() || '2028-05-31',
        currentSemester: 1,
        isActive: false,
      });
    } else if (activeTab === 'gradeLevels') {
      const lvl = Math.max(1, Math.min(7, parseInt(field2, 10) || 1));
      if (editingId) {
        const existing = gradeLevels.find((g) => g.id === editingId);
        if (existing) {
          updateGradeLevel({
            ...existing,
            name: field1.trim(),
            level: lvl,
            description: field3.trim() || existing.description,
          });
        }
      } else {
        addGradeLevel({
          name: field1.trim(),
          level: lvl,
          description: field3.trim() || `ຊັ້ນມັດທະຍົມສຶກສາປີທີ ${lvl}`,
        });
      }
    } else if (activeTab === 'classes') {
      if (editingId) {
        const existing = classes.find((c) => c.id === editingId);
        if (existing) {
          updateClass({
            ...existing,
            name: field1.trim(),
            roomNumber: field2.trim() || existing.roomNumber,
            gradeLevel: pickedGradeLevel,
            homeroomTeacherId: pickedTeacherId,
          });
        }
      } else {
        addClass({
          name: field1.trim(),
          roomNumber: field2.trim() || 'ຫ້ອງ 101',
          gradeLevel: pickedGradeLevel,
          academicYear: activeAcademicYear.name,
          homeroomTeacherId: pickedTeacherId,
          studentCount: 0,
        });
      }
    } else if (activeTab === 'homerooms') {
      assignHomeroomTeacher({
        classId: pickedClassId,
        teacherId: pickedTeacherId,
      });
    } else if (activeTab === 'teachingAssignments') {
      const weeklyHours = Math.max(1, Math.min(20, parseInt(field1, 10) || 3));
      addTeachingAssignment({
        teacherId: pickedTeacherId,
        subjectId: pickedSubjectId,
        classId: pickedClassId,
        weeklyHours,
      });
    } else if (activeTab === 'timetable') {
      const targetClass = classes.find((c) => c.id === pickedClassId) ?? classes[0];
      const targetSub = subjects.find((s) => s.id === pickedSubjectId) ?? subjects[0];
      const targetTeacher = teachers.find((t) => t.id === pickedTeacherId) ?? teachers[0];
      const periodNum = Math.max(1, Math.min(6, parseInt(field1, 10) || 5));

      addTimetableSlot({
        classId: targetClass?.id ?? 'CLS01',
        className: targetClass?.name ?? 'ມ.5/1',
        day: pickedDay,
        period: periodNum,
        timeRange: field2.trim() || '14:30 - 15:20',
        subjectId: targetSub?.id ?? 'SUB01',
        subjectName: targetSub?.name ?? 'ຄະນິດສາດ',
        teacherId: targetTeacher?.id ?? 'TCH01',
        teacherName: targetTeacher?.fullName ?? 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
        room: field4.trim() || targetClass?.roomNumber.replace('ຫ້ອງ ', '') || '201',
      });
    } else if (activeTab === 'systemUsers') {
      if (editingId) {
        const existing = academicStaff.find((a) => a.id === editingId);
        if (existing) {
          const codeToUse = field2.trim()
            ? normalizeLoginId(field2)
            : normalizeLoginId(existing.staffCode);
          if (!isValidRoleCode('admin', codeToUse)) {
            showAlert(
              'ລະຫັດວິຊາການບໍ່ຖືກຕ້ອງ',
              'ລະຫັດວິຊາການຕ້ອງຂຶ້ນຕົ້ນດ້ວຍ AC ຕາມດ້ວຍຕົວເລກລຳດັບ ເຊັ່ນ: AC01'
            );
            return;
          }
          updateAcademicStaff({
            ...existing,
            fullName: field1.trim(),
            staffCode: codeToUse,
            position: field3.trim() || existing.position,
            phone: field4.trim() || existing.phone,
          });
        }
      } else {
        const codeToUse = field2.trim()
          ? normalizeLoginId(field2)
          : nextSuggestedStaffCode;
        if (!isValidRoleCode('admin', codeToUse)) {
          showAlert(
            'ລະຫັດວິຊາການບໍ່ຖືກຕ້ອງ',
            `ລະຫັດວິຊາການຕ້ອງຂຶ້ນຕົ້ນດ້ວຍ AC ຕາມດ້ວຍຕົວເລກລຳດັບ ເຊັ່ນ: ${nextSuggestedStaffCode}`
          );
          return;
        }
        const duplicate = academicStaff.some(
          (a) => normalizeLoginId(a.staffCode) === codeToUse
        );
        if (duplicate) {
          showAlert('ລະຫັດຊ້ຳກັນ', `ລະຫັດວິຊາການ "${codeToUse}" ມີຢູ່ໃນລະບົບແລ້ວ.`);
          return;
        }
        addAcademicStaff({
          staffCode: codeToUse,
          password: '123456',
          fullName: field1.trim(),
          position: field3.trim() || 'ພະນັກງານວິຊາການ',
          phone: field4.trim() || '020 5510 0000',
          email: `${codeToUse.toLowerCase()}@tanmixay.edu.la`,
          avatarInitials: field1.trim().slice(0, 2),
        });
      }
    }

    setModalOpen(false);
  };

  const formMeta: Record<
    EntityTab,
    { title: string; f1: string; f2: string; f3: string; f4: string }
  > = {
    students: {
      title: editingId ? 'ແກ້ໄຂຂໍ້ມູນນັກຮຽນ' : 'ເພີ່ມນັກຮຽນໃໝ່',
      f1: 'ຊື່ ແລະ ນາມສະກຸນ',
      f2: `ລະຫັດນັກຮຽນ (ເຊັ່ນ: ${nextSuggestedStudentCode})`,
      f3: 'ຊື່ຜູ້ປົກຄອງ',
      f4: 'ເບີໂທຜູ້ປົກຄອງ',
    },
    teachers: {
      title: editingId ? 'ແກ້ໄຂຂໍ້ມູນຄູ-ອາຈານ' : 'ເພີ່ມຄູ-ອາຈານໃໝ່',
      f1: 'ຊື່ ແລະ ນາມສະກຸນ',
      f2: `ລະຫັດຄູ-ອາຈານ (ເຊັ່ນ: ${nextSuggestedTeacherCode})`,
      f3: 'ພາກວິຊາ',
      f4: 'ເບີໂທລະສັບ',
    },
    subjects: {
      title: editingId ? 'ແກ້ໄຂວິຊາຮຽນ' : 'ເພີ່ມວິຊາຮຽນໃໝ່',
      f1: 'ຊື່ວິຊາ',
      f2: `ລະຫັດວິຊາ (ເຊັ່ນ: ${nextSuggestedSubjectCode})`,
      f3: 'ຈຳນວນໜ່ວຍກິດ / ຊົ່ວໂມງ',
      f4: 'ພາກວິຊາ',
    },
    academicYears: {
      title: 'ເພີ່ມສົກຮຽນໃໝ່',
      f1: 'ຊື່ສົກຮຽນ (ເຊັ່ນ: 2027-2028)',
      f2: 'ວັນທີເປີດສົກຮຽນ (YYYY-MM-DD)',
      f3: 'ວັນທີປິດສົກຮຽນ (YYYY-MM-DD)',
      f4: '',
    },
    gradeLevels: {
      title: editingId ? 'ແກ້ໄຂຊັ້ນຮຽນ' : 'ເພີ່ມຊັ້ນຮຽນໃໝ່',
      f1: 'ຊື່ຊັ້ນຮຽນ (ເຊັ່ນ: ມ.5)',
      f2: 'ລະດັບຊັ້ນ (1 - 7)',
      f3: 'ຄຳອະທິບາຍຊັ້ນຮຽນ',
      f4: '',
    },
    classes: {
      title: editingId ? 'ແກ້ໄຂຫ້ອງຮຽນ' : 'ເພີ່ມຫ້ອງຮຽນໃໝ່',
      f1: 'ຊື່ຫ້ອງຮຽນ (ເຊັ່ນ: ມ.5/3)',
      f2: 'ເລກຫ້ອງຮຽນ (ເຊັ່ນ: ຫ້ອງ 203)',
      f3: '',
      f4: '',
    },
    homerooms: {
      title: 'ແຕ່ງຕັ້ງຄູປະຈຳຫ້ອງ',
      f1: '',
      f2: '',
      f3: '',
      f4: '',
    },
    teachingAssignments: {
      title: 'ເພີ່ມການແບ່ງງານສອນ',
      f1: 'ຈຳນວນຊົ່ວໂມງ/ອາທິດ (ເຊັ່ນ: 3)',
      f2: '',
      f3: '',
      f4: '',
    },
    timetable: {
      title: 'ເພີ່ມຊົ່ວໂມງໃນຕາຕະລາງຮຽນ',
      f1: 'ຊົ່ວໂມງທີ (1 - 6)',
      f2: 'ເວລາ (ເຊັ່ນ: 14:30 - 15:20)',
      f3: '',
      f4: 'ເລກຫ້ອງຮຽນ (ເຊັ່ນ: 201)',
    },
    systemUsers: {
      title: editingId ? 'ແກ້ໄຂບັນຊີວິຊາການ (AC)' : 'ເພີ່ມຜູ້ໃຊ້ວິຊາການ (AC)',
      f1: 'ຊື່ ແລະ ນາມສະກຸນ',
      f2: `ລະຫັດວິຊາການ (ເຊັ່ນ: ${nextSuggestedStaffCode})`,
      f3: 'ຕຳແໜ່ງ / ໜ້າທີ່ຮັບຜິດຊອບ',
      f4: 'ເບີໂທລະສັບ',
    },
  };

  const currentFormMeta = formMeta[activeTab];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ຈັດການຂໍ້ມູນຫຼັກ"
        subtitle={`ສົກຮຽນ ${activeAcademicYear.name} • ພາກຮຽນ ${
          activeAcademicYear.currentSemester === 1 ? 'I' : 'II'
        }`}
        accentColor={Colors.roles.admin.primary}
        onLogout={logout}
      />

      {/* Entity Tabs */}
      <View style={styles.tabsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabRow}
        >
          {ENTITY_TABS.map((t) => {
            const active = t.key === activeTab;
            return (
              <TouchableOpacity
                key={t.key}
                onPress={() => {
                  setActiveTab(t.key);
                  setSearch('');
                }}
                style={[styles.tabChip, active && styles.tabChipActive]}
              >
                <Text style={[styles.tabChipText, active && styles.tabChipTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.searchBarRow}>
          <View style={styles.searchBox}>
            <Search size={17} color={Colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="ຄົ້ນຫາຂໍ້ມູນ..."
              placeholderTextColor={Colors.textMuted}
            />
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={openAddModal}
            style={styles.addBtn}
          >
            <Plus size={18} color={Colors.textInverse} />
            <Text style={styles.addBtnText}>
              {activeTab === 'homerooms' ? 'ແຕ່ງຕັ້ງ' : 'ເພີ່ມໃໝ່'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* D1: STUDENTS */}
        {activeTab === 'students' && (
          <View style={styles.listGap}>
            {filteredStudents.length === 0 ? (
              <Card>
                <EmptyState title="ບໍ່ພົບຂໍ້ມູນນັກຮຽນ" />
              </Card>
            ) : (
              filteredStudents.map((stu) => (
                <Card key={stu.id} style={styles.itemCard}>
                  <View style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{stu.fullName}</Text>
                      <Text style={styles.itemSub}>
                        {stu.studentCode} • ຫ້ອງ {stu.className} • ຜູ້ປົກຄອງ: {stu.parentName}
                      </Text>
                      <View style={styles.addressMetaRow}>
                        <MapPin size={12} color={Colors.textMuted} />
                        <Text style={styles.addressMetaText} numberOfLines={1}>
                          {formatLaoAddress(stu.village, stu.district, stu.province, stu.address)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.iconActions}>
                      <TouchableOpacity
                        style={styles.editIconBtn}
                        onPress={() =>
                          openEditModal(
                            stu.id,
                            stu.fullName,
                            stu.studentCode,
                            stu.parentName,
                            stu.parentPhone,
                            {
                              classId: stu.classId,
                              village: stu.village,
                              district: stu.district,
                              province: stu.province,
                            }
                          )
                        }
                      >
                        <Edit3 size={15} color={Colors.roles.admin.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.deleteIconBtn}
                        onPress={() =>
                          confirmDelete(stu.fullName, () => deleteStudent(stu.id))
                        }
                      >
                        <Trash2 size={15} color={Colors.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </View>
        )}

        {/* D2: TEACHERS */}
        {activeTab === 'teachers' && (
          <View style={styles.listGap}>
            {filteredTeachers.length === 0 ? (
              <Card>
                <EmptyState title="ບໍ່ພົບຂໍ້ມູນຄູ-ອາຈານ" />
              </Card>
            ) : (
              filteredTeachers.map((tch) => (
                <Card key={tch.id} style={styles.itemCard}>
                  <View style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <Text style={styles.itemTitle}>{tch.fullName}</Text>
                        <Badge label={tch.position || 'ຄູສອນປະຈຳວິຊາ'} variant="secondary" />
                      </View>
                      <Text style={styles.itemSub}>
                        {tch.teacherCode} • ພາກວິຊາ {tch.department} • {tch.phone}
                      </Text>
                      <View style={styles.addressMetaRow}>
                        <MapPin size={12} color={Colors.textMuted} />
                        <Text style={styles.addressMetaText} numberOfLines={1}>
                          {formatLaoAddress(tch.village, tch.district, tch.province, tch.address)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.iconActions}>
                      <TouchableOpacity
                        style={styles.editIconBtn}
                        onPress={() =>
                          openEditModal(
                            tch.id,
                            tch.fullName,
                            tch.teacherCode,
                            tch.department,
                            tch.phone,
                            {
                              position: tch.position,
                              village: tch.village,
                              district: tch.district,
                              province: tch.province,
                            }
                          )
                        }
                      >
                        <Edit3 size={15} color={Colors.roles.admin.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.deleteIconBtn}
                        onPress={() =>
                          confirmDelete(tch.fullName, () => deleteTeacher(tch.id))
                        }
                      >
                        <Trash2 size={15} color={Colors.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </View>
        )}

        {/* D3: SUBJECTS */}
        {activeTab === 'subjects' && (
          <View style={styles.listGap}>
            {filteredSubjects.length === 0 ? (
              <Card>
                <EmptyState title="ບໍ່ພົບຂໍ້ມູນວິຊາຮຽນ" />
              </Card>
            ) : (
              filteredSubjects.map((sub) => {
                const primaryTch = teachers.find((t) => t.id === sub.teacherId);
                return (
                  <Card key={sub.id} style={styles.itemCard}>
                    <View style={styles.itemRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle}>{sub.name}</Text>
                        <Text style={styles.itemSub}>
                          {sub.code} • {sub.credits} ໜ່ວຍກິດ • {sub.department}
                          {primaryTch ? ` • ${primaryTch.fullName}` : ''}
                        </Text>
                      </View>
                      <View style={styles.iconActions}>
                        <TouchableOpacity
                          style={styles.editIconBtn}
                          onPress={() =>
                            openEditModal(
                              sub.id,
                              sub.name,
                              sub.code,
                              String(sub.credits),
                              sub.department,
                              { teacherId: sub.teacherId }
                            )
                          }
                        >
                          <Edit3 size={15} color={Colors.roles.admin.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.deleteIconBtn}
                          onPress={() =>
                            confirmDelete(sub.name, () => deleteSubject(sub.id))
                          }
                        >
                          <Trash2 size={15} color={Colors.danger} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Card>
                );
              })
            )}
          </View>
        )}

        {/* D4: ACADEMIC YEARS */}
        {activeTab === 'academicYears' && (
          <View style={styles.listGap}>
            {filteredYears.map((yr) => (
              <Card
                key={yr.id}
                style={[
                  styles.itemCard,
                  yr.isActive && {
                    borderColor: Colors.roles.admin.primary,
                    backgroundColor: '#FAF8FF',
                  },
                ]}
              >
                <View style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={styles.itemTitle}>
                        {yr.id} • ສົກຮຽນ {yr.name}
                      </Text>
                      <Badge
                        label={yr.isActive ? 'ກຳລັງໃຊ້ງານ' : 'ປິດສົກຮຽນແລ້ວ'}
                        variant={yr.isActive ? 'success' : 'neutral'}
                      />
                    </View>
                    <Text style={styles.itemSub}>
                      ພາກຮຽນປັດຈຸບັນ: {yr.currentSemester === 1 ? 'ພາກຮຽນ I' : 'ພາກຮຽນ II'} •{' '}
                      {yr.startDate} ຫາ {yr.endDate}
                    </Text>
                  </View>
                  {academicYears.length > 1 && !yr.isActive ? (
                    <TouchableOpacity
                      style={styles.deleteIconBtn}
                      onPress={() =>
                        confirmDelete(`ສົກຮຽນ ${yr.name}`, () => deleteAcademicYear(yr.id))
                      }
                    >
                      <Trash2 size={15} color={Colors.danger} />
                    </TouchableOpacity>
                  ) : null}
                </View>

                <View style={styles.yearActionRow}>
                  {!yr.isActive ? (
                    <TouchableOpacity
                      onPress={() => setActiveAcademicYear(yr.id)}
                      style={[styles.yearBtn, { backgroundColor: Colors.roles.admin.soft }]}
                    >
                      <CheckCircle2 size={14} color={Colors.roles.admin.primary} />
                      <Text style={[styles.yearBtnText, { color: Colors.roles.admin.primary }]}>
                        ຕັ້ງເປັນສົກຮຽນປັດຈຸບັນ
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                  <TouchableOpacity
                    onPress={() => toggleAcademicYearSemester(yr.id)}
                    style={[styles.yearBtn, { backgroundColor: Colors.surfaceSubtle }]}
                  >
                    <Text style={[styles.yearBtnText, { color: Colors.textPrimary }]}>
                      ສະຫຼັບເປັນພາກຮຽນ {yr.currentSemester === 1 ? 'II' : 'I'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* D5: GRADE LEVELS */}
        {activeTab === 'gradeLevels' && (
          <View style={styles.listGap}>
            {filteredGrades.length === 0 ? (
              <Card>
                <EmptyState title="ບໍ່ພົບຂໍ້ມູນຊັ້ນຮຽນ" />
              </Card>
            ) : (
              filteredGrades.map((gr) => {
                const classCount = classes.filter((c) => c.gradeLevel === gr.level).length;
                return (
                  <Card key={gr.id} style={styles.itemCard}>
                    <View style={styles.itemRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle}>
                          {gr.id} • ຊັ້ນ {gr.name}
                        </Text>
                        <Text style={styles.itemSub}>
                          {gr.description} • {classCount} ຫ້ອງຮຽນ
                        </Text>
                      </View>
                      <View style={styles.iconActions}>
                        <TouchableOpacity
                          style={styles.editIconBtn}
                          onPress={() =>
                            openEditModal(
                              gr.id,
                              gr.name,
                              String(gr.level),
                              gr.description
                            )
                          }
                        >
                          <Edit3 size={15} color={Colors.roles.admin.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.deleteIconBtn}
                          onPress={() =>
                            confirmDelete(`ຊັ້ນ ${gr.name}`, () => deleteGradeLevel(gr.id))
                          }
                        >
                          <Trash2 size={15} color={Colors.danger} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Card>
                );
              })
            )}
          </View>
        )}

        {/* D6: CLASSROOMS */}
        {activeTab === 'classes' && (
          <View style={styles.listGap}>
            {filteredClasses.length === 0 ? (
              <Card>
                <EmptyState title="ບໍ່ພົບຂໍ້ມູນຫ້ອງຮຽນ" />
              </Card>
            ) : (
              filteredClasses.map((cls) => {
                const homeroom = teachers.find((t) => t.id === cls.homeroomTeacherId);
                const stuCount = students.filter((s) => s.classId === cls.id).length;
                return (
                  <Card key={cls.id} style={styles.itemCard}>
                    <View style={styles.itemRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle}>
                          {cls.id} • ຫ້ອງ {cls.name} ({stuCount} ຄົນ)
                        </Text>
                        <Text style={styles.itemSub}>
                          {cls.roomNumber} • ຊັ້ນ ມ.{cls.gradeLevel} • ຄູປະຈຳຫ້ອງ:{' '}
                          {homeroom?.fullName ?? '-'}
                        </Text>
                      </View>
                      <View style={styles.iconActions}>
                        <TouchableOpacity
                          style={styles.editIconBtn}
                          onPress={() =>
                            openEditModal(cls.id, cls.name, cls.roomNumber, '', '', {
                              teacherId: cls.homeroomTeacherId,
                              gradeLevel: cls.gradeLevel,
                            })
                          }
                        >
                          <Edit3 size={15} color={Colors.roles.admin.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.deleteIconBtn}
                          onPress={() =>
                            confirmDelete(`ຫ້ອງ ${cls.name}`, () => deleteClass(cls.id))
                          }
                        >
                          <Trash2 size={15} color={Colors.danger} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Card>
                );
              })
            )}
          </View>
        )}

        {/* D7: HOMEROOM TEACHERS */}
        {activeTab === 'homerooms' && (
          <View style={styles.listGap}>
            {filteredHomerooms.length === 0 ? (
              <Card>
                <EmptyState title="ຍັງບໍ່ມີການແຕ່ງຕັ້ງຄູປະຈຳຫ້ອງ" />
              </Card>
            ) : (
              filteredHomerooms.map((hr) => (
                <Card key={hr.id} style={styles.itemCard}>
                  <View style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>
                        {hr.id} • ຫ້ອງ {hr.className}
                      </Text>
                      <Text style={styles.itemSub}>
                        ຄູປະຈຳຫ້ອງ: {hr.teacherName} ({hr.teacherId}) • ສົກຮຽນ {hr.academicYear}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.deleteIconBtn}
                      onPress={() =>
                        confirmDelete(`ຄູປະຈຳຫ້ອງ ${hr.className}`, () =>
                          deleteHomeroomAssignment(hr.id)
                        )
                      }
                    >
                      <Trash2 size={15} color={Colors.danger} />
                    </TouchableOpacity>
                  </View>
                </Card>
              ))
            )}
          </View>
        )}

        {/* D8: TEACHING ASSIGNMENTS */}
        {activeTab === 'teachingAssignments' && (
          <View style={styles.listGap}>
            {filteredTeachingAssignments.length === 0 ? (
              <Card>
                <EmptyState title="ຍັງບໍ່ມີຂໍ້ມູນການແບ່ງງານສອນ" />
              </Card>
            ) : (
              filteredTeachingAssignments.map((ta) => (
                <Card key={ta.id} style={styles.itemCard}>
                  <View style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>
                        {ta.id} • {ta.subjectName} (ຫ້ອງ {ta.className})
                      </Text>
                      <Text style={styles.itemSub}>
                        {ta.teacherName} ({ta.teacherId}) • {ta.weeklyHours} ຊມ./ອາທິດ •{' '}
                        {ta.academicYear}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.deleteIconBtn}
                      onPress={() =>
                        confirmDelete(`${ta.subjectName} (${ta.className})`, () =>
                          deleteTeachingAssignment(ta.id)
                        )
                      }
                    >
                      <Trash2 size={15} color={Colors.danger} />
                    </TouchableOpacity>
                  </View>
                </Card>
              ))
            )}
          </View>
        )}

        {/* D9: TIMETABLE */}
        {activeTab === 'timetable' && (
          <View style={styles.listGap}>
            {filteredTimetable.length === 0 ? (
              <Card>
                <EmptyState title="ຍັງບໍ່ມີຕາຕະລາງຮຽນ" />
              </Card>
            ) : (
              filteredTimetable.map((slot) => (
                <Card key={slot.id} style={styles.itemCard}>
                  <View style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Badge label={DAY_LABELS[slot.day].short} variant="primary" />
                        <Text style={styles.itemTitle}>
                          {slot.id} • ຊມ.{slot.period} • {slot.subjectName}
                        </Text>
                      </View>
                      <Text style={styles.itemSub}>
                        ຫ້ອງ {slot.className} • {slot.timeRange} • {slot.teacherName} (ຫ້ອງ{' '}
                        {slot.room})
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.deleteIconBtn}
                      onPress={() =>
                        confirmDelete(`${slot.subjectName} (${slot.timeRange})`, () =>
                          deleteTimetableSlot(slot.id)
                        )
                      }
                    >
                      <Trash2 size={15} color={Colors.danger} />
                    </TouchableOpacity>
                  </View>
                </Card>
              ))
            )}
          </View>
        )}

        {/* D17: SYSTEM USERS (TMX / TCH / AC) */}
        {activeTab === 'systemUsers' && (
          <View style={styles.listGap}>
            {filteredSystemUsers.map((usr) => {
              const isAc = usr.role === 'admin';
              const staffEntity = isAc
                ? academicStaff.find((a) => a.id === usr.linkedEntityId)
                : undefined;
              const roleBadge =
                usr.role === 'student'
                  ? { label: 'TMX • ນັກຮຽນ', variant: 'primary' as const }
                  : usr.role === 'teacher'
                  ? { label: 'TCH • ຄູ-ອາຈານ', variant: 'secondary' as const }
                  : { label: 'AC • ວິຊາການ', variant: 'info' as const };
              return (
                <Card key={usr.id} style={styles.itemCard}>
                  <View style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={styles.itemTitle}>
                          {usr.identifier} • {usr.displayName}
                        </Text>
                        <Badge label={roleBadge.label} variant={roleBadge.variant} />
                      </View>
                      <Text style={styles.itemSub}>{usr.subtitle}</Text>
                    </View>
                    {isAc && staffEntity ? (
                      <View style={styles.iconActions}>
                        <TouchableOpacity
                          style={styles.editIconBtn}
                          onPress={() =>
                            openEditModal(
                              staffEntity.id,
                              staffEntity.fullName,
                              staffEntity.staffCode,
                              staffEntity.position,
                              staffEntity.phone
                            )
                          }
                        >
                          <Edit3 size={15} color={Colors.roles.admin.primary} />
                        </TouchableOpacity>
                        {academicStaff.length > 1 ? (
                          <TouchableOpacity
                            style={styles.deleteIconBtn}
                            onPress={() =>
                              confirmDelete(staffEntity.fullName, () =>
                                deleteAcademicStaff(staffEntity.id)
                              )
                            }
                          >
                            <Trash2 size={15} color={Colors.danger} />
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    ) : null}
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Add / Edit Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalSheet}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalHeader}>
              <Text style={Typography.h3}>{currentFormMeta.title}</Text>
              <TouchableOpacity
                onPress={() => setModalOpen(false)}
                style={styles.closeBtn}
              >
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Classroom Picker */}
            {(activeTab === 'students' ||
              activeTab === 'homerooms' ||
              activeTab === 'teachingAssignments' ||
              activeTab === 'timetable') && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>ເລືອກຫ້ອງຮຽນ</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.tabRow}
                >
                  {classes.map((cls) => {
                    const active = cls.id === pickedClassId;
                    return (
                      <TouchableOpacity
                        key={cls.id}
                        onPress={() => setPickedClassId(cls.id)}
                        style={[styles.tabChip, active && styles.tabChipActive]}
                      >
                        <Text
                          style={[
                            styles.tabChipText,
                            active && styles.tabChipTextActive,
                          ]}
                        >
                          {cls.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Grade Level Picker for Classrooms */}
            {activeTab === 'classes' && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>ເລືອກຊັ້ນຮຽນ</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.tabRow}
                >
                  {gradeLevels.map((gr) => {
                    const active = gr.level === pickedGradeLevel;
                    return (
                      <TouchableOpacity
                        key={gr.id}
                        onPress={() => setPickedGradeLevel(gr.level)}
                        style={[styles.tabChip, active && styles.tabChipActive]}
                      >
                        <Text
                          style={[
                            styles.tabChipText,
                            active && styles.tabChipTextActive,
                          ]}
                        >
                          {gr.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Day Picker for Timetable */}
            {activeTab === 'timetable' && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>ເລືອກວັນ</Text>
                <View style={styles.dayChipRow}>
                  {DAYS.map((d) => {
                    const active = d === pickedDay;
                    return (
                      <TouchableOpacity
                        key={d}
                        onPress={() => setPickedDay(d)}
                        style={[styles.tabChip, active && styles.tabChipActive]}
                      >
                        <Text
                          style={[
                            styles.tabChipText,
                            active && styles.tabChipTextActive,
                          ]}
                        >
                          {DAY_LABELS[d].short}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Subject Picker for Teaching Assignments & Timetable */}
            {(activeTab === 'teachingAssignments' || activeTab === 'timetable') && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>ເລືອກວິຊາຮຽນ</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.tabRow}
                >
                  {subjects.map((sub) => {
                    const active = sub.id === pickedSubjectId;
                    return (
                      <TouchableOpacity
                        key={sub.id}
                        onPress={() => setPickedSubjectId(sub.id)}
                        style={[styles.tabChip, active && styles.tabChipActive]}
                      >
                        <Text
                          style={[
                            styles.tabChipText,
                            active && styles.tabChipTextActive,
                          ]}
                        >
                          {sub.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Teacher Picker */}
            {(activeTab === 'subjects' ||
              activeTab === 'classes' ||
              activeTab === 'homerooms' ||
              activeTab === 'teachingAssignments' ||
              activeTab === 'timetable') && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {activeTab === 'classes' || activeTab === 'homerooms'
                    ? 'ເລືອກຄູປະຈຳຫ້ອງ'
                    : 'ເລືອກຄູຜູ້ສອນ'}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.tabRow}
                >
                  {teachers.map((tch) => {
                    const active = tch.id === pickedTeacherId;
                    return (
                      <TouchableOpacity
                        key={tch.id}
                        onPress={() => setPickedTeacherId(tch.id)}
                        style={[styles.tabChip, active && styles.tabChipActive]}
                      >
                        <Text
                          style={[
                            styles.tabChipText,
                            active && styles.tabChipTextActive,
                          ]}
                        >
                          {tch.fullName}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {currentFormMeta.f1 ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{currentFormMeta.f1}</Text>
                <TextInput
                  style={styles.input}
                  value={field1}
                  onChangeText={setField1}
                  placeholder={currentFormMeta.f1}
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
            ) : null}

            {currentFormMeta.f2 ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{currentFormMeta.f2}</Text>
                <TextInput
                  style={styles.input}
                  value={field2}
                  onChangeText={setField2}
                  placeholder={currentFormMeta.f2}
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
            ) : null}

            {/* Teacher Position / Role (ຕຳແໜ່ງ) */}
            {activeTab === 'teachers' ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>ຕຳແໜ່ງ (Role / Position)</Text>
                <TextInput
                  style={styles.input}
                  value={teacherPosition}
                  onChangeText={setTeacherPosition}
                  placeholder="ເຊັ່ນ: ຄູສອນປະຈຳວິຊາ, ຫົວໜ້າຈຸງານຄະນິດສາດ..."
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
            ) : null}

            {currentFormMeta.f3 ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{currentFormMeta.f3}</Text>
                <TextInput
                  style={styles.input}
                  value={field3}
                  onChangeText={setField3}
                  placeholder={currentFormMeta.f3}
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
            ) : null}

            {currentFormMeta.f4 ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{currentFormMeta.f4}</Text>
                <TextInput
                  style={styles.input}
                  value={field4}
                  onChangeText={setField4}
                  placeholder={currentFormMeta.f4}
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
            ) : null}

            {/* Structured Address Fields (ບ້ານ / ເມືອງ / ແຂວງ) for Students & Teachers */}
            {(activeTab === 'students' || activeTab === 'teachers') ? (
              <>
                <View style={styles.addressRow}>
                  <View style={[styles.inputGroup, { flex: 1 }]}>
                    <Text style={styles.inputLabel}>ບ້ານ (Village)</Text>
                    <TextInput
                      style={styles.input}
                      value={village}
                      onChangeText={setVillage}
                      placeholder="ເຊັ່ນ: ຕານມີໄຊ"
                      placeholderTextColor={Colors.textMuted}
                    />
                  </View>
                  <View style={[styles.inputGroup, { flex: 1 }]}>
                    <Text style={styles.inputLabel}>ເມືອງ (District)</Text>
                    <TextInput
                      style={styles.input}
                      value={district}
                      onChangeText={setDistrict}
                      placeholder="ເຊັ່ນ: ໄຊທານີ"
                      placeholderTextColor={Colors.textMuted}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>ແຂວງ / ນະຄອນຫຼວງ (Province)</Text>
                  <TextInput
                    style={styles.input}
                    value={province}
                    onChangeText={setProvince}
                    placeholder="ເຊັ່ນ: ນະຄອນຫຼວງວຽງຈັນ"
                    placeholderTextColor={Colors.textMuted}
                  />
                </View>
              </>
            ) : null}

            <View style={styles.modalActions}>
              <Button
                title="ຍົກເລີກ"
                variant="outline"
                color={Colors.roles.admin.primary}
                onPress={() => setModalOpen(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="ບັນທຶກ"
                color={Colors.roles.admin.primary}
                onPress={handleSave}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabsWrap: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  tabRow: {
    gap: Spacing.sm,
  },
  dayChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  tabChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabChipActive: {
    backgroundColor: Colors.roles.admin.primary,
    borderColor: Colors.roles.admin.primary,
  },
  tabChipText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  tabChipTextActive: {
    color: Colors.textInverse,
    fontFamily: Fonts.semiBold,
  },
  searchBarRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.roles.admin.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 44,
  },
  addBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textInverse,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  listGap: {
    gap: Spacing.sm,
  },
  itemCard: {
    padding: Spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  itemTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  itemSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  addressMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  addressMetaText: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 17,
    color: Colors.textMuted,
    flex: 1,
  },
  addressRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  iconActions: {
    flexDirection: 'row',
    gap: 6,
  },
  editIconBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.roles.admin.soft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteIconBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dangerBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  yearActionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    flexWrap: 'wrap',
  },
  yearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.sm,
  },
  yearBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalScroll: {
    maxHeight: '88%',
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
  },
  modalSheet: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
});
