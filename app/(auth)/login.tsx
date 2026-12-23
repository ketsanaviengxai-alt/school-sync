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
  AlertCircle,
  Eye,
  EyeOff,
  GraduationCap,
  Info,
  Lock,
  LogIn,
  RotateCcw,
  User,
} from 'lucide-react-native';
import { useApp } from '../../src/context/AppContext';
import { MOCK_AUTH_ACCOUNTS, SCHOOL_INFO } from '../../src/data/mockData';
import { Colors, Fonts, Radius, Shadows, Spacing, Typography } from '../../src/theme/theme';
import { AuthAccount, UserRole } from '../../src/types';
import { Button, Card } from '../../src/components/ui';
import { showAlert, showConfirm } from '../../src/utils/alerts';
import { normalizeLoginId } from '../../src/utils/idHelpers';

export default function LoginScreen() {
  const router = useRouter();
  const { login, activeAcademicYear, resetAllData } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const navigateByRole = (role: UserRole) => {
    if (role === 'student') {
      router.replace('/(student)');
    } else if (role === 'teacher') {
      router.replace('/(teacher)');
    } else {
      router.replace('/(admin)');
    }
  };

  const handleLogin = () => {
    setErrorMessage(null);
    const normalizedId = identifier.trim().toUpperCase();
    const res = login(normalizedId, password);
    if (!res.success || !res.account) {
      setErrorMessage(res.error ?? 'ເກີດຂໍ້ຜິດພາດໃນການເຂົ້າສູ່ລະບົບ');
      return;
    }
    navigateByRole(res.account.role);
  };

  const handleFillDemoAccount = (account: AuthAccount) => {
    setErrorMessage(null);
    setIdentifier(normalizeLoginId(account.identifier));
    setPassword(account.password);
  };

  const handleResetDemo = () => {
    showConfirm(
      'ຣີເຊັດຂໍ້ມູນທົດລອງ',
      'ທ່ານຕ້ອງການລ້າງຂໍ້ມູນທີ່ບັນທຶກໄວ້ ແລະ ກັບຄືນສູ່ຂໍ້ມູນເລີ່ມຕົ້ນແທ້ບໍ່?',
      async () => {
        await resetAllData();
        setErrorMessage(null);
        showAlert('ຣີເຊັດສຳເລັດ', 'ກັບຄືນສູ່ຂໍ້ມູນເລີ່ມຕົ້ນຂອງ ມ.ສ ຕານມີໄຊ ແລ້ວ.');
      },
      'ຣີເຊັດ',
      true
    );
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
            <View style={styles.logoBox}>
              <GraduationCap size={34} color={Colors.textInverse} />
            </View>
            <Text style={styles.schoolTitle}>{SCHOOL_INFO.name}</Text>
            <Text style={styles.appSubtitle}>
              {SCHOOL_INFO.location} • ລະບົບຄຸ້ມຄອງໂຮງຮຽນ ແລະ ຕິດຕາມການຮຽນ
            </Text>
          </View>

          {/* Single Unified Login Form Card */}
          <Card style={styles.formCard}>
            <View style={styles.formHeader}>
              <Text style={Typography.h3}>ເຂົ້າສູ່ລະບົບ</Text>
              <Text style={styles.formSubtitle}>
                ໃຊ້ໄດ້ທັງ ນັກຮຽນ/ຜູ້ປົກຄອງ (TMX), ຄູ-ອາຈານ (TCH) ແລະ ວິຊາການ (AC)
              </Text>
            </View>

            {/* Single ID Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ລະຫັດເຂົ້າສູ່ລະບົບ</Text>
              <View style={styles.inputWrapper}>
                <User size={18} color={Colors.textMuted} />
                <TextInput
                  style={styles.textInput}
                  value={identifier}
                  onChangeText={(text) => {
                    setIdentifier(text);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="ເຊັ່ນ: TMX01, TCH01 ຫຼື AC01"
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Single Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ລະຫັດຜ່ານ</Text>
              <View style={styles.inputWrapper}>
                <Lock size={18} color={Colors.textMuted} />
                <TextInput
                  style={styles.textInput}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="ປ້ອນລະຫັດຜ່ານ"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="go"
                  onSubmitEditing={handleLogin}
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
                <AlertCircle size={16} color={Colors.danger} style={{ marginTop: 2 }} />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <Button
              title="ເຂົ້າສູ່ລະບົບ"
              onPress={handleLogin}
              color={Colors.primary}
              icon={<LogIn size={18} color={Colors.textInverse} />}
              style={{ marginTop: Spacing.sm }}
            />
          </Card>

          {/* Seeded Demo Credentials Reference (tap to fill the form above) */}
          <View style={styles.demoSection}>
            <View style={styles.demoTitleRow}>
              <Info size={15} color={Colors.primary} />
              <Text style={styles.demoHeading}>
                ບັນຊີທົດລອງ (ແຕະເພື່ອປ້ອນລະຫັດ • ລະຫັດຜ່ານ: 123456)
              </Text>
            </View>

            <Card style={styles.demoListCard}>
              {MOCK_AUTH_ACCOUNTS.map((account, index) => {
                const isSelected =
                  normalizeLoginId(identifier) === normalizeLoginId(account.identifier);
                return (
                  <TouchableOpacity
                    key={account.id}
                    activeOpacity={0.7}
                    onPress={() => handleFillDemoAccount(account)}
                    style={[
                      styles.demoRow,
                      index < MOCK_AUTH_ACCOUNTS.length - 1 && styles.demoRowDivider,
                      isSelected && styles.demoRowSelected,
                    ]}
                  >
                    <Text style={styles.demoCodeText}>{account.identifier}</Text>
                    <View style={styles.demoInfo}>
                      <Text style={styles.demoName} numberOfLines={1}>
                        {account.displayName}
                      </Text>
                      <Text style={styles.demoSub} numberOfLines={1}>
                        {account.subtitle}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </Card>
          </View>

          <Text style={styles.footerText}>
            ສົກຮຽນ {activeAcademicYear.name} • ພາກຮຽນ{' '}
            {activeAcademicYear.currentSemester === 1 ? 'I' : 'II'} • ບັນທຶກຂໍ້ມູນໃນເຄື່ອງອັດຕະໂນມັດ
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
    maxWidth: 500,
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
    backgroundColor: Colors.primary,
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
  formCard: {
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  formHeader: {
    marginBottom: Spacing.lg,
  },
  formSubtitle: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 19,
    color: Colors.textSecondary,
    marginTop: 3,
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
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.dangerBg,
    borderWidth: 1,
    borderColor: Colors.dangerBorder,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    flex: 1,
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
    marginBottom: Spacing.sm,
  },
  demoHeading: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  demoListCard: {
    padding: 0,
    overflow: 'hidden',
  },
  demoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
  },
  demoRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  demoRowSelected: {
    backgroundColor: Colors.primarySoft,
  },
  demoCodeText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.primary,
    minWidth: 56,
  },
  demoInfo: {
    flex: 1,
  },
  demoName: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  demoSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  footerText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textMuted,
    textAlign: 'center',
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
