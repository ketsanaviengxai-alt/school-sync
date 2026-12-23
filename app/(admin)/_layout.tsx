import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowUpCircle,
  BarChart3,
  Database,
  LayoutDashboard,
} from 'lucide-react-native';
import { Colors, Fonts } from '../../src/theme/theme';

export default function AdminTabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarLabelPosition: 'below-icon',
        tabBarActiveTintColor: Colors.roles.admin.primary,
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
            <LayoutDashboard size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="master-data"
        options={{
          title: 'ຈັດການຂໍ້ມູນ',
          tabBarIcon: ({ color, size }) => (
            <Database size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="registration"
        options={{
          title: 'ເລື່ອນຊັ້ນ',
          tabBarIcon: ({ color, size }) => (
            <ArrowUpCircle size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: 'ລາຍງານ',
          tabBarIcon: ({ color, size }) => (
            <BarChart3 size={size - 2} color={color} strokeWidth={1.9} />
          ),
        }}
      />
    </Tabs>
  );
}
