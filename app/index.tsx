import React from 'react';
import { Redirect } from 'expo-router';
import { useApp } from '../src/context/AppContext';

export default function Index() {
  const { currentUser, isHydrated } = useApp();

  if (!isHydrated) {
    return null;
  }

  if (!currentUser) {
    return <Redirect href="/(auth)/login" />;
  }

  if (currentUser.role === 'student') {
    return <Redirect href="/(student)" />;
  }

  if (currentUser.role === 'teacher') {
    return <Redirect href="/(teacher)" />;
  }

  return <Redirect href="/(admin)" />;
}
