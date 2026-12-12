import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';

const CORAL = '#FF4D6D';
const INK = '#2B1B16';
const IVORY = '#FFF9F4';

type Props = {
  stage: { w: number; h: number };
  active: boolean;
  reduce: boolean;
  /** The page's side padding: the side cards run past it, off the screen edges. */
  bleed?: number;
  fontFamily?: string;
};

/** Stacked signature from the approved playful welcome concept. */
export function PlayfulWelcomeBrand({ scale = 1, fontFamily }: { scale?: number; fontFamily?: string }) {
  return (
    <View style={[styles.brand, { height: 70 * scale }]} accessible accessibilityRole="image" accessibilityLabel="Moments">
      <Svg width={100 * scale} height={32 * scale} viewBox="0 0 100 32">
        <G fill="none" stroke={CORAL} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M50 28 C43 23 36 17 36 10 C36 2 45 0 50 8 C55 0 65 2 65 10 C65 17 57 23 50 28 Z" />
          <Path d="M3 29 C15 27 27 33 36 29" />
          <Path d="M65 29 C76 32 86 27 97 29" />
        </G>
        <Circle cx={63} cy={29} r={2.1} fill={CORAL} />
      </Svg>
      <Text style={[styles.wordmark, { fontSize: 28 * scale, lineHeight: 31 * scale, fontFamily }]}>moments</Text>
    </View>
  );
}

/**
 * Three real game previews on a 390 x 370 grid, laid straight on the page: the front
 * card sits near the top and the side cards run off both screen edges. The grid scales
 * with the full screen width, and with the stage height on short screens.
 */
export function PlayfulWelcomeArt({ stage, active, reduce, bleed = 22, fontFamily }: Props) {
  const fullWidth = stage.w + bleed * 2;
  // On wide screens the cards stop growing a little past the column, not at the screen edge.
  const k = Math.min(Math.min(fullWidth, stage.w + 88) / 390, stage.h / 384);
  const left = (stage.w - 390 * k) / 2;
  // Sits at the bottom of its box, just above the headline, so the cards and the text
  // read as one group on every screen; any spare height goes above, under the story bars.
  // (14k leaves room for the spark lines above the front card.)
  const top = Math.max(stage.h - 384 * k, 0) + 14 * k;
  const arrive = useSharedValue(1);
  useEffect(() => {
    if (!active || reduce) {
      arrive.value = 1;
      return;
    }
    arrive.value = 0;
    arrive.value = withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) });
  }, [active, reduce, arrive]);
  const leftMotion = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - arrive.value) * 22 }, { rotate: `${-18 * arrive.value}deg` }] }));
  const rightMotion = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - arrive.value) * -22 }, { rotate: `${18 * arrive.value}deg` }] }));
  const frontMotion = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - arrive.value) * 10 }, { rotate: `${4 * arrive.value}deg` }] }));
  // Card lettering is part of this accessible illustration. Keep its scale tied to
  // the artwork so device text settings cannot push labels out of the fixed cards.
  const rounded = { fontFamily };

  return (
    <View style={StyleSheet.absoluteFill} accessible accessibilityLabel="Couples games: Would You Rather, How well do you know me, and Today's question">
      <Animated.View style={[styles.sideCard, { left: left + 13 * k, top: top + 46 * k, width: 157 * k, height: 233 * k, borderRadius: 18 * k, backgroundColor: '#FFE0E2', padding: 9 * k, paddingTop: 17 * k }, leftMotion]}>
        <Text allowFontScaling={false} style={[styles.sideTitle, rounded, { fontSize: 18.5 * k, lineHeight: 22 * k, width: 98 * k }]}>{'How well\ndo you\nknow me?'}</Text>
        <View style={{ marginTop: 22 * k, marginLeft: 8 * k, width: 66 * k, height: 68 * k }}>
          <Svg width="100%" height="100%" viewBox="0 0 76 80">
            <Path d="M39 70 C28 62 9 47 9 32 C9 16 28 11 38 25 C48 8 68 16 68 31 C68 48 48 65 39 70 Z" fill="#F8A0AD" stroke={INK} strokeWidth={2.4} />
            <Path d="M15 35 C14 26 19 22 25 23" fill="none" stroke="#FFC6CE" strokeWidth={3} strokeLinecap="round" />
            <Path d="M1 49 L6 50 M3 58 L9 56 M8 66 L13 62" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          </Svg>
          <Text allowFontScaling={false} style={[styles.questionMark, rounded, { fontSize: 35 * k, lineHeight: 43 * k, top: 19 * k, left: 24 * k }]}>?</Text>
        </View>
      </Animated.View>

      <Animated.View style={[styles.sideCard, { left: left + 271 * k, top: top + 92 * k, width: 145 * k, height: 219 * k, borderRadius: 18 * k, backgroundColor: '#FFF0E0', padding: 16 * k }, rightMotion]}>
        <Text allowFontScaling={false} style={[styles.sideTitle, rounded, { fontSize: 17 * k, lineHeight: 21 * k, width: 77 * k, marginLeft: -3 * k }]}>{'Today’s\nquestion'}</Text>
        <Svg width={65 * k} height={32 * k} viewBox="0 0 65 32" style={{ marginTop: 13 * k }}>
          <Path d="M15 5 L11 15 M31 5 L32 18 M47 3 L53 13" fill="none" stroke={CORAL} strokeWidth={3} strokeLinecap="round" />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.frontCard, { left: left + 104 * k, top: top + 10 * k, width: 204 * k, height: 284 * k, borderRadius: 20 * k, padding: 10 * k }, frontMotion]}>
        <Text allowFontScaling={false} style={[styles.frontTitle, rounded, { fontSize: 27 * k, lineHeight: 28.5 * k, marginTop: 8 * k }]}>{'Would You\nRather'}</Text>
        <Svg width={160 * k} height={36 * k} viewBox="0 0 160 36" style={{ position: 'absolute', left: 18 * k, top: 50 * k }}>
          <Path d="M2 3 L11 6 M0 15 L9 14 M4 28 L11 23 M145 21 L153 24 M141 30 L147 35" fill="none" stroke="#FFA8AD" strokeWidth={2.8} strokeLinecap="round" />
        </Svg>
        <View style={[styles.panel, { marginTop: 14 * k, borderRadius: 18 * k, padding: 10 * k, gap: 8 * k }]}>
          <Text allowFontScaling={false} style={[styles.prompt, { fontSize: 16.2 * k, lineHeight: 20 * k, marginBottom: 3 * k }]}>{'A quiet night in or a\nspontaneous trip?'}</Text>
          <View style={[styles.option, { minHeight: 43 * k, borderRadius: 12 * k, paddingHorizontal: 9 * k, gap: 7 * k }]}>
            <Svg width={24 * k} height={27 * k} viewBox="0 0 28 30">
              <Path d="M2 13 L14 3 L26 13 M5 11 V27 H23 V11" fill={IVORY} stroke={INK} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
              <Path d="M14 23 C11 21 8 18 8 16 C8 12 12 12 14 15 C16 12 20 12 20 16 C20 19 17 21 14 23 Z" fill={CORAL} />
            </Svg>
            <Text allowFontScaling={false} style={[styles.optionText, { fontSize: 14.7 * k, lineHeight: 19 * k }]}>Night in</Text>
          </View>
          <View style={[styles.option, { minHeight: 43 * k, borderRadius: 12 * k, paddingHorizontal: 9 * k, gap: 7 * k }]}>
            <Svg width={24 * k} height={27 * k} viewBox="0 0 30 30">
              <Path d="M3 10 L11 8 L22 2 C26 0 28 2 26 5 L19 15 L17 25 L13 26 L12 17 L5 21 L2 18 L8 13 Z" fill={CORAL} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
              <Path d="M2 25 L7 23 M5 29 L10 26" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
            </Svg>
            <Text allowFontScaling={false} style={[styles.optionText, { fontSize: 14.7 * k, lineHeight: 19 * k }]}>Spontaneous trip</Text>
          </View>
        </View>
      </Animated.View>

      <Svg width={42 * k} height={37 * k} viewBox="0 0 42 37" style={{ position: 'absolute', top: top - 10 * k, left: left + 302 * k }}>
        <Path d="M7 15 L10 2 M18 21 L27 10 M26 29 L39 24" fill="none" stroke={CORAL} strokeWidth={3.6} strokeLinecap="round" />
      </Svg>
      <Svg width={fullWidth} height={80 * k} viewBox="0 0 390 80" preserveAspectRatio="none" style={{ position: 'absolute', left: -bleed, top: top + 290 * k }}>
        <Path d="M-6 39 C36 18 63 17 103 40 C147 67 179 80 211 58 C226 48 239 28 230 20 C221 11 209 17 205 28 C199 15 185 13 186 29 C187 45 203 59 225 65 C271 82 328 43 395 15" fill="none" stroke={CORAL} strokeWidth={2.7} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { height: 70, alignItems: 'center', justifyContent: 'center', gap: 3 },
  wordmark: { fontWeight: '800', letterSpacing: -0.6, color: INK },
  sideCard: { position: 'absolute', boxShadow: '0px 10px 14px rgba(130,66,34,0.16)' },
  sideTitle: { fontWeight: '800', letterSpacing: -0.5, color: INK, textAlign: 'center', includeFontPadding: false },
  questionMark: { position: 'absolute', fontWeight: '800', color: INK },
  frontCard: { position: 'absolute', backgroundColor: CORAL, boxShadow: '0px 12px 16px rgba(130,66,34,0.24)' },
  frontTitle: { fontWeight: '800', letterSpacing: -0.6, color: '#FFFFFF', textAlign: 'center', includeFontPadding: false },
  panel: { flex: 1, backgroundColor: IVORY, justifyContent: 'center' },
  prompt: { fontWeight: '600', letterSpacing: -0.4, color: INK, textAlign: 'center', includeFontPadding: false },
  option: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FBE4DF' },
  optionText: { flex: 1, fontWeight: '500', letterSpacing: -0.25, color: INK, includeFontPadding: false },
});
