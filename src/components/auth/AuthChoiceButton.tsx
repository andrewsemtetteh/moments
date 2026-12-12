import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuthMetrics } from '@/components/auth/auth-metrics';
import { cardSurface, colorWithAlpha } from '@/components/ui/primitives';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  label: string;
  icon?: ReactNode;
  onPress: () => void;
  /**
   * 'filled' is the ink pill (Apple, the main action); 'outline' the bordered one; 'white' a
   * white pill with dark text (Apple and Google on the dark sign-in screens); 'ghost' just a
   * soft outline (the email option there).
   */
  variant?: 'filled' | 'outline' | 'white' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
};

/** The full-width pill used on the sign-up and sign-in pages (onboarding style). */
export function AuthChoiceButton({ label, icon, onPress, variant = 'outline', loading, disabled }: Props) {
  const { colors } = useTheme();
  // On the sign-in screens the pills shrink a little on short phones, so each screen fits.
  const m = useAuthMetrics();
  const fit = colors.softFields ? { height: m.button, borderRadius: m.button / 2 } : null;
  const filled = variant === 'filled';
  const fg = variant === 'white' ? '#1B1015' : filled ? colors.background : colors.text;
  const surface =
    variant === 'white'
      ? { backgroundColor: '#FFFFFF' }
      : variant === 'ghost'
        ? { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colorWithAlpha(colors.text, 0.35) }
        : filled
          ? { backgroundColor: colors.text }
          : cardSurface(colors);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.btn,
        // Filled: the ink pill (Apple's own look). Outline: the main app's card look, in the theme.
        surface,
        fit,
        { opacity: disabled && !loading ? 0.5 : pressed ? 0.85 : 1 },
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text style={[styles.label, { color: fg }]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: '100%' },
  // Shrinks (with adjustsFontSizeToFit) rather than running past the pill.
  label: { fontSize: 17, fontWeight: '800', flexShrink: 1 },
});
