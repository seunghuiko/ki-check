import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { SessionProvider } from '@/state/session';
import { StudyProvider } from '@/state/study';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <StudyProvider>
      <SessionProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerTransparent: false,
            headerStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
            headerTintColor: colors.primary,
            headerTitleStyle: { color: colors.text },
            contentStyle: { backgroundColor: colors.background },
            headerBackTitle: 'Zurück',
          }}
        >
          {/* Header buttons of the input screen depend on the study state, see index.tsx. */}
          <Stack.Screen name="index" options={{ title: 'KI-Check' }} />
          <Stack.Screen name="pruefkarte" options={{ title: 'Prüfkarte' }} />
          <Stack.Screen name="antwort" options={{ title: 'Antwort', headerBackVisible: false, headerLeft: () => null, gestureEnabled: false }} />
          <Stack.Screen name="verlauf" options={{ title: 'Verlauf' }} />
          <Stack.Screen name="studie" options={{ title: 'Studienleitung' }} />
          <Stack.Screen name="teilnahme" options={{ title: 'Teilnahme', headerBackVisible: false, headerLeft: () => null }} />
          <Stack.Screen
            name="fragebogen"
            options={{ title: 'Fragebogen', headerBackVisible: false, headerLeft: () => null, gestureEnabled: false }}
          />
          <Stack.Screen name="pause" options={{ title: 'Pause', headerBackVisible: false, headerLeft: () => null, gestureEnabled: false }} />
          <Stack.Screen name="ende" options={{ title: 'Geschafft', headerBackVisible: false, headerLeft: () => null, gestureEnabled: false }} />
        </Stack>
      </SessionProvider>
    </StudyProvider>
  );
}
