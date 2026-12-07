import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { CategoryVisual3D } from './CategoryVisuals3D';

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_CATEGORIES = [
  { _id: 'grains', name: 'Grains', description: 'rice and food like grains', categoryOffer: 0 },
  { _id: 'spices', name: 'Spices', description: 'spices kerala traditional', categoryOffer: 0 },
  { _id: 'oil-ghee', name: 'Oil & Ghee', description: 'natural oils and other', categoryOffer: 0 },
  { _id: 'dairy', name: 'Dairy Products', description: 'milk and other like that', categoryOffer: 0 },
  { _id: 'personal', name: 'Personal Care', description: 'for body protection', categoryOffer: 0 },
  { _id: 'organic', name: 'Organic Products', description: 'drinks for health', categoryOffer: 0 },
  { _id: 'poultry', name: 'Poultry', description: 'eggs and others like that', categoryOffer: 0 },
  { _id: 'vegetables', name: 'Vegetables', description: 'Crisp, farm-fresh produce harvested daily.', categoryOffer: 40 },
  { _id: 'fruits', name: 'Fruits', description: 'Crisp, farm-fresh produce harvested daily.', categoryOffer: 50 },
];

const CategoryGlassCard3D = ({ cat, idx, isDark, setCardRef }) => {
  const cardRef = useRef(null);
  const rotXTo = useRef(null);
  const rotYTo = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const isOrganic = cat.name?.toLowerCase().includes('organic');

  // Subtle cylindrical 3D vertical curve offset on desktop 3-column arc (center peaks slightly higher)
  const arcOffsetClass =
    idx % 3 === 1 ? 'lg:-translate-y-3' : 'lg:translate-y-3';

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    rotXTo.current = gsap.quickTo(el, 'rotateX', { duration: 0.35, ease: 'power3.out' });
    rotYTo.current = gsap.quickTo(el, 'rotateY', { duration: 0.35, ease: 'power3.out' });

    if (!isOrganic) return undefined;

    const reveals = el.querySelectorAll('.organic-ui-reveal');
    if (reveals.length === 0) return undefined;

    const ctx = gsap.context(() => {
      gsap.set(reveals, { y: 15, opacity: 0 });
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            gsap.to(reveals, {
              y: 0,
              opacity: 1,
              duration: 0.45,
              delay: 0.5,
              stagger: 0.1,
              ease: 'back.out(1.7)',
            });
            observer.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, cardRef);

    return () => ctx.revert();
  }, [isOrganic]);

  const handleMouseMove = (e) => {
    if (!isHovered) setIsHovered(true);
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);

    const rx = -(y / rect.height - 0.5) * 14;
    const ry = (x / rect.width - 0.5) * 14;
    rotXTo.current?.(rx);
    rotYTo.current?.(ry);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rotXTo.current?.(0);
    rotYTo.current?.(0);
  };

  return (
    <div style={{ perspective: '1150px' }} className={arcOffsetClass}>
      <div
        ref={(el) => {
          cardRef.current = el;
          setCardRef(el);
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transformStyle: 'preserve-3d',
          backgroundImage: isHovered
            ? isDark
              ? 'radial-gradient(290px circle at var(--mx, 50%) var(--my, 35%), rgba(16, 185, 129, 0.2), transparent 72%)'
              : 'radial-gradient(290px circle at var(--mx, 50%) var(--my, 35%), rgba(16, 185, 129, 0.16), transparent 72%)'
            : undefined,
        }}
        className="category-card-3d group relative flex h-full flex-col justify-between rounded-[2rem] border border-transparent bg-transparent p-6 transition-all duration-500 hover:border-emerald-500/45 hover:bg-white/75 hover:shadow-[0_24px_55px_rgba(16,185,129,0.16)] hover:backdrop-blur-xl dark:hover:border-emerald-400/50 dark:hover:bg-emerald-950/35 dark:hover:shadow-[0_26px_65px_rgba(16,185,129,0.22)]"
      >
        {/* Specular Top Rim Edge (Revealed ONLY on Hover) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* Subtle Floating Emerald Sparkle Halo (Active on Hover) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-16 h-36 w-36 -translate-x-1/2 rounded-full bg-emerald-400/20 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100 dark:bg-emerald-400/25"
        />

        {/* Optional Category Offer Badge */}
        {cat.categoryOffer > 0 && (
          <span className="absolute right-5 top-4 z-30 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-slate-950 shadow-md">
            <Sparkles className="h-3 w-3" /> Up to {cat.categoryOffer}% OFF
          </span>
        )}

        {/* Popping 3D Spatial Product Visual (Floats freely at rest, pops ABOVE glass boundary on hover) */}
        <div
          style={{ transform: 'translateZ(52px)' }}
          className="relative z-20 mx-auto flex h-44 w-full items-center justify-center transition-transform duration-500 ease-out drop-shadow-[0_20px_24px_rgba(0,0,0,0.22)] group-hover:-translate-y-7 group-hover:scale-110 dark:drop-shadow-[0_24px_30px_rgba(0,0,0,0.6)]"
        >
          <CategoryVisual3D name={cat.name} isDark={isDark} isHovered={isHovered} />
        </div>

        {/* Soft Ambient Floor Shadow Beneath Floating Product (Subtle in borderless default state) */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto -mt-2 h-3 w-36 rounded-full bg-slate-900/12 blur-md transition-all duration-500 group-hover:w-28 group-hover:bg-emerald-500/25 dark:bg-black/45 dark:group-hover:bg-emerald-400/30"
        />

        {/* Clean Lower Typography & Glowing Emerald Shop Now Pill */}
        <div
          style={{ transform: 'translateZ(22px)' }}
          className="relative z-10 mt-3 flex items-end justify-between gap-3 border-t border-transparent pt-3 transition-colors duration-500 group-hover:border-slate-900/10 dark:group-hover:border-white/10"
        >
          <div className="min-w-0">
            <h3
              className={`truncate font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white ${
                isOrganic ? 'organic-ui-reveal' : ''
              }`}
            >
              {cat.name}
            </h3>
            <p
              className={`mt-0.5 line-clamp-1 text-xs font-medium text-slate-600 dark:text-slate-300/80 ${
                isOrganic ? 'organic-ui-reveal' : ''
              }`}
            >
              {cat.description || 'Crisp, farm-fresh produce harvested daily.'}
            </p>
          </div>
          <Link
            to={`/shop?category=${encodeURIComponent(cat.name)}`}
            className={`shrink-0 rounded-full bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)] transition-all duration-300 hover:bg-emerald-400 group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(16,185,129,0.65)] ${
              isOrganic ? 'organic-ui-reveal' : ''
            }`}
          >
            Shop Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export const Categories3DShowcase = ({ categories = [] }) => {
  const { isDark } = useTheme();
  const sectionRef = useRef(null);
  const kineticTextRef = useRef(null);
  const cardRefs = useRef([]);

  const items = categories.length > 0 ? categories : FALLBACK_CATEGORIES;

  // Kinetic Background Outline Typography Scrub + 3D Cylindrical Arc Entrance
  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean);
    const section = sectionRef.current;
    if (!section || cards.length === 0) return;

    const ctx = gsap.context(() => {
      if (kineticTextRef.current) {
        gsap.to(kineticTextRef.current, {
          xPercent: -22,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }

      gsap.fromTo(
        cards,
        {
          y: 65,
          opacity: 0,
          rotationY: (i) => (i % 3 === 0 ? 16 : i % 3 === 2 ? -16 : 0),
          transformPerspective: 1100,
        },
        {
          y: 0,
          opacity: 1,
          rotationY: 0,
          duration: 0.85,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [items.length]);

  return (
    <section
      ref={sectionRef}
      className="categories-section relative mx-auto mt-16 max-w-7xl overflow-x-clip px-4 pb-12 pt-10 sm:px-6"
    >
      {/* Kinetic Translucent Background Outline Typography ("FRESH HARVEST") */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2 select-none overflow-hidden whitespace-nowrap"
      >
        <div
          ref={kineticTextRef}
          style={{
            WebkitTextStroke: isDark
              ? '1.5px rgba(52, 211, 153, 0.14)'
              : '1.5px rgba(5, 150, 105, 0.12)',
            color: 'transparent',
          }}
          className="kinetic-bg-text font-display text-[7.5rem] font-black uppercase tracking-tighter sm:text-[10rem] lg:text-[12.5rem]"
        >
          FRESH HARVEST • PURE FARM • ORGANIC CHOICE • FRESH HARVEST • PURE FARM •
        </div>
      </div>

      {/* Subtle Glowing Emerald Cylindrical Arc Connecting Energy Lines Behind Spatial Grid */}
      <svg
        viewBox="0 0 1200 720"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden h-full w-full lg:block"
      >
        <defs>
          <linearGradient id="catArcGlow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
            <stop offset="50%" stopColor="#34d399" stopOpacity={isDark ? 0.28 : 0.18} />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M80,210 Q600,120 1120,210" fill="none" stroke="url(#catArcGlow)" strokeWidth="1.5" />
        <path d="M80,450 Q600,360 1120,450" fill="none" stroke="url(#catArcGlow)" strokeWidth="1.5" />
        <path d="M80,680 Q600,590 1120,680" fill="none" stroke="url(#catArcGlow)" strokeWidth="1.5" />
      </svg>

      {/* Section Header */}
      <div className="relative z-10 mb-12 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Browse Harvest
          </span>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Our Fresh Categories
          </h2>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:underline dark:text-emerald-300"
        >
          View All Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* 3x3 Curved Cylindrical Spatial Grid */}
      <div className="relative z-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {items.map((cat, idx) => (
          <CategoryGlassCard3D
            key={cat._id || cat.name}
            cat={cat}
            idx={idx}
            isDark={isDark}
            setCardRef={(el) => {
              cardRefs.current[idx] = el;
            }}
          />
        ))}
      </div>
    </section>
  );
};
