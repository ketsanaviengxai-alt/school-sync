import React from 'react';
import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import {
  ArrowUpCircle,
  BarChart3,
  Database,
  LayoutDashboard,
} from 'lucide-react-native';
import { Colors, Fonts } from '../../src/theme/theme';

export default function AdminTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.roles.admin.primary,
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
