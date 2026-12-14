import React from 'react';
import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import {
  ClipboardList,
  FileCheck2,
  GraduationCap,
  Home,
  Users,
} from 'lucide-react-native';
import { useApp } from '../../src/context/AppContext';
import { Colors, Fonts } from '../../src/theme/theme';

export default function TeacherTabsLayout() {
  const { leaveRequests } = useApp();
  const pendingLeaves = leaveRequests.filter((r) => r.status === 'pending').length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.roles.teacher.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 82 : 66,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 22 : 8,
        },
        tabBarLabelStyle: {
          fontFamily: Fonts.medium,
          fontSize: 11,
          lineHeight: 16,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'ໜ້າຫຼັກ',
          tabBarIcon: ({ color, size }) => (
            <Home size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          title: 'ເຊັກຊື່',
          tabBarIcon: ({ color, size }) => (
            <ClipboardList size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="grading"
        options={{
          title: 'ຄະແນນ',
          tabBarIcon: ({ color, size }) => (
            <GraduationCap size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="leave-approvals"
        options={{
          title: 'ຄຳຂໍລາ',
          tabBarBadge: pendingLeaves > 0 ? pendingLeaves : undefined,
          tabBarBadgeStyle: {
            backgroundColor: Colors.warning,
            color: Colors.textInverse,
            fontSize: 10,
            fontFamily: Fonts.bold,
          },
          tabBarIcon: ({ color, size }) => (
            <FileCheck2 size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="students"
        options={{
          title: 'ນັກຮຽນ',
          tabBarIcon: ({ color, size }) => (
            <Users size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      {/* Hidden tab route opened from Teacher Dashboard or Student Directory */}
      <Tabs.Screen
        name="send-notification"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
