import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Award,
  Bell,
  CalendarDays,
  ClipboardCheck,
  Home,
} from 'lucide-react-native';
import { useApp } from '../../src/context/AppContext';
import { Colors, Fonts } from '../../src/theme/theme';

export default function StudentTabsLayout() {
  const insets = useSafeAreaInsets();
  const { getUnreadNotificationCount, currentStudent } = useApp();

  const unreadCount = getUnreadNotificationCount(currentStudent);
  const bottomPadding = Math.max(insets.bottom, 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarLabelPosition: 'below-icon',
        tabBarActiveTintColor: Colors.roles.student.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 66 + bottomPadding,
          paddingTop: 8,
          paddingBottom: bottomPadding,
        },
        tabBarIconStyle: {
          height: 24,
          width: 28,
        },
        tabBarLabelStyle: {
          fontFamily: Fonts.medium,
          fontSize: 11,
          lineHeight: 18,
          marginTop: 2,
          paddingBottom: 2,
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
        name="scores"
        options={{
          title: 'ຄະແນນ',
          tabBarIcon: ({ color, size }) => (
            <Award size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          title: 'ການຂາດ',
          tabBarIcon: ({ color, size }) => (
            <ClipboardCheck size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'ຕາຕະລາງ',
          tabBarIcon: ({ color, size }) => (
            <CalendarDays size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'ແຈ້ງເຕືອນ',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: Colors.danger,
            color: Colors.textInverse,
            fontSize: 10,
            fontFamily: Fonts.bold,
          },
          tabBarIcon: ({ color, size }) => (
            <Bell size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
    </Tabs>
  );
}
