import * as Haptics from '@/lib/haptics';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeInDown, runOnJS } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuthChoiceButton } from '@/components/auth/AuthChoiceButton';
import { useAuthMetrics } from '@/components/auth/auth-metrics';
import { AuthLegalLinks } from '@/components/auth/AuthLegalLinks';
import { useEnterApp } from '@/components/auth/useEnterApp';
import { AppleIcon, GoogleIcon } from '@/components/auth/OAuthBrandIcon';
import { useSocialSignIn, type SocialProvider } from '@/components/auth/useSocialSignIn';
import { HeartLoopMark } from '@/components/ui/HeartLoopMark';
import { useScrollWhenNeeded } from '@/hooks/useScrollWhenNeeded';
import { useTheme } from '@/hooks/useTheme';
import { markIntroCompleted } from '@/lib/intro-storage';
import { designPass } from '@/lib/onboarding-v2';
import { getPendingInvite } from '@/lib/pending-links';
import { goBackOrReplace } from '@/lib/router';

type Props = {
  showBack?: boolean;
};

const PHOTO = require('@/assets/images/welcome/space-beach-piggyback.jpg');
/** How far the photo runs on under the sheet's rounded top. */
const TUCK = 32;

/**
 * Create your account. The welcome's beach photo runs edge to edge at the top, and a wine
 * sheet curves up over it with the headline and the choices: Apple and Google (white
 * pills), email (outlined), Sign in, and the terms. Opened from a partner's invite link, it
 * says so ("Your partner invited you"). No back button (as in the design): swipe right goes
 * back to the welcome. Apple/Google go straight on to the name step; email
 * goes to the email sign-up steps.
 */
export function GetStartedAuth({ showBack = false }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: screenH } = useWindowDimensions();
  const { colors } = useTheme();
  const m = useAuthMetrics();
  const showApple = Platform.OS === 'ios' || Platform.OS === 'android';
  // Still when everything fits.
  const fit = useScrollWhenNeeded();
  const { enter, entering } = useEnterApp();
  const social = useSocialSignIn({ onSuccess: () => void enter(), beforeStart: markIntroCompleted });
  const busy = social.busy || entering;
  // Opened from a partner's invite link (the code is kept for the join step).
  const [invited, setInvited] = useState(false);
  useEffect(() => {
    let alive = true;
    void getPendingInvite().then((code) => {
      if (alive) setInvited(!!code);
    });
    return () => {
      alive = false;
    };
  }, []);

  const startSocial = (provider: SocialProvider) => {
    if (__DEV__ && designPass.on) {
      // Replace, like the email route: there's no going back to sign-up.
      router.replace({ pathname: '/(onboarding)/about-you', params: { preview: '1' } });
      return;
    }
    void social.start(provider);
  };

  const handleEmail = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await markIntroCompleted();
    router.push('/(auth)/signup-email');
  };

  const goSignIn = async () => {
    await markIntroCompleted();
    // Swap rather than stack, so switching between the two never piles up screens.
    router.replace('/(auth)/login');
  };

  const back = () => goBackOrReplace(router, '/(auth)/welcome');

  // Swipe right anywhere to go back, like the onboarding steps.
  const swipeBack = Gesture.Pan()
    .enabled(showBack)
    .activeOffsetX(20)
    .failOffsetX(-12)
    .failOffsetY([-16, 16])
    .onEnd((e) => {
      if (e.translationX > 80 || e.velocityX > 650) runOnJS(back)();
    });

  // The photo takes up to 46% of the screen (as in the design). On shorter phones it gives
  // way, so the sheet below (title, buttons, terms) always fits without scrolling.
  const buttons = showApple ? 3 : 2;
  const sheetH =
    m.sheetTop +
    m.titleLine * 2 +
    8 +
    m.subtitleLine +
    m.actionsTop +
    (buttons + 1) * (m.button + m.gap) +
    34 + // "Already have an account?"
    m.legalTop +
    34 + // the terms (up to two lines)
    insets.bottom +
    14;
  const H = screenH || 844;
  const photoH = Math.round(Math.min(Math.max(Math.min(H * 0.46, H - sheetH), 120), 500));

  return (
    <GestureDetector gesture={swipeBack}>
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <StatusBar style="light" />
        <ScrollView {...fit} style={styles.flex} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={{ height: photoH + TUCK }}>
            <Image source={PHOTO} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="center" />
            {invited ? (
              <Animated.View entering={FadeInDown.delay(250).duration(420)} style={[styles.invite, { bottom: TUCK + 16 }]}>
                <View style={styles.inviteMark}>
                  <HeartLoopMark width={34} color="#FFFFFF" />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.inviteTitle} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2}>
                    Your partner invited you
                  </Text>
                  <Text style={styles.inviteBody} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2}>
                    to your own space on Moments
                  </Text>
                </View>
              </Animated.View>
            ) : null}
          </View>

          <View style={[styles.sheet, { backgroundColor: colors.background, paddingTop: m.sheetTop, paddingBottom: insets.bottom + 14 }]}>
            {/* A phone-width column on tablets, centred in the sheet. */}
            <View style={styles.column}>
            <Animated.View entering={FadeInDown.duration(380)}>
              <Text style={[styles.title, { color: colors.text, fontSize: m.title, lineHeight: m.titleLine }]} maxFontSizeMultiplier={1.2}>
                {invited ? 'Join your partner' : 'Let’s make'}
                {'\n'}
                <Text style={{ color: colors.highlightText }}>{invited ? 'on Moments.' : 'your space.'}</Text>
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: m.subtitle, lineHeight: m.subtitleLine }]} maxFontSizeMultiplier={1.3}>
                {invited ? 'Sign up and you’re in together.' : 'Sign up, then invite your person.'}
              </Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(80).duration(400)} style={[styles.actions, { gap: m.gap, marginTop: m.actionsTop }]}>
              {showApple ? (
                <AuthChoiceButton
                  variant="white"
                  label="Continue with Apple"
                  icon={<AppleIcon size={20} color="#000000" />}
                  onPress={() => startSocial('apple')}
                  loading={social.loadingProvider === 'apple'}
                  disabled={busy}
                />
              ) : null}
              <AuthChoiceButton
                variant="white"
                label="Continue with Google"
                icon={<GoogleIcon size={18} />}
                onPress={() => startSocial('google')}
                loading={social.loadingProvider === 'google'}
                disabled={busy}
              />
              <AuthChoiceButton
                variant="ghost"
                label="Continue with email"
                onPress={() => void handleEmail()}
                disabled={busy}
              />
              <Pressable onPress={() => void goSignIn()} hitSlop={8} accessibilityRole="link" style={styles.switchRow}>
                <Text style={[styles.switchText, { color: colors.textSecondary }]} maxFontSizeMultiplier={1.3}>
                  Already have an account? <Text style={[styles.switchLink, { color: colors.text }]}>Sign in</Text>
                </Text>
              </Pressable>
            </Animated.View>

            {/* The terms sit at the bottom; any spare height goes above them. */}
            <View style={styles.flex} />
            <AuthLegalLinks style={[styles.legal, { marginTop: m.legalTop }]} />
            </View>
          </View>
        </ScrollView>

      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  column: { flexGrow: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
  sheet: { flexGrow: 1, marginTop: -TUCK, borderTopLeftRadius: TUCK, borderTopRightRadius: TUCK, paddingHorizontal: 24, paddingTop: 28 },
  // The welcome's rounded font (loaded by the auth layout).
  title: { fontSize: 34, lineHeight: 38, fontFamily: 'WelcomeRounded', fontWeight: '800', letterSpacing: -0.4 },
  subtitle: { fontSize: 16, lineHeight: 22, marginTop: 8 },
  actions: { gap: 12, marginTop: 22 },
  switchRow: { alignItems: 'center', paddingTop: 6, paddingBottom: 4 },
  switchText: { fontSize: 15, fontWeight: '600' },
  switchLink: { fontWeight: '800' },
  legal: { marginTop: 18 },

  invite: {
    position: 'absolute',
    left: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.97)',
    boxShadow: '0px 8px 24px rgba(20,10,8,0.18)',
  },
  inviteMark: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#FF4D6D', alignItems: 'center', justifyContent: 'center' },
  inviteTitle: { fontSize: 16, fontWeight: '800', color: '#241A17' },
  inviteBody: { fontSize: 14, color: '#6E625E', marginTop: 1 },
});
