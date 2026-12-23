import { Link, type Href } from 'expo-router';
import { Text } from 'react-native';

import { colors } from '@/theme';

export function HeaderLink({ href, label, accessibilityLabel }: { href: Href; label: string; accessibilityLabel?: string }) {
  return (
    <Link href={href} accessibilityLabel={accessibilityLabel ?? label} style={{ paddingHorizontal: 8 }}>
      <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>{label}</Text>
    </Link>
  );
}
