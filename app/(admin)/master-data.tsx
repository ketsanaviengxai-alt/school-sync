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
import { CheckCircle2, Edit3, Plus, Search, Trash2, X } from 'lucide-react-native';
import { Badge, Button, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { DAY_LABELS } from '../../src/data/mockData';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';
import { DayOfWeek } from '../../src/types';
import { showAlert, showConfirm } from '../../src/utils/alerts';
import {
  generateNextSequentialCode,
  isValidRoleCode,
  normalizeLoginId,
} from '../../src/utils/idHelpers';

type EntityTab =
  | 'students'
  | 'teachers'
  | 'classes'
  | 'subjects'
  | 'academicYears'
  | 'timetable';

const ENTITY_TABS: { key: EntityTab; label: string }[] = [
  { key: 'students', label: 'ນັກຮຽນ' },
  { key: 'teachers', label: 'ຄູ-ອາຈານ' },
  { key: 'classes', label: 'ຫ້ອງຮຽນ' },
  { key: 'subjects', label: 'ວິຊາຮຽນ' },
  { key: 'academicYears', label: 'ສົກຮຽນ' },
  { key: 'timetable', label: 'ຕາຕະລາງ' },
];

const DAYS: DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri'];

export default function AdminMasterDataScreen() {
  const {
    students,
    teachers,
    classes,
    subjects,
    academicYears,
    activeAcademicYear,
    timetable,
    addStudent,
    updateStudent,
    deleteStudent,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    addClass,
    updateClass,
    deleteClass,
    addSubject,
    updateSubject,
    deleteSubject,
    addAcademicYear,
    setActiveAcademicYear,
    toggleAcademicYearSemester,
    addTimetableSlot,
    deleteTimetableSlot,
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

  // Relational pickers for clean data integrity
  const [pickedClassId, setPickedClassId] = useState(classes[0]?.id ?? 'cls-5-1');
  const [pickedTeacherId, setPickedTeacherId] = useState(teachers[0]?.id ?? 'tch-1');
  const [pickedSubjectId, setPickedSubjectId] = useState(subjects[0]?.id ?? 'sub-math');
  const [pickedDay, setPickedDay] = useState<DayOfWeek>('mon');

  const q = search.trim().toLowerCase();

  const filteredStudents = useMemo(
    () =>
      students.filter(
        (s) =>
          !q ||
          s.fullName.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          s.className.toLowerCase().includes(q)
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
          t.department.toLowerCase().includes(q)
      ),
    [teachers, q]
  );

  const filteredClasses = useMemo(
    () =>
      classes.filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.roomNumber.toLowerCase().includes(q)
      ),
    [classes, q]
  );

  const filteredSubjects = useMemo(
    () =>
      subjects.filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q)
      ),
    [subjects, q]
  );

  const filteredYears = useMemo(
    () => academicYears.filter((y) => !q || y.name.toLowerCase().includes(q)),
    [academicYears, q]
  );

  const filteredTimetable = useMemo(
    () =>
      timetable.filter(
        (t) =>
          !q ||
          t.subjectName.toLowerCase().includes(q) ||
          t.className.toLowerCase().includes(q) ||
          t.teacherName.toLowerCase().includes(q)
      ),
    [timetable, q]
  );

  const openAddModal = () => {
    setEditingId(null);
    setField1('');
    setField2('');
    setField3('');
    setField4('');
    setPickedClassId(classes[0]?.id ?? 'cls-5-1');
    setPickedTeacherId(teachers[0]?.id ?? 'tch-1');
    setPickedSubjectId(subjects[0]?.id ?? 'sub-math');
    setPickedDay('mon');
    setModalOpen(true);
  };

  const openEditModal = (
    id: string,
    f1: string,
    f2: string,
    f3: string,
    f4 = '',
    rel?: { classId?: string; teacherId?: string }
  ) => {
    setEditingId(id);
    setField1(f1);
    setField2(f2);
    setField3(f3);
    setField4(f4);
    if (rel?.classId) setPickedClassId(rel.classId);
    if (rel?.teacherId) setPickedTeacherId(rel.teacherId);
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

  const handleSave = () => {
    if (activeTab !== 'timetable' && !field1.trim()) {
      showAlert('ຂໍ້ມູນບໍ່ຄົບຖ້ວນ', 'ກະລຸນາປ້ອນຂໍ້ມູນຫຼັກໃຫ້ຄົບ.');
      return;
    }

    if (activeTab === 'students') {
      const targetClass = classes.find((c) => c.id === pickedClassId) ?? classes[0];
      const nextStudentCode = generateNextSequentialCode(
        'student',
        students.map((s) => s.studentCode)
      );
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
          updateStudent({
            ...existing,
            fullName: field1.trim(),
            studentCode: codeToUse,
            parentName: field3.trim() || existing.parentName,
            parentPhone: field4.trim() || existing.parentPhone,
            classId: targetClass?.id ?? existing.classId,
            className: targetClass?.name ?? existing.className,
            gradeLevel: targetClass?.gradeLevel ?? existing.gradeLevel,
          });
        }
      } else {
        const codeToUse = field2.trim()
          ? normalizeLoginId(field2)
          : nextStudentCode;
        if (!isValidRoleCode('student', codeToUse)) {
          showAlert(
            'ລະຫັດນັກຮຽນບໍ່ຖືກຕ້ອງ',
            `ລະຫັດນັກຮຽນຕ້ອງຂຶ້ນຕົ້ນດ້ວຍ TMX ຕາມດ້ວຍຕົວເລກລຳດັບ ເຊັ່ນ: ${nextStudentCode}`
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
        addStudent({
          studentCode: codeToUse,
          password: '123456',
          fullName: field1.trim(),
          gender: 'male',
          dateOfBirth: '2011-01-01',
          classId: targetClass?.id ?? 'cls-5-1',
          className: targetClass?.name ?? 'ມ.5/1',
          gradeLevel: targetClass?.gradeLevel ?? 5,
          status: 'active',
          gpa: 7.5,
          conductScore: 100,
          classRank: students.length + 1,
          totalInClass: 32,
          parentName: field3.trim() || 'ຜູ້ປົກຄອງນັກຮຽນ',
          parentPhone: field4.trim() || '020 5500 0000',
          address: 'ນະຄອນຫຼວງວຽງຈັນ',
          avatarInitials: field1.trim().slice(0, 2),
        });
      }
    } else if (activeTab === 'teachers') {
      const nextTeacherCode = generateNextSequentialCode(
        'teacher',
        teachers.map((t) => t.teacherCode)
      );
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
          updateTeacher({
            ...existing,
            fullName: field1.trim(),
            teacherCode: codeToUse,
            department: field3.trim() || existing.department,
            phone: field4.trim() || existing.phone,
          });
        }
      } else {
        const codeToUse = field2.trim()
          ? normalizeLoginId(field2)
          : nextTeacherCode;
        if (!isValidRoleCode('teacher', codeToUse)) {
          showAlert(
            'ລະຫັດຄູ-ອາຈານບໍ່ຖືກຕ້ອງ',
            `ລະຫັດຄູ-ອາຈານຕ້ອງຂຶ້ນຕົ້ນດ້ວຍ TCH ຕາມດ້ວຍຕົວເລກລຳດັບ ເຊັ່ນ: ${nextTeacherCode}`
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
        addTeacher({
          teacherCode: codeToUse,
          password: '123456',
          fullName: field1.trim(),
          gender: 'female',
          department: field3.trim() || 'ວິຊາທົ່ວໄປ',
          phone: field4.trim() || '020 5510 0000',
          email: `teacher${teachers.length + 1}@tanmixay.edu.la`,
          subjectIds: [],
          avatarInitials: field1.trim().slice(0, 2),
        });
      }
    } else if (activeTab === 'classes') {
      const grade = parseInt(field3, 10) || 5;
      if (editingId) {
        const existing = classes.find((c) => c.id === editingId);
        if (existing) {
          updateClass({
            ...existing,
            name: field1.trim(),
            roomNumber: field2.trim() || existing.roomNumber,
            gradeLevel: grade,
            homeroomTeacherId: pickedTeacherId,
          });
        }
      } else {
        addClass({
          name: field1.trim(),
          roomNumber: field2.trim() || 'ອາຄານ A - 101',
          gradeLevel: grade,
          academicYear: activeAcademicYear.name,
          homeroomTeacherId: pickedTeacherId,
          studentCount: 0,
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
            code: field2.trim() || existing.code,
            credits,
            department: field4.trim() || existing.department,
          });
        }
      } else {
        addSubject({
          name: field1.trim(),
          code: field2.trim() || `SUB-${subjects.length + 501}`,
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
    } else if (activeTab === 'timetable') {
      const targetClass = classes.find((c) => c.id === pickedClassId) ?? classes[0];
      const targetSub = subjects.find((s) => s.id === pickedSubjectId) ?? subjects[0];
      const targetTeacher = teachers.find((t) => t.id === pickedTeacherId) ?? teachers[0];
      const periodNum = Math.max(1, Math.min(6, parseInt(field1, 10) || 5));

      addTimetableSlot({
        classId: targetClass?.id ?? 'cls-5-1',
        className: targetClass?.name ?? 'ມ.5/1',
        day: pickedDay,
        period: periodNum,
        timeRange: field2.trim() || '14:30 - 15:20',
        subjectId: targetSub?.id ?? 'sub-math',
        subjectName: targetSub?.name ?? 'ຄະນິດສາດ',
        teacherId: targetTeacher?.id ?? 'tch-1',
        teacherName: targetTeacher?.fullName ?? 'ອຈ. ບຸນມີ ໄຊຍະວົງ',
        room: field4.trim() || targetClass?.roomNumber || 'A-201',
      });
    }

    setModalOpen(false);
  };

  const nextSuggestedStudentCode = generateNextSequentialCode(
    'student',
    students.map((s) => s.studentCode)
  );
  const nextSuggestedTeacherCode = generateNextSequentialCode(
    'teacher',
    teachers.map((t) => t.teacherCode)
  );

  const formMeta = {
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
    classes: {
      title: editingId ? 'ແກ້ໄຂຫ້ອງຮຽນ' : 'ເພີ່ມຫ້ອງຮຽນໃໝ່',
      f1: 'ຊື່ຫ້ອງຮຽນ (ເຊັ່ນ: ມ.5/3)',
      f2: 'ຫ້ອງ / ອາຄານ (ເຊັ່ນ: ອາຄານ A - 203)',
      f3: 'ຊັ້ນຮຽນ (1 - 7)',
      f4: '',
    },
    subjects: {
      title: editingId ? 'ແກ້ໄຂວິຊາຮຽນ' : 'ເພີ່ມວິຊາຮຽນໃໝ່',
      f1: 'ຊື່ວິຊາ',
      f2: 'ລະຫັດວິຊາ (ເຊັ່ນ: HIST-507)',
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
    timetable: {
      title: 'ເພີ່ມຊົ່ວໂມງໃນຕາຕະລາງ',
      f1: 'ຊົ່ວໂມງທີ (1 - 6)',
      f2: 'ເວລາ (ເຊັ່ນ: 14:30 - 15:20)',
      f3: '',
      f4: 'ຫ້ອງຮຽນ (ເຊັ່ນ: A-201)',
    },
  }[activeTab];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ຈັດການຂໍ້ມູນຫຼັກ"
        subtitle={`ສົກຮຽນ ${activeAcademicYear.name} • ພາກຮຽນ ${activeAcademicYear.currentSemester === 1 ? 'I' : 'II'}`}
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
            <Text style={styles.addBtnText}>ເພີ່ມໃໝ່</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* STUDENTS */}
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
                            { classId: stu.classId }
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

        {/* TEACHERS */}
        {activeTab === 'teachers' && (
          <View style={styles.listGap}>
            {filteredTeachers.map((tch) => (
              <Card key={tch.id} style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{tch.fullName}</Text>
                    <Text style={styles.itemSub}>
                      {tch.teacherCode} • ພາກວິຊາ {tch.department} • {tch.phone}
                    </Text>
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
                          tch.phone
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
            ))}
          </View>
        )}

        {/* CLASSES */}
        {activeTab === 'classes' && (
          <View style={styles.listGap}>
            {filteredClasses.map((cls) => {
              const homeroom = teachers.find((t) => t.id === cls.homeroomTeacherId);
              return (
                <Card key={cls.id} style={styles.itemCard}>
                  <View style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>ຫ້ອງ {cls.name}</Text>
                      <Text style={styles.itemSub}>
                        {cls.roomNumber} • ຊັ້ນ ມ.{cls.gradeLevel} • ຄູປະຈຳຫ້ອງ: {homeroom?.fullName ?? '-'}
                      </Text>
                    </View>
                    <View style={styles.iconActions}>
                      <TouchableOpacity
                        style={styles.editIconBtn}
                        onPress={() =>
                          openEditModal(
                            cls.id,
                            cls.name,
                            cls.roomNumber,
                            String(cls.gradeLevel),
                            '',
                            { teacherId: cls.homeroomTeacherId }
                          )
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
            })}
          </View>
        )}

        {/* SUBJECTS */}
        {activeTab === 'subjects' && (
          <View style={styles.listGap}>
            {filteredSubjects.map((sub) => (
              <Card key={sub.id} style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{sub.name}</Text>
                    <Text style={styles.itemSub}>
                      {sub.code} • {sub.credits} ໜ່ວຍກິດ • {sub.department}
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
                          sub.department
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
            ))}
          </View>
        )}

        {/* ACADEMIC YEARS */}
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
                      <Text style={styles.itemTitle}>ສົກຮຽນ {yr.name}</Text>
                      <Badge
                        label={yr.isActive ? 'ກຳລັງໃຊ້ງານ' : 'ປິດສົກຮຽນແລ້ວ'}
                        variant={yr.isActive ? 'success' : 'neutral'}
                      />
                    </View>
                    <Text style={styles.itemSub}>
                      ພາກຮຽນປັດຈຸບັນ: {yr.currentSemester === 1 ? 'ພາກຮຽນ I' : 'ພາກຮຽນ II'} • {yr.startDate} ຫາ {yr.endDate}
                    </Text>
                  </View>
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

        {/* TIMETABLE */}
        {activeTab === 'timetable' && (
          <View style={styles.listGap}>
            {filteredTimetable.map((slot) => (
              <Card key={slot.id} style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Badge label={DAY_LABELS[slot.day].short} variant="primary" />
                      <Text style={styles.itemTitle}>
                        ຊມ.{slot.period} • {slot.subjectName}
                      </Text>
                    </View>
                    <Text style={styles.itemSub}>
                      ຫ້ອງ {slot.className} • {slot.timeRange} • {slot.teacherName} ({slot.room})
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
            ))}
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
              <Text style={Typography.h3}>{formMeta.title}</Text>
              <TouchableOpacity
                onPress={() => setModalOpen(false)}
                style={styles.closeBtn}
              >
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Relational pickers for Student / Class / Timetable */}
            {(activeTab === 'students' || activeTab === 'timetable') ? (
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
            ) : null}

            {activeTab === 'timetable' ? (
              <>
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

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>ເລືອກວິຊາ</Text>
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
              </>
            ) : null}

            {(activeTab === 'classes' || activeTab === 'timetable') ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {activeTab === 'classes' ? 'ຄູປະຈຳຫ້ອງ' : 'ຄູຜູ້ສອນ'}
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
            ) : null}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{formMeta.f1}</Text>
              <TextInput
                style={styles.input}
                value={field1}
                onChangeText={setField1}
                placeholder={formMeta.f1}
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{formMeta.f2}</Text>
              <TextInput
                style={styles.input}
                value={field2}
                onChangeText={setField2}
                placeholder={formMeta.f2}
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            {formMeta.f3 ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{formMeta.f3}</Text>
                <TextInput
                  style={styles.input}
                  value={field3}
                  onChangeText={setField3}
                  placeholder={formMeta.f3}
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
            ) : null}

            {formMeta.f4 ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{formMeta.f4}</Text>
                <TextInput
                  style={styles.input}
                  value={field4}
                  onChangeText={setField4}
                  placeholder={formMeta.f4}
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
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
