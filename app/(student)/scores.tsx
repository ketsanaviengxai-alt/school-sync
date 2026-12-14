import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Award, BookOpen, CheckCircle2, Trophy, XCircle } from 'lucide-react-native';
import { Badge, Card, EmptyState, ScreenHeader } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { ACADEMIC_MONTHS } from '../../src/data/mockData';
import { Colors, Fonts, Radius, Spacing, Typography } from '../../src/theme/theme';

type ScoreTab = 'monthly' | 'semester' | 'subject';

export default function StudentScoresScreen() {
  const { currentStudent, scores, semesterSummaries, logout } = useApp();
  const [activeTab, setActiveTab] = useState<ScoreTab>('monthly');
  const [selectedMonth, setSelectedMonth] = useState<string>('ທັນວາ');

  const studentScores = useMemo(
    () => scores.filter((s) => s.studentId === currentStudent?.id),
    [scores, currentStudent?.id]
  );

  const monthlyScores = useMemo(
    () => studentScores.filter((s) => s.month === selectedMonth),
    [studentScores, selectedMonth]
  );

  const monthlySummary = useMemo(() => {
    if (monthlyScores.length === 0) {
      return { total: 0, average: 0, passed: false };
    }
    const total = monthlyScores.reduce((acc, item) => acc + item.score, 0);
    const average = total / monthlyScores.length;
    return {
      total,
      average,
      passed: average >= 5.0,
    };
  }, [monthlyScores]);

  const subjectBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { subjectId: string; subjectName: string; scores: { month: string; score: number }[] }
    >();
    studentScores.forEach((s) => {
      const existing = map.get(s.subjectId);
      if (existing) {
        existing.scores.push({ month: s.month, score: s.score });
      } else {
        map.set(s.subjectId, {
          subjectId: s.subjectId,
          subjectName: s.subjectName,
          scores: [{ month: s.month, score: s.score }],
        });
      }
    });

    return Array.from(map.values()).map((entry) => {
      const avg =
        entry.scores.reduce((sum, item) => sum + item.score, 0) / entry.scores.length;
      const highest = Math.max(...entry.scores.map((i) => i.score));
      return {
        ...entry,
        average: avg,
        highest,
        passed: avg >= 5.0,
      };
    });
  }, [studentScores]);

  const studentSemesters = useMemo(
    () => semesterSummaries.filter((s) => s.studentId === currentStudent?.id),
    [semesterSummaries, currentStudent?.id]
  );

  const getScoreColor = (score: number) => {
    if (score >= 8.0) return Colors.success;
    if (score >= 5.0) return Colors.primary;
    return Colors.danger;
  };

  if (!currentStudent) return null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="ຄະແນນ ແລະ ການປະເມີນ"
        subtitle={`${currentStudent.fullName} • ຫ້ອງ ${currentStudent.className}`}
        accentColor={Colors.roles.student.primary}
        onLogout={logout}
      />

      {/* Segmented Control */}
      <View style={styles.tabBar}>
        {[
          { key: 'monthly' as const, label: 'ປະຈຳເດືອນ' },
          { key: 'semester' as const, label: 'ພາກຮຽນ' },
          { key: 'subject' as const, label: 'ແຍກວິຊາ' },
        ].map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.8}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tabItem, active && styles.tabItemActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* TAB 1: MONTHLY SCORES */}
        {activeTab === 'monthly' && (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.monthRow}
            >
              {ACADEMIC_MONTHS.map((m) => {
                const isSelected = m === selectedMonth;
                return (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setSelectedMonth(m)}
                    style={[styles.monthChip, isSelected && styles.monthChipActive]}
                  >
                    <Text
                      style={[
                        styles.monthChipText,
                        isSelected && styles.monthChipTextActive,
                      ]}
                    >
                      {m.includes('ສອບເສັງ') ? m : `ເດືອນ ${m}`}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {monthlyScores.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<BookOpen size={36} color={Colors.textMuted} />}
                  title={`ຍັງບໍ່ມີຄະແນນເດືອນ ${selectedMonth}`}
                  description="ຄູປະຈຳວິຊາຍັງບໍ່ໄດ້ບັນທຶກຄະແນນສຳລັບເດືອນນີ້."
                />
              </Card>
            ) : (
              <>
                <Card style={styles.summaryCard}>
                  <View style={styles.summaryTop}>
                    <View>
                      <Text style={styles.summaryLabel}>
                        ຜົນການຮຽນ {selectedMonth.includes('ສອບເສັງ') ? selectedMonth : `ເດືອນ ${selectedMonth}`}
                      </Text>
                      <Text style={styles.summaryBigValue}>
                        {monthlySummary.average.toFixed(2)}{' '}
                        <Text style={styles.summaryOutOf}>/ 10</Text>
                      </Text>
                    </View>
                    <Badge
                      label={monthlySummary.passed ? 'ຜ່ານ (ໄດ້)' : 'ບໍ່ຜ່ານ (ຕົກ)'}
                      variant={monthlySummary.passed ? 'success' : 'danger'}
                    />
                  </View>

                  <View style={styles.summaryStatsRow}>
                    <View style={styles.summaryStatBox}>
                      <Text style={styles.statCaption}>ຄະແນນລວມ</Text>
                      <Text style={styles.statVal}>{monthlySummary.total.toFixed(1)}</Text>
                    </View>
                    <View style={styles.summaryStatDivider} />
                    <View style={styles.summaryStatBox}>
                      <Text style={styles.statCaption}>ຈຳນວນວິຊາ</Text>
                      <Text style={styles.statVal}>{monthlyScores.length} ວິຊາ</Text>
                    </View>
                    <View style={styles.summaryStatDivider} />
                    <View style={styles.summaryStatBox}>
                      <Text style={styles.statCaption}>ອັນດັບຫ້ອງ</Text>
                      <Text style={styles.statVal}>
                        ທີ {currentStudent.classRank}/{currentStudent.totalInClass}
                      </Text>
                    </View>
                  </View>
                </Card>

                <View style={styles.listGap}>
                  {monthlyScores.map((item) => {
                    const barColor = getScoreColor(item.score);
                    const percent = Math.min(100, (item.score / item.maxScore) * 100);
                    return (
                      <Card key={item.id} style={styles.scoreItemCard}>
                        <View style={styles.scoreItemHeader}>
                          <Text style={styles.subjectName}>{item.subjectName}</Text>
                          <View style={styles.scoreRight}>
                            <Text style={[styles.scoreNumber, { color: barColor }]}>
                              {item.score.toFixed(1)}
                            </Text>
                            <Text style={styles.scoreMax}>/{item.maxScore}</Text>
                          </View>
                        </View>

                        <View style={styles.progressTrack}>
                          <View
                            style={[
                              styles.progressFill,
                              { width: `${percent}%`, backgroundColor: barColor },
                            ]}
                          />
                        </View>

                        <View style={styles.scoreItemFooter}>
                          <Text style={styles.teacherNote} numberOfLines={1}>
                            {item.teacherNote ? `ໝາຍເຫດ: ${item.teacherNote}` : 'ປະເມີນຕາມເກນມາດຕະຖານ'}
                          </Text>
                          <Badge
                            label={item.score >= 5 ? 'ຜ່ານ' : 'ຕົກ'}
                            variant={item.score >= 5 ? 'success' : 'danger'}
                          />
                        </View>
                      </Card>
                    );
                  })}
                </View>
              </>
            )}
          </>
        )}

        {/* TAB 2: SEMESTER RESULTS */}
        {activeTab === 'semester' && (
          <View style={styles.listGap}>
            {studentSemesters.map((sem) => (
              <Card key={sem.id} style={styles.semesterCard}>
                <View style={styles.semesterHeader}>
                  <View style={styles.semesterTitleRow}>
                    <View style={styles.trophyBox}>
                      <Trophy size={20} color={Colors.primary} />
                    </View>
                    <View>
                      <Text style={Typography.h3}>ພາກຮຽນ {sem.semester === 1 ? 'I' : 'II'}</Text>
                      <Text style={Typography.bodyMuted}>ສົກຮຽນ {sem.academicYear}</Text>
                    </View>
                  </View>
                  <Badge
                    label={sem.passed ? 'ຜ່ານພາກຮຽນ' : 'ບໍ່ຜ່ານ'}
                    variant={sem.passed ? 'success' : 'danger'}
                  />
                </View>

                <View style={styles.semesterMetricsGrid}>
                  <View style={styles.metricTile}>
                    <Text style={styles.metricLabel}>ຄະແນນລວມ</Text>
                    <Text style={styles.metricValue}>{sem.totalScore.toFixed(1)}</Text>
                  </View>
                  <View style={styles.metricTile}>
                    <Text style={styles.metricLabel}>ຄະແນນສະເລ່ຍ</Text>
                    <Text style={[styles.metricValue, { color: Colors.primary }]}>
                      {sem.averageScore.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.metricTile}>
                    <Text style={styles.metricLabel}>ອັນດັບ</Text>
                    <Text style={styles.metricValue}>
                      {sem.rank}/{sem.totalStudents}
                    </Text>
                  </View>
                  <View style={styles.metricTile}>
                    <Text style={styles.metricLabel}>ການຈັດປະເພດ</Text>
                    <Text style={[styles.metricValue, { color: Colors.success }]}>
                      {sem.classification}
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* TAB 3: SUBJECT BREAKDOWN */}
        {activeTab === 'subject' && (
          <View style={styles.listGap}>
            {subjectBreakdown.map((sub) => (
              <Card key={sub.subjectId} style={styles.scoreItemCard}>
                <View style={styles.scoreItemHeader}>
                  <View style={styles.subjectTitleWrap}>
                    <Award size={18} color={Colors.primary} />
                    <Text style={styles.subjectName}>{sub.subjectName}</Text>
                  </View>
                  <View style={styles.passRow}>
                    {sub.passed ? (
                      <CheckCircle2 size={16} color={Colors.success} />
                    ) : (
                      <XCircle size={16} color={Colors.danger} />
                    )}
                    <Text
                      style={[
                        styles.avgBadgeText,
                        { color: sub.passed ? Colors.success : Colors.danger },
                      ]}
                    >
                      ສະເລ່ຍ {sub.average.toFixed(2)}
                    </Text>
                  </View>
                </View>

                <View style={styles.monthScoreGrid}>
                  {sub.scores.map((ms) => (
                    <View key={ms.month} style={styles.monthScorePill}>
                      <Text style={styles.monthScoreLabel}>{ms.month}</Text>
                      <Text
                        style={[
                          styles.monthScoreVal,
                          { color: getScoreColor(ms.score) },
                        ]}
                      >
                        {ms.score.toFixed(1)}
                      </Text>
                    </View>
                  ))}
                  <View style={[styles.monthScorePill, { backgroundColor: Colors.primarySoft }]}>
                    <Text style={styles.monthScoreLabel}>ສູງສຸດ</Text>
                    <Text style={[styles.monthScoreVal, { color: Colors.primary }]}>
                      {sub.highest.toFixed(1)}
                    </Text>
                  </View>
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
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    padding: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  tabItemActive: {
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
    color: Colors.primary,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  monthRow: {
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  monthChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  monthChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  monthChipText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  monthChipTextActive: {
    color: Colors.textInverse,
    fontFamily: Fonts.semiBold,
  },
  summaryCard: {
    marginBottom: Spacing.lg,
    padding: Spacing.xl,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  summaryLabel: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  summaryBigValue: {
    fontFamily: Fonts.bold,
    fontSize: 32,
    lineHeight: 44,
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
  summaryOutOf: {
    fontFamily: Fonts.regular,
    fontSize: 16,
    color: Colors.textMuted,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
  },
  summaryStatBox: {
    flex: 1,
    alignItems: 'center',
  },
  summaryStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },
  statCaption: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textSecondary,
  },
  statVal: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  listGap: {
    gap: Spacing.md,
  },
  scoreItemCard: {
    padding: Spacing.lg,
  },
  scoreItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  subjectTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  subjectName: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  scoreRight: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  scoreNumber: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 28,
    fontVariant: ['tabular-nums'],
  },
  scoreMax: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textMuted,
    marginLeft: 2,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.full,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.full,
  },
  scoreItemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  teacherNote: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
    flex: 1,
  },
  semesterCard: {
    padding: Spacing.xl,
  },
  semesterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  semesterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  trophyBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  semesterMetricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  metricTile: {
    width: '48%',
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  metricLabel: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  metricValue: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  passRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  avgBadgeText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    lineHeight: 20,
  },
  monthScoreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  monthScorePill: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    minWidth: 72,
  },
  monthScoreLabel: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.textSecondary,
  },
  monthScoreVal: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 22,
  },
});
