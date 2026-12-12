import { useWindowDimensions } from 'react-native';

/** Screen heights between which the sign-in screens go from their compact to their full sizes. */
const SHORT = 600;
const TALL = 800;

/**
 * Sizes for the sign-in screens (Get started, Log in, the email steps, codes). At the
 * design's phone height and above they match the mockups (design/auth-concepts); on shorter
 * phones everything tightens a little, in proportion, so each screen still fits without
 * scrolling and keeps the same layout.
 */
export function useAuthMetrics() {
  const { height } = useWindowDimensions();
  const t = Math.min(Math.max(((height || TALL) - SHORT) / (TALL - SHORT), 0), 1);
  const size = (compact: number, full: number) => Math.round(compact + (full - compact) * t);
  return {
    screenH: height || TALL,
    /** Pill buttons (white, outlined and the coral primary). */
    button: size(48, 56),
    /** Text fields. */
    field: size(52, 62),
    fieldLabelTop: size(16, 20),
    /** The rounded two-line titles. */
    title: size(28, 34),
    titleLine: size(32, 38),
    subtitle: size(15, 16),
    subtitleLine: size(20, 22),
    /** Between buttons and fields. */
    gap: size(8, 12),
    /** Above the first button. */
    actionsTop: size(14, 22),
    sheetTop: size(18, 28),
    legalTop: size(10, 18),
    /** The drawn heart above "Welcome back.", hidden on very short screens. */
    heart: height < 620 ? 0 : size(84, 120),
    /** The icon tile above the code and password titles. */
    badge: size(60, 78),
    badgeIcon: size(28, 36),
  };
}
