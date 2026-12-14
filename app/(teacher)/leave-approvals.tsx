import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, CheckCircle2, FileCheck2, XCircle } from 'lucide-react-native';
import { Badge, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { Colors, Fonts, Radius, Spacing } from '../../src/theme/theme';
import { showAlert } from '../../src/utils/alerts';

type TabFilter = 'pending' | 'reviewed';

export default function TeacherLeaveApprovalsScreen() {
  const { leaveRequests, reviewLeaveRequest, logout } = useApp();
  const [activeTab, setActiveTab] = useState<TabFilter>('pending');
  const [notesByReq, setNotesByReq] = useState<Record<string, string>>({});

  const pendingList = useMemo(
    () => leaveRequests.filter((r) => r.status === 'pending'),
    [leaveRequests]
  );

  const reviewedList = useMemo(
    () => leaveRequests.filter((r) => r.status !== 'pending'),
    [leaveRequests]
  );

  const visibleList = activeTab === 'pending' ? pendingList : reviewedList;

  const handleDecision = (
    id: string,
    studentName: string,
    decision: 'approved' | 'rejected'
  ) => {
    reviewLeaveRequest(id, decision, notesByReq[id]);
    showAlert(
      decision === 'approved' ? 'ອະນຸມັດແລ້ວ' : 'ປະຕິເສດແລ້ວ',
      `ດຳເນີນການຄຳຂໍລາພັກຂອງ ${studentName} ແລະ ສົ່ງແຈ້ງເຕືອນຫານັກຮຽນແລ້ວ.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ອະນຸມັດຄຳຂໍລາພັກ"
        subtitle={`ລໍຖ້າພິຈາລະນາ ${pendingList.length} ລາຍການ`}
        accentColor={Colors.roles.teacher.primary}
        onLogout={logout}
      />

      {/* Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => setActiveTab('pending')}
          style={[styles.tabBtn, activeTab === 'pending' && styles.tabBtnActive]}
        >
          <Text
            style={[styles.tabText, activeTab === 'pending' && styles.tabTextActive]}
          >
            ລໍຖ້າອະນຸມັດ ({pendingList.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('reviewed')}
          style={[styles.tabBtn, activeTab === 'reviewed' && styles.tabBtnActive]}
        >
          <Text
            style={[styles.tabText, activeTab === 'reviewed' && styles.tabTextActive]}
          >
            ດຳເນີນການແລ້ວ ({reviewedList.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {visibleList.length === 0 ? (
          <Card>
            <EmptyState
              icon={<FileCheck2 size={36} color={Colors.textMuted} />}
              title={
                activeTab === 'pending'
                  ? 'ບໍ່ມີຄຳຂໍລາພັກທີ່ລໍຖ້າອະນຸມັດ'
                  : 'ຍັງບໍ່ມີປະຫວັດການອະນຸມັດ'
              }
            />
          </Card>
        ) : (
          <View style={styles.listGap}>
            {visibleList.map((req) => (
              <Card key={req.id} style={styles.reqCard}>
                <View style={styles.reqHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.studentName}>{req.studentName}</Text>
                    <Text style={styles.classMeta}>
                      ຫ້ອງ {req.className} • ສົ່ງເມື່ອ {req.submittedAt}
                    </Text>
                  </View>
                  <Badge
                    label={
                      req.status === 'pending'
                        ? 'ລໍຖ້າອະນຸມັດ'
                        : req.status === 'approved'
                        ? 'ອະນຸມັດແລ້ວ'
                        : 'ປະຕິເສດ'
                    }
                    variant={
                      req.status === 'pending'
                        ? 'warning'
                        : req.status === 'approved'
                        ? 'success'
                        : 'danger'
                    }
                  />
                </View>

                <View style={styles.datePill}>
                  <Calendar size={14} color={Colors.secondary} />
                  <Text style={styles.dateText}>
                    {req.startDate === req.endDate
                      ? `ວັນທີລາ: ${req.startDate}`
                      : `ວັນທີລາ: ${req.startDate} ຫາ ${req.endDate}`}
                  </Text>
                </View>

                <View style={styles.reasonBox}>
                  <Text style={styles.reasonLabel}>ເຫດຜົນ:</Text>
                  <Text style={styles.reasonText}>{req.reason}</Text>
                </View>

                {req.status === 'pending' ? (
                  <>
                    <TextInput
                      style={styles.reviewInput}
                      value={notesByReq[req.id] ?? ''}
                      onChangeText={(txt) =>
                        setNotesByReq((prev) => ({ ...prev, [req.id]: txt }))
                      }
                      placeholder="ຄຳເຫັນຄູ (ບໍ່ບັງຄັບ)..."
                      placeholderTextColor={Colors.textMuted}
                    />
                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() =>
                          handleDecision(req.id, req.studentName, 'rejected')
                        }
                        style={[styles.decisionBtn, styles.rejectBtn]}
                      >
                        <XCircle size={16} color={Colors.danger} />
                        <Text style={[styles.decisionText, { color: Colors.danger }]}>
                          ປະຕິເສດ
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() =>
                          handleDecision(req.id, req.studentName, 'approved')
                        }
                        style={[styles.decisionBtn, styles.approveBtn]}
                      >
                        <CheckCircle2 size={16} color={Colors.textInverse} />
                        <Text style={[styles.decisionText, { color: Colors.textInverse }]}>
                          ອະນຸມັດ
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : req.reviewNote ? (
                  <Text style={styles.reviewedByText}>
                    {req.reviewedBy}: {req.reviewNote}
                  </Text>
                ) : null}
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
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: Colors.surface,
  },
  tabText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  tabTextActive: {
    fontFamily: Fonts.semiBold,
    color: Colors.secondary,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  listGap: {
    gap: Spacing.md,
  },
  reqCard: {
    padding: Spacing.lg,
  },
  reqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  studentName: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  classMeta: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.secondarySoft,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
    marginBottom: Spacing.sm,
  },
  dateText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.secondary,
  },
  reasonBox: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  reasonLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textMuted,
  },
  reasonText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  decisionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: Radius.md,
  },
  rejectBtn: {
    backgroundColor: Colors.dangerBg,
  },
  approveBtn: {
    backgroundColor: Colors.success,
  },
  decisionText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 20,
  },
  reviewedByText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  reviewInput: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
});
