import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { Gift, Leaf, RotateCcw, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const HIGHLIGHTS = [
  {
    icon: Leaf,
    tag: '01 • 100% Pure',
    title: 'Organic Harvest',
    desc: 'Pesticide-free fruits & veggies directly from verified local farms.',
    triggerAt: 0.2,
    iconBg: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300',
    accentBar: 'from-emerald-500 to-lime-400',
  },
  {
    icon: ShieldCheck,
    tag: '02 • Trusted',
    title: 'Admin Verified Farmers',
    desc: 'Every farmer & product passes quality and price-chart checks.',
    triggerAt: 0.39,
    iconBg: 'bg-teal-500/15 text-teal-700 dark:bg-teal-400/20 dark:text-teal-300',
    accentBar: 'from-teal-500 to-emerald-400',
  },
  {
    icon: Truck,
    tag: '03 • Rapid',
    title: '1-Hour Express Delivery',
    desc: 'Farm-fresh orders packed carefully and dispatched rapidly.',
    triggerAt: 0.58,
    iconBg: 'bg-amber-500/15 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300',
    accentBar: 'from-amber-500 to-orange-400',
  },
  {
    icon: Gift,
    tag: '04 • Rewards',
    title: '₹200 Referral Rewards',
    desc: 'Invite friends and earn instant wallet credits on sign-up.',
    triggerAt: 0.77,
    iconBg: 'bg-lime-500/15 text-lime-700 dark:bg-lime-400/20 dark:text-lime-300',
    accentBar: 'from-lime-500 to-emerald-500',
  },
];

const LuggedWheel = ({ cx, cy, outerR, rimR, hubR, lugs = 12, wheelRef }) => {
  const teeth = Array.from({ length: lugs }, (_, i) => (i * 360) / lugs);
  const bolts = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI * 2) / 6;
    return { x: Math.cos(a) * (hubR * 1.45), y: Math.sin(a) * (hubR * 1.45) };
  });

  return (
    <g ref={wheelRef} transform={`translate(${cx}, ${cy})`}>
      {teeth.map((deg) => (
        <rect
          key={deg}
          x={-4.5}
          y={-outerR - 4}
          width={9}
          height={9}
          rx={2}
          fill="#27272a"
          stroke="#111827"
          strokeWidth="1.5"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle r={outerR} fill="#3f3f46" stroke="#111827" strokeWidth="3" />
      <circle r={outerR * 0.82} fill="#27272a" stroke="#111827" strokeWidth="1.5" />
      <circle r={rimR} fill="#e2e8f0" stroke="#111827" strokeWidth="2.5" />
      <circle r={rimR * 0.72} fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
      {bolts.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={rimR * 0.09} fill="#334155" />
      ))}
      <circle r={hubR * 0.65} fill="#ef4444" stroke="#111827" strokeWidth="2" />
    </g>
  );
};

const TractorWithPlowSVG = ({
  tractorBodyRef,
  rearWheelRef,
  frontWheelRef,
  plowWheelRef,
  isDark,
}) => (
  <svg
    viewBox="0 0 640 270"
    className="h-full w-auto max-w-none select-none drop-shadow-[0_14px_18px_rgba(0,0,0,0.32)]"
    aria-hidden="true"
  >
    <g ref={tractorBodyRef}>
      <path
        d="M12,236 Q35,222 65,232 Q95,218 128,232 Q160,220 194,232 Q225,222 252,236 Z"
        fill="#78350f"
        stroke="#18181b"
        strokeWidth="2"
      />
      <g>
        {[92, 130, 168, 206].map((x) => (
          <g key={x}>
            <rect
              x={x - 5}
              y={170}
              width={10}
              height={34}
              fill="#dc2626"
              stroke="#18181b"
              strokeWidth="2"
            />
            <path
              d={`M${x - 4},204 L${x + 12},204 Q${x + 18},225 ${x - 2},232 Q${x - 10},222 ${x - 4},204 Z`}
              fill="#64748b"
              stroke="#18181b"
              strokeWidth="2"
            />
          </g>
        ))}
        <line x1="48" y1="204" x2="225" y2="124" stroke="#dc2626" strokeWidth="7" strokeLinecap="round" />
        <line x1="48" y1="204" x2="225" y2="124" stroke="#18181b" strokeWidth="2" strokeLinecap="round" />
        <rect
          x="44"
          y="164"
          width="215"
          height="11"
          rx="4"
          fill="#dc2626"
          stroke="#18181b"
          strokeWidth="2.5"
        />
        <path
          d="M225,124 L252,170 L278,170 M240,148 L278,156"
          fill="none"
          stroke="#dc2626"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M225,124 L252,170 L278,170 M240,148 L278,156"
          fill="none"
          stroke="#18181b"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M446,105 L446,44 Q446,32 456,28 L462,28 L458,38 L458,105 Z"
        fill="#cbd5e1"
        stroke="#18181b"
        strokeWidth="2.5"
      />
      <rect x="443" y="64" width="16" height="42" rx="2" fill="#94a3b8" stroke="#18181b" strokeWidth="2" />

      <polygon
        points="300,115 316,42 406,42 430,115"
        fill={isDark ? '#7dd3fc' : '#bae6fd'}
        stroke="#18181b"
        strokeWidth="2.5"
      />
      <polygon points="324,48 342,48 328,110 310,110" fill="#ffffff" opacity="0.45" />
      <polygon points="366,48 386,48 372,110 352,110" fill="#ffffff" opacity="0.35" />

      <path d="M336,112 L336,84" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
      <line x1="398" y1="112" x2="386" y2="86" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
      <line x1="378" y1="81" x2="395" y2="91" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />

      <path
        d="M298,118 L314,42 L408,42 L434,118"
        fill="none"
        stroke="#dc2626"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <path
        d="M298,118 L314,42 L408,42 L434,118"
        fill="none"
        stroke="#18181b"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line x1="358" y1="42" x2="358" y2="115" stroke="#dc2626" strokeWidth="7" />
      <line x1="358" y1="42" x2="358" y2="115" stroke="#18181b" strokeWidth="2" />
      <rect
        x="306"
        y="30"
        width="108"
        height="14"
        rx="6"
        fill="#ef4444"
        stroke="#18181b"
        strokeWidth="2.5"
      />

      <path
        d="M286,130 L312,114 L424,114 L436,102 L538,108 L544,162 L494,162 L476,184 L388,184 L388,142 L286,142 Z"
        fill="#dc2626"
        stroke="#18181b"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line x1="432" y1="122" x2="536" y2="126" stroke="#991b1b" strokeWidth="3" />
      {[472, 480, 488, 496, 504].map((vx) => (
        <line
          key={vx}
          x1={vx}
          y1="136"
          x2={vx - 4}
          y2="154"
          stroke="#18181b"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ))}

      <path
        d="M526,110 L542,110 L544,158 L524,158 Z"
        fill="#334155"
        stroke="#18181b"
        strokeWidth="2.5"
      />
      {[118, 127, 136, 145].map((gy) => (
        <line key={gy} x1="527" y1={gy} x2="541" y2={gy} stroke="#0f172a" strokeWidth="2" />
      ))}
      <rect x="536" y="160" width="22" height="16" rx="3" fill="#b91c1c" stroke="#18181b" strokeWidth="2" />
      <rect
        x="556"
        y="156"
        width="6"
        height="14"
        rx="2"
        fill={isDark ? '#fde047' : '#f59e0b'}
        stroke="#18181b"
        strokeWidth="1.5"
      />

      <rect x="406" y="142" width="24" height="44" rx="2" fill="#475569" stroke="#18181b" strokeWidth="2" />
      <line x1="408" y1="156" x2="428" y2="156" stroke="#18181b" strokeWidth="2.5" />
      <line x1="408" y1="170" x2="428" y2="170" stroke="#18181b" strokeWidth="2.5" />
      <path
        d="M276,142 Q302,112 372,118 L398,144"
        fill="none"
        stroke="#dc2626"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M276,142 Q302,112 372,118 L398,144"
        fill="none"
        stroke="#18181b"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect x="276" y="132" width="8" height="11" rx="2" fill="#facc15" stroke="#18181b" strokeWidth="1.5" />
    </g>

    <LuggedWheel cx={46} cy={210} outerR={21} rimR={12} hubR={5} lugs={8} wheelRef={plowWheelRef} />
    <LuggedWheel cx={344} cy={182} outerR={54} rimR={31} hubR={11} lugs={16} wheelRef={rearWheelRef} />
    <LuggedWheel cx={496} cy={196} outerR={37} rimR={21} hubR={8} lugs={12} wheelRef={frontWheelRef} />
  </svg>
);

export const Highlights3DShowcase = () => {
  const { isDark } = useTheme();
  const sectionRef = useRef(null);
  const canvasHostRef = useRef(null);
  const tractorMoverRef = useRef(null);
  const tractorBodyRef = useRef(null);
  const rearWheelRef = useRef(null);
  const frontWheelRef = useRef(null);
  const plowWheelRef = useRef(null);

  const cardRefs = useRef([]);
  const plantStageRefs = useRef([]);
  const seedRefs = useRef([]);
  const stemRefs = useRef([]);
  const leftLeafRefs = useRef([]);
  const rightLeafRefs = useRef([]);
  const bloomGlowRefs = useRef([]);

  const revealedSetRef = useRef(new Set());
  const [replaySeed, setReplaySeed] = useState(0);

  // Three.js 3D Golden Soil Dust & Harvest Sparkles
  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    let renderer;
    let frameId;
    let resizeObserver;

    try {
      const scene = new THREE.Scene();
      const width = container.clientWidth || 1100;
      const height = container.clientHeight || 360;

      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0, 10);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const count = 90;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: isDark ? 0xfbbf24 : 0xf59e0b,
        size: 0.09,
        transparent: true,
        opacity: isDark ? 0.65 : 0.55,
      });
      const particles = new THREE.Points(geo, mat);
      scene.add(particles);

      const clock = new THREE.Clock();
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        particles.rotation.y = t * 0.04;
        particles.position.y = Math.sin(t * 0.85) * 0.14;
        renderer.render(scene, camera);
      };
      animate();

      resizeObserver = new ResizeObserver(() => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 1100;
        const h = container.clientHeight || 360;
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

  // GSAP Single-Pass Tractor Drive + Seed -> Growing Plant -> Card Bloom Animation
  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean);
    const mover = tractorMoverRef.current;
    if (cards.length === 0 || !mover) return;

    revealedSetRef.current = new Set();

    const ctx = gsap.context(() => {
      // Initial states: seeds visible in the field, stems/leaves tucked, cards hidden at seed origin
      mover.style.left = '-52%';

      HIGHLIGHTS.forEach((_, idx) => {
        if (plantStageRefs.current[idx]) {
          gsap.set(plantStageRefs.current[idx], { opacity: 1, scale: 1, y: 0 });
        }
        if (seedRefs.current[idx]) {
          gsap.set(seedRefs.current[idx], { scale: 1, y: 0, opacity: 1 });
        }
        if (stemRefs.current[idx]) {
          gsap.set(stemRefs.current[idx], { scaleY: 0, transformOrigin: '50% 100%' });
        }
        if (leftLeafRefs.current[idx]) {
          gsap.set(leftLeafRefs.current[idx], {
            scale: 0,
            rotation: -35,
            transformOrigin: '100% 100%',
          });
        }
        if (rightLeafRefs.current[idx]) {
          gsap.set(rightLeafRefs.current[idx], {
            scale: 0,
            rotation: 35,
            transformOrigin: '0% 100%',
          });
        }
        if (bloomGlowRefs.current[idx]) {
          gsap.set(bloomGlowRefs.current[idx], { scale: 0.3, opacity: 0 });
        }
        if (cardRefs.current[idx]) {
          gsap.set(cardRefs.current[idx], {
            opacity: 0,
            scale: 0.16,
            y: 70,
            rotateX: 36,
            transformOrigin: '50% 92%',
            transformPerspective: 1200,
          });
        }
      });

      const engineVib = tractorBodyRef.current
        ? gsap.to(tractorBodyRef.current, {
            y: -2.2,
            duration: 0.14,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          })
        : null;

      const growSeedIntoCard = (idx) => {
        const plantStage = plantStageRefs.current[idx];
        const seed = seedRefs.current[idx];
        const stem = stemRefs.current[idx];
        const leftLeaf = leftLeafRefs.current[idx];
        const rightLeaf = rightLeafRefs.current[idx];
        const glow = bloomGlowRefs.current[idx];
        const card = cardRefs.current[idx];

        const tl = gsap.timeline();

        // 1. Seed hops and pulses in soil as tractor passes
        if (seed) {
          tl.to(seed, { scale: 1.35, y: -6, duration: 0.18, ease: 'power2.out' })
            .to(seed, { scale: 0.9, y: 2, duration: 0.14, ease: 'power2.in' });
        }

        // 2. Green stem shoots up & leaves unfurl like a growing plant
        if (stem) {
          tl.to(stem, { scaleY: 1, duration: 0.36, ease: 'power3.out' }, '-=0.04');
        }
        if (leftLeaf) {
          tl.to(leftLeaf, { scale: 1, rotation: 0, duration: 0.35, ease: 'back.out(2)' }, '-=0.22');
        }
        if (rightLeaf) {
          tl.to(rightLeaf, { scale: 1, rotation: 0, duration: 0.35, ease: 'back.out(2)' }, '<0.06');
        }

        // 3. Organic bloom flash & card unfurls out of the grown plant
        if (glow) {
          tl.to(glow, { scale: 1.8, opacity: 0.95, duration: 0.25, ease: 'power2.out' }, '+=0.08')
            .to(glow, { scale: 2.4, opacity: 0, duration: 0.35, ease: 'power1.out' });
        }
        if (plantStage) {
          tl.to(
            plantStage,
            { opacity: 0, scale: 1.35, y: -18, duration: 0.32, ease: 'power2.in' },
            '<-0.15'
          );
        }
        if (card) {
          tl.to(
            card,
            {
              opacity: 1,
              scale: 1,
              y: 0,
              rotateX: 0,
              duration: 0.72,
              ease: 'back.out(1.55)',
            },
            '<-0.05'
          );
        }
      };

      const driveState = { progress: 0 };

      const playSingleTractorDrive = () => {
        gsap.to(driveState, {
          progress: 1,
          duration: 5.8,
          ease: 'none',
          onUpdate: () => {
            const p = driveState.progress;
            const xPct = -52 + p * 162;
            mover.style.left = `${xPct}%`;

            const rearDeg = p * 980;
            const frontDeg = p * 1420;
            const plowDeg = p * 2200;
            if (rearWheelRef.current) {
              rearWheelRef.current.setAttribute('transform', `translate(344, 182) rotate(${rearDeg})`);
            }
            if (frontWheelRef.current) {
              frontWheelRef.current.setAttribute(
                'transform',
                `translate(496, 196) rotate(${frontDeg})`
              );
            }
            if (plowWheelRef.current) {
              plowWheelRef.current.setAttribute('transform', `translate(46, 210) rotate(${plowDeg})`);
            }

            HIGHLIGHTS.forEach((item, idx) => {
              if (p >= item.triggerAt && !revealedSetRef.current.has(idx)) {
                revealedSetRef.current.add(idx);
                growSeedIntoCard(idx);
              }
            });
          },
          onComplete: () => {
            engineVib?.kill();
          },
        });
      };

      let hasStarted = false;
      let observer;

      const tryStartDrive = () => {
        if (hasStarted) return;
        const sectionEl = sectionRef.current;
        if (!sectionEl) return;

        // Manual replay always runs immediately
        if (replaySeed > 0) {
          hasStarted = true;
          playSingleTractorDrive();
          return;
        }

        // Wait until user actually scrolls down from top Hero and section enters viewport
        const rect = sectionEl.getBoundingClientRect();
        const scrolledPastTop = window.scrollY > 40;
        const visibleInViewport = rect.top <= window.innerHeight * 0.85 && rect.bottom >= 80;
        if (scrolledPastTop && visibleInViewport) {
          hasStarted = true;
          window.removeEventListener('scroll', tryStartDrive);
          observer?.disconnect();
          playSingleTractorDrive();
        }
      };

      if (replaySeed > 0) {
        tryStartDrive();
      } else {
        window.addEventListener('scroll', tryStartDrive, { passive: true });
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              tryStartDrive();
            }
          },
          { threshold: 0.25 }
        );
        if (sectionRef.current) observer.observe(sectionRef.current);
      }

      return () => {
        window.removeEventListener('scroll', tryStartDrive);
        observer?.disconnect();
      };
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [replaySeed]);

  const handleCardMouseMove = (idx, e) => {
    const card = cardRefs.current[idx];
    if (!card || !revealedSetRef.current.has(idx)) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateY = (x / rect.width - 0.5) * 16;
    const rotateX = -(y / rect.height - 0.5) * 16;

    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);

    gsap.to(card, {
      rotateX,
      rotateY,
      scale: 1.04,
      transformPerspective: 1000,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleCardMouseLeave = (idx) => {
    const card = cardRefs.current[idx];
    if (!card || !revealedSetRef.current.has(idx)) return;
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      duration: 0.5,
      ease: 'elastic.out(1, 0.55)',
      overwrite: 'auto',
    });
  };

  return (
    <section ref={sectionRef} className="relative mx-auto mt-10 max-w-7xl px-4 sm:px-6">
      <div className="relative min-h-[340px] overflow-hidden rounded-[2.25rem] border border-amber-900/15 shadow-xl dark:border-emerald-500/20">
        {/* Scenic Farm Background */}
        <svg
          viewBox="0 0 1200 380"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
        >
          <defs>
            <linearGradient id="farmSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDark ? '#081523' : '#2ea8e6'} />
              <stop offset="100%" stopColor={isDark ? '#0f2820' : '#7dd3fc'} />
            </linearGradient>
          </defs>

          <rect width="1200" height="380" fill="url(#farmSky)" />

          <g fill={isDark ? '#1e3a4c' : '#ffffff'} opacity={isDark ? '0.45' : '0.95'}>
            <path d="M160,115 Q160,88 192,88 Q208,60 245,65 Q275,68 282,92 Q310,94 312,115 Z" />
            <path d="M895,128 Q895,108 920,108 Q934,90 960,94 Q982,96 988,112 Q1008,113 1010,128 Z" />
          </g>

          <path
            d="M0,255 Q95,180 185,220 Q290,155 390,232 Q500,190 640,248 Q840,210 1200,245 L1200,285 L0,285 Z"
            fill={isDark ? '#14532d' : '#84cc16'}
          />
          <path
            d="M0,268 Q170,210 340,260 Q540,225 760,264 Q980,235 1200,260 L1200,285 L0,285 Z"
            fill={isDark ? '#166534' : '#4d7c0f'}
          />

          <g transform="translate(1035, 196)">
            <polygon points="0,34 45,0 90,34" fill={isDark ? '#cbd5e1' : '#f1f5f9'} stroke="#18181b" strokeWidth="2.5" />
            <rect x="6" y="34" width="78" height="46" fill="#dc2626" stroke="#18181b" strokeWidth="2.5" />
            <rect x="52" y="48" width="24" height="32" fill="#b91c1c" stroke="#ffffff" strokeWidth="2" />
            <line x1="52" y1="48" x2="76" y2="80" stroke="#ffffff" strokeWidth="1.5" />
            <line x1="76" y1="48" x2="52" y2="80" stroke="#ffffff" strokeWidth="1.5" />
            <rect x="14" y="46" width="12" height="12" fill={isDark ? '#fef08a' : '#e2e8f0'} stroke="#18181b" strokeWidth="1.5" />
            <rect x="32" y="46" width="12" height="12" fill={isDark ? '#fef08a' : '#e2e8f0'} stroke="#18181b" strokeWidth="1.5" />
          </g>

          <rect x="0" y="275" width="1200" height="105" fill={isDark ? '#451a03' : '#9a6842'} />
          <rect x="0" y="295" width="1200" height="18" fill={isDark ? '#572408' : '#b47d52'} />
          <rect x="0" y="330" width="1200" height="18" fill={isDark ? '#572408' : '#b47d52'} />
          <rect x="0" y="362" width="1200" height="18" fill={isDark ? '#3a1603' : '#7c4e2d'} />
          <line x1="0" y1="275" x2="1200" y2="275" stroke="#18181b" strokeWidth="2.5" />
        </svg>

        {/* Three.js 3D Sparkles / Dust Particles */}
        <div
          ref={canvasHostRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        />

        {/* Full-Height Tractor + Plow Driving Left -> Right ONCE */}
        <div
          ref={tractorMoverRef}
          aria-hidden="true"
          style={{ left: '-52%' }}
          className="pointer-events-none absolute inset-y-2 z-15 flex items-end"
        >
          <div className="h-[88%] sm:h-[94%]">
            <TractorWithPlowSVG
              tractorBodyRef={tractorBodyRef}
              rearWheelRef={rearWheelRef}
              frontWheelRef={frontWheelRef}
              plowWheelRef={plowWheelRef}
              isDark={isDark}
            />
          </div>
        </div>

        {/* Top Bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-5 pt-5 sm:px-8 sm:pt-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/85 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-800 shadow-sm backdrop-blur-md dark:border-emerald-400/30 dark:bg-[#09150f]/85 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Farm-to-Home Harvest Journey
          </div>
          <button
            type="button"
            onClick={() => setReplaySeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/85 px-3.5 py-1 text-[11px] font-bold text-slate-800 shadow-sm backdrop-blur transition hover:bg-emerald-600 hover:text-white dark:border-emerald-500/30 dark:bg-[#09150f]/85 dark:text-emerald-200"
          >
            <RotateCcw className="h-3 w-3" /> Replay Growth
          </button>
        </div>

        {/* 4 Seed-to-Plant-to-Card Slots */}
        <div
          className="relative z-20 grid gap-4 px-5 py-8 sm:grid-cols-2 sm:px-8 sm:py-12 lg:grid-cols-4"
          style={{ perspective: '1200px' }}
        >
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="relative">
                {/* Seed -> Growing Plant Stage (visible before & during card bloom) */}
                <div
                  ref={(el) => (plantStageRefs.current[idx] = el)}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-end justify-center pb-3"
                >
                  {/* Bloom aura */}
                  <div
                    ref={(el) => (bloomGlowRefs.current[idx] = el)}
                    className="absolute bottom-6 h-24 w-24 rounded-full bg-gradient-to-t from-emerald-400/60 to-amber-300/60 blur-xl"
                  />

                  <svg viewBox="0 0 120 120" className="relative h-28 w-28 overflow-visible">
                    {/* Tiny Soil Mound */}
                    <ellipse cx="60" cy="106" rx="26" ry="7" fill="#78350f" opacity="0.85" />

                    {/* Stem shooting upwards */}
                    <path
                      ref={(el) => (stemRefs.current[idx] = el)}
                      d="M60,104 Q58,72 60,40"
                      fill="none"
                      stroke="#16a34a"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />

                    {/* Left Leaf unfurling */}
                    <path
                      ref={(el) => (leftLeafRefs.current[idx] = el)}
                      d="M59,66 C34,62 24,42 36,34 C48,28 60,48 59,66 Z"
                      fill="#22c55e"
                      stroke="#14532d"
                      strokeWidth="1.5"
                    />

                    {/* Right Leaf unfurling */}
                    <path
                      ref={(el) => (rightLeafRefs.current[idx] = el)}
                      d="M60,54 C85,50 96,30 84,22 C72,16 60,36 60,54 Z"
                      fill="#4ade80"
                      stroke="#14532d"
                      strokeWidth="1.5"
                    />

                    {/* Seed sitting in soil */}
                    <g ref={(el) => (seedRefs.current[idx] = el)}>
                      <ellipse
                        cx="60"
                        cy="100"
                        rx="9"
                        ry="6"
                        transform="rotate(-18 60 100)"
                        fill="#f59e0b"
                        stroke="#78350f"
                        strokeWidth="2"
                      />
                      <circle cx="57" cy="98" r="2" fill="#fef3c7" opacity="0.85" />
                    </g>
                  </svg>
                </div>

                {/* Frosted-Glass Card blooming out of the plant */}
                <div
                  ref={(el) => (cardRefs.current[idx] = el)}
                  onMouseMove={(e) => handleCardMouseMove(idx, e)}
                  onMouseLeave={() => handleCardMouseLeave(idx)}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="group relative h-full overflow-hidden rounded-3xl border border-white/75 bg-white/78 p-5 shadow-xl backdrop-blur-md transition-colors duration-300 hover:border-emerald-400 dark:border-emerald-500/30 dark:bg-[#09150f]/75"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(16, 185, 129, 0.22), transparent 65%)',
                    }}
                  />
                  <div className="coupon-shine pointer-events-none absolute inset-0" />

                  <div className="relative flex flex-col gap-3" style={{ transform: 'translateZ(24px)' }}>
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-110 ${item.iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-slate-900/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:bg-white/10 dark:text-emerald-200">
                        {item.tag}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {item.desc}
                      </p>
                    </div>

                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-emerald-950">
                      <div className={`h-full w-full rounded-full bg-gradient-to-r ${item.accentBar}`} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
