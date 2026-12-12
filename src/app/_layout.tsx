import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';

import { migrate } from '@/lib/db';
import { ThemeProvider, useTheme } from '@/theme';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="study-spaces.db" onInit={migrate}>
      <ThemeProvider>
        <RootNavigator />
      </ThemeProvider>
    </SQLiteProvider>
  );
}

function RootNavigator() {
  const { colors } = useTheme();

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.headerBackground },
          headerTintColor: colors.headerTint,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Green Lane Study Rooms' }} />
        <Stack.Screen
          name="add"
          options={{ title: 'Add Study Room', presentation: 'modal' }}
        />
        <Stack.Screen name="space/[id]" options={{ title: 'Room Details' }} />
        <Stack.Screen
          name="review"
          options={{ title: 'Write a Review', presentation: 'modal' }}
        />
        <Stack.Screen name="settings" options={{ title: 'Customize' }} />
      </Stack>
    </>
  );
}
