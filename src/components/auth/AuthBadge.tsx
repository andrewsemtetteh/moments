import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useTheme } from '@/hooks/useTheme';

/** A small rounded tile with one icon, above the title on the code and password screens. */
export function AuthBadge({ icon }: { icon: IconName }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: colors.surface }]}>
      <Icon name={icon} size={36} color={colors.highlight} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { width: 78, height: 78, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});
