import React, { useMemo, useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { BellRing, MapPin, Phone, Search, User, Users } from 'lucide-react-native';
import { Badge, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { formatLaoAddress } from '../../src/services/schoolCalculations';
import { Colors, Fonts, Radius, Spacing } from '../../src/theme/theme';
import { showAlert } from '../../src/utils/alerts';

export default function TeacherStudentDirectoryScreen() {
  const router = useRouter();
  const { students, classes, logout } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassId, setSelectedClassId] = useState<string>('all');

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchClass = selectedClassId === 'all' || s.classId === selectedClassId;
      const matchSearch =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.studentCode.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q) ||
        s.parentPhone.toLowerCase().includes(q) ||
        s.village?.toLowerCase().includes(q) ||
        s.district?.toLowerCase().includes(q) ||
        s.province?.toLowerCase().includes(q);
      return matchClass && matchSearch;
    });
  }, [students, selectedClassId, searchQuery]);

  const handleCallParent = async (parentName: string, phone: string) => {
    const cleaned = phone.replace(/\s+/g, '');
    const url = `tel:${cleaned}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        return;
      }
    } catch {
      // Fallback below
    }
    showAlert('ຕິດຕໍ່ຜູ້ປົກຄອງ', `${parentName}\nເບີໂທ: ${phone}`);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ລາຍຊື່ນັກຮຽນ"
        subtitle={`ຄົ້ນຫານັກຮຽນ ແລະ ຂໍ້ມູນຕິດຕໍ່ຜູ້ປົກຄອງ (${filteredStudents.length} ຄົນ)`}
        accentColor={Colors.roles.teacher.primary}
        onLogout={logout}
      />

      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Search size={18} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="ຄົ້ນຫາຊື່ນັກຮຽນ, ລະຫັດ, ຫຼື ຜູ້ປົກຄອງ..."
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          <TouchableOpacity
            onPress={() => setSelectedClassId('all')}
            style={[styles.chip, selectedClassId === 'all' && styles.chipActive]}
          >
            <Text
              style={[
                styles.chipText,
                selectedClassId === 'all' && styles.chipTextActive,
              ]}
            >
              ທັງໝົດ
            </Text>
          </TouchableOpacity>
          {classes.map((cls) => {
            const active = cls.id === selectedClassId;
            return (
              <TouchableOpacity
                key={cls.id}
                onPress={() => setSelectedClassId(cls.id)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {cls.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredStudents.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Users size={36} color={Colors.textMuted} />}
              title="ບໍ່ພົບຂໍ້ມູນນັກຮຽນ"
              description="ລອງປ່ຽນຄຳຄົ້ນຫາ ຫຼື ເລືອກຫ້ອງຮຽນອື່ນ."
            />
          </Card>
        ) : (
          <View style={styles.listGap}>
            {filteredStudents.map((stu) => (
              <Card key={stu.id} style={styles.studentCard}>
                <View style={styles.topRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{stu.avatarInitials}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.studentName}>{stu.fullName}</Text>
                    <Text style={styles.studentCode}>
                      {stu.studentCode} • ຫ້ອງ {stu.className}
                    </Text>
                  </View>
                  <Badge
                    label={`GPA ${stu.gpa.toFixed(2)}`}
                    variant={stu.gpa >= 8 ? 'success' : 'primary'}
                  />
                </View>

                <View style={styles.parentBox}>
                  <View style={styles.infoLine}>
                    <User size={13} color={Colors.textSecondary} />
                    <Text style={styles.infoText}>ຜູ້ປົກຄອງ: {stu.parentName}</Text>
                  </View>
                  <View style={styles.infoLine}>
                    <Phone size={13} color={Colors.secondary} />
                    <Text style={[styles.infoText, { fontFamily: Fonts.semiBold }]}>
                      {stu.parentPhone}
                    </Text>
                  </View>
                  <View style={styles.infoLine}>
                    <MapPin size={13} color={Colors.textMuted} />
                    <Text style={styles.addressText}>
                      {formatLaoAddress(stu.village, stu.district, stu.province, stu.address)}
                    </Text>
                  </View>
                </View>

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => handleCallParent(stu.parentName, stu.parentPhone)}
                    style={[styles.actionBtn, { backgroundColor: Colors.secondarySoft }]}
                  >
                    <Phone size={14} color={Colors.secondary} />
                    <Text style={[styles.actionText, { color: Colors.secondary }]}>
                      ໂທຫາຜູ້ປົກຄອງ
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() =>
                      router.push({
                        pathname: '/(teacher)/send-notification',
                        params: { studentId: stu.id },
                      })
                    }
                    style={[styles.actionBtn, { backgroundColor: Colors.primarySoft }]}
                  >
                    <BellRing size={14} color={Colors.primary} />
                    <Text style={[styles.actionText, { color: Colors.primary }]}>
                      ສົ່ງແຈ້ງເຕືອນ
                    </Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchSection: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  chipRow: {
    gap: Spacing.sm,
    paddingBottom: 4,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  chipText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.textInverse,
    fontFamily: Fonts.semiBold,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  listGap: {
    gap: Spacing.md,
  },
  studentCard: {
    padding: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    backgroundColor: Colors.secondarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 21,
    color: Colors.secondary,
  },
  studentName: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  studentCode: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  parentBox: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: 4,
    marginBottom: Spacing.md,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  addressText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: Radius.sm,
  },
  actionText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
  },
});
