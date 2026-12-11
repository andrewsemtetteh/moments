import { useEffect, useState, type ReactNode } from 'react';

import { SiteShell } from '@/components/site/SiteChrome';
import { SUBSCRIPTION_PLANS, TRIAL_DAYS, formatUsd, PER_WEEK_USD, type SubscriptionPlanId } from '@/constants/subscription';

/*
 * The Moments website (web only; the app itself is iOS and Android).
 * One night-blue world taken from the store screenshots: serif headlines with a coral italic
 * line, the app's own butter / blush / sky cards, real app screens (public/landing, rendered by
 * `node app-screenshots/_source/render.mjs web`) and the couple photos pinned like a shared album.
 * Sam & Maya and their answers are demo content, labelled as such on the page.
 */

const APP_STORE_URL = 'https://apps.apple.com';
const PLAY_STORE_URL = 'https://play.google.com/store';

const PHONE_W = 810;
const PHONE_H = 1728;

const QUESTIONS = [
  {
    q: 'What’s one small thing I did this week that made you feel loved?',
    theirs: 'You made me coffee before my early shift. Twice. And you didn’t even say anything.',
  },
  {
    q: 'Where would you take me if we had one free day and no plans?',
    theirs: 'The lake, early. Bad gas station snacks, the kayak, and no phones till lunch.',
  },
  {
    q: 'What’s a memory of us you replay when you miss me?',
    theirs: 'Dancing in the kitchen on your birthday because the restaurant lost our booking.',
  },
];

const PLUS_PERKS = [
  'Unlimited games & conversations',
  'Share unlimited moments every day',
  'Live game nights with voice chat',
  'Create as many albums as you like',
  'Pick your own app icon',
  'Restore a broken streak the day it ends',
  'See your whole history of moments',
  'One plan covers both of you',
];

const FREE_ITEMS = [
  'Your private chat',
  '5 moments a day',
  'Your last 12 moments',
  '3 albums',
  'The daily question',
  'Handpicked games',
  'A shared calendar',
  'Your streak',
];

export default function LandingPage() {
  return (
    <SiteShell home>
      <Hero />
      <Bridge />
      <Wall />
      <Pricing />
      <FinalCall />
    </SiteShell>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero() {
  return (
    <section className="mw-hero" aria-labelledby="hero-title">
      <div className="mw-wrap mw-hero-grid">
        <div className="mw-hero-copy">
          <h1 id="hero-title" className="mw-display">
            A private world <em>for two.</em>
          </h1>
          <p className="mw-lede">
            Moments, chats, games and memories that only your person sees. No feed, no followers,
            no strangers. Just the two of you.
          </p>
          <StoreBadges />
          <p className="mw-hero-note">Free on iPhone and Android. One plan covers you both.</p>
        </div>

        <div className="mw-stage" aria-label="Try today’s question">
          <Polaroid
            className="mw-stage-pol mw-stage-pol-a"
            src="/landing/photos/moment-sunset.jpg"
            caption="golden hour, us"
            position="55% 35%"
          />
          <img
            className="mw-stage-phone"
            src="/landing/phone-home.webp"
            alt="The Moments home screen: Sam & Maya, a 48 day streak and today’s question"
            width={PHONE_W}
            height={PHONE_H}
          />
          <QuestionCard />
        </div>
      </div>
    </section>
  );
}

function QuestionCard() {
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState('');
  const [answered, setAnswered] = useState<string | null>(null);
  const item = QUESTIONS[index];

  const submit = () => {
    const text = draft.trim();
    if (text) setAnswered(text);
  };
  const next = () => {
    setIndex((i) => (i + 1) % QUESTIONS.length);
    setDraft('');
    setAnswered(null);
  };

  return (
    <div className="mw-qcard" data-state={answered ? 'revealed' : 'open'}>
      <div className="mw-qcard-head">
        <span>Today’s question</span>
        <span className="mw-qcard-demo">Try it</span>
      </div>
      <p className="mw-qcard-q">{item.q}</p>

      {answered ? (
        <div className="mw-qcard-answers" aria-live="polite">
          <div className="mw-bubble mw-bubble-you">
            <span className="mw-bubble-who">You</span>
            {answered}
          </div>
          <div className="mw-bubble mw-bubble-them">
            <img src="/landing/photos/moment-sunset.jpg" alt="" className="mw-avatar" />
            <div>
              <span className="mw-bubble-who">Maya</span>
              {item.theirs}
            </div>
          </div>
          <button type="button" className="mw-qcard-next" onClick={next}>
            Another question
            <Arrow />
          </button>
        </div>
      ) : (
        <form
          className="mw-qcard-form"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}>
          <p className="mw-qcard-hint">Maya answered. Answer to see theirs.</p>
          <label className="mw-sr" htmlFor="mw-answer">
            Your answer
          </label>
          <textarea
            id="mw-answer"
            rows={2}
            maxLength={220}
            placeholder="Type your answer…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
          />
          <button type="submit" className="mw-btn mw-btn-violet mw-btn-block" disabled={!draft.trim()}>
            Answer
          </button>
        </form>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ distance bridge + features */

function useClock(timeZone: string) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone });
    const tick = () => setText(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, [timeZone]);
  return text;
}

function Bridge() {
  const lisbon = useClock('Europe/Lisbon');
  const nyc = useClock('America/New_York');

  return (
    <section className="mw-bridge" id="features" aria-labelledby="bridge-title">
      <div className="mw-wrap">
        <div className="mw-span" aria-hidden="true">
          <div className="mw-city">
            <span className="mw-city-time">{lisbon ?? '21:41'}</span>
            <span className="mw-city-name">Lisbon</span>
          </div>
          <div className="mw-span-line">
            <FlightPath />
            <span className="mw-span-km">5,400 km apart</span>
          </div>
          <div className="mw-city mw-city-right">
            <span className="mw-city-time">{nyc ?? '16:41'}</span>
            <span className="mw-city-name">New York</span>
          </div>
        </div>

        <header className="mw-section-head">
          <h2 id="bridge-title" className="mw-h2">
            Close, <em>however far.</em>
          </h2>
          <p className="mw-lede">
            Across an ocean or across the sofa. Everything you share lands on their phone the second
            you send it, and nowhere else.
          </p>
        </header>

        <div className="mw-thread">
          <FeatureRow
            phone="moments"
            alt="Moments screen: Maya’s photos from today"
            title="See their day"
            em="as it happens."
            body="Photos and videos from your person, the moment they share them. React, reply, or save the best ones to an album."
            tags={['Photos & video', 'Reactions', 'Replies']}
            extra={
              <Notice className="mw-extra-tl" title="Moments" body={<><b>Maya</b> shared a moment: Golden hour with you</>} />
            }
          />
          <FeatureRow
            flip
            phone="chat"
            alt="Chat screen between Sam and Maya"
            title="Talk like it’s"
            em="just you two."
            body="Messages, photos, voice notes and calls in one private chat that nobody else will ever join."
            tags={['Voice notes', 'Calls', 'Photos']}
          />
          <FeatureRow
            phone="play"
            alt="Play screen with game areas: Getting to know you, Our story, Fun, Romance"
            title="Play,"
            em="made for two."
            body="Questions, quizzes and games for every mood, from first-date curious to ten years in. Plus makes new ones just for you two, and game nights you play live with voice."
            tags={['Quizzes', 'Questions', 'Live game nights']}
            extra={
              <Polaroid
                className="mw-extra-br"
                src="/landing/photos/play-piggyback.jpg"
                caption="game night, sorted"
                position="50% 35%"
              />
            }
          />
          <FeatureRow
            flip
            phone="together"
            alt="Together screen: a shared calendar with upcoming plans"
            title="Plan it"
            em="together."
            body="One calendar for both of you, with date ideas and a reminder before every plan."
            tags={['Shared calendar', 'Date ideas', 'Reminders']}
            extra={
              <Notice
                className="mw-extra-bl"
                title="Moments"
                when="7:00 PM"
                body={<><b>Dinner at Nonna’s</b> starts in 1 hour</>}
              />
            }
          />
        </div>
      </div>
    </section>
  );
}

/** A small plane, nose along +x, centred on 0,0 (animateMotion turns it to follow the arc). */
const PLANE_D =
  'M13 0C13 1 11.8 1.6 10.5 1.6L4 1.6L-3 10L-6.5 10L-2 1.6L-8 1.6L-10.5 5L-13 5L-11 0L-13 -5L-10.5 -5L-8 -1.6L-2 -1.6L-6.5 -10L-3 -10L4 -1.6L10.5 -1.6C11.8 -1.6 13 -1 13 0Z';
const HEART_D = 'M0 4.2C-4.8 0.9-7 -1.4-7 -3.9C-7 -6 -5.4 -7.4-3.6 -7.4C-2.2 -7.4-0.9 -6.6 0 -5.4C0.9 -6.6 2.2 -7.4 3.6 -7.4C5.4 -7.4 7 -6 7 -3.9C7 -1.4 4.8 0.9 0 4.2Z';

/**
 * A round trip, Lisbon and New York taking turns. A white plane flies the high route out,
 * drawing it in coral behind itself; a heart pops up in New York; then a butter-yellow plane flies the low
 * route home and a heart pops up in Lisbon. The two routes meet at the cities like a lens; then
 * the sky clears and they fly again. SVG animation (SMIL), so it scales with the arc at any
 * width; with reduced motion both routes stay drawn and the planes rest mid-flight.
 */
const OUT_D = 'M16 86C170 -4 430 -4 584 86';
const HOME_D = 'M584 86C430 66 170 66 16 86';

function FlightPath() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setStill(mq.matches);
    const on = () => setStill(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const DUR = '12s';
  const anim = { dur: DUR, repeatCount: 'indefinite' as const };
  const ease = '0.45 0 0.4 1';
  const lin = '0 0 1 1';
  // Out: 0 to 0.36 of the loop. Home: 0.46 to 0.82. Everything clears from 0.88.
  const fade = <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.88;0.96;1" {...anim} />;

  return (
    <svg className="mw-flight" viewBox="0 0 600 100" role="presentation">
      <path id="mw-route-out" className="mw-flight-route" d={OUT_D} />
      <path id="mw-route-home" className="mw-flight-route" d={HOME_D} />

      {still ? (
        <>
          <path className="mw-flight-trail" d={OUT_D} />
          <path className="mw-flight-trail mw-flight-trail-home" d={HOME_D} />
        </>
      ) : (
        <>
          <path className="mw-flight-trail" d={OUT_D} pathLength={100} strokeDasharray="100" strokeDashoffset="100">
            <animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;0.36;1" calcMode="spline" keySplines={`${ease};${lin}`} {...anim} />
            {fade}
          </path>
          <path className="mw-flight-trail mw-flight-trail-home" d={HOME_D} pathLength={100} strokeDasharray="100" strokeDashoffset="100">
            <animate attributeName="stroke-dashoffset" values="100;100;0;0" keyTimes="0;0.46;0.82;1" calcMode="spline" keySplines={`${lin};${ease};${lin}`} {...anim} />
            {fade}
          </path>
        </>
      )}

      <circle cx="16" cy="86" r="4.5" className="mw-flight-end" />
      <circle cx="584" cy="86" r="4.5" className="mw-flight-end" />

      {/* A heart where each plane lands: New York after the outbound, Lisbon after the return. */}
      <Pop x={584} still={still} times="0;0.35;0.4;0.44;0.86;0.93;1" />
      <Pop x={16} still={still} times="0;0.81;0.85;0.88;0.9;0.96;1" home />

      <g className="mw-flight-plane">
        {still ? (
          <animateMotion dur="1s" keyPoints="0.5;0.5" keyTimes="0;1" calcMode="linear" rotate="auto" fill="freeze">
            <mpath href="#mw-route-out" />
          </animateMotion>
        ) : (
          <>
            <animateMotion keyPoints="0;1;1" keyTimes="0;0.36;1" calcMode="spline" keySplines={`${ease};${lin}`} rotate="auto" {...anim}>
              <mpath href="#mw-route-out" />
            </animateMotion>
            <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.03;0.34;0.39;1" {...anim} />
          </>
        )}
        <path d={PLANE_D} />
      </g>

      <g className="mw-flight-plane mw-flight-plane-home">
        {still ? (
          <animateMotion dur="1s" keyPoints="0.5;0.5" keyTimes="0;1" calcMode="linear" rotate="auto" fill="freeze">
            <mpath href="#mw-route-home" />
          </animateMotion>
        ) : (
          <>
            <animateMotion keyPoints="0;0;1;1" keyTimes="0;0.46;0.82;1" calcMode="spline" keySplines={`${lin};${ease};${lin}`} rotate="auto" {...anim}>
              <mpath href="#mw-route-home" />
            </animateMotion>
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.45;0.48;0.8;0.85;1" {...anim} />
          </>
        )}
        <path d={PLANE_D} transform="scale(0.85)" />
      </g>
    </svg>
  );
}

/** A heart that pops up over a city when a plane lands there. */
function Pop({ x, times, still, home }: { x: number; times: string; still: boolean; home?: boolean }) {
  return (
    <g className={`mw-flight-heart${home ? ' mw-flight-heart-home' : ''}`} transform={`translate(${x} 64)`}>
      <g transform={still ? 'scale(1)' : 'scale(0)'}>
        {!still && (
          <animateTransform attributeName="transform" type="scale" values="0;0;1.3;1;1;0;0" keyTimes={times} dur="12s" repeatCount="indefinite" />
        )}
        <path d={HEART_D} />
      </g>
    </g>
  );
}

function FeatureRow({
  phone,
  alt,
  title,
  em,
  body,
  tags,
  flip,
  extra,
}: {
  phone: string;
  alt: string;
  title: string;
  em: string;
  body: string;
  tags: string[];
  flip?: boolean;
  extra?: ReactNode;
}) {
  return (
    <article className={`mw-row${flip ? ' mw-row-flip' : ''}`}>
      <div className="mw-row-copy">
        <h3 className="mw-h3">
          {title} <em>{em}</em>
        </h3>
        <p>{body}</p>
        <ul className="mw-tags">
          {tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <span className="mw-node" aria-hidden="true" />
      <div className="mw-row-art">
        <img
          className="mw-phone"
          src={`/landing/phone-${phone}.webp`}
          alt={alt}
          width={PHONE_W}
          height={PHONE_H}
          loading="lazy"
        />
        {extra}
      </div>
    </article>
  );
}

function Notice({ title, body, when = 'now', className }: { title: string; body: ReactNode; when?: string; className?: string }) {
  return (
    <div className={`mw-notice ${className ?? ''}`} aria-hidden="true">
      <img src="/landing/app-icon.png" alt="" width={40} height={40} />
      <div>
        <div className="mw-notice-top">
          <span>{title}</span>
          <span>{when}</span>
        </div>
        <p>{body}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ memory wall */

function Wall() {
  return (
    <section className="mw-wall" id="memories" aria-labelledby="wall-title">
      <div className="mw-wrap">
        <header className="mw-section-head">
          <h2 id="wall-title" className="mw-h2">
            Your story, <em>remembered.</em>
          </h2>
          <p className="mw-lede">
            Every photo you share stays, sorted into albums, months and a map of where you’ve been.
            Dates, trips and firsts line up on one timeline.
          </p>
        </header>

        <div className="mw-board">
          <Polaroid className="mw-b1" src="/landing/photos/trip-gondola.jpg" caption="venice, finally" position="50% 45%" />
          <Sticky className="mw-b2" tone="butter" title="Albums" body="Keep trips, date nights and firsts together." />
          <img
            className="mw-b3 mw-phone"
            src="/landing/phone-memories.webp"
            alt="Memories timeline with dates, trips and milestones"
            width={PHONE_W}
            height={PHONE_H}
            loading="lazy"
          />
          <Polaroid className="mw-b4" src="/landing/photos/date-candles-city.jpg" caption="our spot" position="50% 50%" />
          <Sticky className="mw-b5" tone="blush" title="On a map" body="Every moment by month, and where it happened." />
          <Polaroid className="mw-b6" src="/landing/photos/trip-kayak.jpg" caption="sunday, no phones" position="50% 50%" />
          <img
            className="mw-b7 mw-phone"
            src="/landing/phone-streak.webp"
            alt="Home screen with Sam & Maya’s 48 day streak and how they’re feeling"
            width={PHONE_W}
            height={PHONE_H}
            loading="lazy"
          />
          <Sticky
            className="mw-b8"
            tone="sky"
            title="Never miss a day"
            body="Keep your streak alive together. Missed one? Bring it back."
          />
          <Polaroid className="mw-b9" src="/landing/photos/trip-peak.jpg" caption="made it!!" position="50% 40%" />
          <Polaroid className="mw-b10" src="/landing/photos/memory-holding-hands.jpg" caption="first anniversary" position="50% 50%" />
        </div>
        <p className="mw-demo-note">Photos and captions shown are examples.</p>
      </div>
    </section>
  );
}

function Polaroid({
  src,
  caption,
  position = '50% 50%',
  className,
}: {
  src: string;
  caption: string;
  position?: string;
  className?: string;
}) {
  return (
    <figure className={`mw-polaroid ${className ?? ''}`}>
      <span className="mw-tape" aria-hidden="true" />
      <img src={src} alt="" loading="lazy" style={{ objectPosition: position }} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Sticky({ title, body, tone, className }: { title: string; body: string; tone: 'butter' | 'blush' | 'sky'; className?: string }) {
  return (
    <div className={`mw-sticky mw-sticky-${tone} ${className ?? ''}`}>
      <strong>{title}</strong>
      <p>{body}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ pricing */

const PLAN_CTA: Record<SubscriptionPlanId, string> = {
  yearly: `Start ${TRIAL_DAYS} days free`,
  monthly: 'Start monthly',
  weekly: 'Try a week for $0.99',
};

function Pricing() {
  const [planId, setPlanId] = useState<SubscriptionPlanId>('yearly');
  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId) ?? SUBSCRIPTION_PLANS[0];

  const startLine =
    plan.intro?.kind === 'free'
      ? `${plan.intro.days} days free, then ${formatUsd(plan.priceUsd)} a year. Cancel before day ${plan.intro.days} and pay nothing.`
      : plan.intro?.kind === 'paid'
        ? `${formatUsd(plan.intro.priceUsd)} for your first week, then ${formatUsd(plan.priceUsd)} a week.`
        : `${formatUsd(plan.priceUsd)} a month, starting today.`;

  return (
    <section className="mw-pricing" id="plus" aria-labelledby="plus-title">
      <div className="mw-wrap">
        <header className="mw-section-head">
          <h2 id="plus-title" className="mw-h2">
            Free to start. <em>Plus, for you both.</em>
          </h2>
          <p className="mw-lede">
            Everything you need to stay close is free. Plus takes the limits off, and one plan
            unlocks it for both of you.
          </p>
        </header>

        <div className="mw-plans">
          <div className="mw-plan-free">
            <h3>Free</h3>
            <p className="mw-plan-price">
              $0 <span>forever</span>
            </p>
            <ul className="mw-checks">
              {FREE_ITEMS.map((t) => (
                <li key={t}>
                  <Check />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="mw-plan-plus">
            <div className="mw-plan-plus-head">
              <h3>
                Moments <em>Plus</em>
              </h3>
              <div className="mw-seg" role="radiogroup" aria-label="Billing">
                {SUBSCRIPTION_PLANS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={p.id === planId}
                    className={p.id === planId ? 'is-on' : undefined}
                    onClick={() => setPlanId(p.id)}>
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mw-plan-figure" aria-live="polite">
              <p className="mw-plan-price">
                {formatUsd(plan.priceUsd)}
                <span>{plan.per}</span>
              </p>
              <p className="mw-plan-sub">
                {formatUsd(PER_WEEK_USD[plan.id])} a week for the two of you
                {plan.badge ? <span className="mw-badge">{plan.badge}</span> : null}
              </p>
            </div>

            <ul className="mw-checks mw-checks-2">
              {PLUS_PERKS.map((t) => (
                <li key={t}>
                  <Check />
                  {t}
                </li>
              ))}
            </ul>

            <a href="#download" className="mw-btn mw-btn-coral mw-btn-block mw-btn-lg">
              {PLAN_CTA[plan.id]}
            </a>
            <p className="mw-plan-fine">{startLine}</p>
          </div>
        </div>

        <p className="mw-fine">
          Prices in US dollars. The App Store and Google Play show your price in your own currency.
          Subscribe in the app; manage or cancel any time in your store settings.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ close */

function FinalCall() {
  return (
    <section className="mw-final" id="download" aria-labelledby="final-title">
      <div className="mw-wrap mw-final-inner">
        <h2 id="final-title" className="mw-display mw-display-sm">
          Your person <em>is waiting.</em>
        </h2>
        <p className="mw-lede">
          Download Moments, send them your invite code, and your private world opens the moment
          they join.
        </p>
        <StoreBadges />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ bits */

function StoreBadges() {
  return (
    <div className="mw-stores">
      <a className="mw-store" href={APP_STORE_URL} target="_blank" rel="noreferrer">
        <svg viewBox="0 0 384 512" width="26" height="26" aria-hidden="true">
          <path
            fill="currentColor"
            d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
          />
        </svg>
        <span>
          <small>Download on the</small>
          App Store
        </span>
      </a>
      <a className="mw-store" href={PLAY_STORE_URL} target="_blank" rel="noreferrer">
        <svg viewBox="0 0 28.99 31.99" width="24" height="26" aria-hidden="true">
          <path d="M13.54 15.28.12 29.34a3.66 3.66 0 0 0 5.33 2.16l15.1-8.6Z" fill="#ea4335" />
          <path d="m27.11 12.89-6.53-3.74-7.35 6.45 7.38 7.28 6.48-3.7a3.54 3.54 0 0 0 1.5-4.79 3.62 3.62 0 0 0-1.5-1.5z" fill="#fbbc04" />
          <path d="M.12 2.66a3.57 3.57 0 0 0-.12.92v24.84a3.57 3.57 0 0 0 .12.92L14 15.64Z" fill="#4285f4" />
          <path d="m13.64 16 6.94-6.85L5.5.51A3.73 3.73 0 0 0 3.63 0 3.64 3.64 0 0 0 .12 2.65Z" fill="#34a853" />
        </svg>
        <span>
          <small>Get it on</small>
          Google Play
        </span>
      </a>
    </div>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" className="mw-check">
      <path d="M5 10.5l3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
