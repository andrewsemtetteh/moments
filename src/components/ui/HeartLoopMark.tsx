import { useEffect, useMemo } from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';

/**
 * The heart-loop mark (assets/branding/moments-heart-loop). One coral line draws an open
 * heart and sweeps away to the left; the heart's left side passes under that sweep and
 * comes out as the tail, ending in a dot.
 *
 * Two cuts of the same drawing, as in the brand folder:
 * - regular: 15-unit stroke with the short left stroke, for anything ~64 px wide and up;
 * - bold: 30-unit stroke without the short stroke, for small sizes (picked automatically).
 * Each keeps its own crossing gaps, so don't thicken one into the other.
 */
const CORAL = '#FF4D6D';

const REGULAR = {
  stroke: 15,
  paths: [
    'M194 104 C202 72 222 50 252 50 C290 50 316 80 304 122 C294 160 248 196 200 224 C150 252 90 262 30 260',
    'M194 104 C186 72 168 50 140 50 C104 50 78 82 90 124 C100 158 136 190 169 212.7',
    'M219.8 240.1 C238.2 247.6 258.1 253 280 256 C316 261 340 260 356 258',
    'M30 230 C62.6 228.4 96.6 225.4 134.1 216.8',
  ],
  dot: { cx: 384, cy: 247, r: 10 },
  viewBox: '20 40 376 232',
};

const BOLD = {
  stroke: 30,
  paths: [
    'M194 104 C202 72 222 50 252 50 C290 50 316 80 304 122 C294 160 248 196 200 224 C150 252 90 262 30 260',
    'M194 104 C186 72 168 50 140 50 C104 50 78 82 90 124 C98.2 151.7 123.6 178.1 150 198.8',
    'M244.2 248.5 C255.5 251.8 267.4 254.3 280 256 C316 261 340 260 356 258',
  ],
  dot: { cx: 398, cy: 244, r: 17 },
  viewBox: '13 33 404 244',
};

type Props = {
  /** Width in px; the height follows the mark's proportions. */
  width?: number;
  color?: string;
  /** Force a cut. By default the bold cut is used below 64 px wide. */
  variant?: 'regular' | 'bold';
  style?: StyleProp<ViewStyle>;
};

export function HeartLoopMark({ width = 64, color = CORAL, variant, style }: Props) {
  const v = (variant ?? (width < 64 ? 'bold' : 'regular')) === 'bold' ? BOLD : REGULAR;
  const [, , vw, vh] = v.viewBox.split(' ').map(Number);
  return (
    <View style={[{ width, height: (width * vh) / vw }, style]} accessible accessibilityRole="image" accessibilityLabel="Moments">
      <Svg width="100%" height="100%" viewBox={v.viewBox}>
        <G fill="none" stroke={color} strokeWidth={v.stroke} strokeLinecap="round" strokeLinejoin="round">
          {v.paths.map((d) => (
            <Path key={d} d={d} />
          ))}
        </G>
        <Circle cx={v.dot.cx} cy={v.dot.cy} r={v.dot.r} fill={color} />
      </Svg>
    </View>
  );
}

/** Mark + lowercase "moments", left-aligned, for headers. */
export function HeartLoopLockup({
  height = 26,
  markColor = CORAL,
  textColor,
}: {
  height?: number;
  markColor?: string;
  textColor: string;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: height * 0.36 }}>
      <HeartLoopMark width={height * 1.62} color={markColor} />
      <Text
        style={{ color: textColor, fontSize: height * 0.84, fontWeight: '800', letterSpacing: -0.4 }}
        accessibilityElementsHidden
        importantForAccessibility="no">
        moments
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------ Drawn in */

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * When each line of the regular cut is drawn, in ms: [start, duration]. Like a pen: both
 * sides of the heart leave the top dip together; the left side runs under the sweep and
 * carries on as the tail; the short stroke follows; the dot lands last.
 */
const DRAW_TIMES: [number, number][] = [
  [0, 1150], // right side, down and away to the left
  [0, 620], // left side, down to the crossing
  [640, 420], // ...out the other side as the tail
  [880, 360], // short stroke
];
const DOT_AT = 1080;
/** How long the whole drawing takes. */
export const HEART_LOOP_DRAW_MS = 1300;

/** Length of an "M x y C ... C ..." path (all the mark uses), by sampling each curve. */
function curveLength(d: string) {
  const n = d.match(/-?\d*\.?\d+/g)!.map(Number);
  let [px, py] = [n[0], n[1]];
  let len = 0;
  for (let i = 2; i + 5 < n.length; i += 6) {
    const [x0, y0] = [px, py];
    const [x1, y1, x2, y2, x3, y3] = n.slice(i, i + 6);
    let [lx, ly] = [x0, y0];
    for (let k = 1; k <= 24; k++) {
      const t = k / 24;
      const u = 1 - t;
      const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
      const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
      len += Math.hypot(x - lx, y - ly);
      [lx, ly] = [x, y];
    }
    [px, py] = [x3, y3];
  }
  return len;
}

function DrawnLine({ d, length, progress }: { d: string; length: number; progress: SharedValue<number> }) {
  // A dash as long as the line, slid back into view.
  // Hidden until it starts, so the round cap doesn't show as a dot before the line.
  const props = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - progress.value),
    strokeOpacity: progress.value > 0.002 ? 1 : 0,
  }));
  return <AnimatedPath d={d} strokeDasharray={`${length} ${length}`} animatedProps={props} />;
}

/**
 * The regular mark, drawn in line by line as if by hand (the launch screen). Starts when
 * `play` turns true; with Reduce Motion on it simply appears.
 */
export function DrawnHeartLoop({
  width = 180,
  color = CORAL,
  play = true,
  style,
}: {
  width?: number;
  color?: string;
  play?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReducedMotion();
  const v = REGULAR;
  const lengths = useMemo(() => v.paths.map(curveLength), [v]);
  const p0 = useSharedValue(0);
  const p1 = useSharedValue(0);
  const p2 = useSharedValue(0);
  const p3 = useSharedValue(0);
  const dot = useSharedValue(0);
  const lines = [p0, p1, p2, p3];

  useEffect(() => {
    if (!play) return;
    if (reduce) {
      [p0, p1, p2, p3, dot].forEach((p) => p.set(1));
      return;
    }
    DRAW_TIMES.forEach(([at, ms], i) => {
      // The long first stroke eases in and out; the follow-on strokes keep the pen's speed.
      const easing = i === 0 ? Easing.inOut(Easing.cubic) : i === 2 ? Easing.out(Easing.quad) : Easing.inOut(Easing.quad);
      lines[i].set(withDelay(at, withTiming(1, { duration: ms, easing })));
    });
    dot.set(withDelay(DOT_AT, withSpring(1, { damping: 8, stiffness: 260 })));
    // The shared values are stable; only play/reduce start it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, reduce]);

  const dotProps = useAnimatedProps(() => ({ r: v.dot.r * dot.value }));
  const [, , vw, vh] = v.viewBox.split(' ').map(Number);

  return (
    <View style={[{ width, height: (width * vh) / vw }, style]} accessible accessibilityRole="image" accessibilityLabel="Moments">
      <Svg width="100%" height="100%" viewBox={v.viewBox}>
        <G fill="none" stroke={color} strokeWidth={v.stroke} strokeLinecap="round" strokeLinejoin="round">
          {v.paths.map((d, i) => (
            <DrawnLine key={d} d={d} length={lengths[i]} progress={lines[i]} />
          ))}
        </G>
        <AnimatedCircle cx={v.dot.cx} cy={v.dot.cy} r={0} fill={color} animatedProps={dotProps} />
      </Svg>
    </View>
  );
}
