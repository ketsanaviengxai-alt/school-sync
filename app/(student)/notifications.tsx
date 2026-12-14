import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  CalendarCheck2,
  CheckCheck,
  FileText,
  Mail,
  MailOpen,
  Megaphone,
  ShieldAlert,
  Trash2,
} from 'lucide-react-native';
import { Badge, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { Colors, Fonts, Radius, Spacing } from '../../src/theme/theme';
import { NotificationType } from '../../src/types';

type FilterMode = 'all' | 'unread';

const TYPE_META: Record<
  NotificationType,
  { label: string; bg: string; color: string }
> = {
  absence: { label: 'ແຈ້ງຂາດຮຽນ', bg: Colors.dangerBg, color: Colors.danger },
  homework: { label: 'ວຽກບ້ານ', bg: Colors.primarySoft, color: Colors.primary },
  exam: { label: 'ສອບເສັງ', bg: Colors.warningBg, color: Colors.warning },
  announcement: { label: 'ປະກາດໂຮງຮຽນ', bg: Colors.infoBg, color: Colors.info },
  academic: { label: 'ການຮຽນ', bg: Colors.primarySoft, color: Colors.primary },
  conduct: { label: 'ຄຸນສົມບັດ', bg: Colors.successBg, color: Colors.success },
  leave: { label: 'ລາພັກ', bg: Colors.secondarySoft, color: Colors.secondary },
};

export default function StudentNotificationsScreen() {
  const {
    currentStudent,
    getStudentNotifications,
    isNotificationRead,
    toggleNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
    logout,
  } = useApp();

  const [filter, setFilter] = useState<FilterMode>('all');

  const myNotifications = useMemo(
    () => getStudentNotifications(currentStudent),
    [getStudentNotifications, currentStudent]
  );

  const unreadCount = useMemo(
    () => myNotifications.filter((n) => !isNotificationRead(n, currentStudent?.id)).length,
    [myNotifications, isNotificationRead, currentStudent?.id]
  );

  const readCount = myNotifications.length - unreadCount;

  const visibleList = useMemo(
    () =>
      filter === 'unread'
        ? myNotifications.filter((n) => !isNotificationRead(n, currentStudent?.id))
        : myNotifications,
    [myNotifications, filter, isNotificationRead, currentStudent?.id]
  );

  const renderIcon = (type: NotificationType, color: string) => {
    if (type === 'absence') return <AlertTriangle size={18} color={color} />;
    if (type === 'homework') return <BookOpen size={18} color={color} />;
    if (type === 'exam') return <FileText size={18} color={color} />;
    if (type === 'academic') return <Award size={18} color={color} />;
    if (type === 'conduct') return <ShieldAlert size={18} color={color} />;
    if (type === 'leave') return <CalendarCheck2 size={18} color={color} />;
    return <Megaphone size={18} color={color} />;
  };

  if (!currentStudent) return null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ກ່ອງແຈ້ງເຕືອນ"
        subtitle={
          unreadCount > 0 ? `ມີ ${unreadCount} ຂໍ້ຄວາມຍັງບໍ່ໄດ້ອ່ານ` : 'ອ່ານຄົບທຸກຂໍ້ຄວາມແລ້ວ'
        }
        accentColor={Colors.roles.student.primary}
        onLogout={logout}
      />

      {/* Filter & Actions Bar */}
      <View style={styles.topControls}>
        <View style={styles.filterRow}>
          <TouchableOpacity
            onPress={() => setFilter('all')}
            style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
              ທັງໝົດ ({myNotifications.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilter('unread')}
            style={[styles.filterChip, filter === 'unread' && styles.filterChipActive]}
          >
            <Text
              style={[
                styles.filterText,
                filter === 'unread' && styles.filterTextActive,
              ]}
            >
              ຍັງບໍ່ໄດ້ອ່ານ ({unreadCount})
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bulkActions}>
          {unreadCount > 0 ? (
            <TouchableOpacity
              onPress={() => markAllNotificationsRead(currentStudent.id)}
              style={styles.actionPill}
            >
              <CheckCheck size={14} color={Colors.primary} />
              <Text style={styles.markAllText}>ອ່ານທັງໝົດ</Text>
            </TouchableOpacity>
          ) : null}
          {readCount > 0 ? (
            <TouchableOpacity
              onPress={() => clearReadNotifications(currentStudent.id)}
              style={[styles.actionPill, { backgroundColor: Colors.surfaceSubtle }]}
            >
              <Trash2 size={13} color={Colors.textSecondary} />
              <Text style={[styles.markAllText, { color: Colors.textSecondary }]}>
                ລ້າງທີ່ອ່ານ
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {visibleList.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Bell size={34} color={Colors.textMuted} />}
              title={filter === 'unread' ? 'ບໍ່ມີຂໍ້ຄວາມທີ່ຍັງບໍ່ໄດ້ອ່ານ' : 'ບໍ່ມີແຈ້ງເຕືອນ'}
              description="ເມື່ອຄູ ຫຼື ໂຮງຮຽນສົ່ງແຈ້ງເຕືອນໃໝ່ ຈະສະແດງຢູ່ບ່ອນນີ້."
            />
          </Card>
        ) : (
          <View style={styles.listGap}>
            {visibleList.map((item) => {
              const meta = TYPE_META[item.type] ?? TYPE_META.announcement;
              const read = isNotificationRead(item, currentStudent.id);
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.85}
                  onPress={() => toggleNotificationRead(item.id, currentStudent.id)}
                >
                  <Card
                    style={[
                      styles.notiCard,
                      !read && {
                        borderLeftWidth: 3.5,
                        borderLeftColor: Colors.primary,
                        backgroundColor: '#FAFCFF',
                      },
                    ]}
                  >
                    <View style={styles.notiRow}>
                      <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
                        {renderIcon(item.type, meta.color)}
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.notiTitleRow}>
                          <Text style={styles.notiTitle} numberOfLines={2}>
                            {item.title}
                          </Text>
                          {!read ? <View style={styles.unreadDot} /> : null}
                        </View>
                        <Text style={styles.notiBody}>{item.message}</Text>
                        <View style={styles.notiFooter}>
                          <View style={styles.footerLeft}>
                            <Badge label={meta.label} variant="neutral" />
                            <Text style={styles.notiMeta}>
                              {item.senderName} • {item.createdAt}
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() => toggleNotificationRead(item.id, currentStudent.id)}
                            style={styles.readToggleBtn}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            {read ? (
                              <Mail size={13} color={Colors.textMuted} />
                            ) : (
                              <MailOpen size={13} color={Colors.primary} />
                            )}
                            <Text
                              style={[
                                styles.readToggleText,
                                !read && { color: Colors.primary },
                              ]}
                            >
                              {read ? 'ໝາຍວ່າຍັງບໍ່ອ່ານ' : 'ໝາຍວ່າອ່ານແລ້ວ'}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </Card>
                </TouchableOpacity>
              );
            })}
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
  topControls: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.textInverse,
    fontFamily: Fonts.semiBold,
  },
  bulkActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  markAllText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.primary,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  listGap: {
    gap: Spacing.sm,
  },
  notiCard: {
    padding: Spacing.md,
  },
  notiRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notiTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  notiTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
    flex: 1,
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    marginTop: 6,
  },
  notiBody: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  notiFooter: {
    marginTop: Spacing.sm,
    gap: 6,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  notiMeta: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
  },
  readToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingTop: 2,
  },
  readToggleText: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
  },
});
