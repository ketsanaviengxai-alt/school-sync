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
import { useRouter } from 'expo-router';
import {
  ArrowUpCircle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Database,
  Layers,
  Megaphone,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react-native';
import { Badge, Button, Card, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { SCHOOL_INFO } from '../../src/data/mockData';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';
import { showAlert } from '../../src/utils/alerts';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const {
    currentUser,
    activeAcademicYear,
    students,
    teachers,
    classes,
    gradeLevels,
    subjects,
    registrations,
    attendance,
    sendNotification,
    logout,
  } = useApp();

  const [announceOpen, setAnnounceOpen] = useState(false);
  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceBody, setAnnounceBody] = useState('');

  const activeStudentsCount = useMemo(
    () => students.filter((s) => s.status === 'active').length,
    [students]
  );

  const attendanceRate = useMemo(() => {
    if (attendance.length === 0) return 96;
    const presentOrLate = attendance.filter(
      (a) => a.status === 'present' || a.status === 'late'
    ).length;
    return Math.round((presentOrLate / attendance.length) * 100);
  }, [attendance]);

  const handleBroadcast = () => {
    if (!announceTitle.trim() || !announceBody.trim()) {
      showAlert('ຂໍ້ມູນບໍ່ຄົບຖ້ວນ', 'ກະລຸນາປ້ອນຫົວຂໍ້ ແລະ ເນື້ອໃນປະກາດ.');
      return;
    }
    sendNotification({
      title: announceTitle.trim(),
      message: announceBody.trim(),
      type: 'announcement',
      targetType: 'all',
    });
    setAnnounceTitle('');
    setAnnounceBody('');
    setAnnounceOpen(false);
    showAlert('ປະກາດສຳເລັດ', 'ສົ່ງແຈ້ງເຕືອນທົ່ວໂຮງຮຽນແລ້ວ.');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ໜ້າຫຼັກວິຊາການ"
        subtitle={`${SCHOOL_INFO.shortName} • ສົກຮຽນ ${activeAcademicYear.name}`}
        accentColor={Colors.roles.admin.primary}
        onLogout={logout}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Admin Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroIconBox}>
              <ShieldCheck size={26} color={Colors.textInverse} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroName}>{currentUser?.displayName ?? 'ວິຊາການ'}</Text>
              <Text style={styles.heroSub}>
                {currentUser?.subtitle ?? 'ພະແນກວິຊາການ'} • {SCHOOL_INFO.name}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setAnnounceOpen(true)}
            style={styles.broadcastBtn}
          >
            <Megaphone size={16} color={Colors.roles.admin.primary} />
            <Text style={styles.broadcastBtnText}>ສົ່ງປະກາດທົ່ວໂຮງຮຽນ</Text>
          </TouchableOpacity>
        </View>

        {/* 4 Summary KPI Cards */}
        <View style={styles.kpiGrid}>
          <Card style={styles.kpiCard}>
            <View style={[styles.kpiIcon, { backgroundColor: Colors.primarySoft }]}>
              <Users size={18} color={Colors.primary} />
            </View>
            <Text style={styles.kpiValue}>{students.length}</Text>
            <Text style={styles.kpiLabel}>ນັກຮຽນທັງໝົດ</Text>
            <Text style={styles.kpiSub}>ກຳລັງຮຽນ {activeStudentsCount} ຄົນ</Text>
          </Card>

          <Card style={styles.kpiCard}>
            <View style={[styles.kpiIcon, { backgroundColor: Colors.secondarySoft }]}>
              <BookOpen size={18} color={Colors.secondary} />
            </View>
            <Text style={styles.kpiValue}>{teachers.length}</Text>
            <Text style={styles.kpiLabel}>ຄູ-ອາຈານ</Text>
            <Text style={styles.kpiSub}>{subjects.length} ວິຊາສອນ</Text>
          </Card>

          <Card style={styles.kpiCard}>
            <View style={[styles.kpiIcon, { backgroundColor: Colors.roles.admin.soft }]}>
              <Layers size={18} color={Colors.roles.admin.primary} />
            </View>
            <Text style={styles.kpiValue}>{classes.length}</Text>
            <Text style={styles.kpiLabel}>ຫ້ອງຮຽນ</Text>
            <Text style={styles.kpiSub}>
              {gradeLevels.length} ຊັ້ນຮຽນ • ລົງທະບຽນ {registrations.length}
            </Text>
          </Card>

          <Card style={styles.kpiCard}>
            <View style={[styles.kpiIcon, { backgroundColor: Colors.successBg }]}>
              <CheckCircle2 size={18} color={Colors.success} />
            </View>
            <Text style={[styles.kpiValue, { color: Colors.success }]}>
              {attendanceRate}%
            </Text>
            <Text style={styles.kpiLabel}>ອັດຕາການມາຮຽນ</Text>
            <Text style={styles.kpiSub}>
              ພາກຮຽນ {activeAcademicYear.currentSemester === 1 ? 'I' : 'II'}
            </Text>
          </Card>
        </View>

        {/* Quick Links */}
        <Text style={[Typography.h3, { marginBottom: Spacing.sm }]}>
          ເມນູຈັດການລະບົບ
        </Text>
        <View style={styles.quickList}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(admin)/master-data')}
          >
            <Card style={styles.quickRow}>
              <View style={[styles.quickIcon, { backgroundColor: Colors.roles.admin.soft }]}>
                <Database size={20} color={Colors.roles.admin.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.quickTitle}>ຈັດການຂໍ້ມູນຫຼັກ (Master Data)</Text>
                <Text style={styles.quickDesc}>
                  ນັກຮຽນ, ຄູ, ວິຊາ, ສົກຮຽນ, ຊັ້ນຮຽນ, ຫ້ອງຮຽນ, ຄູປະຈຳຫ້ອງ, ການສອນ & ຕາຕະລາງ
                </Text>
              </View>
              <ChevronRight size={18} color={Colors.textMuted} />
            </Card>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(admin)/registration')}
          >
            <Card style={styles.quickRow}>
              <View style={[styles.quickIcon, { backgroundColor: Colors.primarySoft }]}>
                <ArrowUpCircle size={20} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.quickTitle}>ລົງທະບຽນ, ເລື່ອນຊັ້ນ ແລະ ສະຖານະ</Text>
                <Text style={styles.quickDesc}>
                  ລົງທະບຽນຮຽນ, ເລື່ອນຊັ້ນປະຈຳປີ ແລະ ອັບເດດສະຖານະນັກຮຽນ
                </Text>
              </View>
              <ChevronRight size={18} color={Colors.textMuted} />
            </Card>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(admin)/reports')}
          >
            <Card style={styles.quickRow}>
              <View style={[styles.quickIcon, { backgroundColor: Colors.successBg }]}>
                <BarChart3 size={20} color={Colors.success} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.quickTitle}>ລາຍງານສະຫຼຸບ & ສົ່ງອອກ CSV</Text>
                <Text style={styles.quickDesc}>
                  ລາຍງານນັກຮຽນ, ຄູ, ການລົງທະບຽນ, ຄະແນນ, ການຂາດຮຽນ ແລະ ສະຖານະ
                </Text>
              </View>
              <ChevronRight size={18} color={Colors.textMuted} />
            </Card>
          </TouchableOpacity>
        </View>

        {/* Classes Overview */}
        <Text style={[Typography.h3, { marginTop: Spacing.xl, marginBottom: Spacing.sm }]}>
          ພາບລວມຫ້ອງຮຽນ ({classes.length} ຫ້ອງ)
        </Text>
        <View style={styles.quickList}>
          {classes.map((cls) => {
            const count = students.filter((s) => s.classId === cls.id).length;
            const homeroom = teachers.find((t) => t.id === cls.homeroomTeacherId);
            return (
              <Card key={cls.id} style={styles.classRow}>
                <View>
                  <Text style={styles.quickTitle}>ຫ້ອງ {cls.name}</Text>
                  <Text style={styles.quickDesc}>
                    {cls.roomNumber} • ຄູປະຈຳຫ້ອງ: {homeroom?.fullName ?? '-'}
                  </Text>
                </View>
                <Badge label={`${count} ຄົນ`} variant="primary" />
              </Card>
            );
          })}
        </View>
      </ScrollView>

      {/* School-wide Announcement Modal */}
      <Modal
        visible={announceOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setAnnounceOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={Typography.h3}>ສົ່ງປະກາດທົ່ວໂຮງຮຽນ</Text>
              <TouchableOpacity
                onPress={() => setAnnounceOpen(false)}
                style={styles.closeBtn}
              >
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ຫົວຂໍ້ປະກາດ</Text>
              <TextInput
                style={styles.input}
                value={announceTitle}
                onChangeText={setAnnounceTitle}
                placeholder="ເຊັ່ນ: ແຈ້ງການພັກຮຽນວັນບຸນຊາດ"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ເນື້ອໃນປະກາດ</Text>
              <TextInput
                style={[styles.input, { minHeight: 90 }]}
                value={announceBody}
                onChangeText={setAnnounceBody}
                placeholder="ພິມລາຍລະອຽດແຈ້ງການ..."
                placeholderTextColor={Colors.textMuted}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.modalActions}>
              <Button
                title="ຍົກເລີກ"
                variant="outline"
                color={Colors.roles.admin.primary}
                onPress={() => setAnnounceOpen(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="ສົ່ງປະກາດ"
                color={Colors.roles.admin.primary}
                onPress={handleBroadcast}
                style={{ flex: 1 }}
              />
            </View>
          </View>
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
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  heroCard: {
    backgroundColor: Colors.roles.admin.primary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  heroIconBox: {
    width: 52,
    height: 52,
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroName: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.textInverse,
  },
  heroSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.88)',
  },
  broadcastBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: 11,
  },
  broadcastBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.roles.admin.primary,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  kpiCard: {
    width: '48.5%',
    padding: Spacing.md,
  },
  kpiIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  kpiValue: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    lineHeight: 30,
    color: Colors.textPrimary,
  },
  kpiLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textPrimary,
  },
  kpiSub: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
    marginTop: 2,
  },
  quickList: {
    gap: Spacing.sm,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  quickDesc: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  classRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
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
