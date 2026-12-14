import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Send } from 'lucide-react-native';
import { Badge, Button, Card, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';
import { NotificationType } from '../../src/types';
import { showAlert } from '../../src/utils/alerts';

const NOTI_TYPES: { type: NotificationType; label: string }[] = [
  { type: 'absence', label: 'ແຈ້ງຂາດຮຽນ' },
  { type: 'homework', label: 'ວຽກບ້ານ' },
  { type: 'exam', label: 'ສອບເສັງ' },
  { type: 'announcement', label: 'ປະກາດທົ່ວໄປ' },
  { type: 'academic', label: 'ການຮຽນ' },
  { type: 'conduct', label: 'ຄຸນສົມບັດ' },
];

export default function TeacherSendNotificationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ studentId?: string; classId?: string }>();
  const { classes, students, notifications, sendNotification, logout } = useApp();

  const [targetType, setTargetType] = useState<'class' | 'student'>(
    params.studentId ? 'student' : 'class'
  );
  const [selectedClassId, setSelectedClassId] = useState(
    params.classId ?? classes[0]?.id ?? 'cls-5-1'
  );
  const [selectedStudentId, setSelectedStudentId] = useState(
    params.studentId ?? students[0]?.id ?? 'stu-1'
  );
  const [notiType, setNotiType] = useState<NotificationType>('homework');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (params.studentId) {
      setTargetType('student');
      setSelectedStudentId(params.studentId);
    } else if (params.classId) {
      setTargetType('class');
      setSelectedClassId(params.classId);
    }
  }, [params.studentId, params.classId]);

  const activeStudents = students.filter((s) => s.status === 'active');

  const getTargetLabel = (tType: 'student' | 'class' | 'all', tId?: string) => {
    if (tType === 'all') return 'ທັງໂຮງຮຽນ';
    if (tType === 'class') {
      const cls = classes.find((c) => c.id === tId);
      return cls ? `ຫ້ອງ ${cls.name}` : 'ທັງຫ້ອງ';
    }
    const stu = students.find((s) => s.id === tId);
    return stu ? stu.fullName : 'ສ່ວນບຸກຄົນ';
  };

  const handleSend = () => {
    if (!title.trim() || !message.trim()) {
      showAlert('ຂໍ້ມູນບໍ່ຄົບຖ້ວນ', 'ກະລຸນາປ້ອນຫົວຂໍ້ ແລະ ເນື້ອໃນແຈ້ງເຕືອນ.');
      return;
    }

    const targetId = targetType === 'class' ? selectedClassId : selectedStudentId;

    sendNotification({
      title: title.trim(),
      message: message.trim(),
      type: notiType,
      targetType,
      targetId,
    });

    const recipientLabel = getTargetLabel(targetType, targetId);
    setTitle('');
    setMessage('');
    showAlert(
      'ສົ່ງແຈ້ງເຕືອນສຳເລັດ',
      `ສົ່ງຂໍ້ຄວາມໄປຫາ ${recipientLabel} ແລ້ວ. ນັກຮຽນ ແລະ ຜູ້ປົກຄອງຈະເຫັນໃນກ່ອງແຈ້ງເຕືອນທັນທີ.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ສົ່ງແຈ້ງເຕືອນ"
        subtitle="ສົ່ງຂໍ້ຄວາມຫານັກຮຽນສະເພາະຄົນ ຫຼື ທັງຫ້ອງຮຽນ"
        accentColor={Colors.roles.teacher.primary}
        onLogout={logout}
        rightElement={
          <TouchableOpacity onPress={() => router.back()} style={styles.backPill}>
            <ArrowLeft size={16} color={Colors.secondary} />
            <Text style={styles.backText}>ກັບຄືນ</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.formCard}>
          {/* Target Mode */}
          <Text style={styles.label}>ຜູ້ຮັບແຈ້ງເຕືອນ</Text>
          <View style={styles.modeRow}>
            <TouchableOpacity
              onPress={() => setTargetType('class')}
              style={[styles.modeBtn, targetType === 'class' && styles.modeBtnActive]}
            >
              <Text
                style={[
                  styles.modeText,
                  targetType === 'class' && styles.modeTextActive,
                ]}
              >
                ທັງຫ້ອງຮຽນ
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setTargetType('student')}
              style={[styles.modeBtn, targetType === 'student' && styles.modeBtnActive]}
            >
              <Text
                style={[
                  styles.modeText,
                  targetType === 'student' && styles.modeTextActive,
                ]}
              >
                ນັກຮຽນສະເພາະຄົນ
              </Text>
            </TouchableOpacity>
          </View>

          {/* Target Picker */}
          {targetType === 'class' ? (
            <>
              <Text style={styles.label}>ເລືອກຫ້ອງຮຽນ</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {classes.map((cls) => {
                  const active = cls.id === selectedClassId;
                  return (
                    <TouchableOpacity
                      key={cls.id}
                      onPress={() => setSelectedClassId(cls.id)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        ຫ້ອງ {cls.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </>
          ) : (
            <>
              <Text style={styles.label}>ເລືອກນັກຮຽນ</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {activeStudents.map((stu) => {
                  const active = stu.id === selectedStudentId;
                  return (
                    <TouchableOpacity
                      key={stu.id}
                      onPress={() => setSelectedStudentId(stu.id)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {stu.fullName} ({stu.className})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </>
          )}

          {/* Category */}
          <Text style={[styles.label, { marginTop: Spacing.md }]}>ປະເພດແຈ້ງເຕືອນ</Text>
          <View style={styles.typeWrap}>
            {NOTI_TYPES.map((item) => {
              const active = item.type === notiType;
              return (
                <TouchableOpacity
                  key={item.type}
                  onPress={() => setNotiType(item.type)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Title & Message */}
          <Text style={[styles.label, { marginTop: Spacing.md }]}>ຫົວຂໍ້ແຈ້ງເຕືອນ</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="ເຊັ່ນ: ແຈ້ງສົ່ງວຽກບ້ານວິຊາຄະນິດສາດ"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={[styles.label, { marginTop: Spacing.md }]}>ເນື້ອໃນຂໍ້ຄວາມ</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={message}
            onChangeText={setMessage}
            placeholder="ພິມລາຍລະອຽດແຈ້ງເຕືອນ..."
            placeholderTextColor={Colors.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <Button
            title="ສົ່ງແຈ້ງເຕືອນ"
            onPress={handleSend}
            color={Colors.secondary}
            icon={<Send size={17} color={Colors.textInverse} />}
            style={{ marginTop: Spacing.lg }}
          />
        </Card>

        {/* Recently Sent */}
        <Text style={[Typography.h3, { marginBottom: Spacing.sm }]}>
          ແຈ້ງເຕືອນທີ່ສົ່ງຫຼ້າສຸດ ({notifications.length})
        </Text>
        <View style={styles.listGap}>
          {notifications.slice(0, 5).map((item) => (
            <Card key={item.id} style={styles.sentCard}>
              <View style={styles.sentHeader}>
                <Text style={styles.sentTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Badge
                  label={getTargetLabel(item.targetType, item.targetId)}
                  variant="secondary"
                />
              </View>
              <Text style={styles.sentBody} numberOfLines={2}>
                {item.message}
              </Text>
              <Text style={styles.sentMeta}>
                {item.senderName} • {item.createdAt}
              </Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secondarySoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.full,
  },
  backText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.secondary,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  formCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  label: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  modeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: Colors.secondarySoft,
    borderColor: Colors.secondary,
  },
  modeText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  modeTextActive: {
    color: Colors.secondary,
    fontFamily: Fonts.semiBold,
  },
  chipRow: {
    gap: Spacing.sm,
  },
  typeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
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
  textArea: {
    minHeight: 100,
  },
  listGap: {
    gap: Spacing.sm,
  },
  sentCard: {
    padding: Spacing.md,
  },
  sentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 4,
  },
  sentTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
    flex: 1,
  },
  sentBody: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  sentMeta: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
    marginTop: 4,
  },
});
