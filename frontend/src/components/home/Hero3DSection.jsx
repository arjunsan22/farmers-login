import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import gsap from 'gsap';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FlaskConical,
  Leaf,
  PackageCheck,
  RotateCcw,
  Sparkles,
  Star,
  Tractor,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  SmartFarmingPhoneScene,
  OrderPackingBoxScene,
  BlogCultivationScene,
} from './HeroVisuals';

const HERO_SLIDES = [
  {
    id: 'board',
    badge: 'DIRECT FROM LOCAL FARMS • FARM VERIFIED',
    line1: 'Welcome to',
    highlight: 'Farmers Login',
    subtitle:
      'A trusted multi-vendor marketplace connecting Kerala farmers directly to your kitchen.',
    ctaLabel: 'Explore Shop',
    ctaTo: '/shop',
    hud: [
      { label: 'Farm Verified', value: null, check: true },
      { label: 'CRISP INDEX', value: '98%' },
      { label: 'Live Harvest', pulse: true },
      { label: 'Zero Preservatives', icon: FlaskConical },
    ],
  },
  {
    id: 'packing',
    badge: 'EXPRESS DELIVERY • PACKED FRESH TO ORDER',
    line1: 'Order Anytime,',
    highlight: 'Anywhere',
    subtitle:
      'Fresh organic fruits and crisp vegetables packed straight from farms and delivered within 1 hour.',
    ctaLabel: 'Explore Shop',
    ctaTo: '/shop',
    hud: [
      { label: '60 Min Express', value: null, check: true },
      { label: 'FRESH SEAL', value: '100%' },
      { label: 'Packing Order', pulse: true },
      { label: 'Zero Waste Box', icon: PackageCheck },
    ],
  },
  {
    id: 'blog',
    badge: 'FARMERS BLOG • STEP-BY-STEP CULTIVATION GUIDES',
    line1: 'Tap, Learn, Grow:',
    highlight: 'Explore Our Farming Blog',
    subtitle:
      'Step-by-step crop cultivation guides right at your fingertips. Click to start your farming journey.',
    ctaLabel: 'Explore Blog',
    ctaTo: '/blogs',
    hud: [
      { label: '4-Step Guide', value: null, check: true },
      { label: 'CROP GUIDE', value: 'Tomato' },
      { label: 'Ready to Cultivate', pulse: true },
      { label: 'Seed to Harvest', icon: BookOpen },
    ],
  },
];

const TRUST_BENTO = [
  {
    icon: Leaf,
    title: '100% Organic',
    sub: 'Direct Sourced',
    glow: 'hover:border-emerald-400/60 hover:shadow-[0_0_24px_rgba(16,185,129,0.22)]',
  },
  {
    icon: Clock,
    title: '60 Min Delivery',
    sub: 'Real-time tracking',
    glow: 'hover:border-teal-400/60 hover:shadow-[0_0_24px_rgba(20,184,166,0.22)]',
  },
  {
    icon: Tractor,
    title: 'Direct From Farms',
    sub: 'Fair trade pricing',
    glow: 'hover:border-lime-400/60 hover:shadow-[0_0_24px_rgba(132,204,22,0.22)]',
  },
  {
    icon: Star,
    title: '4.9 (12k+ reviews)',
    sub: 'Verified buyers',
    isRating: true,
    glow: 'hover:border-amber-400/60 hover:shadow-[0_0_24px_rgba(245,158,11,0.22)]',
  },
];

export const Hero3DSection = () => {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const [slideIdx, setSlideIdx] = useState(0);
  const [storyReplayKey, setStoryReplayKey] = useState(0);
  const [packReplayKey, setPackReplayKey] = useState(0);
  const [blogReplayKey, setBlogReplayKey] = useState(0);
  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });

  const heroRef = useRef(null);
  const particleHostRef = useRef(null);
  const headlineRef = useRef(null);
  const ctaPrimaryRef = useRef(null);
  const ctaSecondaryRef = useRef(null);
  const hudRefs = useRef([]);

  // Auto-cycle between Slide 1 (Smart Farming), Slide 2 (Order Packing), Slide 3 (Blog Cultivation)
  useEffect(() => {
    const duration = slideIdx === 2 ? 15500 : slideIdx === 0 ? 11500 : 8500;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, duration);
    return () => clearInterval(id);
  }, [slideIdx]);

  // Subtle Three.js ambient floating mist particles behind hero visual
  useEffect(() => {
    const container = particleHostRef.current;
    if (!container) return;

    let renderer;
    let frameId;
    let resizeObserver;

    try {
      const scene = new THREE.Scene();
      const width = container.clientWidth || 540;
      const height = container.clientHeight || 440;

      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0, 8);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const count = 55;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 9;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: isDark ? 0x34d399 : 0x059669,
        size: 0.065,
        transparent: true,
        opacity: isDark ? 0.55 : 0.35,
      });
      const points = new THREE.Points(geo, mat);
      scene.add(points);

      const clock = new THREE.Clock();
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        points.rotation.y = t * 0.04;
        points.position.y = Math.sin(t * 0.7) * 0.15;
        renderer.render(scene, camera);
      };
      animate();

      resizeObserver = new ResizeObserver(() => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 540;
        const h = container.clientHeight || 440;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      resizeObserver.observe(container);

      return () => {
        cancelAnimationFrame(frameId);
        resizeObserver?.disconnect();
        geo.dispose();
        mat.dispose();
        renderer?.dispose();
      };
    } catch {
      return undefined;
    }
  }, [isDark]);

  // HUD float animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      hudRefs.current.filter(Boolean).forEach((pill, i) => {
        gsap.to(pill, {
          y: i % 2 === 0 ? -6 : 6,
          duration: 2.3 + i * 0.35,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Word-safe GSAP staggered character reveal on slide change
  useEffect(() => {
    const el = headlineRef.current;
    if (!el) return;
    const chars = el.querySelectorAll('.hero-char');
    gsap.fromTo(
      chars,
      { y: 24, opacity: 0, rotateX: 40 },
      {
        y: 0,
        opacity: 1,
        rotateX: 0,
        duration: 0.5,
        stagger: 0.02,
        ease: 'back.out(1.6)',
      }
    );
  }, [slideIdx]);

  const handleMagneticMove = (ref, e) => {
    const btn = ref.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
    gsap.to(btn, { x: dx, y: dy, duration: 0.25, ease: 'power2.out' });
  };

  const handleMagneticLeave = (ref) => {
    const btn = ref.current;
    if (!btn) return;
    gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.45)' });
  };

  const handleHeroMouseMove = (e) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMouseTilt({ x: nx, y: ny });
  };

  const renderAnimatedWords = (text, slideKey) =>
    text.split(' ').map((word, wIdx) => (
      <span key={`${slideKey}-w-${wIdx}`} className="mr-3 inline-block whitespace-nowrap last:mr-0">
        {word.split('').map((ch, cIdx) => (
          <span key={`${slideKey}-c-${wIdx}-${cIdx}`} className="hero-char inline-block">
            {ch}
          </span>
        ))}
      </span>
    ));

  const slide = HERO_SLIDES[slideIdx];
  const HudBottomIcon = slide.hud[3].icon;

  return (
    <section
      ref={heroRef}
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={() => setMouseTilt({ x: 0, y: 0 })}
      className="relative mx-auto mt-4 max-w-7xl px-4 sm:px-6"
    >
      <div className="relative overflow-hidden rounded-[2.25rem] border border-emerald-900/10 bg-gradient-to-br from-emerald-50 via-white to-teal-50/90 p-6 shadow-2xl sm:p-10 lg:p-12 dark:border-emerald-500/20 dark:from-[#071a12] dark:via-[#05110b] dark:to-[#040a07]">
        {/* Ambient Radial Lights */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl dark:bg-emerald-500/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl dark:bg-emerald-400/10"
        />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-800 backdrop-blur-md dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              {slide.badge}
            </div>

            <h1
              ref={headlineRef}
              className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] dark:text-white"
              style={{ perspective: '800px' }}
            >
              <span className="block">{renderAnimatedWords(slide.line1, `${slide.id}-1`)}</span>
              <span className="mt-1 block text-emerald-600 dark:text-emerald-400">
                {renderAnimatedWords(slide.highlight, `${slide.id}-2`)}
              </span>
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {slide.subtitle}
            </p>

            {/* Magnetic Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                ref={ctaPrimaryRef}
                to={slide.ctaTo}
                onMouseMove={(e) => handleMagneticMove(ctaPrimaryRef, e)}
                onMouseLeave={() => handleMagneticLeave(ctaPrimaryRef)}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.45)] transition-colors hover:bg-emerald-400"
              >
                {slide.ctaLabel} <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                ref={ctaSecondaryRef}
                to={user ? '/orders' : '/signup'}
                onMouseMove={(e) => handleMagneticMove(ctaSecondaryRef, e)}
                onMouseLeave={() => handleMagneticLeave(ctaSecondaryRef)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/70 px-6 py-3.5 text-sm font-bold text-slate-800 backdrop-blur-md transition-colors hover:border-emerald-400 hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                {user ? 'My Orders' : 'Join & Earn'}
              </Link>
            </div>

            {/* 4 Glassmorphic Bento Trust Cards */}
            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              {TRUST_BENTO.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className={`group flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/75 px-4 py-3 backdrop-blur-md transition-all duration-300 dark:border-emerald-500/20 dark:bg-white/[0.04] ${card.glow}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        <Icon
                          className={`h-5 w-5 ${card.isRating ? 'fill-amber-400 text-amber-400' : ''}`}
                        />
                      </div>
                      <div>
                        <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {card.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{card.sub}</p>
                      </div>
                    </div>
                    {card.isRating && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white bg-emerald-600 text-[9px] font-bold text-white dark:border-[#071a12]">
                        4.9
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Interactive Visual Stage (Slide 1 Board / Slide 2 Drop-In Packing Box) */}
          <div className="relative h-[400px] sm:h-[470px] lg:col-span-6">
            {/* Three.js Ambient Sparkles */}
            <div
              ref={particleHostRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full"
            />

            {/* Main Interactive Scene */}
            <div className="relative z-10 h-full w-full" style={{ perspective: '1000px' }}>
              {slideIdx === 0 ? (
                <SmartFarmingPhoneScene
                  mouseTilt={mouseTilt}
                  replayKey={storyReplayKey}
                  isDark={isDark}
                />
              ) : slideIdx === 1 ? (
                <OrderPackingBoxScene mouseTilt={mouseTilt} replayKey={packReplayKey} />
              ) : (
                <BlogCultivationScene
                  mouseTilt={mouseTilt}
                  replayKey={blogReplayKey}
                  isDark={isDark}
                />
              )}
            </div>

            {/* Live HUD Callout Pills */}
            <div
              ref={(el) => (hudRefs.current[0] = el)}
              className="pointer-events-none absolute right-2 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-slate-800 shadow-lg backdrop-blur-md dark:bg-[#091c14]/85 dark:text-emerald-200"
            >
              {slide.hud[0].label} <Check className="h-3.5 w-3.5 text-emerald-500" />
            </div>

            <div
              ref={(el) => (hudRefs.current[1] = el)}
              className="pointer-events-none absolute right-0 top-20 z-20 hidden rounded-2xl border border-emerald-400/25 bg-white/80 px-3 py-1.5 text-right backdrop-blur-md sm:block dark:bg-[#091c14]/80"
            >
              <span className="block text-[9px] font-bold uppercase tracking-widest text-slate-400">
                {slide.hud[1].label}
              </span>
              <span className="font-display text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                {slide.hud[1].value}
              </span>
            </div>

            <div
              ref={(el) => (hudRefs.current[2] = el)}
              className="pointer-events-none absolute bottom-20 right-2 z-20 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-slate-800 shadow-lg backdrop-blur-md dark:bg-[#091c14]/85 dark:text-emerald-200"
            >
              {slide.hud[2].label}
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
            </div>

            <div
              ref={(el) => (hudRefs.current[3] = el)}
              className="pointer-events-none absolute bottom-6 left-2 z-20 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-slate-800 shadow-lg backdrop-blur-md dark:bg-[#091c14]/85 dark:text-emerald-200"
            >
              <HudBottomIcon className="h-3.5 w-3.5 text-emerald-500" /> {slide.hud[3].label}
            </div>

            {/* Slide Switcher + Replay Button */}
            <div className="absolute bottom-2 right-2 z-20 flex items-center gap-2">
              {slideIdx === 0 ? (
                <button
                  type="button"
                  onClick={() => setStoryReplayKey((k) => k + 1)}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-white/85 px-3 py-1.5 text-[11px] font-bold text-emerald-800 backdrop-blur transition hover:bg-emerald-500 hover:text-white dark:bg-[#0b1f16]/85 dark:text-emerald-200"
                >
                  <RotateCcw className="h-3 w-3" /> Replay Story
                </button>
              ) : slideIdx === 1 ? (
                <button
                  type="button"
                  onClick={() => setPackReplayKey((k) => k + 1)}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-white/85 px-3 py-1.5 text-[11px] font-bold text-emerald-800 backdrop-blur transition hover:bg-emerald-500 hover:text-white dark:bg-[#0b1f16]/85 dark:text-emerald-200"
                >
                  <RotateCcw className="h-3 w-3" /> Replay Pack
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setBlogReplayKey((k) => k + 1)}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-white/85 px-3 py-1.5 text-[11px] font-bold text-emerald-800 backdrop-blur transition hover:bg-emerald-500 hover:text-white dark:bg-[#0b1f16]/85 dark:text-emerald-200"
                >
                  <RotateCcw className="h-3 w-3" /> Replay Guide
                </button>
              )}
              <span className="mr-1 font-mono text-[11px] font-bold text-slate-500 dark:text-emerald-300/70">
                0{slideIdx + 1} / 0{HERO_SLIDES.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                aria-label="Previous hero visual"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white/80 text-slate-800 backdrop-blur transition hover:bg-emerald-500 hover:text-white dark:border-emerald-500/30 dark:bg-[#0b1f16]/85 dark:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                aria-label="Next hero visual"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white/80 text-slate-800 backdrop-blur transition hover:bg-emerald-500 hover:text-white dark:border-emerald-500/30 dark:bg-[#0b1f16]/85 dark:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
