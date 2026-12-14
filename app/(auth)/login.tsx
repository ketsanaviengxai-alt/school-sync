import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react-native';
import { useApp } from '../../src/context/AppContext';
import { MOCK_AUTH_ACCOUNTS, SCHOOL_INFO } from '../../src/data/mockData';
import { Colors, Fonts, Radius, Shadows, Spacing, Typography } from '../../src/theme/theme';
import { UserRole } from '../../src/types';
import { Button, Card } from '../../src/components/ui';
import { showAlert, showConfirm } from '../../src/utils/alerts';

interface RoleOption {
  role: UserRole;
  label: string;
  shortLabel: string;
  idLabel: string;
  idPlaceholder: string;
  demoId: string;
  accent: string;
  softBg: string;
  border: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    role: 'student',
    label: 'ນັກຮຽນ / ຜູ້ປົກຄອງ',
    shortLabel: 'ນັກຮຽນ',
    idLabel: 'ລະຫັດນັກຮຽນ (Student ID)',
    idPlaceholder: 'ເຊັ່ນ: ST2026001',
    demoId: 'ST2026001',
    accent: Colors.roles.student.primary,
    softBg: Colors.roles.student.soft,
    border: Colors.roles.student.border,
  },
  {
    role: 'teacher',
    label: 'ຄູ-ອາຈານ',
    shortLabel: 'ຄູ-ອາຈານ',
    idLabel: 'ລະຫັດຄູ-ອາຈານ (Teacher ID)',
    idPlaceholder: 'ເຊັ່ນ: TC2026001',
    demoId: 'TC2026001',
    accent: Colors.roles.teacher.primary,
    softBg: Colors.roles.teacher.soft,
    border: Colors.roles.teacher.border,
  },
  {
    role: 'admin',
    label: 'ວິຊາການ / ຜູ້ບໍລິຫານ',
    shortLabel: 'ວິຊາການ',
    idLabel: 'ຊື່ຜູ້ໃຊ້ງານ (Username)',
    idPlaceholder: 'ເຊັ່ນ: admin',
    demoId: 'admin',
    accent: Colors.roles.admin.primary,
    softBg: Colors.roles.admin.soft,
    border: Colors.roles.admin.border,
  },
];

export default function LoginScreen() {
  const router = useRouter();
  const { login, quickLogin, activeAcademicYear, resetAllData } = useApp();

  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [identifier, setIdentifier] = useState('ST2026001');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeConfig = ROLE_OPTIONS.find((r) => r.role === selectedRole) ?? ROLE_OPTIONS[0];

  const navigateByRole = (role: UserRole) => {
    if (role === 'student') {
      router.replace('/(student)');
    } else if (role === 'teacher') {
      router.replace('/(teacher)');
    } else {
      router.replace('/(admin)');
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMessage(null);
    const nextConfig = ROLE_OPTIONS.find((r) => r.role === role);
    if (nextConfig) {
      setIdentifier(nextConfig.demoId);
      setPassword('123456');
    }
  };

  const handleLogin = () => {
    setErrorMessage(null);
    const res = login(selectedRole, identifier, password);
    if (!res.success) {
      setErrorMessage(res.error ?? 'ເກີດຂໍ້ຜິດພາດໃນການເຂົ້າສູ່ລະບົບ');
      return;
    }
    navigateByRole(selectedRole);
  };

  const handleQuickDemoLogin = (role: UserRole, demoIdentifier?: string) => {
    setErrorMessage(null);
    const acc = quickLogin(role, demoIdentifier);
    if (acc) {
      navigateByRole(acc.role);
    }
  };

  const handleResetDemo = () => {
    showConfirm(
      'ຣີເຊັດຂໍ້ມູນທົດລອງ',
      'ທ່ານຕ້ອງການລ້າງຂໍ້ມູນທີ່ບັນທຶກໄວ້ ແລະ ກັບຄືນສູ່ຂໍ້ມູນເລີ່ມຕົ້ນແທ້ບໍ່?',
      async () => {
        await resetAllData();
        showAlert('ຣີເຊັດສຳເລັດ', 'ກັບຄືນສູ່ຂໍ້ມູນເລີ່ມຕົ້ນຂອງ ມ.ສ ຕານມີໄຊ ແລ້ວ.');
      },
      'ຣີເຊັດ',
      true
    );
  };

  const renderRoleIcon = (role: UserRole, color: string, size = 18) => {
    if (role === 'student') return <GraduationCap size={size} color={color} />;
    if (role === 'teacher') return <BookOpen size={size} color={color} />;
    return <ShieldCheck size={size} color={color} />;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View style={styles.heroSection}>
            <View style={[styles.logoBox, { backgroundColor: activeConfig.accent }]}>
              <GraduationCap size={34} color={Colors.textInverse} />
            </View>
            <Text style={styles.schoolTitle}>{SCHOOL_INFO.name}</Text>
            <Text style={styles.appSubtitle}>
              {SCHOOL_INFO.location} • ລະບົບຄຸ້ມຄອງໂຮງຮຽນ ແລະ ຕິດຕາມການຮຽນ
            </Text>
          </View>

          {/* Role Switcher Tabs */}
          <View style={styles.roleTabsContainer}>
            {ROLE_OPTIONS.map((item) => {
              const isActive = item.role === selectedRole;
              return (
                <TouchableOpacity
                  key={item.role}
                  activeOpacity={0.8}
                  onPress={() => handleRoleSelect(item.role)}
                  style={[
                    styles.roleTab,
                    isActive && {
                      backgroundColor: item.softBg,
                      borderColor: item.accent,
                    },
                  ]}
                >
                  {renderRoleIcon(
                    item.role,
                    isActive ? item.accent : Colors.textMuted,
                    18
                  )}
                  <Text
                    style={[
                      styles.roleTabText,
                      isActive && { color: item.accent, fontFamily: Fonts.semiBold },
                    ]}
                    numberOfLines={1}
                  >
                    {item.shortLabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Login Form Card */}
          <Card style={styles.formCard}>
            <View style={styles.formHeader}>
              <Text style={Typography.h3}>ເຂົ້າສູ່ລະບົບ</Text>
              <View
                style={[
                  styles.rolePill,
                  { backgroundColor: activeConfig.softBg, borderColor: activeConfig.border },
                ]}
              >
                <Text style={[styles.rolePillText, { color: activeConfig.accent }]}>
                  {activeConfig.label}
                </Text>
              </View>
            </View>

            {selectedRole === 'student' ? (
              <View style={styles.parentHintBanner}>
                <Text style={styles.parentHintText}>
                  ນັກຮຽນ ແລະ ຜູ້ປົກຄອງ ໃຊ້ລະຫັດນັກຮຽນດຽວກັນເພື່ອຕິດຕາມຄະແນນ, ການຂາດຮຽນ ແລະ ແຈ້ງເຕືອນ.
                </Text>
              </View>
            ) : null}

            {/* Identifier Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{activeConfig.idLabel}</Text>
              <View style={styles.inputWrapper}>
                <User size={18} color={Colors.textMuted} />
                <TextInput
                  style={styles.textInput}
                  value={identifier}
                  onChangeText={setIdentifier}
                  placeholder={activeConfig.idPlaceholder}
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ລະຫັດຜ່ານ</Text>
              <View style={styles.inputWrapper}>
                <Lock size={18} color={Colors.textMuted} />
                <TextInput
                  style={styles.textInput}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="ປ້ອນລະຫັດຜ່ານ"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  {showPassword ? (
                    <EyeOff size={18} color={Colors.textMuted} />
                  ) : (
                    <Eye size={18} color={Colors.textMuted} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {errorMessage ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <Button
              title="ເຂົ້າສູ່ລະບົບ"
              onPress={handleLogin}
              color={activeConfig.accent}
              icon={<LogIn size={18} color={Colors.textInverse} />}
              style={{ marginTop: Spacing.sm }}
            />
          </Card>

          {/* One-Tap Demo Accounts */}
          <View style={styles.demoSection}>
            <View style={styles.demoTitleRow}>
              <Sparkles size={15} color={Colors.primary} />
              <Text style={styles.demoHeading}>ທົດລອງເຂົ້າສູ່ລະບົບດ່ວນ (Demo Accounts)</Text>
            </View>

            <View style={styles.demoList}>
              {MOCK_AUTH_ACCOUNTS.map((account) => {
                const cfg = ROLE_OPTIONS.find((r) => r.role === account.role) ?? ROLE_OPTIONS[0];
                return (
                  <TouchableOpacity
                    key={account.id}
                    activeOpacity={0.75}
                    onPress={() => handleQuickDemoLogin(account.role, account.identifier)}
                    style={styles.demoCard}
                  >
                    <View
                      style={[
                        styles.demoIconWrap,
                        { backgroundColor: cfg.softBg, borderColor: cfg.border },
                      ]}
                    >
                      {renderRoleIcon(account.role, cfg.accent, 20)}
                    </View>
                    <View style={styles.demoInfo}>
                      <Text style={styles.demoName} numberOfLines={1}>
                        {account.displayName}
                      </Text>
                      <Text style={styles.demoSub} numberOfLines={1}>
                        {account.subtitle}
                      </Text>
                      <Text style={styles.demoCreds}>
                        ID: {account.identifier}  •  ລະຫັດ: {account.password}
                      </Text>
                    </View>
                    <View style={[styles.demoGoBtn, { backgroundColor: cfg.softBg }]}>
                      <Text style={[styles.demoGoText, { color: cfg.accent }]}>ເຂົ້າໃຊ້</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <Text style={styles.footerText}>
            ສົກຮຽນ {activeAcademicYear.name} • ພາກຮຽນ {activeAcademicYear.currentSemester === 1 ? 'I' : 'II'} • ບັນທຶກຂໍ້ມູນໃນເຄື່ອງອັດຕະໂນມັດ
          </Text>

          <TouchableOpacity onPress={handleResetDemo} style={styles.resetLinkBtn}>
            <RotateCcw size={13} color={Colors.textMuted} />
            <Text style={styles.resetLinkText}>ຣີເຊັດຂໍ້ມູນເລີ່ມຕົ້ນ</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xxxl,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logoBox: {
    width: 68,
    height: 68,
    borderRadius: Radius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    ...Shadows.floating,
  },
  schoolTitle: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 30,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  appSubtitle: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  roleTabsContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  roleTabText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  formCard: {
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  rolePill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  rolePillText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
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
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    minHeight: 48,
  },
  textInput: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textPrimary,
    paddingVertical: Spacing.sm,
  },
  errorBanner: {
    backgroundColor: Colors.dangerBg,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.danger,
  },
  demoSection: {
    marginBottom: Spacing.xl,
  },
  demoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.md,
  },
  demoHeading: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  demoList: {
    gap: Spacing.sm,
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
    ...Shadows.card,
  },
  demoIconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  demoInfo: {
    flex: 1,
  },
  demoName: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  demoSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  demoCreds: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
    marginTop: 2,
  },
  demoGoBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  demoGoText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
  },
  footerText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  parentHintBanner: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  parentHintText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.primaryDark,
  },
  resetLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: Spacing.sm,
    paddingVertical: 6,
  },
  resetLinkText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textMuted,
  },
});
