import { useRouter, type Href } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DrawnHeartLoop } from '@/components/ui/HeartLoopMark';
import { LAUNCH } from '@/lib/launch-palette';
import { isIntroCompleted } from '@/lib/intro-storage';
import { isOnboardingPaywallDone } from '@/lib/onboarding-storage';
import { getOnboardingStep, setOnboardingStep, stepRoute } from '@/lib/onboarding-v2';
import { needsProfileName } from '@/lib/profile-setup';
import { useAuthStore, useRelationshipStore, useUIStore } from '@/stores';

/**
 * The launch screen: the heart-loop mark alone, drawn in line by line as if by hand
 * (components/ui/HeartLoopMark, DrawnHeartLoop), coral on a flat deep wine. Fixed colours
 * (lib/launch-palette), the same as the native splash in app.json (left blank so the
 * drawing starts from nothing) and the welcome screen that follows.
 */
const LOGO_WIDTH = 200;
/** How long it stays from when it's actually on screen, then straight on to the next
 * screen (no fade). */
const MIN_VISIBLE_MS = 5000;
/**
 * The hold is for the cold start only. Coming back here in the same run (an invite or
 * referral link routes through this screen) goes straight on, no 5-second wait.
 */
let shownThisRun = false;

export default function IndexScreen() {
  const router = useRouter();
  const isLoading = useAuthStore((s) => s.isLoading);
  const session = useAuthStore((s) => s.session);
  const relationship = useRelationshipStore((s) => s.relationship);
  const user = useAuthStore((s) => s.user);
  // Device-level appearance (AsyncStorage), loaded before sign-in too — so the
  // very first screen already matches whatever the person last picked, instead
  // of always flashing black then shifting to their real theme a moment later.
  // Keep the native splash up until the saved theme is known, so whatever comes next is
  // already in the right colours.
  const themeReady = useUIStore((s) => s.themeReady);

  const [minVisibleDone, setMinVisibleDone] = useState(shownThisRun);
  // When this screen is actually on screen: after the native splash has gone,
  // a frame has painted, and app start-up work (sign-in check, fonts, data)
  // has settled. The hold below counts from here, not from when the code
  // loaded; otherwise a slow start (Expo Go, dev mode) used up the whole hold
  // before anyone saw it, and it flashed past.
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!themeReady) return;
    let alive = true;
    void SplashScreen.hideAsync()
      .catch(() => undefined)
      .finally(() => {
        // Two frames: the first paints this screen, the second confirms it's up.
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (alive) setVisible(true);
          }),
        );
      });
    return () => {
      alive = false;
    };
  }, [themeReady]);

  /** Straight on to the next screen: no exit animation. */
  const replaceWithExit = useCallback((href: Href) => {
    router.replace(href);
    return Promise.resolve();
  }, [router]);

  useEffect(() => {
    if (!visible || shownThisRun) return;
    const timer = setTimeout(() => {
      shownThisRun = true;
      setMinVisibleDone(true);
    }, MIN_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  useEffect(() => {
    // Gate navigation on the minimum hold — otherwise a fast auth check can
    // redirect away before this screen ever gets shown at all.
    if (isLoading || !minVisibleDone) return;

    let cancelled = false;

    async function route() {
      if (cancelled) return;

      if (!session) {
        // First time on this phone: the welcome slides. Someone who's signed in here
        // before (and signed out): straight to Log in.
        const hasUsedAuthBefore = await isIntroCompleted();
        await replaceWithExit(hasUsedAuthBefore ? '/(auth)/login' : '/(auth)/welcome');
        return;
      }
      // Onboarding (lib/onboarding-v2): resume at the saved step, so leaving
      // halfway picks up where they were.
      if (!user) {
        await replaceWithExit('/(onboarding)/about-you');
        return;
      }
      let step = await getOnboardingStep(user.id);
      if (!step) {
        // Accounts from before this flow: done if they finished the old one.
        if (relationship && (await isOnboardingPaywallDone(user.id))) {
          await setOnboardingStep(user.id, 'done');
          step = 'done';
        } else if (!relationship) {
          // A brand-new account, however it signed up (email, Apple, Google,
          // or the login page): always the same flow from the name step. A
          // name/photo from Apple or Google is filled in there, not skipped.
          step = 'about-you';
        } else {
          // An account that's already set up and paired, signing in on a new phone or
          // after reinstalling (this phone has no saved step): straight into the app.
          // Only a missing name sends it back to the first step (the photo prompt's
          // "asked already" flag lives on the old phone, and a photo is optional).
          step = needsProfileName(user) ? 'about-you' : 'done';
          if (step === 'done') await setOnboardingStep(user.id, 'done');
        }
      }
      if (step !== 'done') {
        await replaceWithExit(stepRoute(step));
        return;
      }
      if (!relationship) {
        // Finished before but no space now (left one): make a new one or join.
        await replaceWithExit(stepRoute('invite'));
        return;
      }
      await replaceWithExit('/(tabs)/home');
    }

    route();

    return () => {
      cancelled = true;
    };
  }, [isLoading, minVisibleDone, session, relationship, user, router, replaceWithExit]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={styles.center}>
        {/* Starts drawing once the screen is really showing, so the whole stroke is seen. */}
        <DrawnHeartLoop width={LOGO_WIDTH} play={visible} color={LAUNCH.mark} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: LAUNCH.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
