import { Link, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text } from 'react-native';

import { SessionProvider } from '@/state/session';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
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
        <Stack.Screen
          name="index"
          options={{
            title: 'KI-Check',
            headerRight: () => (
              <Link href="/verlauf" style={{ color: colors.primary, fontSize: 16, fontWeight: '600', paddingHorizontal: 8 }}>
                <Text>Verlauf</Text>
              </Link>
            ),
          }}
        />
        <Stack.Screen name="pruefkarte" options={{ title: 'Prüfkarte' }} />
        <Stack.Screen name="antwort" options={{ title: 'Antwort', headerBackVisible: false }} />
        <Stack.Screen name="verlauf" options={{ title: 'Verlauf' }} />
      </Stack>
    </SessionProvider>
  );
}
