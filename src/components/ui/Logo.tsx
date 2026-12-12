import { View, type StyleProp, type ViewStyle } from 'react-native';

import { HeartLoopMark } from '@/components/ui/HeartLoopMark';
import { useTheme } from '@/hooks/useTheme';

/** The mark's coral (assets/branding/moments-heart-loop). */
const CORAL = '#FF4D6D';

type LogoMarkProps = {
  size?: number;
  /** Force the bold small-size cut (used automatically below 64 px wide). */
  simple?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Draw the mark in one other colour (e.g. white on a vivid background). */
  color?: string;
};

/**
 * The Moments mark: the heart loop (assets/branding/moments-heart-loop), one coral line
 * drawing an open heart that sweeps away into a tail and a dot. It sits centred in a
 * `size` square so it drops in wherever the old square mark was; the bold cut takes over
 * at small sizes. The previous mark (E8) is in assets/branding/moments-e8.
 */
export function LogoMark({ size = 72, simple, style, color = CORAL }: LogoMarkProps) {
  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <HeartLoopMark width={size} color={color} variant={simple ? 'bold' : undefined} />
    </View>
  );
}

export function LogoBadge({ size = 88 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surfaceElevated,
        borderWidth: 1,
        borderColor: colors.border,
      }}>
      <LogoMark size={size * 0.62} />
    </View>
  );
}
