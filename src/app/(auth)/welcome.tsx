import * as Haptics from '@/lib/haptics';
import { Image } from 'expo-image';
import { useFonts } from 'expo-font';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState, type ReactElement } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// import { HeartLoopLockup } from '@/components/ui/HeartLoopMark';
import { HeartLoopMark } from '@/components/ui/HeartLoopMark';
import { PlayfulWelcomeArt } from '@/components/welcome/PlayfulWelcomeArt';
import { Icon } from '@/components/ui/Icon';
import { CONTENT_MAX_WIDTH } from '@/lib/layout';
import { LAUNCH } from '@/lib/launch-palette';

/*
 * Welcome: a three-slide carousel on a flat deep wine page (the same as the launch
 * splash, lib/launch-palette; no gradients). Story bars sit at the top; Get started /
 * Sign in at the bottom. Between them each slide is one column, its headline and line of
 * text above or below its picture, so the text always shows in full and only the picture
 * gives way on smaller screens:
 *   1. A space just for you two  (the photo runs edge to edge, up under the story bars
 *                                 to the top of the screen, with a shared moment on it)
 *   2. Keep the spark playful    (the fanned game cards, then text)
 *   3. Your everyday, together   (a shared moment)
 * Slides cross-fade and slide the way you're going; swipe, or tap like a story (left third
 * back, the rest forward); the story bars fill as each slide plays.
 *
 * The previous design (Lottie illustrations) is kept in
 * src/components/old-designs/WelcomeLottieCarousel.tsx.
 */

const INK = '#2B1B16';
const TEXT = LAUNCH.text;
const TEXT_SOFT = LAUNCH.textSoft;
const CORAL = '#FF4D6D';
/** The button's coral (a touch deeper than the logo's, as in the designs). */
const BUTTON = '#F94A60';

const SLIDE_MS = 5200;
/** The first slide is the one that has to sell it, so it stays up longer. */
const FIRST_SLIDE_MS = 7000;
const slideMs = (i: number) => (i === 0 ? FIRST_SLIDE_MS : SLIDE_MS);
const FADE_MS = 420;
const SWIPE = 48;
const BASE_WIDTH = 390;
/** The slide whose photo runs full bleed, up under the story bars. */
const FULL_BLEED = 0;

const PHOTOS = {
  sunset: require('@/assets/images/welcome/moment-sunset.jpg'),
  piggyback: require('@/assets/images/welcome/space-beach-piggyback.jpg'),
  her: require('@/assets/images/welcome/memory-holding-hands.jpg'),
};

type Slide = {
  title: [string, string];
  /** The end of the second line set in coral, if any. */
  accent?: string;
  body: string;
  /** Text above the picture (otherwise below it). */
  copyFirst?: boolean;
  /** The lead slide: a bigger headline. */
  hero?: boolean;
  Art: (p: SlideProps) => ReactElement;
};

const SLIDES: Slide[] = [
  {
    title: ['A space just', 'for you two.'],
    accent: 'you two.',
    body: 'Share the everyday.\nMake time for each other.',
    hero: true,
    Art: StorySlide,
  },
  {
    title: ['Keep the spark', 'playful.'],
    body: 'Couples games, daily questions and a little friendly competition.',
    Art: GamesSlide,
  },
  {
    title: ['Your everyday,', 'together.'],
    body: 'Moments, questions and play. Just between you two.',
    Art: MomentSlide,
  },
];

type Stage = { w: number; h: number };
/**
 * fit: preview size relative to a 390 x 844 phone, so text and graphics scale with it.
 * bleed: the page's side padding, for previews that run out to the screen edges.
 * rise: how far the slide area sits below the top of the screen (for a photo that runs
 * up to it). below: the gap between the picture and the text under it.
 */
type SlideProps = {
  active: boolean;
  reduce: boolean;
  stage: Stage;
  fit: number;
  bleed: number;
  rise: number;
  below: number;
  fontFamily?: string;
};

export default function AuthWelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const [roundedFontLoaded] = useFonts({
    WelcomeRounded: require('@/assets/branding/moments-heart-loop/source/Nunito-ExtraBold.ttf'),
  });
  const roundedFont = roundedFontLoaded ? 'WelcomeRounded' : undefined;
  // Falls back to a phone width when the window isn't measured yet (web's first render).
  const width = Math.min(screenW || BASE_WIDTH, CONTENT_MAX_WIDTH);
  const reduce = useReducedMotion();

  const [active, setActive] = useState(0);
  // One opacity per slide, all mounted, cross-faded in opposite directions.
  const o0 = useSharedValue(1);
  const o1 = useSharedValue(0);
  const o2 = useSharedValue(0);
  const opacities = useMemo(() => [o0, o1, o2], [o0, o1, o2]);
  // And one sideways offset, so slides travel the way you're going.
  const x0 = useSharedValue(0);
  const x1 = useSharedValue(0);
  const x2 = useSharedValue(0);
  const offsets = useMemo(() => [x0, x1, x2], [x0, x1, x2]);
  const f0 = useAnimatedStyle(() => ({
    opacity: o0.value,
    transform: [{ translateX: x0.value }],
  }));
  const f1 = useAnimatedStyle(() => ({
    opacity: o1.value,
    transform: [{ translateX: x1.value }],
  }));
  const f2 = useAnimatedStyle(() => ({
    opacity: o2.value,
    transform: [{ translateX: x2.value }],
  }));
  const fades = [f0, f1, f2];

  // Shared values are updated by events, using the React Compiler-compatible setters.
  const activeSlide = useSharedValue(0);
  const goTo = useCallback(
    (next: number, dir: 1 | -1) => {
      const i = activeSlide.get();
      if (next === i) return;
      activeSlide.set(next);
      const travel = reduce ? 0 : 28;
      opacities[i].set(withTiming(0, { duration: FADE_MS }));
      offsets[i].set(
        withTiming(-dir * travel, {
          duration: FADE_MS,
          easing: Easing.in(Easing.quad),
        }),
      );
      opacities[next].set(withTiming(1, { duration: FADE_MS }));
      offsets[next].set(dir * travel);
      offsets[next].set(
        withTiming(0, {
          duration: FADE_MS + 160,
          easing: Easing.out(Easing.cubic),
        }),
      );
      setActive(next);
    },
    [activeSlide, offsets, opacities, reduce],
  );

  // Auto-advance; keyed on the slide so a swipe or tap restarts the countdown.
  useEffect(() => {
    const t = setTimeout(() => goTo((active + 1) % SLIDES.length, 1), slideMs(active));
    return () => clearTimeout(t);
  }, [active, goTo]);

  const step = useCallback(
    (dir: 1 | -1) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      goTo((activeSlide.get() + dir + SLIDES.length) % SLIDES.length, dir);
    },
    [activeSlide, goTo],
  );
  // Only a real horizontal drag claims the gesture, so taps on the buttons pass through.
  const swipe = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .onEnd((e) => {
      if (e.translationX < -SWIPE) runOnJS(step)(1);
      else if (e.translationX > SWIPE) runOnJS(step)(-1);
    });

  const getStarted = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(auth)/get-started');
  };
  const signIn = () => router.push('/(auth)/login');

  // Full-width column (stretching is what renders right on web's first paint too); on wide
  // screens the side padding grows so the content stays a phone-width column.
  const sidePad = Math.max(22, ((screenW || BASE_WIDTH) - CONTENT_MAX_WIDTH) / 2 + 22);
  // Text scale from both the width and the usable height, so small or short phones get
  // smaller type and the pictures keep some room; big phones and tablets stop at 1.12.
  const usableH = (screenH || 844) - insets.top - insets.bottom;
  const type = Math.min(Math.max(Math.min(width / BASE_WIDTH, usableH / 760), 0.8), 1.12);
  // Where the slide area starts, from the top of the screen (for the full-bleed photo).
  const [stageY, setStageY] = useState(insets.top + 30);
  const onStage = (e: LayoutChangeEvent) => {
    const y = e.nativeEvent.layout.y;
    setStageY((v) => (Math.abs(v - y) > 1 ? y : v));
  };
  // A little shadow on the bars over the full-bleed photo.
  const overPhoto = active === FULL_BLEED;

  return (
    <View testID="welcome-screen" style={styles.screen}>
      <StatusBar style="light" />
      <GestureDetector gesture={swipe}>
        <View
          style={[
            styles.column,
            {
              paddingHorizontal: sidePad,
              paddingTop: insets.top + 6,
              // The button and "Already have an account?" sit where they always have: the
              // safe area (at least 16) plus 8 above the bottom.
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
          ]}
        >
          {/* The slides: each one a column of picture and text, cross-faded in place. */}
          <View style={[styles.stage, { marginTop: 3 + 20 * type }]} onLayout={onStage}>
            {SLIDES.map((slide, i) => (
              <Animated.View
                key={slide.title[0]}
                testID={`welcome-slide-${i}`}
                style={[StyleSheet.absoluteFill, fades[i]]}
                pointerEvents="none"
                accessibilityElementsHidden={active !== i}
                importantForAccessibility={active === i ? 'auto' : 'no-hide-descendants'}
              >
                <SlideFrame slide={slide} active={active === i} reduce={reduce} type={type} bleed={sidePad} rise={stageY} fontFamily={roundedFont} />
              </Animated.View>
            ))}
            {/* Story-style taps: left third back, the rest forward. */}
            <View style={[StyleSheet.absoluteFill, styles.taps]}>
              <Pressable style={styles.flex} onPress={() => step(-1)} accessibilityRole="button" accessibilityLabel="Previous slide" />
              <Pressable style={styles.tapNext} onPress={() => step(1)} accessibilityRole="button" accessibilityLabel="Next slide" />
            </View>
          </View>

          {/* Story bars on top of everything, so the full-bleed photo runs in under them. */}
          <View style={[styles.head, { top: insets.top + 6, left: sidePad, right: sidePad }]} pointerEvents="none">
            <StoryBars count={SLIDES.length} active={active} light={overPhoto} />
            {/* The logo row, taken out for now (just the story bars at the top):
            <HeartLoopLockup height={24 * Math.min(type, 1.05)} textColor={TEXT} markColor={CORAL} />
            */}
          </View>

          <Pressable
            onPress={getStarted}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.cta,
              {
                height: Math.max(50, 54 * type),
                marginTop: 52 * type,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Text style={[styles.ctaText, { fontSize: Math.max(18, 21 * type), fontFamily: roundedFont }]} maxFontSizeMultiplier={1.2}>
              Get started
            </Text>
          </Pressable>
          <Pressable onPress={signIn} hitSlop={8} accessibilityRole="link" style={styles.signInRow}>
            <Text style={[styles.signIn, { fontSize: Math.max(13, 14 * type) }]} maxFontSizeMultiplier={1.3}>
              Already have an account? <Text style={styles.signInLink}>Sign in</Text>
            </Text>
          </Pressable>
        </View>
      </GestureDetector>
    </View>
  );
}

/* ------------------------------------------------------------- Page parts */

/**
 * One slide: its headline and text, and its picture, stacked in a column. The text takes
 * the height it needs; the picture fills what's left and is sized from that box.
 */
function SlideFrame({
  slide,
  active,
  reduce,
  type,
  bleed,
  rise,
  fontFamily,
}: {
  slide: Slide;
  active: boolean;
  reduce: boolean;
  type: number;
  bleed: number;
  rise: number;
  fontFamily?: string;
}) {
  const [box, setBox] = useState<Stage>({ w: 0, h: 0 });
  const onBox = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setBox((b) => (Math.abs(b.w - w) > 1 || Math.abs(b.h - h) > 1 ? { w, h } : b));
  };
  const fit = Math.min(Math.max(Math.min(box.w / 346, box.h / 400), 0.72), 1.25);
  const { title, accent, body, copyFirst, hero, Art } = slide;
  const plain = accent && title[1].endsWith(accent) ? title[1].slice(0, -accent.length) : title[1];
  // The lead slide's headline is bigger, so it can carry the screen on its own.
  const size = hero ? 38 : 33;
  const gap = 22 * type;

  const copy = (
    <View style={{ gap: 8 * type }}>
      <Text style={[styles.title, { fontSize: size * type, lineHeight: (size + 4) * type, fontFamily }]} maxFontSizeMultiplier={1.2}>
        {title[0]}
        {'\n'}
        {plain}
        {accent && plain !== title[1] ? <Text style={{ color: CORAL }}>{accent}</Text> : null}
      </Text>
      <Text style={[styles.body, { fontSize: 16 * type, lineHeight: 22 * type }]} maxFontSizeMultiplier={1.3}>
        {body}
      </Text>
    </View>
  );

  return (
    <View style={styles.flex}>
      {copyFirst ? copy : null}
      <View style={[styles.flex, copyFirst ? { marginTop: gap } : { marginBottom: gap }]} onLayout={onBox}>
        {box.w > 0 && box.h > 0 ? (
          <Art active={active} reduce={reduce} stage={box} fit={fit} bleed={bleed} rise={rise} below={gap} fontFamily={fontFamily} />
        ) : null}
      </View>
      {copyFirst ? null : copy}
    </View>
  );
}

/** Story-style progress: one bar per slide, the current one filling as it plays. */
function StoryBars({ count, active, light }: { count: number; active: number; light: boolean }) {
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.set(0);
    fill.set(withTiming(1, { duration: slideMs(active), easing: Easing.linear }));
  }, [active, fill]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));
  const track = light ? 'rgba(255,255,255,0.42)' : 'rgba(255,249,244,0.2)';
  const on = light ? '#FFFFFF' : TEXT;
  return (
    <View style={styles.bars} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: count, now: active + 1 }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.bar, { backgroundColor: track }, light && styles.barShadow]}>
          {i < active ? <View style={[styles.barFill, { backgroundColor: on, width: '100%' }]} /> : null}
          {i === active ? <Animated.View style={[styles.barFill, { backgroundColor: on }, fillStyle]} /> : null}
        </View>
      ))}
    </View>
  );
}

/* ---------------------------------------------------------------- 3. Moment */

// Little hearts that float up from the like button.
const FLOATERS = [
  { dx: -16, rise: 78, size: 15, wobble: 5 },
  { dx: 4, rise: 104, size: 11, wobble: -6 },
  { dx: -6, rise: 128, size: 9, wobble: 4 },
] as const;

function MomentSlide({ active, reduce, fit }: SlideProps) {
  const rise = useSharedValue(1);
  const pop = useSharedValue(1);
  const burst = useSharedValue(1);
  useEffect(() => {
    if (!active || reduce) return;
    rise.set(0);
    rise.set(withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) }));
    pop.set(0.6);
    pop.set(withDelay(800, withSpring(1, { damping: 7, stiffness: 220 })));
    burst.set(0);
    burst.set(withDelay(820, withTiming(1, { duration: 1300, easing: Easing.out(Easing.quad) })));
  }, [active, reduce, rise, pop, burst]);
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - rise.value) * 18 }],
  }));
  const likeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pop.value }],
  }));
  const t = Math.min(fit, 1.12);

  return (
    <View style={styles.flex}>
      <Animated.View style={[styles.momentCard, cardStyle]}>
        <View style={styles.flex}>
          <Image source={PHOTOS.sunset} style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={[styles.chip, { height: 30 * t, borderRadius: 15 * t }]}>
            <Image source={PHOTOS.her} style={[styles.chipAvatar, { width: 22 * t, height: 22 * t, borderRadius: 11 * t }]} contentFit="cover" />
            <Text style={[styles.chipText, { fontSize: 13 * t }]}>Maya · just now</Text>
          </View>
          <View style={[styles.caption, { right: 22 + 40 * t }]}>
            <Text style={[styles.captionText, { fontSize: 14 * t, lineHeight: 18 * t }]} numberOfLines={2}>
              Sunset on the way home. Wish you were here
            </Text>
          </View>
          {FLOATERS.map((f, i) => (
            <FloatHeart key={i} burst={burst} {...f} />
          ))}
          <Animated.View style={[styles.like, { width: 40 * t, height: 40 * t, borderRadius: 20 * t }, likeStyle]}>
            <Icon name="heart" size={20 * t} color="#FFFFFF" filled />
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

function FloatHeart({ burst, dx, rise, size, wobble }: { burst: SharedValue<number> } & (typeof FLOATERS)[number]) {
  const style = useAnimatedStyle(() => {
    const t = burst.value;
    return {
      opacity: t < 0.15 ? t / 0.15 : (1 - t) / 0.85,
      transform: [{ translateX: dx * t + Math.sin(t * 7) * wobble }, { translateY: -rise * t }, { scale: 0.6 + 0.5 * t }],
    };
  });
  return (
    <Animated.View style={[styles.floater, style]}>
      <Icon name="heart" size={size} color={CORAL} filled />
    </Animated.View>
  );
}

/* ----------------------------------------------------------------- 1. Space */

/**
 * A space just for you two. The photo runs edge to edge, from the top of the screen
 * (under the story bars) down to just above the text, where the page curves up over it;
 * a shared moment and its reaction float on it.
 */
function StorySlide({ active, reduce, fit, bleed, rise, below }: SlideProps) {
  const t = Math.min(fit, 1.12);
  const zoom = useSharedValue(1);
  const drop = useSharedValue(1);
  useEffect(() => {
    if (!active || reduce) return;
    zoom.set(1);
    zoom.set(withTiming(1.08, { duration: SLIDE_MS + 600, easing: Easing.linear }));
    drop.set(0);
    drop.set(withDelay(350, withSpring(1, { damping: 14, stiffness: 160 })));
  }, [active, reduce, zoom, drop]);
  const photoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: zoom.value }],
  }));
  const notifStyle = useAnimatedStyle(() => ({
    opacity: drop.value,
    transform: [{ translateY: (1 - drop.value) * -22 }],
  }));
  const curve = Math.min(32, below + 10);

  return (
    <View style={styles.flex}>
      <View style={[styles.bleed, { top: -rise, left: -bleed, right: -bleed, bottom: -(below - 1) }]}>
        <Animated.View style={[StyleSheet.absoluteFill, photoStyle]}>
          <Image source={PHOTOS.piggyback} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="center" />
        </Animated.View>
        <View
          style={[
            styles.curve,
            {
              height: curve,
              borderTopLeftRadius: curve,
              borderTopRightRadius: curve,
            },
          ]}
        />
      </View>
      <Animated.View style={[styles.notif, { gap: 12 * t, padding: 12 * t, borderRadius: 20 * t }, notifStyle]}>
        <View style={[styles.notifIcon, { width: 38 * t, height: 38 * t, borderRadius: 10 * t }]}>
          <HeartLoopMark width={26 * t} color="#FFFFFF" />
        </View>
        <View style={styles.flex}>
          <Text style={[styles.notifTitle, { fontSize: 14 * t }]} numberOfLines={1}>
            Maya shared a moment
          </Text>
          <Text style={[styles.notifBody, { fontSize: 13.5 * t, lineHeight: 18 * t }]} numberOfLines={2}>
            Best Sunday in ages. Same time next week?
          </Text>
        </View>
        <Text style={styles.notifTime}>now</Text>
      </Animated.View>
      <View style={[styles.reaction, { bottom: curve + 4, height: 38 * t, borderRadius: 19 * t }]}>
        <Icon name="heart" size={15 * t} color={CORAL} filled />
        <Text style={[styles.reactionText, { fontSize: 14 * t }]}>You loved this</Text>
      </View>
    </View>
  );
}

/* ----------------------------------------------------------------- 2. Games */

function GamesSlide({ active, reduce, stage, bleed, fontFamily }: SlideProps) {
  return <PlayfulWelcomeArt active={active} reduce={reduce} stage={stage} bleed={bleed} fontFamily={fontFamily} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden', backgroundColor: LAUNCH.bg },
  column: { flex: 1 },
  flex: { flex: 1 },
  stage: { flex: 1 },

  head: { position: 'absolute' },
  bars: { flexDirection: 'row', gap: 5 },
  bar: { flex: 1, height: 3, borderRadius: 2, overflow: 'hidden' },
  barShadow: { boxShadow: '0px 1px 4px rgba(0,0,0,0.32)' },
  barFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 2,
  },
  title: { fontWeight: '800', letterSpacing: -1, color: TEXT },
  body: { fontWeight: '400', color: TEXT_SOFT },
  cta: {
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BUTTON,
  },
  ctaText: { color: '#FFFFFF', fontWeight: '800' },
  signInRow: { alignItems: 'center', paddingTop: 12, paddingBottom: 2 },
  signIn: { fontWeight: '500', color: TEXT_SOFT },
  signInLink: { fontWeight: '800', color: TEXT },

  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#1A1412',
  },

  taps: { flexDirection: 'row' },
  tapNext: { flex: 2 },

  // 1. Moment
  momentCard: {
    flex: 1,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#1A1412',
  },
  floater: { position: 'absolute', right: 24, bottom: 24 },
  chip: {
    position: 'absolute',
    left: 12,
    top: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    height: 30,
    paddingLeft: 4,
    paddingRight: 12,
    borderRadius: 15,
    backgroundColor: 'rgba(255,249,244,0.95)',
  },
  chipAvatar: { width: 22, height: 22, borderRadius: 11 },
  chipText: { fontSize: 13, fontWeight: '700', color: INK },
  caption: {
    position: 'absolute',
    left: 12,
    right: 62,
    bottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    backgroundColor: 'rgba(255,249,244,0.95)',
  },
  captionText: { fontSize: 14, fontWeight: '600', color: INK, lineHeight: 18 },
  like: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: CORAL,
    alignItems: 'center',
    justifyContent: 'center',
  },


  // 1. Space
  bleed: {
    position: 'absolute',
    overflow: 'hidden',
    backgroundColor: '#1A1412',
  },
  curve: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: LAUNCH.bg,
  },
  notif: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.97)',
    boxShadow: '0px 8px 24px rgba(20,10,8,0.16)',
  },
  notifIcon: {
    backgroundColor: CORAL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifTitle: { fontSize: 14, fontWeight: '800', color: INK },
  notifBody: { fontSize: 13.5, fontWeight: '500', color: INK, lineHeight: 18 },
  notifTime: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(43,27,22,0.46)',
  },
  reaction: {
    position: 'absolute',
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 15,
    backgroundColor: 'rgba(255,255,255,0.97)',
    boxShadow: '0px 6px 18px rgba(20,10,8,0.16)',
  },
  reactionText: { fontSize: 14, fontWeight: '700', color: INK },
});
