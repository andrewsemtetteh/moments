# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

The app is an Expo (React Native) app for iOS and Android. The web build (react-native-web, Expo Router static export) is a marketing site, not the app.

## Users

Couples who want one private space that only the two of them share. Confirmed audiences, all served equally:
- everyday couples living together or nearby;
- long-distance couples (the app shows distance and each other's local time);
- new or dating couples getting to know each other (questions, quizzes, games).

## Product Purpose

Moments is a private, couples-only "relationship operating system for two": photos and moments, one private chat, a daily question, games and quizzes, a shared calendar and plans, streaks, albums and a memory timeline. Success is a couple opening it daily together and keeping their streak.

## Positioning

Not social media. Everything is scoped to one two-person relationship: no public users, no feed, no followers, no strangers. One subscription covers both partners.

## Capabilities and Constraints

- Free: basic chat, 5 moments a day, the last 12 moments in history, 3 albums, basic games.
- Moments Plus (one plan for both partners): unlimited moments, full history, unlimited albums, unlimited AI-made games and conversations, live game nights with voice, restoring a broken streak within 24 hours.
- Prices (USD fallbacks; stores show local currency): Yearly $69.99 with a 7-day free trial (shown first), Monthly $9.99, Weekly $4.99 with a $0.99 first week. Source of truth: `src/constants/subscription.ts`.
- Store listings are not live yet (as of 2026-12-11), but the website presents the app as live (owner's decision): "Download on the App Store" / "Get it on Google Play" badges linking to the store homepages until the real listing URLs exist (`APP_STORE_URL` / `PLAY_STORE_URL` in `src/app/index.web.tsx`).

## Brand Commitments

- Name: Moments. Logo: `assets/images/moments-logo.svg`.
- Store screenshot voice: short serif headline with an italic second line ("A private world / for two.", "Play, / made for two."), one plain supporting line.
- Fonts in repo: DM Serif Display (regular, italic), Caveat Brush.

## Evidence on Hand

- Store screenshots: `app-screenshots/screenshots/appstore/*.png` (1290x2796), Play versions in `playstore/`.
- Stock couple photos used in screenshots: `app-screenshots/_source/photos/`.
- No testimonials, reviews, ratings, user counts or press. Do not invent any.

## Product Principles

1. Private by default: two people, nothing public.
2. Calm, not addictive: no ads, no aggressive paywalls; "Not now" is always visible.
3. Shared, not individual: one plan, one space, both partners.
