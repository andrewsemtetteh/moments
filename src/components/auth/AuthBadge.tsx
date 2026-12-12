import { StyleSheet, View } from 'react-native';

import { useAuthMetrics } from '@/components/auth/auth-metrics';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useTheme } from '@/hooks/useTheme';

/** A small rounded tile with one icon, above the title on the code and password screens. */
export function AuthBadge({ icon }: { icon: IconName }) {
  const { colors } = useTheme();
  const m = useAuthMetrics();
  return (
    <View style={[styles.badge, { width: m.badge, height: m.badge, borderRadius: m.badge / 3, backgroundColor: colors.surface }]}>
      <Icon name={icon} size={m.badgeIcon} color={colors.highlight} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { width: 78, height: 78, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});
