import { useEffect, useState, type ReactNode } from 'react';

/*
 * The website's shared chrome (web only): the page scroller, the header (flat at the top, a
 * rounded floating bar once scrolled, a menu button left of the logo on phones), the footer and
 * the site's styles. Used by the landing page (src/app/index.web.tsx) and the legal pages.
 */

/** `home`: the landing page itself, so section links stay in-page (#plus) instead of going to /#plus. */
export function SiteShell({ children, home = false }: { children: ReactNode; home?: boolean }) {
  const base = home ? '' : '/';
  return (
    <div className="mw-scroll" id="top">
      <style>{CSS}</style>
      <Nav base={base} />
      <main>{children}</main>
      <Footer base={base} />
    </div>
  );
}

/* ------------------------------------------------------------------ nav */

function Nav({ base }: { base: string }) {
  // Flat across the top; once the page scrolls it becomes a floating rounded bar (as before).
  const [floating, setFloating] = useState(false);
  useEffect(() => {
    const scroller = document.querySelector('.mw-scroll');
    if (!scroller) return;
    const onScroll = () => setFloating(scroller.scrollTop > 16);
    onScroll();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  // Phones: a menu button left of the logo opens the section links under the bar.
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className={`mw-nav${floating ? ' is-floating' : ''}${menuOpen ? ' is-open' : ''}`}>
      <div className="mw-nav-inner">
        <button
          type="button"
          className="mw-menu-btn"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mw-menu"
          onClick={() => setMenuOpen((o) => !o)}>
          <span />
          <span />
          <span />
        </button>
        <a href={`${base}#top`} className="mw-brand" aria-label="Moments, back to top" onClick={close}>
          <img src="/landing/app-icon.png" alt="" width={36} height={36} />
          <span>Moments</span>
        </a>
        <nav className="mw-nav-links" aria-label="Sections">
          <a href={`${base}#features`}>Features</a>
          <a href={`${base}#memories`}>Memories</a>
          <a href={`${base}#plus`}>Plus</a>
        </nav>
        <a href={`${base}#download`} className="mw-btn mw-btn-coral mw-btn-sm" onClick={close}>
          Get the app
        </a>
        <nav id="mw-menu" className="mw-menu" aria-label="Menu" hidden={!menuOpen}>
          <a href={`${base}#features`} onClick={close}>Features</a>
          <a href={`${base}#memories`} onClick={close}>Memories</a>
          <a href={`${base}#plus`} onClick={close}>Plus</a>
          <a href={`${base}#download`} onClick={close}>Download</a>
        </nav>
      </div>
    </header>
  );
}

function Footer({ base }: { base: string }) {
  return (
    <footer className="mw-footer">
      <div className="mw-wrap mw-footer-inner">
        <a href={`${base}#top`} className="mw-brand mw-brand-sm" aria-label="Moments, back to top">
          <img src="/landing/app-icon.png" alt="" width={28} height={28} />
          <span>Moments</span>
        </a>
        <p className="mw-copy">© {new Date().getFullYear()} Vasemti</p>
        <nav aria-label="Legal">
          <a href="/legal/privacy">Privacy</a>
          <a href="/legal/terms">Terms</a>
        </nav>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ styles */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
@font-face{font-family:'DM Serif Display';src:url('/fonts/DMSerifDisplay-Regular.ttf') format('truetype');font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:'DM Serif Display';src:url('/fonts/DMSerifDisplay-Italic.ttf') format('truetype');font-weight:400;font-style:italic;font-display:swap}
@font-face{font-family:'Caveat Brush';src:url('/fonts/CaveatBrush-Regular.ttf') format('truetype');font-display:swap}

:root{
  --night:#1F1B3A; --night-raise:#2A2550; --line:rgba(255,255,255,.12);
  --ink:#FFFFFF; --ink-2:rgba(255,255,255,.80); --ink-3:rgba(255,255,255,.62);
  --coral:#FF4D6D; --coral-deep:#E63A5B; --violet:#5E4CCB; --violet-lift:#7363DD;
  --butter:#FFE680; --blush:#F1A3B6; --sky:#B8D9FF; --paper:#FBF7EE; --paper-ink:#2B2340;
  --serif:'DM Serif Display',Georgia,serif; --sans:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;
  --hand:'Caveat Brush','Segoe Print',cursive;
  --ease:cubic-bezier(.16,1,.3,1);
}
html,body{background:var(--night)}
.mw-scroll{position:fixed;inset:0;overflow-y:auto;overflow-x:hidden;background:var(--night);color:var(--ink);
  font-family:var(--sans);font-size:17px;line-height:1.55;-webkit-font-smoothing:antialiased;scroll-behavior:smooth;
  scrollbar-color:var(--night-raise) var(--night)}
.mw-scroll::-webkit-scrollbar{width:12px}
.mw-scroll::-webkit-scrollbar-track{background:var(--night)}
.mw-scroll::-webkit-scrollbar-thumb{background:var(--night-raise);border-radius:12px;border:3px solid var(--night)}
.mw-scroll *,.mw-scroll *::before,.mw-scroll *::after{box-sizing:border-box}
.mw-scroll ::selection{background:var(--coral);color:#fff}
.mw-scroll :focus-visible{outline:3px solid var(--butter);outline-offset:3px;border-radius:10px}
.mw-scroll :where(img){display:block;max-width:100%}
.mw-scroll :where(a){color:inherit}
.mw-scroll :where(h1,h2,h3,p,ul,figure){margin:0}
.mw-scroll :where(ul){padding:0;list-style:none}
.mw-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.mw-wrap{width:100%;max-width:1180px;margin:0 auto;padding:0 32px}

/* type */
.mw-display,.mw-h2,.mw-h3{font-family:var(--serif);font-weight:400;color:var(--ink);text-wrap:balance}
.mw-display em,.mw-h2 em,.mw-h3 em{display:block;font-style:italic;color:var(--coral)}
.mw-display{font-size:clamp(52px,7.4vw,104px);line-height:.95;letter-spacing:-.02em}
.mw-display-sm{font-size:clamp(48px,6.4vw,88px)}
.mw-h2{font-size:clamp(42px,5.4vw,72px);line-height:1;letter-spacing:-.015em}
.mw-h3{font-size:clamp(36px,3.8vw,52px);line-height:1.02;letter-spacing:-.01em}
.mw-lede{font-size:clamp(18px,1.6vw,21px);line-height:1.5;color:var(--ink-2);max-width:34em;text-wrap:pretty}

/* buttons */
.mw-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:999px;
  font:700 16px/1 var(--sans);text-decoration:none;cursor:pointer;padding:16px 26px;
  transition:transform .25s var(--ease),background-color .2s,box-shadow .25s var(--ease)}
.mw-btn:hover{transform:translateY(-2px)}
.mw-btn:active{transform:translateY(0) scale(.98)}
.mw-btn:disabled{background:rgba(26,26,26,.1);color:rgba(26,26,26,.42);box-shadow:none;cursor:not-allowed;transform:none}
.mw-btn-sm{padding:11px 18px;font-size:15px}
.mw-btn-lg{padding:20px 28px;font-size:17px}
.mw-btn-block{display:flex;width:100%}
.mw-btn-coral{background:var(--coral);color:#fff}
.mw-btn-coral:hover{background:var(--coral-deep)}
.mw-btn-violet{background:var(--violet);color:#fff}
.mw-btn-violet:not(:disabled):hover{background:var(--violet-lift)}

/* nav */
.mw-nav{position:sticky;top:0;z-index:50;background:var(--night);border-bottom:1px solid var(--line);
  transition:padding .35s var(--ease),background-color .2s,border-color .2s}
.mw-nav-inner{max-width:1180px;margin:0 auto;padding:12px 32px;display:flex;align-items:center;gap:28px;
  border:1px solid transparent;border-radius:0;transition:border-radius .35s var(--ease),background-color .2s,padding .35s var(--ease)}
.mw-nav.is-floating{background:transparent;border-bottom-color:transparent;padding:12px 16px 0}
.mw-nav.is-floating .mw-nav-inner{background:var(--night-raise);border-color:var(--line);border-radius:999px;padding:10px 10px 10px 20px;
  /* box-shadow:0 12px 28px -14px rgba(0,0,0,.6) */}
.mw-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;font-family:var(--serif);font-size:26px;letter-spacing:-.01em}
.mw-brand img{border-radius:10px}
.mw-brand-sm{font-size:21px}
.mw-brand-sm img{border-radius:8px}
.mw-nav-links{display:flex;gap:26px;margin-left:auto}
.mw-menu-btn{display:none;flex:none;width:40px;height:40px;margin:-4px 0 -4px -8px;padding:0;border:0;border-radius:12px;background:none;cursor:pointer;
  flex-direction:column;align-items:center;justify-content:center;gap:5px;color:var(--ink)}
.mw-menu-btn:hover{background:var(--night-raise)}
.mw-menu-btn span{display:block;width:20px;height:2px;border-radius:2px;background:currentColor;transition:transform .3s var(--ease),opacity .2s}
.mw-nav.is-open .mw-menu-btn span:nth-child(1){transform:translateY(7px) rotate(45deg)}
.mw-nav.is-open .mw-menu-btn span:nth-child(2){opacity:0}
.mw-nav.is-open .mw-menu-btn span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}
.mw-menu{display:none}
.mw-nav-links a{text-decoration:none;color:var(--ink-2);font-weight:600;font-size:15px;transition:color .2s}
.mw-nav-links a:hover{color:var(--ink)}

/* hero */
.mw-hero{position:relative;padding:72px 0 48px;overflow:hidden}
.mw-hero-grid{position:relative;display:grid;grid-template-columns:1.02fr .98fr;gap:40px;align-items:center}
.mw-hero-copy{display:flex;flex-direction:column;gap:28px}
.mw-hero-note{font-size:14px;color:var(--ink-3);margin-top:-8px}

.mw-stage{position:relative;height:680px}
.mw-stage-phone{position:absolute;left:50%;top:0;width:300px;height:auto;transform:translateX(-30%) rotate(3deg);
  filter:drop-shadow(0 40px 60px rgba(0,0,0,.5))}
.mw-stage-pol{position:absolute;width:190px}
.mw-stage-pol-a{left:2%;top:16px;transform:rotate(-9deg)}

.mw-qcard{position:absolute;left:0;bottom:0;z-index:3;width:min(400px,100%);background:var(--butter);color:#1A1A1A;
  border-radius:28px;padding:24px 24px 22px;box-shadow:0 30px 60px -18px rgba(0,0,0,.6),0 2px 0 rgba(255,255,255,.4) inset;
  transform:rotate(-2deg);transition:transform .5s var(--ease)}
.mw-qcard:focus-within{transform:rotate(0deg) translateY(-4px)}
.mw-qcard-head{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:15px;color:#5A4A12}
.mw-qcard-demo{font-family:var(--hand);font-size:20px;font-weight:400;color:var(--coral-deep);transform:rotate(-4deg)}
.mw-qcard-q{margin-top:10px;font-weight:800;font-size:22px;line-height:1.22;letter-spacing:-.01em;text-wrap:balance}
.mw-qcard-hint{font-size:14px;color:#5E5230;margin:10px 0 12px}
.mw-qcard-form textarea{width:100%;resize:none;border:2px solid rgba(26,26,26,.14);border-radius:16px;background:rgba(255,255,255,.7);
  padding:12px 14px;font:500 16px/1.4 var(--sans);color:#1A1A1A;margin-bottom:12px;transition:border-color .2s,background-color .2s}
.mw-qcard-form textarea::placeholder{color:#7A6E4A}
.mw-qcard-form textarea:focus{outline:none;border-color:var(--violet);background:#fff}
.mw-qcard-answers{display:flex;flex-direction:column;gap:10px;margin-top:14px}
.mw-bubble{border-radius:18px;padding:11px 14px;font-size:15px;line-height:1.4;animation:mw-rise .6s var(--ease) both}
.mw-bubble-who{display:block;font-weight:800;font-size:12px;letter-spacing:.02em;margin-bottom:2px;opacity:.75}
.mw-bubble-you{background:var(--violet);color:#fff;align-self:flex-end;max-width:88%;border-bottom-right-radius:6px}
.mw-bubble-them{display:flex;gap:10px;align-items:flex-start;background:#fff;max-width:94%;border-bottom-left-radius:6px;animation-delay:.45s}
.mw-avatar{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:62% 30%;flex:none;border:2px solid var(--blush)}
.mw-qcard-next{align-self:flex-start;display:inline-flex;gap:6px;align-items:center;margin-top:4px;background:none;border:0;padding:6px 0;
  font:700 15px var(--sans);color:var(--violet);cursor:pointer;animation:mw-rise .6s var(--ease) .8s both}
.mw-qcard-next:hover svg{transform:translateX(3px)}
.mw-qcard-next svg{transition:transform .2s var(--ease)}
@keyframes mw-rise{from{opacity:0;transform:translateY(10px) scale(.97);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}

/* polaroid + sticky */
.mw-polaroid{position:relative;background:var(--paper);padding:10px 10px 0;border-radius:4px;
  box-shadow:0 18px 40px -12px rgba(0,0,0,.55),0 2px 6px rgba(0,0,0,.25)}
.mw-polaroid img{width:100%;aspect-ratio:1/1.05;object-fit:cover;border-radius:2px}
.mw-polaroid figcaption{font-family:var(--hand);font-size:22px;line-height:1;color:var(--paper-ink);text-align:center;padding:12px 4px 14px}
.mw-tape{position:absolute;left:50%;top:-12px;width:78px;height:24px;transform:translateX(-50%) rotate(-3deg);
  background:rgba(255,230,128,.78);box-shadow:0 1px 2px rgba(0,0,0,.15)}
.mw-sticky{color:#1A1A1A;padding:22px 22px 26px;border-radius:6px 6px 20px 6px;box-shadow:0 18px 36px -14px rgba(0,0,0,.55)}
.mw-sticky strong{display:block;font-family:var(--hand);font-weight:400;font-size:30px;line-height:1;margin-bottom:8px}
.mw-sticky p{font-size:16px;line-height:1.4;font-weight:500}
.mw-sticky-butter{background:var(--butter)}
.mw-sticky-blush{background:var(--blush)}
.mw-sticky-sky{background:var(--sky)}

/* store badges */
.mw-stores{display:flex;flex-wrap:wrap;gap:12px}
.mw-store{display:inline-flex;align-items:center;gap:12px;min-width:190px;padding:11px 20px 11px 16px;border-radius:16px;text-decoration:none;
  background:#0B0A14;color:#fff;border:1px solid rgba(255,255,255,.22);transition:transform .25s var(--ease),border-color .2s}
.mw-store:hover{transform:translateY(-2px);border-color:rgba(255,255,255,.5)}
.mw-store span{display:flex;flex-direction:column;font-weight:700;font-size:20px;line-height:1.05;letter-spacing:-.01em;white-space:nowrap}
.mw-store small{font-weight:500;font-size:12px;letter-spacing:.01em;opacity:.85}

/* bridge */
.mw-bridge{position:relative;padding:72px 0 120px}
.mw-span{display:grid;grid-template-columns:auto 1fr auto;align-items:end;gap:24px;max-width:860px;margin:0 auto 64px}
.mw-city{display:flex;flex-direction:column;gap:2px}
.mw-city-right{text-align:right}
.mw-city-time{font-family:var(--serif);font-size:clamp(40px,5vw,64px);line-height:1;font-variant-numeric:tabular-nums}
.mw-city-name{font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3)}
.mw-span-line{position:relative;align-self:end;margin-bottom:6px}
.mw-flight{display:block;width:100%;height:auto;overflow:visible}
.mw-flight-route{fill:none;stroke:rgba(255,255,255,.22);stroke-width:2;stroke-dasharray:1 9;stroke-linecap:round}
.mw-flight-trail{fill:none;stroke:var(--coral);stroke-width:2.5;stroke-linecap:round}
.mw-flight-end{fill:var(--ink)}
.mw-flight-plane path{fill:var(--ink)}
.mw-flight-heart path{fill:var(--coral)}
.mw-flight-trail-home{stroke:var(--butter)}
.mw-flight-plane-home path{fill:var(--butter)}
.mw-flight-heart-home path{fill:var(--butter)}
.mw-span-km{position:absolute;left:50%;top:34%;transform:translateX(-50%);white-space:nowrap;font-size:14px;font-weight:600;color:var(--ink-2)}

.mw-section-head{display:flex;flex-direction:column;align-items:center;text-align:center;gap:20px;margin:0 auto 72px}
.mw-section-head .mw-lede{max-width:36em}

.mw-thread{position:relative;display:flex;flex-direction:column;gap:56px}
.mw-thread::before{content:'';position:absolute;left:50%;top:40px;bottom:40px;border-left:2px dashed rgba(255,77,109,.35);transform:translateX(-1px)}
.mw-row{position:relative;display:grid;grid-template-columns:1fr 64px 1fr;align-items:center}
.mw-node{grid-column:2;grid-row:1;justify-self:center;width:18px;height:18px;border-radius:50%;background:var(--coral);
  box-shadow:0 0 0 6px var(--night)}
.mw-row-copy{grid-column:1;grid-row:1;display:flex;flex-direction:column;gap:18px;max-width:440px;justify-self:end;padding-right:24px}
.mw-row-copy p{color:var(--ink-2);font-size:18px}
.mw-row-art{grid-column:3;grid-row:1;position:relative;justify-self:start;padding-left:32px}
.mw-row-flip .mw-row-copy{grid-column:3;justify-self:start;padding:0 0 0 24px}
.mw-row-flip .mw-row-art{grid-column:1;justify-self:end;padding:0 32px 0 0}
.mw-phone{width:280px;height:auto;filter:drop-shadow(0 34px 50px rgba(0,0,0,.55))}
.mw-tags{display:flex;flex-wrap:wrap;gap:4px 0}
.mw-tags li{font-size:15px;font-weight:600;color:var(--ink)}
.mw-tags li+li::before{content:'·';margin:0 10px;color:var(--coral)}

.mw-notice{position:absolute;display:flex;gap:12px;align-items:flex-start;width:330px;padding:14px 16px;border-radius:22px;
  background:#F6F4FC;color:#1A1A1A;box-shadow:0 24px 48px -16px rgba(0,0,0,.6)}
.mw-notice img{border-radius:10px;flex:none}
.mw-notice-top{display:flex;justify-content:space-between;font-size:13px;font-weight:700;color:#6B6585}
.mw-notice p{font-size:15px;line-height:1.35;margin-top:2px}
.mw-extra-tl{left:-40px;top:56px}
.mw-extra-bl{right:-60px;bottom:70px}
.mw-polaroid.mw-extra-br{position:absolute;width:190px;right:-150px;bottom:40px;transform:rotate(7deg)}

/* wall */
.mw-wall{position:relative;padding:120px 0}
.mw-board{display:grid;grid-template-columns:repeat(4,1fr);gap:28px 32px;align-items:start}
.mw-b1{transform:rotate(-5deg);margin-top:40px}
.mw-b2{transform:rotate(3deg);margin-top:8px}
.mw-b3{grid-row:span 2;transform:rotate(-3deg);justify-self:center;width:100%;max-width:270px}
.mw-b4{transform:rotate(6deg);margin-top:60px}
.mw-b5{transform:rotate(-4deg)}
.mw-b6{transform:rotate(4deg);margin-top:-20px}
.mw-b7{grid-row:span 2;transform:rotate(4deg);justify-self:center;width:100%;max-width:270px;margin-top:24px}
.mw-b8{transform:rotate(-2deg);margin-top:10px}
.mw-b9{transform:rotate(-7deg)}
.mw-b10{transform:rotate(5deg);margin-top:-30px}
.mw-board > *{transition:transform .5s var(--ease)}
.mw-board > .mw-polaroid:hover,.mw-board > .mw-sticky:hover{transform:rotate(0deg) scale(1.04);z-index:2}
.mw-demo-note{margin-top:88px;text-align:center;font-size:13px;color:var(--ink-3)}

/* pricing */
.mw-pricing{padding:120px 0}
.mw-plans{display:grid;grid-template-columns:.8fr 1.2fr;gap:24px;align-items:stretch;max-width:1020px;margin:0 auto}
.mw-plan-free,.mw-plan-plus{border-radius:32px;padding:36px}
.mw-plan-free{border:1px solid var(--line);background:var(--night-raise)}
.mw-plans h3{font-family:var(--serif);font-weight:400;font-size:40px;line-height:1}
.mw-plans h3 em{font-style:italic;color:var(--butter)}
.mw-plan-price{font-family:var(--serif);font-size:64px;line-height:1;margin:22px 0 6px;font-variant-numeric:tabular-nums}
.mw-plan-price span{font-family:var(--sans);font-size:17px;font-weight:600;color:var(--ink-3);margin-left:6px}
.mw-plan-free .mw-plan-price{margin-bottom:28px}
.mw-checks{display:flex;flex-direction:column;gap:12px}
.mw-checks li{display:flex;gap:10px;align-items:flex-start;font-size:16px;line-height:1.35;color:var(--ink-2)}
.mw-check{flex:none;margin-top:1px;color:var(--coral)}
.mw-plan-plus{position:relative;overflow:hidden;background:var(--violet);
  }
.mw-plan-plus .mw-plan-price span{color:rgba(255,255,255,.75)}
.mw-plan-plus .mw-checks li{color:#fff}
.mw-plan-plus .mw-check{color:var(--butter)}
.mw-plan-plus-head{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
.mw-seg{display:inline-flex;padding:4px;border-radius:999px;background:rgba(18,12,60,.35)}
.mw-seg button{border:0;background:none;color:rgba(255,255,255,.82);font:700 14px var(--sans);padding:9px 14px;border-radius:999px;cursor:pointer;
  transition:background-color .25s var(--ease),color .2s}
.mw-seg button:hover{color:#fff}
.mw-seg button.is-on{background:#fff;color:var(--violet)}
.mw-plan-figure{position:relative;z-index:1}
.mw-plan-sub{display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:15px;color:rgba(255,255,255,.85);margin-bottom:28px}
.mw-badge{font-size:13px;font-weight:800;color:#3A2E00;background:var(--butter);padding:5px 10px;border-radius:999px}
.mw-checks-2{display:grid;grid-template-columns:1fr 1fr;gap:12px 20px;margin-bottom:32px;position:relative;z-index:1}
.mw-plan-fine{margin-top:14px;font-size:14px;color:rgba(255,255,255,.82);text-align:center}
.mw-fine{max-width:640px;margin:36px auto 0;text-align:center;font-size:14px;color:var(--ink-3)}

/* final */
.mw-final{position:relative;padding:120px 0 140px;text-align:center}
.mw-final-inner{position:relative;display:flex;flex-direction:column;align-items:center;gap:28px}
.mw-final .mw-stores{justify-content:center}

/* footer */
.mw-footer{border-top:1px solid var(--line);padding:28px 0}
.mw-footer-inner{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:24px}
.mw-footer .mw-brand{justify-self:start}
.mw-footer .mw-copy{justify-self:center;text-align:center}
.mw-footer nav{display:flex;gap:24px;justify-self:end}
.mw-footer nav a{color:var(--ink-2);text-decoration:none;font-size:14px;font-weight:600}
.mw-footer nav a:hover{color:var(--ink);text-decoration:underline;text-underline-offset:4px}
.mw-footer p{font-size:14px;color:var(--ink-3)}

/* legal pages */
.mw-legal{padding:64px 0 120px}
.mw-legal-inner{max-width:760px}
.mw-legal-back{display:inline-flex;align-items:center;gap:8px;margin-bottom:28px;text-decoration:none;font-weight:600;font-size:15px;color:var(--ink-2)}
.mw-legal-back:hover{color:var(--ink)}
.mw-legal-back svg{transition:transform .2s var(--ease)}
.mw-legal-back:hover svg{transform:translateX(-3px)}
.mw-legal .mw-h2{margin-bottom:48px}
.mw-legal-section{padding:28px 0;border-top:1px solid var(--line)}
.mw-legal-section h2{font-family:var(--sans);font-size:19px;font-weight:700;letter-spacing:-.01em;color:var(--ink);margin:0 0 10px}
.mw-legal-section p{font-size:17px;line-height:1.7;color:var(--ink-2);max-width:68ch}
.mw-legal-section p+p{margin-top:12px}

/* responsive */
@media (max-width:1020px){
  .mw-hero-grid{grid-template-columns:1fr;gap:56px}
  .mw-hero-copy{align-items:center;text-align:center}
  .mw-hero-copy .mw-stores{justify-content:center}
  .mw-stage{max-width:560px;width:100%;margin:0 auto}
  .mw-board{grid-template-columns:repeat(3,1fr)}
  .mw-b7{margin-top:0}
  .mw-plans{grid-template-columns:1fr}
}
@media (max-width:820px){
  .mw-nav-links{display:none}
  .mw-nav-inner{position:relative;flex-wrap:wrap;gap:12px}
  .mw-nav-inner .mw-btn{margin-left:auto}
  .mw-menu-btn{display:inline-flex}
  .mw-menu:not([hidden]){display:flex;flex-direction:column;flex-basis:100%;padding:8px 0 6px;border-top:1px solid var(--line);margin-top:6px}
  .mw-menu a{text-decoration:none;font-weight:600;font-size:18px;color:var(--ink);padding:14px 4px;border-bottom:1px solid var(--line)}
  .mw-menu a:last-child{border-bottom:0}
  .mw-menu a:hover{color:var(--coral)}
  .mw-nav.is-floating.is-open .mw-nav-inner{border-radius:24px}
  .mw-thread::before{left:12px}
  .mw-row,.mw-row-flip{grid-template-columns:24px 1fr;row-gap:28px}
  .mw-node,.mw-row-flip .mw-node{grid-column:1;grid-row:1;align-self:start;margin-top:14px}
  .mw-row-copy,.mw-row-flip .mw-row-copy{grid-column:2;grid-row:1;justify-self:start;padding:0 0 0 16px;max-width:none}
  .mw-row-art,.mw-row-flip .mw-row-art{grid-column:2;grid-row:2;justify-self:center;padding:0}
  .mw-extra-tl{left:-24px}
  .mw-extra-bl{right:-24px}
  .mw-polaroid.mw-extra-br{right:-70px;width:150px}
}
@media (max-width:640px){
  .mw-scroll{font-size:16px}
  .mw-wrap{padding:0 16px}
  .mw-nav-inner{padding:10px 16px}
  .mw-nav.is-floating{padding:10px 10px 0}
  .mw-nav.is-floating .mw-nav-inner{padding:8px 8px 8px 14px}
  .mw-hero{padding:48px 0 80px}
  .mw-stage{height:600px}
  .mw-stage-phone{width:230px;transform:translateX(-24%) rotate(3deg)}
  .mw-stage-pol{width:130px}
  .mw-qcard{padding:20px 18px 18px;border-radius:24px}
  .mw-qcard-q{font-size:19px}
  .mw-store{min-width:0;flex:1 1 150px;gap:10px;padding:10px 12px}
  .mw-store span{font-size:17px}
  .mw-store small{font-size:11px}
  .mw-bridge,.mw-wall,.mw-pricing{padding:80px 0}
  .mw-final{padding:96px 0 110px}
  .mw-span{gap:12px;margin-bottom:48px}
  .mw-span{grid-template-columns:1fr 1fr;row-gap:20px}
  .mw-span-line{grid-column:1 / -1;grid-row:2;margin:0}
  .mw-span-km{font-size:13px}
  .mw-section-head{margin-bottom:48px}
  .mw-phone{width:240px}
  .mw-notice{width:270px;padding:12px 14px}
  .mw-notice p{font-size:14px}
  .mw-polaroid.mw-extra-br{right:-40px;width:130px}
  .mw-board{grid-template-columns:repeat(2,1fr);gap:24px 18px}
  .mw-b3,.mw-b7{grid-row:span 1;max-width:200px}
  .mw-polaroid figcaption{font-size:18px}
  .mw-sticky{padding:16px 16px 20px}
  .mw-sticky strong{font-size:24px}
  .mw-sticky p{font-size:14px}
  .mw-plan-free,.mw-plan-plus{padding:26px 20px;border-radius:26px}
  .mw-checks-2{grid-template-columns:1fr}
  .mw-plan-price{font-size:54px}
  .mw-footer-inner{grid-template-columns:1fr;justify-items:center;gap:14px}
  .mw-footer .mw-brand,.mw-footer .mw-copy,.mw-footer nav{justify-self:center}
  .mw-footer .mw-copy{order:3}
  .mw-hero{padding:40px 0 24px}
  .mw-bridge{padding:56px 0 80px}
}
@media (prefers-reduced-motion:reduce){
  .mw-scroll{scroll-behavior:auto}
  .mw-bubble,.mw-qcard-next{animation:none}
  .mw-scroll *{transition:none !important}
}
`;

