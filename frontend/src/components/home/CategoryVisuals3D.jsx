import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * 1. GRAINS (Exact Image 2 Replica):
 *    Woven burlap sack overflowing with golden grains + tilting carved wooden scoop
 *    pouring cascading golden rice/wheat stream in continuous 3D slow-motion.
 */
const GrainsScene = ({ isDark }) => {
  const rootRef = useRef(null);
  const scoopRef = useRef(null);
  const streamRefs = useRef([]);
  const floatGrainRefs = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Scoop rocks gracefully to pour grains
      gsap.to(scoopRef.current, {
        rotation: -16,
        y: 6,
        transformOrigin: '70% 35%',
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Cascading falling grain kernels
      streamRefs.current.filter(Boolean).forEach((el, idx) => {
        gsap.fromTo(
          el,
          { y: -18, x: 4, opacity: 0, scale: 0.7 },
          {
            y: 42,
            x: -6 + (idx % 3) * 4,
            opacity: 1,
            scale: 1,
            duration: 1.15 + (idx % 3) * 0.18,
            delay: idx * 0.13,
            repeat: -1,
            ease: 'power1.in',
          }
        );
      });

      // Suspended rim-lit grains floating gently in studio light
      floatGrainRefs.current.filter(Boolean).forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -7 : 7,
          rotation: idx % 2 === 0 ? 18 : -18,
          duration: 2.2 + idx * 0.25,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <svg ref={rootRef} viewBox="0 0 260 200" className="h-full w-full select-none overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="grainHalo" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity={isDark ? 0.34 : 0.24} />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="burlapBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d19a5e" />
          <stop offset="55%" stopColor="#b0753d" />
          <stop offset="100%" stopColor="#855122" />
        </linearGradient>
        <linearGradient id="woodScoop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f5b963" />
          <stop offset="50%" stopColor="#c98033" />
          <stop offset="100%" stopColor="#8c4e19" />
        </linearGradient>
      </defs>

      <circle cx="130" cy="108" r="82" fill="url(#grainHalo)" />
      {/* Ground ambient occlusion */}
      <ellipse cx="122" cy="182" rx="68" ry="10" fill="#000000" opacity={isDark ? 0.42 : 0.16} />

      {/* Burlap Sack Main Woven Body */}
      <path
        d="M66,76 C56,115 62,150 52,175 C52,182 192,182 192,174 C180,150 184,114 176,76 Z"
        fill="url(#burlapBody)"
      />
      {/* Organic Fabric Shading Folds (exact Pic 2 contour layers) */}
      <path d="M64,95 Q110,115 170,96 Q142,126 68,118 Z" fill="#9c612c" opacity="0.55" />
      <path d="M60,136 Q116,120 176,144 Q138,168 62,158 Z" fill="#c78d50" opacity="0.6" />
      <path d="M76,158 Q125,146 184,170 Q132,178 68,176 Z" fill="#7c471b" opacity="0.55" />
      {/* Subtle burlap weave hash marks */}
      <g stroke="#6b3b14" strokeWidth="1" opacity="0.22">
        <line x1="80" y1="110" x2="96" y2="112" />
        <line x1="128" y1="128" x2="146" y2="126" />
        <line x1="88" y1="148" x2="108" y2="146" />
      </g>

      {/* Rolled Jute Sack Collar */}
      <path
        d="M58,64 Q121,46 184,64 Q188,80 176,84 Q121,98 64,84 Q54,78 58,64 Z"
        fill="#b87b42"
        stroke="#78461c"
        strokeWidth="1.4"
      />
      <ellipse cx="121" cy="64" rx="58" ry="15" fill="#5e3614" />

      {/* Carved Wooden Scoop (Rocking & Pouring at Top Right) */}
      <g ref={scoopRef} transform="translate(120, 22)">
        {/* Handle */}
        <path
          d="M56,28 L84,8 C94,2 104,14 95,24 L66,42 Z"
          fill="url(#woodScoop)"
          stroke="#7c4316"
          strokeWidth="1.5"
        />
        {/* Hollowed Scoop Bowl */}
        <path
          d="M-6,46 L38,14 C56,8 66,24 58,38 L12,62 C2,64 -8,56 -6,46 Z"
          fill="url(#woodScoop)"
          stroke="#7c4316"
          strokeWidth="1.5"
        />
        <path d="M4,46 L38,22 C48,18 54,28 48,36 L14,54 Z" fill="#8f531d" />
        {/* Grains piled inside wooden scoop */}
        {[
          [14, 44, -20],
          [22, 38, 12],
          [30, 32, -15],
          [38, 28, 25],
          [26, 44, 5],
          [36, 36, -10],
          [10, 50, 32],
        ].map(([gx, gy, gr], i) => (
          <ellipse
            key={i}
            cx={gx}
            cy={gy}
            rx="5.5"
            ry="2.8"
            transform={`rotate(${gr} ${gx} ${gy})`}
            fill="#fde047"
            stroke="#ca8a04"
            strokeWidth="0.9"
          />
        ))}
      </g>

      {/* Overflowing Golden Rice & Wheat Mound at Sack Opening */}
      <g>
        <path d="M68,66 Q121,36 174,66 Q121,82 68,66 Z" fill="#eab308" />
        {[
          [82, 62, 18],
          [94, 56, -24],
          [106, 54, 15],
          [118, 50, -10],
          [130, 54, 28],
          [142, 56, -22],
          [154, 60, 14],
          [88, 68, -16],
          [102, 65, 22],
          [116, 62, -14],
          [132, 64, 19],
          [146, 66, -12],
          [160, 67, 25],
          [110, 71, 8],
          [125, 70, -26],
          [139, 72, 12],
        ].map(([gx, gy, gr], i) => (
          <g key={i} transform={`translate(${gx}, ${gy}) rotate(${gr})`}>
            <ellipse cx="0" cy="0" rx="6" ry="3" fill={i % 2 === 0 ? '#fef08a' : '#facc15'} stroke="#b45309" strokeWidth="0.8" />
            <line x1="-3.5" y1="0" x2="3.5" y2="0" stroke="#ca8a04" strokeWidth="0.6" />
          </g>
        ))}
      </g>

      {/* Animated Pouring Grain Stream (Scoop -> Sack) */}
      {[
        [124, 56],
        [119, 64],
        [129, 60],
        [115, 70],
        [123, 68],
        [131, 66],
      ].map(([sx, sy], i) => (
        <ellipse
          key={i}
          ref={(el) => (streamRefs.current[i] = el)}
          cx={sx}
          cy={sy}
          rx="4.2"
          ry="2.2"
          transform={`rotate(${i % 2 === 0 ? 68 : 80} ${sx} ${sy})`}
          fill="#fef08a"
          stroke="#d97706"
          strokeWidth="0.8"
        />
      ))}

      {/* Suspended Mid-Air & Scattered Base Kernels */}
      {[
        [152, 184, 15],
        [168, 181, -20],
        [182, 185, 10],
        [194, 178, -32],
        [46, 105, -25],
        [205, 86, 30],
      ].map(([fx, fy, fr], i) => (
        <ellipse
          key={i}
          ref={i >= 4 ? (el) => (floatGrainRefs.current[i - 4] = el) : undefined}
          cx={fx}
          cy={fy}
          rx="5"
          ry="2.6"
          transform={`rotate(${fr} ${fx} ${fy})`}
          fill="#fde047"
          stroke="#b45309"
          strokeWidth="0.8"
        />
      ))}
    </svg>
  );
};

/**
 * 2. SPICES (Exact Image 3 Replica):
 *    "Zero-Gravity Aromatic Vortex" — 3 glass spice jars with wooden lids floating weightlessly
 *    while lids pop slightly, releasing golden mist and orbiting star anise, cinnamon & bay leaves.
 */
const SpicesScene = ({ isDark }) => {
  const rootRef = useRef(null);
  const jarsRef = useRef([]);
  const lidRefs = useRef([]);
  const orbitRefs = useRef([]);
  const mistRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Zero-gravity jar levitation
      jarsRef.current.filter(Boolean).forEach((jar, idx) => {
        gsap.to(jar, {
          y: idx % 2 === 0 ? -7 : -5,
          rotation: idx === 0 ? -3 : idx === 2 ? 3 : 1,
          transformOrigin: '50% 60%',
          duration: 2.4 + idx * 0.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      // Popping wooden lids releasing aromatic spice swirl
      lidRefs.current.filter(Boolean).forEach((lid, idx) => {
        gsap.to(lid, {
          y: -6 - idx * 2,
          rotation: idx % 2 === 0 ? -7 : 8,
          transformOrigin: '50% 50%',
          duration: 1.9 + idx * 0.3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      // Orbiting star anise, cinnamon sticks & leaves
      orbitRefs.current.filter(Boolean).forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -11 : 9,
          x: idx % 2 === 0 ? 5 : -5,
          rotation: idx % 2 === 0 ? 20 : -22,
          transformOrigin: '50% 50%',
          duration: 2.3 + idx * 0.3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      if (mistRef.current) {
        gsap.to(mistRef.current, {
          opacity: 0.72,
          scale: 1.08,
          transformOrigin: '50% 50%',
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <svg ref={rootRef} viewBox="0 0 260 200" className="h-full w-full select-none overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="spiceMist" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fb923c" stopOpacity={isDark ? 0.38 : 0.28} />
          <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="45%" stopColor="#e2e8f0" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Aromatic Swirling Mist Aura */}
      <ellipse ref={mistRef} cx="130" cy="100" rx="88" ry="62" fill="url(#spiceMist)" opacity="0.45" />
      <path
        d="M52,135 Q38,65 130,38 Q222,52 204,132"
        fill="none"
        stroke="#fbbf24"
        strokeWidth="1.6"
        strokeDasharray="6 6"
        opacity="0.35"
      />

      {/* Base Spice Shadow */}
      <ellipse cx="130" cy="176" rx="84" ry="11" fill="#000000" opacity={isDark ? 0.4 : 0.14} />

      {/* RIGHT JAR: Open Glass Jar filled with Tall Cinnamon Sticks */}
      <g ref={(el) => (jarsRef.current[2] = el)} transform="translate(154, 52)">
        {/* Sticks sticking out the open neck */}
        <g transform="rotate(8 24 22)">
          <rect x="10" y="-18" width="7" height="44" rx="2" fill="#9a3412" stroke="#451a03" strokeWidth="1" />
          <rect x="20" y="-24" width="8" height="52" rx="2" fill="#b45309" stroke="#451a03" strokeWidth="1" />
          <rect x="30" y="-14" width="7" height="40" rx="2" fill="#7c2d12" stroke="#451a03" strokeWidth="1" />
        </g>
        <rect x="4" y="24" width="44" height="58" rx="10" fill="url(#glassShine)" stroke="#94a3b8" strokeWidth="1.6" />
        <rect x="8" y="34" width="36" height="42" rx="6" fill="#9a3412" opacity="0.72" />
        <ellipse cx="26" cy="24" rx="18" ry="5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.4" />
      </g>

      {/* CENTER TALL JAR: Filled with Rich Orange Spices / Turmeric / Mace + Popping Wooden Lid */}
      <g ref={(el) => (jarsRef.current[1] = el)} transform="translate(96, 26)">
        <rect x="6" y="28" width="54" height="82" rx="12" fill="url(#glassShine)" stroke="#94a3b8" strokeWidth="1.8" />
        <rect x="10" y="40" width="46" height="64" rx="8" fill="#ea580c" />
        <path d="M12,56 Q28,46 48,60 Q32,76 14,68 Z" fill="#f97316" />
        <path d="M14,76 Q34,68 54,82 Q36,96 14,90 Z" fill="#c2410c" opacity="0.7" />
        {/* Glass reflection streak */}
        <rect x="15" y="42" width="5" height="56" rx="2.5" fill="#ffffff" opacity="0.45" />
        {/* Jar neck */}
        <ellipse cx="33" cy="28" rx="22" ry="6" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.4" />
        {/* Wooden Lid popping open slightly */}
        <g ref={(el) => (lidRefs.current[0] = el)}>
          <ellipse cx="33" cy="18" rx="25" ry="7" fill="#c2410c" stroke="#7c2d12" strokeWidth="1.4" />
          <ellipse cx="33" cy="14" rx="22" ry="5.5" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.2" />
        </g>
      </g>

      {/* LEFT SMALL JAR: Filled with Light Cardamom / Seeds + Wooden Lid */}
      <g ref={(el) => (jarsRef.current[0] = el)} transform="translate(58, 72)">
        <rect x="4" y="22" width="40" height="54" rx="10" fill="url(#glassShine)" stroke="#94a3b8" strokeWidth="1.6" />
        <rect x="8" y="30" width="32" height="40" rx="6" fill="#d6d3d1" />
        {/* Cardamom / seed ellipses */}
        {[
          [16, 40],
          [28, 38],
          [20, 50],
          [32, 52],
          [15, 60],
          [26, 62],
        ].map(([cx, cy], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx="5" ry="3" transform={`rotate(${i * 32} ${cx} ${cy})`} fill="#a8a29e" stroke="#57534e" strokeWidth="0.8" />
        ))}
        <rect x="11" y="32" width="4" height="36" rx="2" fill="#ffffff" opacity="0.45" />
        <g ref={(el) => (lidRefs.current[1] = el)}>
          <ellipse cx="24" cy="14" rx="19" ry="5.5" fill="#c2410c" stroke="#7c2d12" strokeWidth="1.4" />
          <ellipse cx="24" cy="11" rx="16" ry="4.5" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.1" />
        </g>
      </g>

      {/* Center Dried Orange Slices, Garlic Bulb & Bay Leaves */}
      <circle cx="132" cy="122" r="19" fill="#f59e0b" stroke="#fde68a" strokeWidth="2.5" />
      <circle cx="132" cy="122" r="14" fill="#fb923c" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <line key={a} x1="132" y1="122" x2={132 + Math.cos((a * Math.PI) / 180) * 14} y2={122 + Math.sin((a * Math.PI) / 180) * 14} stroke="#fef3c7" strokeWidth="1.2" />
      ))}

      {/* Garlic Bulb */}
      <circle cx="190" cy="126" r="15" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="1.4" />
      <path d="M186,112 Q190,126 184,140 M194,112 Q190,126 196,140" fill="none" stroke="#d6d3d1" strokeWidth="1.4" />

      {/* Orange Whole Fruit */}
      <circle cx="162" cy="144" r="16" fill="#f59e0b" stroke="#b45309" strokeWidth="1.4" />

      {/* Orbiting Floating Star Anise, Cinnamon Sticks, Bay Leaves & Peppercorns */}
      {/* Star Anise Left */}
      <g ref={(el) => (orbitRefs.current[0] = el)} transform="translate(42, 74)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <ellipse key={a} cx="0" cy="-9" rx="3.2" ry="8" transform={`rotate(${a})`} fill="#7c2d12" stroke="#451a03" strokeWidth="1" />
        ))}
        <circle r="4" fill="#b45309" />
      </g>

      {/* Bay Leaves Cluster Left */}
      <g ref={(el) => (orbitRefs.current[1] = el)} transform="translate(46, 136)">
        <ellipse cx="-8" cy="-4" rx="14" ry="6" transform="rotate(-18 -8 -4)" fill="#65a30d" stroke="#365314" strokeWidth="1" />
        <ellipse cx="6" cy="4" rx="15" ry="6.5" transform="rotate(12 6 4)" fill="#84cc16" stroke="#365314" strokeWidth="1" />
      </g>

      {/* Cinnamon Quill Foreground */}
      <g ref={(el) => (orbitRefs.current[2] = el)} transform="translate(154, 168) rotate(-10)">
        <rect x="0" y="0" width="44" height="9" rx="4.5" fill="#9a3412" stroke="#451a03" strokeWidth="1.2" />
        <circle cx="4" cy="4.5" r="3" fill="#451a03" />
      </g>

      {/* Floating Star Anise Right + Red Chili + Peppercorns */}
      <g ref={(el) => (orbitRefs.current[3] = el)} transform="translate(216, 126) scale(0.9)">
        {[0, 51, 102, 153, 204, 255, 306].map((a) => (
          <ellipse key={a} cx="0" cy="-9" rx="3.2" ry="8" transform={`rotate(${a})`} fill="#7c2d12" stroke="#451a03" strokeWidth="1" />
        ))}
        <circle r="3.8" fill="#b45309" />
      </g>
      <path d="M210,164 Q226,158 232,166 Q220,174 206,168 Z" fill="#dc2626" />
      {[
        [96, 168],
        [110, 174],
        [124, 164],
        [202, 152],
        [226, 90],
        [68, 42],
      ].map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r="2.6" fill="#451a03" />
      ))}
    </svg>
  );
};

/**
 * 3. OIL & GHEE (Exact Image 4 + Image 5 Combined Replica):
 *    "Liquid Gold & Pure Splash Fusion" — Terracotta clay pot of golden ghee & spoon
 *    paired with crystal-clear 'COCONUT OIL' glass bottle + coconut halves,
 *    with intertwining dynamic liquid ribbons looping seamlessly around them.
 */
const OilGheeScene = ({ isDark }) => {
  const rootRef = useRef(null);
  const potRef = useRef(null);
  const bottleRef = useRef(null);
  const spoonRef = useRef(null);
  const gheeRibbonRef = useRef(null);
  const oilRibbonRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(potRef.current, {
        y: -5,
        rotation: -2,
        transformOrigin: '50% 60%',
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      gsap.to(bottleRef.current, {
        y: -6,
        rotation: 2,
        transformOrigin: '50% 60%',
        duration: 2.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      gsap.to(spoonRef.current, {
        y: -7,
        rotation: -8,
        transformOrigin: '60% 50%',
        duration: 1.9,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Flowing liquid gold ghee & pure coconut oil ribbons
      if (gheeRibbonRef.current) {
        gsap.to(gheeRibbonRef.current, {
          strokeDashoffset: -120,
          duration: 3.2,
          repeat: -1,
          ease: 'none',
        });
      }
      if (oilRibbonRef.current) {
        gsap.to(oilRibbonRef.current, {
          strokeDashoffset: 120,
          duration: 2.8,
          repeat: -1,
          ease: 'none',
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <svg ref={rootRef} viewBox="0 0 260 200" className="h-full w-full select-none overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="goldLiquidHalo" cx="50%" cy="55%" r="52%">
          <stop offset="0%" stopColor="#facc15" stopOpacity={isDark ? 0.34 : 0.25} />
          <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="clayPotGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8c3b1e" />
          <stop offset="60%" stopColor="#6e2812" />
          <stop offset="100%" stopColor="#4a1909" />
        </linearGradient>
      </defs>

      <circle cx="130" cy="106" r="84" fill="url(#goldLiquidHalo)" />
      <ellipse cx="130" cy="180" rx="88" ry="10" fill="#000000" opacity={isDark ? 0.42 : 0.16} />

      {/* Background Hairy Whole Coconut behind Bottle */}
      <g transform="translate(184, 96)">
        <ellipse cx="0" cy="0" rx="22" ry="20" fill="#7c471e" stroke="#3f2009" strokeWidth="1.5" />
        <path d="M-12,-6 L-4,-4 M4,-10 L10,-6 M-6,6 L4,8" stroke="#3f2009" strokeWidth="1.4" />
      </g>

      {/* Halved Coconut (Top-Left behind Bottle & Pot) */}
      <g transform="translate(132, 74) rotate(-25)">
        <circle cx="0" cy="0" r="19" fill="#7c471e" stroke="#3f2009" strokeWidth="1.4" />
        <circle cx="0" cy="0" r="15" fill="#f8fafc" />
        <circle cx="0" cy="0" r="10" fill="#e2e8f0" />
      </g>

      {/* LEFT: Exact Terracotta Clay Pot Overflowing with Golden Ghee (Image 4) */}
      <g ref={potRef} transform="translate(24, 62)">
        {/* Golden Ghee Mound */}
        <path d="M18,30 Q46,4 78,30 Z" fill="#fde047" />
        <path d="M26,28 Q46,12 68,26 Q48,34 26,28 Z" fill="#facc15" />
        {/* Side Clay Pot Ears */}
        <ellipse cx="12" cy="54" rx="10" ry="6" fill="#6e2812" />
        <ellipse cx="84" cy="54" rx="10" ry="6" fill="#6e2812" />
        {/* Pot Body */}
        <path d="M16,32 L80,32 C94,54 88,88 68,104 L28,104 C8,88 2,54 16,32 Z" fill="url(#clayPotGrad)" />
        {/* Pot Collar */}
        <rect x="20" y="25" width="56" height="12" rx="4" fill="#7c2d12" stroke="#451a03" strokeWidth="1" />
        {/* Highlight curve on terracotta */}
        <path d="M24,42 Q16,64 26,86" fill="none" stroke="#c2410c" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
      </g>

      {/* RIGHT: Exact Crystal Clear 'COCONUT OIL' Bottle (Image 5) */}
      <g ref={bottleRef} transform="translate(142, 20)">
        {/* Kraft Flip-Top Cap */}
        <rect x="20" y="0" width="24" height="18" rx="3" fill="#d6a575" stroke="#334155" strokeWidth="1.6" />
        <path d="M24,6 Q32,12 40,6" fill="none" stroke="#334155" strokeWidth="1.3" />
        {/* Clear Glass Bottle Neck & Body */}
        <path
          d="M21,18 L43,18 L45,36 L58,52 L58,142 C58,148 52,152 46,152 L18,152 C12,152 6,148 6,142 L6,52 L19,36 Z"
          fill="#e0f2fe"
          fillOpacity="0.45"
          stroke="#1e293b"
          strokeWidth="2"
        />
        {/* Golden-Straw Pure Coconut Oil inside Bottle */}
        <rect x="10" y="48" width="44" height="99" rx="8" fill="#fde68a" opacity="0.88" />
        <ellipse cx="32" cy="48" rx="22" ry="4" fill="#fef08a" stroke="#ca8a04" strokeWidth="1" />
        {/* Glass Highlight Reflection */}
        <path d="M13,56 L13,138" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
        {/* Clean White 'COCONUT OIL' Label */}
        <rect x="13" y="72" width="38" height="54" rx="2" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
        <line x1="17" y1="78" x2="47" y2="78" stroke="#0f172a" strokeWidth="1.2" />
        <text x="32" y="96" textAnchor="middle" fontSize="7.2" fontWeight="900" fill="#0f172a">
          COCONUT
        </text>
        <text x="32" y="106" textAnchor="middle" fontSize="8" fontWeight="900" fill="#0f172a">
          OIL
        </text>
        <line x1="17" y1="120" x2="47" y2="120" stroke="#0f172a" strokeWidth="1.2" />
      </g>

      {/* Bottom Right Pouring Halved Coconut + Translucent Splash */}
      <g transform="translate(210, 148)">
        <circle cx="0" cy="0" r="22" fill="#7c471e" stroke="#3f2009" strokeWidth="1.5" />
        <circle cx="-1" cy="0" r="17" fill="#ffffff" />
        <path d="M-12,2 Q0,12 12,2 L8,14 Q0,18 -8,14 Z" fill="#dbeafe" />
        <path d="M-2,10 Q-8,24 -4,32 L4,32 Q6,24 2,10 Z" fill="#e0f2fe" opacity="0.9" />
      </g>

      {/* Intertwining Liquid Gold Ghee & Pure Coconut Oil Fusion Ribbons */}
      <path
        ref={gheeRibbonRef}
        d="M52,92 C18,125 65,168 128,158 C178,150 185,110 156,92"
        fill="none"
        stroke="#facc15"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray="36 24"
        opacity="0.9"
      />
      <path
        ref={oilRibbonRef}
        d="M198,136 C210,95 162,72 118,108 C86,136 92,175 142,168"
        fill="none"
        stroke="#e0f2fe"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="32 28"
        opacity="0.82"
      />

      {/* Floating Silver Spoon brimming with Golden Ghee (Image 4) */}
      <g ref={spoonRef} transform="translate(64, 152)">
        <path d="M2,12 Q18,22 36,12 L84,6 Q90,8 86,12 L38,18 Q18,28 2,12 Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
        <path d="M8,11 Q20,2 32,12 Q20,18 8,11 Z" fill="#facc15" />
      </g>
    </svg>
  );
};

/**
 * 4. DAIRY PRODUCTS (Exact Reference Image Replica):
 *    4 glass milk bottles with fluted white caps + sky-blue droplet labels inside
 *    the dark metal wire carrier rack with white grip handle.
 *    3-Step GSAP Loop:
 *      Step 1: Caps lift & fresh milk pours into crystal bottles (level rises)
 *      Step 2: Caps snap onto filled bottles & carrier lifts off with glow
 *      Step 3: Carrier glides forward tilted (-6deg) with speed trails & droplets
 */
const DairyScene = ({ isDark, isHovered = false }) => {
  const rootRef = useRef(null);
  const carrierRef = useRef(null);
  const hoverBoostRef = useRef(null);
  const fillRefs = useRef([]);
  const capRefs = useRef([]);
  const streamRefs = useRef([]);
  const trailRefs = useRef([]);
  const glowRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const fills = fillRefs.current.filter(Boolean);
      const caps = capRefs.current.filter(Boolean);
      const streams = streamRefs.current.filter(Boolean);
      const trails = trailRefs.current.filter(Boolean);

      gsap.set(fills, { scaleY: 0.25, transformOrigin: '50% 100%' });
      gsap.set(caps, { y: -16, rotation: -8, transformOrigin: '50% 50%' });
      gsap.set(streams, { scaleY: 0, opacity: 0, transformOrigin: '50% 0%' });
      gsap.set(trails, { x: -16, opacity: 0 });
      gsap.set(glowRef.current, { opacity: 0.15, scale: 0.85, transformOrigin: '50% 50%' });

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });

      // STEP 1: Milk Pouring & Rising Fill Level inside the 4 bottles
      tl.to(streams, { scaleY: 1, opacity: 0.95, duration: 0.3, stagger: 0.05, ease: 'power2.out' })
        .to(fills, { scaleY: 1, duration: 1.15, stagger: 0.06, ease: 'power1.inOut' }, '<0.08')
        .to(streams, { scaleY: 0, opacity: 0, duration: 0.24, ease: 'power2.in' }, '-=0.1')

        // STEP 2: Fluted Caps snap cleanly back on + Carrier lifts off
        .to(caps, { y: 0, rotation: 0, duration: 0.38, stagger: 0.05, ease: 'bounce.out' })
        .to(glowRef.current, { opacity: 0.65, scale: 1.08, duration: 0.4, ease: 'power2.out' }, '<0.1')
        .to(carrierRef.current, { y: -9, duration: 0.42, ease: 'power2.out' }, '<')

        // STEP 3: Gliding Delivery Motion forward to right with tilt & speed trails
        .to(
          carrierRef.current,
          { x: 16, y: -12, rotation: -6, transformOrigin: '50% 65%', duration: 0.62, ease: 'power3.out' }
        )
        .to(trails, { x: 0, opacity: 0.85, duration: 0.45, stagger: 0.06, ease: 'power2.out' }, '<0.08')
        .to({}, { duration: 0.85 })

        // Reset smoothly to neutral for next pour-and-deliver cycle
        .to(trails, { x: 12, opacity: 0, duration: 0.35 })
        .to(carrierRef.current, { x: 0, y: 0, rotation: 0, duration: 0.5, ease: 'power2.inOut' }, '<')
        .to(glowRef.current, { opacity: 0.15, scale: 0.85, duration: 0.35 }, '<')
        .to(caps, { y: -16, rotation: -8, duration: 0.35, ease: 'power2.out' })
        .to(fills, { scaleY: 0.25, duration: 0.35, ease: 'power1.in' }, '<');
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Extra GSAP tactile lift & forward tilt on user card hover
  useEffect(() => {
    if (!hoverBoostRef.current) return;
    gsap.to(hoverBoostRef.current, {
      y: isHovered ? -8 : 0,
      x: isHovered ? 10 : 0,
      rotation: isHovered ? -4 : 0,
      transformOrigin: '50% 65%',
      duration: 0.5,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [isHovered]);

  const bottles = [
    { x: 73, y: 78, tint: '#ffffff', hasLabel: true },
    { x: 99, y: 82, tint: '#e2e8f0', hasLabel: true },
    { x: 126, y: 78, tint: '#ffffff', hasLabel: false },
    { x: 152, y: 82, tint: '#e2e8f0', hasLabel: true },
  ];

  const wireStroke = isDark ? '#94a3b8' : '#1e293b';

  return (
    <svg ref={rootRef} viewBox="0 0 260 200" className="h-full w-full select-none overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="dairyLiftGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10b981" stopOpacity={isDark ? 0.5 : 0.32} />
          <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </radialGradient>
        {bottles.map((b, i) => (
          <clipPath key={i} id={`dairyBottleClip${i}`}>
            <path d="M9,14 L25,14 L26,27 L34,37 L34,88 Q34,93 28,93 L6,93 Q0,93 0,88 L0,37 L8,27 Z" />
          </clipPath>
        ))}
      </defs>

      {/* Subtle Zero-Gravity Emerald/Cyan Lift Glow underneath Rack */}
      <ellipse ref={glowRef} cx="132" cy="176" rx="74" ry="12" fill="url(#dairyLiftGlow)" />

      {/* Speed Motion Trails & Floating Droplets (Appear during Step 3 Glide) */}
      <g>
        {[
          { x1: 24, x2: 64, y: 88 },
          { x1: 16, x2: 58, y: 112 },
          { x1: 28, x2: 68, y: 138 },
        ].map((t, idx) => (
          <line
            key={idx}
            ref={(el) => (trailRefs.current[idx] = el)}
            x1={t.x1}
            y1={t.y}
            x2={t.x2}
            y2={t.y}
            stroke={isDark ? '#7dd3fc' : '#0284c7'}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        ))}
        <circle ref={(el) => (trailRefs.current[3] = el)} cx="42" cy="74" r="3" fill="#ffffff" />
        <circle ref={(el) => (trailRefs.current[4] = el)} cx="48" cy="152" r="2.5" fill="#e0f2fe" />
      </g>

      <g ref={hoverBoostRef} className="dairy-carrier-3d">
        <g ref={carrierRef}>
          {/* Back Arched Wire Carrier Handle Frame + White Grip Handle */}
          <path
            d="M84,132 L84,54 Q84,38 100,38 L158,38 Q174,38 174,54 L174,132"
            fill="none"
            stroke={wireStroke}
            strokeWidth="2.4"
          />
          {/* White Ergonomic Top Handle Grip */}
          <rect x="104" y="32" width="50" height="11" rx="5.5" fill="#ffffff" stroke={wireStroke} strokeWidth="1.2" />

          {/* Back Wire Rim of Carrier Basket */}
          <path d="M58,132 L202,132" stroke={wireStroke} strokeWidth="2.2" />

          {/* 4 Glass Milk Bottles matching exact staggered depth & labels from Reference Image */}
          {bottles.map((b, i) => (
            <g key={i} transform={`translate(${b.x}, ${b.y})`}>
              {/* Translucent Clear Glass Silhouette */}
              <path
                d="M9,14 L25,14 L26,27 L34,37 L34,88 Q34,93 28,93 L6,93 Q0,93 0,88 L0,37 L8,27 Z"
                fill={isDark ? 'rgba(224,242,254,0.18)' : 'rgba(224,242,254,0.45)'}
                stroke={isDark ? '#cbd5e1' : '#94a3b8'}
                strokeWidth="1.3"
              />

              {/* Animated Rising Creamy White Milk inside Glass Bottle */}
              <g clipPath={`url(#dairyBottleClip${i})`}>
                <rect
                  ref={(el) => (fillRefs.current[i] = el)}
                  x="0"
                  y="24"
                  width="34"
                  height="70"
                  fill={b.tint}
                />
              </g>

              {/* Soft Glass Reflection Streak */}
              <path d="M5,42 L5,84" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.65" />

              {/* Exact Sky-Blue Square Droplet Label (on bottles 1, 2, 4) */}
              {b.hasLabel && (
                <g transform="translate(8, 48)">
                  <rect x="0" y="0" width="22" height="21" rx="4.5" fill="#0ea5e9" />
                  <path
                    d="M11,4.5 C8,9.5 7,12.5 7,14.2 A4,4 0 0,0 15,14.2 C15,12.5 14,9.5 11,4.5 Z"
                    fill="#ffffff"
                  />
                </g>
              )}

              {/* Pouring Milk Stream from Top into Open Bottle Neck (Step 1) */}
              <path
                ref={(el) => (streamRefs.current[i] = el)}
                d="M14,-40 Q17,-10 15,24 L19,24 Q20,-10 18,-40 Z"
                fill="#ffffff"
              />

              {/* Exact Fluted White Bottle Cap (Lifts in Step 1, Snaps On in Step 2) */}
              <g ref={(el) => (capRefs.current[i] = el)} transform="translate(6, 5)">
                <rect x="0" y="0" width="22" height="9" rx="2.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.9" />
                {[4, 9, 13, 18].map((cx) => (
                  <line key={cx} x1={cx} y1="2.5" x2={cx} y2="8.5" stroke="#0284c7" strokeWidth="1.3" />
                ))}
              </g>
            </g>
          ))}

          {/* Front Wire Carrier Cage Frame Wrapping All 4 Bottles (3 horizontal rails + curved bottom) */}
          <g fill="none" stroke={wireStroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M58,132 L58,167 Q58,176 68,176 L192,176 Q202,176 202,167 L202,132 Z" />
            <line x1="58" y1="145" x2="202" y2="145" />
            <line x1="58" y1="159" x2="202" y2="159" />
            {/* Vertical wire dividers */}
            <line x1="106" y1="132" x2="106" y2="176" opacity="0.65" />
            <line x1="154" y1="132" x2="154" y2="176" opacity="0.65" />
          </g>
        </g>
      </g>
    </svg>
  );
};

/**
 * 5. PERSONAL CARE (Exact Reference Image Replica):
 *    "Zero-Gravity Botanical Serum & Mist Burst"
 *    All 6 exact botanical products (Yellow Pump Lotion with Sunflower, Yellow Leaf Squeeze Tube,
 *    Teal Toner Glass Bottle with Yellow Cap, Golden Serum Dropper Pipette, 'Sea' Teal Cream Jar,
 *    and Open Golden Gel Jar) surrounded by orbiting yellow marigolds, fern fronds & herbal mist.
 */
const CucumberSlice = ({ x, y, r = 13, outline = '#15803d', sliceRef }) => (
  <g transform={`translate(${x}, ${y})`}>
    <g ref={sliceRef}>
      <circle r={r} fill="#15803d" />
      <circle r={r * 0.82} fill="#bef264" />
      <circle cx={-r * 0.25} cy={-r * 0.2} r={r * 0.14} fill="#65a30d" />
      <circle cx={r * 0.25} cy={-r * 0.15} r={r * 0.14} fill="#65a30d" />
      <circle cx="0" cy={r * 0.26} r={r * 0.14} fill="#65a30d" />
    </g>
  </g>
);

const PinkBlossom = ({ x, y, scale = 1, outline = '#0f172a' }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse
        key={a}
        cx="0"
        cy="-8"
        rx="4"
        ry="7"
        transform={`rotate(${a})`}
        fill="#f472b6"
        stroke={outline}
        strokeWidth="1.2"
      />
    ))}
    <circle r="3.5" fill="#fde047" stroke={outline} strokeWidth="1" />
  </g>
);

/**
 * 5. PERSONAL CARE (2-Stage Skincare Story from both Uploaded Reference Images):
 *    Stage 1: 6 exact botanical skincare bottles & cucumber jar pop in 1-by-1 in 3D staggered depth
 *    Stage 2: Smooth transition to the Spa Routine Scene (woman in blue robe & head towel
 *             applying green cucumber slices, surrounded by orbiting CLEAN pump, tub, brush & sparkles)
 */
const PersonalCareScene = ({ isDark, isHovered = false }) => {
  const rootRef = useRef(null);
  const hoverLiftRef = useRef(null);
  const step1GroupRef = useRef(null);
  const step1ItemsRef = useRef([]);
  const step2GroupRef = useRef(null);
  const orbitRefs = useRef([]);
  const cheekHandRef = useRef(null);
  const sparkleRefs = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const step1Items = step1ItemsRef.current.filter(Boolean);

      // Gentle continuous orbit for Stage 2 floating skincare accessories & slices
      orbitRefs.current.filter(Boolean).forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -7 : 7,
          rotation: idx % 2 === 0 ? 4 : -4,
          transformOrigin: '50% 50%',
          duration: 2.0 + (idx % 3) * 0.35,
          delay: idx * 0.15,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      // Gentle cheek-pat motion for applying cucumber slice
      if (cheekHandRef.current) {
        gsap.to(cheekHandRef.current, {
          y: -3.5,
          x: -2,
          rotation: -3,
          transformOrigin: '40% 80%',
          duration: 1.1,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      // Twinkling pink sparkles
      sparkleRefs.current.filter(Boolean).forEach((sp, idx) => {
        gsap.to(sp, {
          scale: 1.28,
          opacity: 0.95,
          transformOrigin: '50% 50%',
          duration: 1.0 + idx * 0.25,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      // Master 2-Stage Timeline: 1-by-1 Botanical Bottles -> Skincare Routine Scene
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.45 });

      tl.set(step1GroupRef.current, { opacity: 1, scale: 1 })
        .set(step1Items, { y: 34, opacity: 0, scale: 0.72 })
        .set(step2GroupRef.current, { opacity: 0, scale: 0.86, y: 18 })

        // Stage 1: Exact 6 botanical bottles/jars appear 1-by-1
        .to(step1Items, {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.36,
          stagger: 0.13,
          ease: 'back.out(1.7)',
        })
        .to({}, { duration: 1.1 })
        .to(step1GroupRef.current, { opacity: 0, scale: 0.88, duration: 0.38, ease: 'power2.in' })

        // Stage 2: Smooth glide into Skincare Routine Scene
        .to(step2GroupRef.current, {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.58,
          ease: 'power3.out',
        })
        .to({}, { duration: 2.2 })
        .to(step2GroupRef.current, { opacity: 0, scale: 0.93, duration: 0.38, ease: 'power2.in' });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!hoverLiftRef.current) return;
    gsap.to(hoverLiftRef.current, {
      y: isHovered ? -7 : 0,
      scale: isHovered ? 1.045 : 1,
      transformOrigin: '50% 55%',
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [isHovered]);

  const setStep1Ref = (idx) => (el) => {
    step1ItemsRef.current[idx] = el;
  };
  const setOrbitRef = (idx) => (el) => {
    orbitRefs.current[idx] = el;
  };

  const outline = isDark ? '#0f172a' : '#18181b';

  return (
    <svg ref={rootRef} viewBox="0 0 260 200" className="h-full w-full select-none overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="pcSpaAura" cx="50%" cy="54%" r="52%">
          <stop offset="0%" stopColor={isDark ? '#14b8a6' : '#e0f2fe'} stopOpacity={isDark ? 0.25 : 0.72} />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="130" cy="106" r="84" fill="url(#pcSpaAura)" />

      <g ref={hoverLiftRef}>
        {/* ================= STAGE 1: 6 EXACT BOTANICAL PRODUCTS POPPING IN 1-BY-1 ================= */}
        <g ref={step1GroupRef} className="pc-step1-group">
          {/* Lush Leafy Background Wreath & Icy Spa Splash */}
          <path d="M46,120 Q40,68 90,62 Q132,38 190,66 Q220,90 198,136 Z" fill="#bae6fd" opacity="0.32" />
          <g stroke={outline} strokeWidth="1.3">
            <path d="M56,112 Q42,74 34,48" stroke="#15803d" strokeWidth="2" fill="none" />
            <ellipse cx="42" cy="64" rx="14" ry="5.5" transform="rotate(-28 42 64)" fill="#84cc16" />
            <ellipse cx="52" cy="86" rx="15" ry="6" transform="rotate(-18 52 86)" fill="#65a30d" />
            <ellipse cx="174" cy="48" rx="7" ry="18" transform="rotate(24 174 48)" fill="#84cc16" />
            <ellipse cx="186" cy="58" rx="6.5" ry="16" transform="rotate(34 186 58)" fill="#65a30d" />
          </g>

          {/* 0: Tall Golden-Yellow Lotion Bottle with Blue Pump */}
          <g ref={setStep1Ref(0)} className="pc-step1-item">
            <g transform="translate(88, 12)">
              {/* Blue Pump Head & Collar */}
              <path d="M0,12 L26,4 L36,4 L36,16 L24,16 L4,16 Z" fill="#60a5fa" stroke={outline} strokeWidth="1.4" />
              <rect x="24" y="14" width="14" height="10" fill="#93c5fd" stroke={outline} strokeWidth="1.4" />
              <rect x="20" y="24" width="22" height="18" rx="3" fill="#6366f1" stroke={outline} strokeWidth="1.4" />
              {/* Bottle Body + Internal Pump Tube */}
              <path
                d="M16,42 L46,42 Q64,50 64,74 L64,142 Q64,152 52,152 L10,152 Q0,152 0,142 L0,74 Q0,50 16,42 Z"
                fill="#fde68a"
                stroke={outline}
                strokeWidth="1.8"
              />
              <path d="M31,42 L31,94 Q32,124 44,148" fill="none" stroke="#92400e" strokeWidth="1.3" opacity="0.5" />
              <ellipse cx="14" cy="68" rx="5" ry="9" transform="rotate(-14 14 68)" fill="#ffffff" opacity="0.7" />
            </g>
          </g>

          {/* 1: Yellow Mist Spray Bottle with Purple Cap Back-Right */}
          <g ref={setStep1Ref(1)} className="pc-step1-item">
            <g transform="translate(174, 62)">
              <rect x="10" y="0" width="18" height="14" rx="4" fill="#e2e8f0" fillOpacity="0.55" stroke={outline} strokeWidth="1.4" />
              <rect x="8" y="14" width="22" height="14" rx="3" fill="#7e22ce" stroke={outline} strokeWidth="1.4" />
              <path
                d="M6,28 L32,28 Q40,36 40,52 L40,94 Q40,102 32,102 L6,102 Q0,102 0,94 L0,52 Q0,36 6,28 Z"
                fill="#fef08a"
                stroke={outline}
                strokeWidth="1.6"
              />
              <line x1="20" y1="28" x2="20" y2="96" stroke="#a16207" strokeWidth="1.2" opacity="0.55" />
            </g>
          </g>

          {/* 2: Lavender-Purple Pump Bottle Mid-Right */}
          <g ref={setStep1Ref(2)} className="pc-step1-item">
            <g transform="translate(140, 68)">
              <path d="M12,8 L34,8 L34,14 L18,14 L18,22 L12,22 Z" fill="#f8fafc" stroke={outline} strokeWidth="1.4" />
              <rect x="10" y="22" width="18" height="12" rx="2" fill="#e2e8f0" stroke={outline} strokeWidth="1.4" />
              <path
                d="M6,34 L32,34 Q40,42 40,56 L40,96 Q40,104 32,104 L6,104 Q0,104 0,96 L0,56 Q0,42 6,34 Z"
                fill="#c084fc"
                stroke={outline}
                strokeWidth="1.6"
              />
              <line x1="2" y1="54" x2="38" y2="54" stroke="#6b21a8" strokeWidth="1.2" />
              <rect x="6" y="42" width="5" height="44" rx="2.5" fill="#ffffff" opacity="0.55" />
            </g>
          </g>

          {/* 3: Clear Open Glass Jar with Green Cucumber Slices Bottom-Left */}
          <g ref={setStep1Ref(3)} className="pc-step1-item">
            <g transform="translate(50, 118)">
              <rect x="6" y="0" width="38" height="14" rx="3" fill="#e2e8f0" stroke={outline} strokeWidth="1.5" />
              <line x1="6" y1="5" x2="44" y2="5" stroke="#64748b" strokeWidth="1.2" />
              <line x1="6" y1="10" x2="44" y2="10" stroke="#64748b" strokeWidth="1.2" />
              <rect x="0" y="14" width="50" height="44" rx="10" fill="#f8fafc" stroke={outline} strokeWidth="1.7" />
              <rect x="4" y="22" width="42" height="32" rx="6" fill="#d9f99d" stroke="#84cc16" strokeWidth="1.1" />
              <ellipse cx="16" cy="36" rx="8" ry="4" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1" />
              <ellipse cx="32" cy="40" rx="8" ry="4" fill="#bef264" stroke="#4d7c0f" strokeWidth="1" />
              <ellipse cx="22" cy="46" rx="7" ry="3.5" fill="#84cc16" stroke="#4d7c0f" strokeWidth="1" />
            </g>
          </g>

          {/* 4: Small Amber Serum Bottle Bottom-Center */}
          <g ref={setStep1Ref(4)} className="pc-step1-item">
            <g transform="translate(102, 112)">
              <polygon points="8,0 20,0 22,16 6,16" fill="#78350f" stroke={outline} strokeWidth="1.4" />
              <path
                d="M6,16 L22,16 L26,28 L26,60 Q26,65 20,65 L8,65 Q2,65 2,60 L2,28 Z"
                fill="#fb923c"
                stroke={outline}
                strokeWidth="1.6"
              />
              <line x1="14" y1="16" x2="14" y2="62" stroke="#7c2d12" strokeWidth="1.2" opacity="0.55" />
              <rect x="6" y="28" width="4" height="24" rx="2" fill="#ffffff" opacity="0.5" />
            </g>
          </g>

          {/* 5: Pink Cream Jar with Purple Lid + Botanical Leaves & Pink Flowers */}
          <g ref={setStep1Ref(5)} className="pc-step1-item">
            <g transform="translate(152, 128)">
              <ellipse cx="26" cy="2" rx="24" ry="6" fill="#9333ea" stroke={outline} strokeWidth="1.4" />
              <rect x="2" y="2" width="48" height="10" rx="3" fill="#7e22ce" stroke={outline} strokeWidth="1.4" />
              <rect x="4" y="12" width="44" height="36" rx="10" fill="#fbcfe8" stroke={outline} strokeWidth="1.7" />
              <rect x="8" y="22" width="36" height="20" rx="4" fill="#f9a8d4" opacity="0.6" />
              <rect x="10" y="16" width="5" height="26" rx="2" fill="#ffffff" opacity="0.6" />
              {/* Foreground Tropical Leaves & Blossoms */}
              <path d="M-24,46 Q-8,20 8,40 Z" fill="#65a30d" stroke={outline} strokeWidth="1.2" />
              <PinkBlossom x={-30} y={40} scale={0.95} outline={outline} />
              <PinkBlossom x={46} y={36} scale={0.95} outline={outline} />
              <PinkBlossom x={62} y={42} scale={0.7} outline={outline} />
            </g>
          </g>
        </g>

        {/* ================= STAGE 2: SKINCARE ROUTINE SCENE (EXACT IMAGE 2) ================= */}
        <g ref={step2GroupRef} className="pc-step2-routine">
          {/* Glowing Pink 4-Point Sparkles */}
          {[
            [116, 22, 1],
            [138, 28, 0.72],
            [26, 108, 0.72],
            [38, 118, 0.55],
            [234, 84, 0.9],
          ].map(([sx, sy, sc], idx) => (
            <g key={idx} transform={`translate(${sx}, ${sy}) scale(${sc})`}>
              <path
                ref={(el) => (sparkleRefs.current[idx] = el)}
                d="M0,-12 Q2,-2 10,0 Q2,2 0,12 Q-2,2 -10,0 Q-2,-2 0,-12 Z"
                fill="none"
                stroke="#d946ef"
                strokeWidth="1.7"
                opacity="0.7"
              />
            </g>
          ))}

          {/* Orbiting Surrounding Skincare Elements */}
          <CucumberSlice x={34} y={28} r={11} sliceRef={setOrbitRef(0)} />

          {/* Top-Left Purple Cream Tub with Leaf Emblem */}
          <g transform="translate(52, 22) rotate(-14)">
            <g ref={setOrbitRef(1)}>
              <rect x="0" y="0" width="46" height="26" rx="10" fill="#9d4edd" />
              <rect x="2" y="0" width="42" height="7" rx="3" fill="#6d28d9" />
              <ellipse cx="23" cy="15" rx="12" ry="7" fill="#fef3c7" />
              <path d="M23,19 Q19,14 19,11 Q23,14 23,19 Z" fill="#65a30d" />
              <path d="M23,19 Q27,14 27,11 Q23,14 23,19 Z" fill="#84cc16" />
            </g>
          </g>

          {/* Mid-Left Plum Hairbrush + Green Leaves */}
          <g transform="translate(26, 68) rotate(24)">
            <g ref={setOrbitRef(2)}>
              <rect x="0" y="10" width="38" height="8" rx="4" fill="#581c87" />
              <rect x="34" y="12" width="22" height="5" rx="2.5" fill="#1e293b" />
              <ellipse cx="19" cy="10" rx="15" ry="6" fill="#fef3c7" />
              {[8, 14, 20, 26, 31].map((bx) => (
                <g key={bx}>
                  <line x1={bx} y1="6" x2={bx} y2="0" stroke="#1e293b" strokeWidth="1.4" />
                  <circle cx={bx} cy="0" r="1.5" fill="#1e293b" />
                </g>
              ))}
            </g>
          </g>

          {/* Mid-Left Twin Green Leaves + Dark Plum Botanical Sprig */}
          <g transform="translate(64, 114)">
            <g ref={setOrbitRef(3)}>
              <path d="M0,12 Q-14,0 -18,-10 Q-2,-8 0,12 Z" fill="#84cc16" />
              <path d="M0,12 Q12,-2 14,-14 Q0,-10 0,12 Z" fill="#a3e635" />
            </g>
          </g>
          <g transform="translate(42, 152) rotate(-25)" stroke="#581c87" strokeWidth="1.5">
            <line x1="0" y1="22" x2="0" y2="-20" />
            {[-12, -2, 8].map((ly, i) => (
              <g key={i}>
                <ellipse cx="-6" cy={ly} rx="5" ry="2.5" transform={`rotate(-25 -6 ${ly})`} fill="#581c87" />
                <ellipse cx="6" cy={ly} rx="5" ry="2.5" transform={`rotate(25 6 ${ly})`} fill="#581c87" />
              </g>
            ))}
          </g>

          {/* Top-Right Lime 'CLEAN' Pump Bottle + Dark Plum Branch */}
          <g transform="translate(184, 34)">
            <g ref={setOrbitRef(4)}>
              <path d="M32,36 Q46,24 44,4" fill="none" stroke="#581c87" strokeWidth="1.3" />
              {[10, 18, 26].map((by, i) => (
                <ellipse key={i} cx="46" cy={by} rx="5" ry="2.5" fill="#581c87" />
              ))}
              <path d="M6,4 L24,4 L24,8 L14,8 L14,14 L18,14 L18,22 L10,22 L10,14 L14,14 L14,8 L6,8 Z" fill="#581c87" />
              <path d="M8,18 L22,18 L28,44 Q28,50 15,50 Q2,50 2,44 Z" fill="#a3e635" />
              <rect x="4" y="26" width="22" height="10" fill="#ecfdf5" />
              <text x="15" y="33.5" textAnchor="middle" fontSize="6" fontWeight="900" fill="#0f172a">
                CLEAN
              </text>
            </g>
          </g>

          {/* Right Cucumber Slices + Plum Floral Squeeze Tube */}
          <CucumberSlice x={224} y={96} r={10} sliceRef={setOrbitRef(5)} />
          <g transform="translate(212, 114) rotate(14)">
            <g ref={setOrbitRef(6)}>
              <polygon points="0,0 28,0 22,42 6,42" fill="#581c87" />
              <rect x="6" y="42" width="16" height="6" rx="1" fill="#84cc16" />
              <circle cx="14" cy="21" r="6" fill="#fef3c7" />
              <circle cx="10" cy="18" r="3" fill="#fef3c7" />
              <circle cx="18" cy="18" r="3" fill="#fef3c7" />
            </g>
          </g>
          <CucumberSlice x={226} y={176} r={14} sliceRef={setOrbitRef(7)} />

          {/* CENTER CHARACTER: Woman in Blue Spa Robe & Head Towel Applying Cucumber Slice */}
          <g transform="translate(130, 108)">
            {/* Blue Spa Robe Shoulders */}
            <path
              d="M-64,84 L-44,44 Q-20,38 0,48 Q22,38 44,44 L64,84 Z"
              fill="#60a5fa"
              stroke="#dbeafe"
              strokeWidth="1.5"
            />
            {/* Neck & Soft Shadow */}
            <rect x="-12" y="18" width="24" height="34" rx="10" fill="#fed7aa" />
            <path d="M-12,24 Q0,34 12,24 L12,32 Q0,40 -12,32 Z" fill="#fdba74" opacity="0.55" />

            {/* Back Blue Head Towel Wrap */}
            <ellipse cx="14" cy="-8" rx="34" ry="38" fill="#60a5fa" />

            {/* Calm Smiling Face */}
            <path
              d="M-24,-24 C-26,4 -16,24 0,24 C16,24 24,6 22,-22 Z"
              fill="#fef3c7"
            />
            {/* Right Cheek Blush & Subtle Freckles */}
            <circle cx="10" cy="-4" r="6" fill="#fda4af" opacity="0.55" />
            <circle cx="-13" cy="6" r="1" fill="#d97706" opacity="0.6" />
            <circle cx="-9" cy="8" r="1" fill="#d97706" opacity="0.6" />
            <circle cx="11" cy="7" r="1" fill="#d97706" opacity="0.6" />

            {/* Open Friendly Eye Left + Cucumber Slice on Right Eye */}
            <path d="M4,-11 Q9,-14 14,-11" fill="none" stroke="#451a03" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="9" cy="-4" r="2.2" fill="#0f172a" />
            <CucumberSlice x={-12} y={-5} r={7.2} />

            {/* Nose & Warm Smile */}
            <path d="M-3,-6 L-5,2 L0,3" fill="none" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M-7,10 Q0,16 7,10" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />

            {/* Wrapped Blue Spa Head Towel Front Folds */}
            <path
              d="M-28,-18 C-30,-48 -10,-62 12,-58 C34,-52 38,-22 24,-10 C12,-18 -4,-28 -28,-18 Z"
              fill="#60a5fa"
            />
            <path d="M-22,-28 Q2,-48 26,-36" fill="none" stroke="#dbeafe" strokeWidth="1.6" />
            <path d="M0,-38 Q16,-24 26,-16" fill="none" stroke="#2563eb" strokeWidth="1.6" />

            {/* Animated Arm & Hand Holding Fresh Green Cucumber Slice onto Cheek */}
            <g ref={cheekHandRef}>
              <path d="M36,56 L22,22" stroke="#fdba74" strokeWidth="10" strokeLinecap="round" />
              <CucumberSlice x={12} y={14} r={7.5} />
              <circle cx="20" cy="20" r="6" fill="#fed7aa" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};

const HoneyBee = ({ x, y, scale = 1, flip = false, outline, beeRef, wingRef }) => (
  <g transform={`translate(${x}, ${y}) scale(${flip ? -scale : scale}, ${scale})`}>
    <g ref={beeRef}>
      {/* Golden pollen sparkle trail dots */}
      <circle cx="-18" cy="4" r="2" fill="#fde047" opacity="0.85" />
      <circle cx="-25" cy="-2" r="1.4" fill="#fbbf24" opacity="0.6" />
      {/* Rapid Fluttering Translucent Wings */}
      <g ref={wingRef}>
        <ellipse
          cx="-4"
          cy="-12"
          rx="6"
          ry="11"
          transform="rotate(-24 -4 -12)"
          fill="#ffffff"
          fillOpacity={outline === '#e2e8f0' ? 0.5 : 0.85}
          stroke={outline}
          strokeWidth="1.6"
        />
        <ellipse
          cx="-10"
          cy="-9"
          rx="5"
          ry="9"
          transform="rotate(-48 -10 -9)"
          fill="#ffffff"
          fillOpacity={outline === '#e2e8f0' ? 0.38 : 0.75}
          stroke={outline}
          strokeWidth="1.5"
        />
      </g>
      {/* Legs */}
      <line x1="-2" y1="6" x2="-4" y2="14" stroke={outline} strokeWidth="1.6" strokeLinecap="round" />
      <line x1="3" y1="6" x2="2" y2="14" stroke={outline} strokeWidth="1.6" strokeLinecap="round" />
      <line x1="8" y1="5" x2="8" y2="12" stroke={outline} strokeWidth="1.6" strokeLinecap="round" />
      {/* Striped Yellow & Black Abdomen */}
      <ellipse cx="0" cy="2" rx="12" ry="8" transform="rotate(-12)" fill="#fbbf24" />
      <path d="M-8,-1 Q-5,5 -2,8" stroke="#0f172a" strokeWidth="2.8" fill="none" />
      <path d="M-2,-4 Q1,2 4,7" stroke="#0f172a" strokeWidth="2.8" fill="none" />
      <path d="M4,-5 Q7,0 9,4" stroke="#0f172a" strokeWidth="2.4" fill="none" />
      {/* Dark Head + Antennae */}
      <circle cx="11" cy="-2" r="4.5" fill="#0f172a" />
      <path
        d="M12,-6 Q15,-12 18,-11 M14,-5 Q18,-9 20,-7"
        fill="none"
        stroke={outline}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </g>
  </g>
);

/**
 * 6. ORGANIC PRODUCTS (Exact Reference Image Replica):
 *    "Liquid Honey Reveal Animation" — Glass honey jar with beige kraft-paper lid & black string bow,
 *    3 continuous orbiting honey bees with rapid wing flutter (hover-safe!), and grooved wooden
 *    honey dipper pouring realistic viscous golden honey into a shimmering puddle.
 */
const OrganicProductsScene = ({ isDark, isHovered = false }) => {
  const rootRef = useRef(null);
  const hoverLiftRef = useRef(null);
  const jarRef = useRef(null);
  const dipperRef = useRef(null);
  const honeyFlowHighlightRef = useRef(null);
  const honeyDropRef = useRef(null);
  const honeyRippleRef = useRef(null);
  const puddleRef = useRef(null);
  const beeRefs = useRef([]);
  const wingRefs = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Gentle zero-gravity jar tilt float
      gsap.to(jarRef.current, {
        y: -5,
        rotation: -2,
        transformOrigin: '50% 60%',
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Continuous curved orbit around jar for all 3 honey bees
      const beeLoops = [
        [
          { x: 14, y: -12, rotation: 8 },
          { x: 26, y: 2, rotation: -3 },
          { x: 10, y: 12, rotation: -9 },
          { x: -6, y: 2, rotation: 4 },
          { x: 0, y: 0, rotation: 0 },
        ],
        [
          { x: -16, y: -10, rotation: -8 },
          { x: -24, y: 6, rotation: 5 },
          { x: -8, y: 14, rotation: 9 },
          { x: 6, y: 2, rotation: -4 },
          { x: 0, y: 0, rotation: 0 },
        ],
        [
          { x: -12, y: -8, rotation: -6 },
          { x: 4, y: -16, rotation: 6 },
          { x: 14, y: -4, rotation: 8 },
          { x: 2, y: 6, rotation: -5 },
          { x: 0, y: 0, rotation: 0 },
        ],
      ];

      beeRefs.current.filter(Boolean).forEach((bee, idx) => {
        gsap.to(bee, {
          keyframes: beeLoops[idx % beeLoops.length],
          transformOrigin: '50% 50%',
          duration: 3.4 + idx * 0.55,
          repeat: -1,
          ease: 'sine.inOut',
        });
      });

      // Rapid insect wing flutter
      wingRefs.current.filter(Boolean).forEach((wing) => {
        gsap.to(wing, {
          scaleY: 0.38,
          rotation: -16,
          transformOrigin: '0% 100%',
          duration: 0.09,
          repeat: -1,
          yoyo: true,
          ease: 'power1.inOut',
        });
      });

      // Gentle dipper tilt in place while pouring
      gsap.to(dipperRef.current, {
        rotation: -6,
        y: 2,
        transformOrigin: '24% 50%',
        duration: 1.7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Continuous flowing highlight streaks gliding top-to-bottom down the viscous honey column
      if (honeyFlowHighlightRef.current) {
        gsap.to(honeyFlowHighlightRef.current, {
          strokeDashoffset: -44,
          duration: 1.0,
          repeat: -1,
          ease: 'none',
        });
      }

      // Continuous realistic viscous droplet detaching beside stream -> splashing into puddle
      gsap.set(honeyDropRef.current, { y: 0, scaleY: 0.75, scaleX: 0.9, opacity: 0.95 });
      gsap.set(honeyRippleRef.current, { scale: 0.45, opacity: 0, transformOrigin: '50% 50%' });

      const dropTl = gsap.timeline({ repeat: -1, repeatDelay: 0.35 });
      dropTl
        .to(honeyDropRef.current, { scaleY: 1.2, scaleX: 0.85, y: 4, duration: 0.35, ease: 'sine.in' })
        .to(honeyDropRef.current, { y: 31, scaleY: 1, scaleX: 1, duration: 0.52, ease: 'power2.in' })
        .to(honeyDropRef.current, { opacity: 0, scale: 0.4, duration: 0.12 })
        .to(puddleRef.current, { scaleX: 1.08, transformOrigin: '50% 50%', duration: 0.18, yoyo: true, repeat: 1 }, '<')
        .to(honeyRippleRef.current, { scale: 1.65, opacity: 0.9, duration: 0.5, ease: 'power2.out' }, '<')
        .to(honeyRippleRef.current, { opacity: 0, duration: 0.25 });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!hoverLiftRef.current) return;
    gsap.to(hoverLiftRef.current, {
      y: isHovered ? -8 : 0,
      scale: isHovered ? 1.04 : 1,
      transformOrigin: '50% 55%',
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [isHovered]);

  const outline = isDark ? '#e2e8f0' : '#0f172a';

  return (
    <svg ref={rootRef} viewBox="0 0 260 200" className="h-full w-full select-none overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="honeyAmberHalo" cx="50%" cy="55%" r="52%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity={isDark ? 0.34 : 0.25} />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="goldenHoneyFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="honeyPourStreamGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
      </defs>

      <circle cx="128" cy="108" r="84" fill="url(#honeyAmberHalo)" />

      <g ref={hoverLiftRef}>
        {/* Exact Glass Honey Jar with Kraft Lid & Black String Bow */}
        <g ref={jarRef} transform="translate(58, 56)">
          {/* Clear Glass Jar Body */}
          <path
            d="M16,22 Q8,28 6,42 L6,104 Q6,118 20,120 L76,120 Q90,118 90,104 L90,42 Q88,28 80,22 Z"
            fill={isDark ? 'rgba(255,255,255,0.12)' : 'rgba(241,245,249,0.72)'}
            stroke={outline}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Glowing Luminous Amber Honey Inside */}
          <path
            d="M11,48 L85,48 L85,103 Q85,113 75,115 L21,115 Q11,113 11,103 Z"
            fill="url(#goldenHoneyFill)"
          />
          <ellipse cx="48" cy="48" rx="37" ry="4" fill="#fef08a" opacity="0.8" />

          {/* Clean Curved White Glass Reflection Highlight */}
          <path
            d="M16,44 Q14,76 22,108 L29,108 Q22,76 23,44 Z"
            fill="#ffffff"
            opacity="0.72"
          />

          {/* Beige Kraft-Paper Cloth Lid + Scalloped Skirt */}
          <path
            d="M14,2 Q14,-4 22,-4 L74,-4 Q82,-4 82,2 L82,11 L92,24 Q84,29 76,24 Q68,29 60,24 Q52,29 44,24 Q36,29 28,24 Q20,29 12,24 Q6,28 2,24 L14,11 Z"
            fill="#dfb181"
            stroke="#b07c49"
            strokeWidth="1.2"
          />
          {/* Black String Cord + Right Loop Bow Tie */}
          <line x1="12" y1="12" x2="84" y2="12" stroke={outline} strokeWidth="2" />
          <g transform="translate(80, 12)">
            <ellipse cx="10" cy="-3" rx="8" ry="4" transform="rotate(-12 10 -3)" fill="none" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="-8" cy="-2" rx="7" ry="3.5" transform="rotate(14 -8 -2)" fill="none" stroke={outline} strokeWidth="1.8" />
            <line x1="0" y1="0" x2="-4" y2="11" stroke={outline} strokeWidth="1.8" strokeLinecap="round" />
            <line x1="0" y1="0" x2="7" y2="10" stroke={outline} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </g>

        {/* Viscous Golden Honey Pouring Stream & Shimmer Pool Connected Cleanly Under Dipper */}
        <g transform="translate(152, 134)">
          {/* Resting Golden Honey Puddle on Lower Glass Plane */}
          <ellipse ref={puddleRef} cx="2" cy="43" rx="26" ry="5" fill="#f59e0b" />
          <ellipse cx="2" cy="42" rx="18" ry="3" fill="#fde047" opacity="0.85" />

          {/* Expanding Golden Shimmer Ripple Ring on Droplet Impact */}
          <ellipse
            ref={honeyRippleRef}
            cx="15"
            cy="43"
            rx="12"
            ry="4"
            fill="none"
            stroke="#fde047"
            strokeWidth="1.8"
          />

          {/* Continuous Smooth Concave Hourglass Viscous Honey Stream */}
          <path
            className="honey-drip-3d"
            d="M-12,-4 C-8,12 -7,24 -16,42 L16,42 C7,24 8,12 12,-4 Z"
            fill="url(#honeyPourStreamGrad)"
          />
          {/* Continuously Flowing Top-to-Bottom Highlight Streaks inside Honey */}
          <path
            ref={honeyFlowHighlightRef}
            d="M-3,-2 C-2,12 -2,26 -4,40 M4,0 C4,14 4,26 5,40"
            fill="none"
            stroke="#fef9c3"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="10 12"
            opacity="0.88"
          />

          {/* Falling Tear Drop Beside the Honey Stream */}
          <path
            ref={honeyDropRef}
            d="M15,4 C12,10 11,14 15,17 C19,14 18,10 15,4 Z"
            fill="#fbbf24"
            stroke="#d97706"
            strokeWidth="0.9"
          />
        </g>

        {/* Grooved Wooden Honey Dipper Floating Beside Jar */}
        <g ref={dipperRef} transform="translate(134, 108)">
          {/* Long Wooden Handle */}
          <rect x="26" y="13" width="56" height="7" rx="3.5" fill="#dfa56b" stroke="#9a5c24" strokeWidth="1" />
          <circle cx="82" cy="16.5" r="4.8" fill="#dfa56b" stroke="#9a5c24" strokeWidth="0.9" />
          {/* Grooved Cylindrical Dipper Head Coated in Amber Honey */}
          <ellipse cx="18" cy="17" rx="16" ry="15" fill="#b4692b" stroke="#7c3e12" strokeWidth="1.1" />
          {[-9, -3, 3, 9].map((gx) => (
            <rect key={gx} x={18 + gx - 1.5} y="4" width="3" height="26" rx="1.5" fill="#7c3e12" />
          ))}
          {/* Glossy Dripping Honey Glaze Coat */}
          <path d="M2,18 Q18,32 34,18 Q30,32 18,34 Q6,32 2,18 Z" fill="#fbbf24" opacity="0.95" />
          <path d="M5,12 Q10,6 15,8" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.72" />
        </g>

        {/* 3 Cute Continuously Orbiting Striped Honey Bees */}
        <HoneyBee
          x={58}
          y={40}
          scale={0.95}
          outline={outline}
          beeRef={(el) => {
            beeRefs.current[0] = el;
          }}
          wingRef={(el) => {
            wingRefs.current[0] = el;
          }}
        />
        <HoneyBee
          x={206}
          y={62}
          scale={0.78}
          flip
          outline={outline}
          beeRef={(el) => {
            beeRefs.current[1] = el;
          }}
          wingRef={(el) => {
            wingRefs.current[1] = el;
          }}
        />
        <HoneyBee
          x={198}
          y={162}
          scale={0.68}
          flip
          outline={outline}
          beeRef={(el) => {
            beeRefs.current[2] = el;
          }}
          wingRef={(el) => {
            wingRefs.current[2] = el;
          }}
        />
      </g>
    </svg>
  );
};

/**
 * Item 1: Exact White Egg Carton filled with Brown Eggs + 3 Loose Foreground Eggs
 */
const EggCartonVisual = ({ isDark }) => {
  const stroke = isDark ? '#334155' : '#0f172a';
  const rows = [
    [76, 72],
    [104, 68],
    [132, 64],
    [160, 60],
    [146, 86],
    [174, 82],
    [200, 78],
    [164, 102],
    [192, 98],
    [216, 94],
  ];

  return (
    <svg viewBox="0 0 260 200" className="h-full w-full select-none" aria-hidden="true">
      <ellipse cx="144" cy="146" rx="88" ry="18" fill="#000000" opacity={isDark ? 0.35 : 0.14} />

      {/* Back & Side Molded White Carton Tray */}
      <path
        d="M44,86 L186,62 L236,96 L222,126 Q204,132 192,124 L172,132 Q156,138 144,128 L128,136 Q112,140 100,128 L56,108 Z"
        fill="#cbd5e1"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Crisp Brown Eggs nestled in Carton Cells */}
      {rows.map(([ex, ey], i) => (
        <g key={i} transform={`translate(${ex}, ${ey})`}>
          <ellipse cx="0" cy="0" rx="14" ry="18" fill="#c67d4f" stroke={stroke} strokeWidth="1.4" />
          <ellipse cx="-4" cy="-6" rx="4" ry="7" transform="rotate(-18 -4 -6)" fill="#e8b38e" opacity="0.55" />
        </g>
      ))}

      {/* Raised Molded White Carton Front Cups & Center Cones */}
      <path
        d="M40,86 L128,124 L238,94 L238,100 L128,132 L40,92 Z"
        fill="#f8fafc"
        stroke={stroke}
        strokeWidth="1.4"
      />
      {[
        [82, 86],
        [108, 98],
        [136, 110],
        [156, 78],
      ].map(([cx, cy], i) => (
        <polygon
          key={i}
          points={`${cx - 8},${cy + 14} ${cx - 4},${cy - 8} ${cx + 4},${cy - 8} ${cx + 8},${cy + 14}`}
          fill="#f1f5f9"
          stroke={stroke}
          strokeWidth="1.3"
        />
      ))}

      {/* 3 Foreground Loose Brown Eggs (Bottom-Left) */}
      <ellipse cx="54" cy="156" rx="34" ry="12" fill="#000000" opacity={isDark ? 0.35 : 0.14} />
      <ellipse cx="102" cy="166" rx="32" ry="10" fill="#000000" opacity={isDark ? 0.35 : 0.14} />

      <g transform="translate(38, 126) rotate(-14)">
        <ellipse cx="0" cy="0" rx="18" ry="23" fill="#c67d4f" stroke={stroke} strokeWidth="1.6" />
        <ellipse cx="-5" cy="-8" rx="4.5" ry="8" fill="#e8b38e" opacity="0.6" />
      </g>
      <g transform="translate(72, 122) rotate(12)">
        <ellipse cx="0" cy="0" rx="18" ry="23" fill="#c67d4f" stroke={stroke} strokeWidth="1.6" />
        <ellipse cx="-5" cy="-8" rx="4.5" ry="8" fill="#e8b38e" opacity="0.6" />
      </g>
      <g transform="translate(96, 142) rotate(78)">
        <ellipse cx="0" cy="0" rx="17" ry="24" fill="#c67d4f" stroke={stroke} strokeWidth="1.6" />
        <ellipse cx="-5" cy="-8" rx="4.5" ry="8" fill="#e8b38e" opacity="0.6" />
      </g>
    </svg>
  );
};

/**
 * Item 2: Exact Golden Roasted Whole Chicken Garnished with Herbs on White Ceramic Plate + Steam
 */
const RoastChickenVisual = ({ isDark, steamRefs }) => {
  const stroke = isDark ? '#0f172a' : '#0f172a';

  return (
    <svg viewBox="0 0 260 200" className="h-full w-full select-none" aria-hidden="true">
      {/* Subtle Rising Savory Steam Wisps */}
      {[
        [102, 54],
        [130, 44],
        [158, 56],
      ].map(([sx, sy], i) => (
        <path
          key={i}
          ref={(el) => {
            if (steamRefs?.current) steamRefs.current[i] = el;
          }}
          d={`M${sx},${sy} Q${sx - 8},${sy - 14} ${sx + 4},${sy - 26} Q${sx + 10},${sy - 36} ${sx - 2},${sy - 44}`}
          fill="none"
          stroke={isDark ? '#fde68a' : '#94a3b8'}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.55"
        />
      ))}

      {/* Oval White Ceramic Serving Platter */}
      <ellipse cx="130" cy="148" rx="94" ry="26" fill="#000000" opacity={isDark ? 0.38 : 0.16} />
      <ellipse cx="130" cy="140" rx="92" ry="24" fill="#ffffff" stroke={stroke} strokeWidth="2.4" />
      <ellipse cx="130" cy="138" rx="74" ry="17" fill="#0f172a" />

      {/* Plump Golden-Brown Roasted Whole Chicken */}
      {/* Far Drumstick + White Bone Tip */}
      <g transform="translate(174, 72) rotate(32)">
        <rect x="-4" y="-16" width="8" height="22" rx="3" fill="#ffffff" stroke={stroke} strokeWidth="2" />
        <circle cx="-4" cy="-16" r="4" fill="#ffffff" stroke={stroke} strokeWidth="1.6" />
        <circle cx="4" cy="-16" r="4" fill="#ffffff" stroke={stroke} strokeWidth="1.6" />
        <ellipse cx="0" cy="14" rx="14" ry="20" fill="#b45309" stroke={stroke} strokeWidth="2.2" />
      </g>

      {/* Main Roasted Chicken Body */}
      <path
        d="M58,128 C52,92 84,66 132,68 C178,70 202,94 196,126 C188,144 152,148 124,148 C90,148 64,142 58,128 Z"
        fill="#d97706"
        stroke={stroke}
        strokeWidth="2.6"
      />
      <path
        d="M72,96 C92,76 132,74 160,84"
        fill="none"
        stroke="#fef3c7"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Near Folded Wing */}
      <path
        d="M86,118 C92,98 112,92 118,108 C126,118 144,126 142,138 C128,146 92,138 86,118 Z"
        fill="#ea580c"
        stroke={stroke}
        strokeWidth="2.4"
      />

      {/* Near Golden Drumstick + White Chef Bone End */}
      <g transform="translate(194, 86) rotate(42)">
        <rect x="-4.5" y="-18" width="9" height="24" rx="3.5" fill="#ffffff" stroke={stroke} strokeWidth="2" />
        <circle cx="-4" cy="-18" r="4.5" fill="#ffffff" stroke={stroke} strokeWidth="1.6" />
        <circle cx="4" cy="-18" r="4.5" fill="#ffffff" stroke={stroke} strokeWidth="1.6" />
      </g>
      <path
        d="M142,118 C144,94 172,88 186,104 C194,116 184,140 154,142 C144,142 140,130 142,118 Z"
        fill="#c2410c"
        stroke={stroke}
        strokeWidth="2.4"
      />

      {/* Herb & Rosemary Sprinkles on Crispy Roasted Skin */}
      {[
        [98, 92],
        [118, 86],
        [142, 92],
        [162, 108],
        [110, 122],
      ].map(([hx, hy], idx) => (
        <g key={idx} transform={`translate(${hx}, ${hy})`}>
          <line x1="-3" y1="2" x2="3" y2="-2" stroke="#451a03" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="0" y1="3" x2="1" y2="-3" stroke="#14532d" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
};

/**
 * Item 3: Exact Lime-Green Shopping Basket Overflowing with Fresh Meat Cuts, Sausages & Bacon
 */
const MeatBasketVisual = ({ isDark }) => (
  <svg viewBox="0 0 260 200" className="h-full w-full select-none" aria-hidden="true">
    <ellipse cx="130" cy="176" rx="88" ry="10" fill="#000000" opacity={isDark ? 0.38 : 0.16} />

    {/* Overflowing Fresh Cuts Inside Basket */}
    {/* Packaged Bacon Tray */}
    <g transform="translate(76, 26) rotate(-9)">
      <rect x="0" y="0" width="56" height="38" rx="4" fill="#facc15" stroke="#ca8a04" strokeWidth="1.4" />
      <rect x="5" y="4" width="46" height="14" rx="2" fill="#dc2626" />
      <text x="20" y="13" fontSize="6.5" fontWeight="900" fill="#ffffff">Bacon</text>
      <rect x="5" y="20" width="46" height="13" rx="2" fill="#fecaca" />
      <line x1="7" y1="25" x2="49" y2="25" stroke="#dc2626" strokeWidth="2.5" />
    </g>

    {/* Salami & Marbled Steak Pack Left */}
    <ellipse cx="64" cy="76" rx="18" ry="12" transform="rotate(-14 64 76)" fill="#e11d48" />
    <circle cx="58" cy="74" r="2" fill="#fecdd3" />
    <circle cx="66" cy="72" r="2" fill="#fecdd3" />
    <circle cx="62" cy="80" r="2" fill="#fecdd3" />

    <path d="M74,64 Q98,46 126,64 Q134,88 106,96 L72,92 Z" fill="#f43f5e" stroke="#be123c" strokeWidth="1.2" />
    <rect x="86" y="70" width="22" height="12" rx="2" fill="#ffffff" stroke="#0284c7" strokeWidth="1.2" />

    {/* Pair of Sausages & Netted Roast */}
    <path d="M126,92 Q144,68 156,42 Q166,46 160,92 Z" fill="#ea580c" stroke="#c2410c" strokeWidth="1.2" />
    <path d="M142,92 Q156,66 164,44 Q174,52 168,92 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="1.2" />
    <circle cx="192" cy="74" r="20" fill="#9a3412" />
    <line x1="176" y1="64" x2="208" y2="84" stroke="#fed7aa" strokeWidth="1.4" />
    <line x1="206" y1="62" x2="176" y2="86" stroke="#fed7aa" strokeWidth="1.4" />

    {/* Bright Lime-Green Slatted Shopping Basket */}
    <polygon points="48,96 212,96 196,166 64,166" fill="#84cc16" stroke="#65a30d" strokeWidth="1.6" />
    {/* Basket Vertical Slots */}
    {[66, 84, 102, 120, 138, 156, 174, 188].map((sx) => (
      <rect key={sx} x={sx} y="106" width="8" height="46" rx="4" fill="#451a03" opacity="0.55" />
    ))}
    {/* Top Rim of Lime-Green Basket */}
    <rect x="42" y="84" width="176" height="14" rx="4" fill="#a3e635" stroke="#65a30d" strokeWidth="1.4" />

    {/* Black Angled Basket Handle */}
    <g transform="translate(124, 88) rotate(26)">
      <rect x="0" y="0" width="94" height="14" rx="6" fill="#334155" stroke="#0f172a" strokeWidth="1.4" />
      <circle cx="9" cy="7" r="2.2" fill="#94a3b8" />
    </g>

    {/* Foreground Marbled Bacon Block Left */}
    <g transform="translate(28, 122)">
      <path d="M10,12 Q44,2 82,12 L82,42 Q44,50 10,42 Z" fill="#fda4af" stroke="#e11d48" strokeWidth="1.2" />
      <path d="M10,12 Q44,2 82,12 Q44,20 10,12 Z" fill="#e11d48" />
      <path d="M14,24 Q44,16 78,24" fill="none" stroke="#ffffff" strokeWidth="4" />
      <path d="M14,34 Q44,28 78,34" fill="none" stroke="#ffffff" strokeWidth="3.5" />
    </g>

    {/* Foreground Bone-In Ham Leg Cross-Section Right */}
    <g transform="translate(134, 126)">
      <ellipse cx="44" cy="24" rx="26" ry="20" fill="#b91c1c" />
      <ellipse cx="22" cy="24" rx="22" ry="22" fill="#f43f5e" stroke="#ffffff" strokeWidth="2.5" />
      <circle cx="22" cy="24" r="5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
      <path d="M68,26 L86,34 A5,5 0 1,1 80,44 L66,34 Z" fill="#e7e5e4" />
    </g>
  </svg>
);

/**
 * 7. POULTRY (1-by-1 3D Carousel Swap):
 *    Glides seamlessly 1-by-1 between:
 *      1) Egg Carton with Brown Eggs
 *      2) Golden Roasted Whole Chicken on Platter with Steam
 *      3) Lime-Green Basket of Fresh Meat Cuts, Sausages & Bacon
 */
const PoultryScene = ({ isDark, isHovered = false }) => {
  const rootRef = useRef(null);
  const hoverLiftRef = useRef(null);
  const itemRefs = useRef([]);
  const steamRefs = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = itemRefs.current.filter(Boolean);
      if (items.length === 0) return;

      // Savory rising steam wisps on Roast Chicken slide
      steamRefs.current.filter(Boolean).forEach((wisp, idx) => {
        gsap.to(wisp, {
          y: -10,
          opacity: 0.15,
          duration: 1.4 + idx * 0.25,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      gsap.set(items, {
        x: 85,
        opacity: 0,
        scale: 0.85,
        rotationY: 25,
        transformPerspective: 950,
      });

      const tl = gsap.timeline({ repeat: -1 });
      items.forEach((item) => {
        tl.fromTo(
          item,
          { x: 85, opacity: 0, scale: 0.85, rotationY: 25 },
          { x: 0, opacity: 1, scale: 1, rotationY: 0, duration: 0.65, ease: 'back.out(1.4)' }
        ).to(
          item,
          { x: -85, opacity: 0, scale: 0.85, rotationY: -25, duration: 0.55, ease: 'power2.in' },
          '+=1.65'
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!hoverLiftRef.current) return;
    gsap.to(hoverLiftRef.current, {
      y: isHovered ? -7 : 0,
      scale: isHovered ? 1.045 : 1,
      transformOrigin: '50% 55%',
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [isHovered]);

  return (
    <div
      ref={rootRef}
      style={{ perspective: '950px', transformStyle: 'preserve-3d' }}
      className="relative flex h-full w-full items-center justify-center"
    >
      <div
        ref={hoverLiftRef}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative h-full w-full"
      >
        <div
          ref={(el) => (itemRefs.current[0] = el)}
          className="poultry-item-3d absolute inset-0 flex items-center justify-center"
        >
          <EggCartonVisual isDark={isDark} />
        </div>
        <div
          ref={(el) => (itemRefs.current[1] = el)}
          className="poultry-item-3d absolute inset-0 flex items-center justify-center"
        >
          <RoastChickenVisual isDark={isDark} steamRefs={steamRefs} />
        </div>
        <div
          ref={(el) => (itemRefs.current[2] = el)}
          className="poultry-item-3d absolute inset-0 flex items-center justify-center"
        >
          <MeatBasketVisual isDark={isDark} />
        </div>
      </div>
    </div>
  );
};

/**
 * 8. VEGETABLES (Farm-to-Road 3-Stage Animation combining all 3 Reference Images):
 *    1) Individual fresh veggies (cucumber, broccoli, carrot bunch, peppers, garlic, eggplant, tomato)
 *       drop 1-by-1 into the open brown cardboard delivery box
 *    2) Box flaps fold & seal with emerald eco-tape and glide off
 *    3) Vintage Teal Pickup Truck with wooden slat rails piled high with vegetables drives across a mini road
 */
const VegetablesScene = ({ isDark, isHovered = false }) => {
  const rootRef = useRef(null);
  const hoverLiftRef = useRef(null);
  const boxGroupRef = useRef(null);
  const boxCardboardRef = useRef(null);
  const leftFlapRef = useRef(null);
  const rightFlapRef = useRef(null);
  const ecoTapeRef = useRef(null);
  const dropItemRefs = useRef([]);
  const truckGroupRef = useRef(null);
  const roadRef = useRef(null);
  const frontWheelRef = useRef(null);
  const rearWheelRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const drops = dropItemRefs.current.filter(Boolean);
      const wheels = [frontWheelRef.current, rearWheelRef.current].filter(Boolean);

      // Continuous vintage white-wall wheel spin while truck drives
      if (wheels.length > 0) {
        gsap.to(wheels, {
          rotation: 360,
          duration: 0.9,
          repeat: -1,
          ease: 'none',
          transformOrigin: '50% 50%',
        });
      }

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.45 });

      // Reset initial states at start of each loop
      tl.set(boxGroupRef.current, { x: 0, opacity: 1, scale: 1 })
        .set(boxCardboardRef.current, { scale: 1, transformOrigin: '50% 65%' })
        .set(leftFlapRef.current, { rotation: 0, transformOrigin: '100% 0%' })
        .set(rightFlapRef.current, { rotation: 0, transformOrigin: '0% 0%' })
        .set(ecoTapeRef.current, { scaleX: 0, opacity: 0, transformOrigin: '0% 50%' })
        .set(truckGroupRef.current, { x: -150, opacity: 0 })
        .set(roadRef.current, { opacity: 0 })
        .set(drops, { y: -62, opacity: 0 })

        // STEP 1: Veggies drop 1-by-1 cleanly into open cardboard box
        .to(drops, {
          y: 0,
          opacity: 1,
          duration: 0.48,
          stagger: 0.14,
          ease: 'bounce.out',
        })

        // STEP 2: Box flaps fold & emerald eco-tape seals + gentle bounce -> slide left
        .to(leftFlapRef.current, { rotation: -38, duration: 0.35, ease: 'power2.inOut' }, '+=0.2')
        .to(rightFlapRef.current, { rotation: 38, duration: 0.35, ease: 'power2.inOut' }, '<')
        .to(ecoTapeRef.current, { scaleX: 1, opacity: 1, duration: 0.28, ease: 'power2.out' })
        .to(boxCardboardRef.current, { scale: 0.92, duration: 0.18, yoyo: true, repeat: 1 })
        .to(boxGroupRef.current, { x: -115, opacity: 0, duration: 0.48, ease: 'power2.in' }, '+=0.3')

        // STEP 3: Vintage Teal Harvest Truck enters along asphalt road -> showcases -> drives off right
        .to(roadRef.current, { opacity: 1, duration: 0.35 }, '<0.1')
        .to(truckGroupRef.current, { x: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, '<0.08')
        .to({}, { duration: 1.45 })
        .to(truckGroupRef.current, { x: 145, opacity: 0, duration: 0.72, ease: 'power2.in' })
        .to(roadRef.current, { opacity: 0, duration: 0.35 }, '-=0.25');
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!hoverLiftRef.current) return;
    gsap.to(hoverLiftRef.current, {
      y: isHovered ? -7 : 0,
      scale: isHovered ? 1.045 : 1,
      transformOrigin: '50% 55%',
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [isHovered]);

  const setDropRef = (idx) => (el) => {
    dropItemRefs.current[idx] = el;
  };

  return (
    <svg ref={rootRef} viewBox="0 0 260 200" className="h-full w-full select-none overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="vegRoadGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1e293b" stopOpacity="0" />
          <stop offset="15%" stopColor="#1e293b" stopOpacity="0.92" />
          <stop offset="85%" stopColor="#1e293b" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#1e293b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="tealTruckGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="55%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#115e59" />
        </linearGradient>
      </defs>

      <g ref={hoverLiftRef}>
        {/* ================= STAGE 1 & 2: DROP-IN VEGGIES & PACKING CARDBOARD BOX ================= */}
        <g ref={boxGroupRef} className="veg-box-group">
          <g ref={boxCardboardRef} className="veg-cardboard-box">
            {/* Ground Contact Shadow */}
            <ellipse cx="130" cy="176" rx="76" ry="12" fill="#000000" opacity={isDark ? 0.36 : 0.16} />

            {/* Box Interior Back Walls & Rear Flaps */}
            <polygon points="56,104 130,84 204,104 130,126" fill="#7c5230" />
            <polygon points="56,104 130,84 114,68 42,88" fill="#c79566" />
            <polygon points="130,84 204,104 218,88 144,68" fill="#ba8556" />

            {/* 7 Drop-In Fresh Vegetables (Outer GSAP ref separated from inner translate!) */}
            {/* 0: Broccoli Florets Back-Left */}
            <g ref={setDropRef(0)} className="veg-drop-item">
              <g transform="translate(84, 88)">
                <rect x="-4" y="8" width="8" height="16" rx="3" fill="#84cc16" />
                <circle cx="-10" cy="0" r="10" fill="#15803d" />
                <circle cx="0" cy="-7" r="11" fill="#16a34a" />
                <circle cx="10" cy="1" r="10" fill="#22c55e" />
              </g>
            </g>

            {/* 1: Glossy Red Apple Back-Center */}
            <g ref={setDropRef(1)} className="veg-drop-item">
              <g transform="translate(118, 76)">
                <path d="M0,-12 Q3,-20 7,-22" stroke="#78350f" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                <circle cx="0" cy="4" r="18" fill="#dc2626" />
                <ellipse cx="-6" cy="-2" rx="5" ry="7" fill="#fca5a5" opacity="0.45" />
              </g>
            </g>

            {/* 2: Green Bell Pepper */}
            <g ref={setDropRef(2)} className="veg-drop-item">
              <g transform="translate(148, 82)">
                <path d="M0,-14 Q4,-22 10,-20" stroke="#4d7c0f" strokeWidth="3.2" fill="none" strokeLinecap="round" />
                <ellipse cx="-7" cy="2" rx="10" ry="16" fill="#15803d" />
                <ellipse cx="7" cy="2" rx="10" ry="16" fill="#16a34a" />
                <ellipse cx="0" cy="4" rx="9" ry="17" fill="#22c55e" />
              </g>
            </g>

            {/* 3: Tied Carrot Bunch with Leafy Tops */}
            <g ref={setDropRef(3)} className="veg-drop-item">
              <g transform="translate(176, 86) rotate(24)">
                <path d="M-4,-12 L-10,-28 M0,-12 L0,-30 M4,-12 L10,-28" stroke="#65a30d" strokeWidth="3.2" strokeLinecap="round" />
                <ellipse cx="0" cy="-12" rx="8" ry="3" fill="#9333ea" />
                <polygon points="-9,-10 9,-10 0,34" fill="#f97316" />
              </g>
            </g>

            {/* 4: Golden-Orange Bell Pepper */}
            <g ref={setDropRef(4)} className="veg-drop-item">
              <g transform="translate(96, 102) rotate(-8)">
                <path d="M0,-14 Q-4,-22 4,-22" stroke="#4d7c0f" strokeWidth="3" fill="none" strokeLinecap="round" />
                <ellipse cx="-7" cy="2" rx="10" ry="15" fill="#ea580c" />
                <ellipse cx="7" cy="2" rx="10" ry="15" fill="#f59e0b" />
                <ellipse cx="0" cy="4" rx="9" ry="16" fill="#fb923c" />
              </g>
            </g>

            {/* 5: Purple Eggplant + White Garlic Bulb Front */}
            <g ref={setDropRef(5)} className="veg-drop-item">
              <g transform="translate(164, 102)">
                <ellipse cx="0" cy="0" rx="15" ry="13" fill="#7e22ce" stroke="#581c87" strokeWidth="1" />
                <path d="M-6,-10 L0,-6 L6,-10 L2,-15 L-2,-15 Z" fill="#16a34a" />
                <circle cx="-82" cy="8" r="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
              </g>
            </g>

            {/* 6: Big Glossy Red Tomato Front Center */}
            <g ref={setDropRef(6)} className="veg-drop-item">
              <g transform="translate(132, 104)">
                <ellipse cx="0" cy="2" rx="22" ry="19" fill="#dc2626" />
                <ellipse cx="-8" cy="-4" rx="6" ry="5" fill="#fca5a5" opacity="0.55" />
                <path d="M-12,-10 L0,-4 L12,-10 L4,-18 L0,-24 L-4,-18 Z" fill="#15803d" />
              </g>
            </g>

            {/* Cardboard Box Front Isometric Walls */}
            <polygon points="56,104 130,126 130,176 56,154" fill="#b47e50" stroke="#855630" strokeWidth="1.2" />
            <polygon points="130,126 204,104 204,154 130,176" fill="#9a683e" stroke="#855630" strokeWidth="1.2" />

            {/* Animated Front Folding Flaps */}
            <polygon
              ref={leftFlapRef}
              points="56,104 130,126 112,148 36,124"
              fill="#d6a273"
              stroke="#855630"
              strokeWidth="1.2"
            />
            <polygon
              ref={rightFlapRef}
              points="130,126 204,104 224,124 148,148"
              fill="#c58f5f"
              stroke="#855630"
              strokeWidth="1.2"
            />

            {/* Emerald Eco-Seal Tape Strip (Appears as flaps close) */}
            <rect
              ref={ecoTapeRef}
              x="92"
              y="108"
              width="76"
              height="9"
              rx="3"
              fill="#10b981"
              stroke="#047857"
              strokeWidth="1"
            />
          </g>
        </g>

        {/* ================= STAGE 3: VINTAGE TEAL HARVEST PICKUP TRUCK ON ROAD ================= */}
        {/* Asphalt Road Strip with Dashed Center Markings */}
        <g ref={roadRef}>
          <rect x="8" y="156" width="244" height="22" rx="4" fill="url(#vegRoadGrad)" />
          <line
            x1="28"
            y1="167"
            x2="232"
            y2="167"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeDasharray="12 10"
            opacity="0.8"
          />
        </g>

        <g ref={truckGroupRef} className="veg-delivery-truck">
          <g transform="translate(232, 34) scale(-1, 1)">
          {/* Harvest Load Piled Sky High Inside Truck Bed */}
          <g transform="translate(88, 14)">
            {/* Leafy Greens, Carrots, Corn & Cabbage Mound */}
            <path d="M-28,44 Q-42,18 -20,24 Q-16,4 0,24 Q14,0 26,22 Q44,6 54,28 Q68,14 66,44 Z" fill="#16a34a" />
            {/* Corn & Carrots */}
            <ellipse cx="4" cy="14" rx="6" ry="18" transform="rotate(-12 4 14)" fill="#facc15" stroke="#ca8a04" strokeWidth="1" />
            <polygon points="-14,16 -4,14 -8,40" fill="#f97316" />
            <polygon points="18,12 28,12 22,38" fill="#ea580c" />
            <polygon points="38,14 48,16 38,40" fill="#f97316" />
            {/* Crisp Green Cabbage & Broccoli */}
            <circle cx="28" cy="24" r="14" fill="#84cc16" stroke="#4d7c0f" strokeWidth="1.2" />
            <circle cx="52" cy="24" r="13" fill="#15803d" />
            <circle cx="62" cy="30" r="11" fill="#22c55e" />
            {/* Squash, Tomato & Yellow Onion */}
            <circle cx="-12" cy="34" r="10" fill="#fb923c" />
            <circle cx="14" cy="38" r="10" fill="#ef4444" />
            <circle cx="32" cy="40" r="11" fill="#fde047" />
          </g>

          {/* Rear Wooden Slat Side Rails */}
          <g transform="translate(104, 48)">
            <rect x="0" y="0" width="6" height="44" fill="#78350f" stroke="#0f172a" strokeWidth="1" />
            <rect x="34" y="0" width="6" height="44" fill="#78350f" stroke="#0f172a" strokeWidth="1" />
            <rect x="68" y="0" width="6" height="44" fill="#78350f" stroke="#0f172a" strokeWidth="1" />
            {[4, 14, 24, 34].map((ry) => (
              <rect
                key={ry}
                x="-2"
                y={ry}
                width="78"
                height="6"
                rx="1.5"
                fill="#94a3b8"
                stroke="#1e293b"
                strokeWidth="1"
              />
            ))}
          </g>

          {/* Iconic Vintage Teal Cab, Hood & Rear Fender Body */}
          {/* Rear Bed Base & Wheel Arch */}
          <path d="M104,88 L178,84 L178,108 L104,114 Z" fill="#0f766e" stroke="#0f172a" strokeWidth="1.8" />
          <path d="M126,112 A20,20 0 0,1 164,108 L168,112 Z" fill="#14b8a6" stroke="#0f172a" strokeWidth="1.6" />

          {/* Cab Roof, Split Windshield & Door */}
          <path
            d="M48,54 Q52,36 74,36 L104,36 Q114,36 114,50 L114,112 L52,114 Z"
            fill="url(#tealTruckGrad)"
            stroke="#0f172a"
            strokeWidth="1.8"
          />
          <path d="M56,48 Q62,40 88,40 L88,60 L54,60 Z" fill="#e0f2fe" stroke="#0f172a" strokeWidth="1.4" />
          <line x1="72" y1="40" x2="70" y2="60" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="92" y="42" width="16" height="20" rx="3" fill="#bae6fd" stroke="#0f172a" strokeWidth="1.4" />
          {/* Chrome Side Mirror */}
          <rect x="94" y="54" width="6" height="8" rx="1.5" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />

          {/* Rounded Vintage Front Hood & Slatted Chrome Grille */}
          <path
            d="M12,86 Q16,60 54,60 L92,66 L94,112 L12,112 Z"
            fill="url(#tealTruckGrad)"
            stroke="#0f172a"
            strokeWidth="1.8"
          />
          {/* Front Fender Over Wheel */}
          <path d="M54,96 Q74,78 96,94 L98,114 L52,116 Z" fill="#2dd4bf" stroke="#0f172a" strokeWidth="1.6" />

          {/* Chrome Grille + Glowing Warm Headlights */}
          <rect x="20" y="84" width="26" height="22" rx="4" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.4" />
          {[89, 94, 99, 104].map((gy) => (
            <line key={gy} x1="22" y1={gy} x2="44" y2={gy} stroke="#334155" strokeWidth="1.6" />
          ))}
          <circle cx="15" cy="90" r="4.5" fill="#fef08a" stroke="#0f172a" strokeWidth="1.3" />
          <circle cx="49" cy="92" r="5" fill="#fef08a" stroke="#0f172a" strokeWidth="1.3" />
          {/* Soft Headlight Beam Glow */}
          <polygon points="8,88 -14,78 -14,104 8,96" fill="#fef08a" opacity="0.32" />
          {/* Chrome Front Bumper */}
          <rect x="8" y="108" width="46" height="6" rx="3" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.3" />

          {/* Spinning Vintage White-Wall Tires */}
          {[
            { cx: 76, cy: 118, r: 17, ref: frontWheelRef },
            { cx: 145, cy: 112, r: 16, ref: rearWheelRef },
          ].map((w, idx) => (
            <g key={idx} transform={`translate(${w.cx}, ${w.cy})`}>
              <g ref={w.ref}>
                <circle r={w.r} fill="#0f172a" />
                <circle r={w.r * 0.72} fill="#f8fafc" />
                <circle r={w.r * 0.5} fill="#dc2626" stroke="#0f172a" strokeWidth="1" />
                <circle r={w.r * 0.2} fill="#e2e8f0" />
                <line x1={-w.r * 0.65} y1="0" x2={w.r * 0.65} y2="0" stroke="#94a3b8" strokeWidth="1.4" opacity="0.55" />
                <line x1="0" y1={-w.r * 0.65} x2="0" y2={w.r * 0.65} stroke="#94a3b8" strokeWidth="1.4" opacity="0.55" />
              </g>
            </g>
          ))}
          </g>
        </g>
      </g>
    </svg>
  );
};

/**
 * 9. FRUITS (Exact Reference Image + Mid-Air Chef's Knife Slicing Animation):
 *    Beat 1: Vibrant Orange sliced mid-air into juicy citrus halves + splash droplets
 *    Beat 2: Red Watermelon Wedge sliced mid-air into ruby halves + juice burst
 *    Beat 3: Green Pear & Yellow Bananas sliced cleanly by the diagonal Chef's Knife
 *    Beat 4: Cherries & Blueberries bounce in with all 6 exact reference fruits in 3D zero-gravity
 */
const FruitsScene = ({ isDark, isHovered = false }) => {
  const rootRef = useRef(null);
  const hoverLiftRef = useRef(null);
  const chefKnifeRef = useRef(null);
  const slashTrailRef = useRef(null);
  const juiceDropsRef = useRef([]);

  // Beat 1: Orange Slice
  const orangeGroupRef = useRef(null);
  const orangeLeftRef = useRef(null);
  const orangeRightRef = useRef(null);

  // Beat 2: Watermelon Slice
  const melonGroupRef = useRef(null);
  const melonLeftRef = useRef(null);
  const melonRightRef = useRef(null);

  // Beat 3: Pear & Bananas Slice
  const pearGroupRef = useRef(null);
  const pearLeftRef = useRef(null);
  const pearRightRef = useRef(null);

  // Beat 4: Full Exact Reference Collage
  const collageGroupRef = useRef(null);
  const collageCherriesRef = useRef(null);
  const collageBerriesRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const drops = juiceDropsRef.current.filter(Boolean);
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.65 });

      const runSliceBeat = (groupEl, leftEl, rightEl) => {
        tl.set(leftEl, { x: 0, y: 0, rotation: 0 })
          .set(rightEl, { x: 0, y: 0, rotation: 0 })
          .set(drops, { x: 0, y: 0, scale: 0.3, opacity: 0 })
          .fromTo(
            groupEl,
            { y: 38, opacity: 0, scale: 0.8 },
            { y: 0, opacity: 1, scale: 1, duration: 0.38, ease: 'back.out(1.6)' }
          )
          .fromTo(
            chefKnifeRef.current,
            { x: -110, y: -62, rotation: -32, opacity: 0 },
            { x: 115, y: 65, rotation: 16, opacity: 1, duration: 0.28, ease: 'power4.inOut' }
          )
          .fromTo(
            slashTrailRef.current,
            { opacity: 0.9, scaleX: 0.2 },
            { opacity: 0, scaleX: 1.25, duration: 0.28, ease: 'power2.out' },
            '<0.05'
          )
          .to(leftEl, { x: -17, y: -7, rotation: -16, duration: 0.36, ease: 'power2.out' }, '<-0.12')
          .to(rightEl, { x: 17, y: 7, rotation: 16, duration: 0.36, ease: 'power2.out' }, '<')
          .to(
            drops,
            {
              x: (i) => (i % 2 === 0 ? -24 - i * 5 : 22 + i * 4),
              y: (i) => -18 + i * 7,
              scale: 1.1,
              opacity: 0.95,
              duration: 0.32,
              stagger: 0.03,
              ease: 'power2.out',
            },
            '<'
          )
          .to(drops, { opacity: 0, duration: 0.2 }, '+=0.15')
          .set(chefKnifeRef.current, { opacity: 0 })
          .to(groupEl, { y: -24, opacity: 0, scale: 0.85, duration: 0.32, ease: 'power2.in' }, '+=0.25');
      };

      // Reset everything cleanly
      tl.set(
        [
          orangeGroupRef.current,
          melonGroupRef.current,
          pearGroupRef.current,
          collageGroupRef.current,
          chefKnifeRef.current,
          slashTrailRef.current,
        ],
        { opacity: 0 }
      );

      // Sequential 1-by-1 Slicing beats
      runSliceBeat(orangeGroupRef.current, orangeLeftRef.current, orangeRightRef.current);
      runSliceBeat(melonGroupRef.current, melonLeftRef.current, melonRightRef.current);
      runSliceBeat(pearGroupRef.current, pearLeftRef.current, pearRightRef.current);

      // Final Beat 4: All 6 Reference Fruits with Cherries & Blueberries Bouncing In!
      tl.fromTo(
        collageGroupRef.current,
        { y: 24, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.4)' }
      )
        .fromTo(
          collageCherriesRef.current,
          { y: -32, opacity: 0, scale: 0.6 },
          { y: 0, opacity: 1, scale: 1, duration: 0.48, ease: 'bounce.out' },
          '<0.16'
        )
        .fromTo(
          collageBerriesRef.current,
          { y: -28, opacity: 0, scale: 0.6 },
          { y: 0, opacity: 1, scale: 1, duration: 0.48, ease: 'bounce.out' },
          '<0.08'
        )
        .to(collageGroupRef.current, { y: -5, duration: 1.0, yoyo: true, repeat: 1, ease: 'sine.inOut' })
        .to(collageGroupRef.current, { opacity: 0, scale: 0.92, duration: 0.38, ease: 'power2.in' });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!hoverLiftRef.current) return;
    gsap.to(hoverLiftRef.current, {
      y: isHovered ? -7 : 0,
      scale: isHovered ? 1.045 : 1,
      transformOrigin: '50% 55%',
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [isHovered]);

  const outline = isDark ? '#0f172a' : '#18181b';

  return (
    <svg ref={rootRef} viewBox="0 0 260 200" className="h-full w-full select-none overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="fruitJuiceHalo" cx="50%" cy="55%" r="52%">
          <stop offset="0%" stopColor="#fb923c" stopOpacity={isDark ? 0.28 : 0.22} />
          <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="knifeBladeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
      </defs>

      <circle cx="130" cy="108" r="82" fill="url(#fruitJuiceHalo)" />

      <g ref={hoverLiftRef}>
        {/* ================= BEAT 1: ORANGE SLICED MID-AIR ================= */}
        <g ref={orangeGroupRef}>
          <g transform="translate(130, 102)">
            {/* Left Sliced Half */}
            <g ref={orangeLeftRef}>
              <path d="M2,-34 A34,34 0 0,0 2,34 Z" fill="#f97316" stroke={outline} strokeWidth="2.4" />
              <path d="M2,-28 A28,28 0 0,0 2,28 Z" fill="#fed7aa" />
              <path d="M2,-24 A24,24 0 0,0 2,24 Z" fill="#fb923c" />
              <line x1="2" y1="0" x2="-18" y2="-14" stroke="#fef3c7" strokeWidth="1.6" />
              <line x1="2" y1="0" x2="-22" y2="4" stroke="#fef3c7" strokeWidth="1.6" />
              <line x1="2" y1="0" x2="-14" y2="18" stroke="#fef3c7" strokeWidth="1.6" />
            </g>
            {/* Right Sliced Half + Green Leaf */}
            <g ref={orangeRightRef}>
              <path d="M-2,-34 A34,34 0 0,1 -2,34 Z" fill="#fb923c" stroke={outline} strokeWidth="2.4" />
              <circle cx="14" cy="-10" r="8" fill="#fde047" opacity="0.45" />
              <path d="M6,-34 Q-8,-54 -28,-50 Q-12,-34 6,-34 Z" fill="#22c55e" stroke={outline} strokeWidth="2" />
            </g>
          </g>
        </g>

        {/* ================= BEAT 2: WATERMELON WEDGE SLICED MID-AIR ================= */}
        <g ref={melonGroupRef}>
          <g transform="translate(130, 108)">
            {/* Left Ruby Half */}
            <g ref={melonLeftRef}>
              <path d="M-48,-10 L0,18 L0,-34 Z" fill="#16a34a" stroke={outline} strokeWidth="2.4" />
              <path d="M-40,-8 L0,14 L0,-28 Z" fill="#f43f5e" stroke={outline} strokeWidth="1.6" />
              <circle cx="-18" cy="-8" r="2.2" fill="#0f172a" />
              <circle cx="-10" cy="0" r="2.2" fill="#0f172a" />
            </g>
            {/* Right Ruby Half */}
            <g ref={melonRightRef}>
              <path d="M0,-34 L0,18 L48,-10 Z" fill="#15803d" stroke={outline} strokeWidth="2.4" />
              <path d="M0,-28 L0,14 L40,-8 Z" fill="#e11d48" stroke={outline} strokeWidth="1.6" />
              <circle cx="14" cy="-6" r="2.2" fill="#0f172a" />
              <circle cx="22" cy="-2" r="2.2" fill="#0f172a" />
            </g>
          </g>
        </g>

        {/* ================= BEAT 3: GREEN PEAR & BANANA SLICED MID-AIR ================= */}
        <g ref={pearGroupRef}>
          <g transform="translate(130, 104)">
            {/* Left Pear Half */}
            <g ref={pearLeftRef}>
              <path
                d="M0,-42 C-12,-42 -16,-16 -26,4 C-32,20 -20,38 0,38 Z"
                fill="#a3e635"
                stroke={outline}
                strokeWidth="2.4"
              />
              <path d="M-2,-34 C-10,-30 -12,-12 -20,6 C-24,18 -14,32 -2,32 Z" fill="#fef9c3" />
              <circle cx="-6" cy="12" r="2" fill="#78350f" />
            </g>
            {/* Right Pear Half + Sliced Banana Accent */}
            <g ref={pearRightRef}>
              <path
                d="M0,-42 C12,-42 16,-16 26,4 C32,20 20,38 0,38 Z"
                fill="#84cc16"
                stroke={outline}
                strokeWidth="2.4"
              />
              <path d="M0,-42 Q6,-54 14,-54" stroke="#78350f" strokeWidth="3" fill="none" strokeLinecap="round" />
              <circle cx="22" cy="24" r="11" fill="#fde047" stroke={outline} strokeWidth="2" />
              <circle cx="22" cy="24" r="7" fill="#fef9c3" />
            </g>
          </g>
        </g>

        {/* Juice Droplet Splash Bursts & Diagonal Slash Light Trail */}
        <g transform="translate(130, 102)">
          <line
            ref={slashTrailRef}
            x1="-75"
            y1="-42"
            x2="75"
            y2="42"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 8px #fde047)' }}
          />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              ref={(el) => (juiceDropsRef.current[i] = el)}
              cx="0"
              cy="0"
              r={i % 2 === 0 ? 4 : 2.8}
              fill={i % 2 === 0 ? '#fde047' : '#fb923c'}
            />
          ))}
        </g>

        {/* Sleek Stainless-Steel Chef's Knife (Outer translate separated from GSAP ref!) */}
        <g transform="translate(130, 102)">
          <g ref={chefKnifeRef}>
            <g transform="rotate(28)">
              {/* Ergonomic Riveted Dark Handle */}
              <rect x="-52" y="-7" width="32" height="12" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
              <circle cx="-42" cy="-1" r="1.5" fill="#cbd5e1" />
              <circle cx="-30" cy="-1" r="1.5" fill="#cbd5e1" />
              {/* Gleaming Steel Blade */}
              <path
                d="M-20,-7 L46,-4 Q56,-3 58,4 L-20,11 Z"
                fill="url(#knifeBladeGrad)"
                stroke="#334155"
                strokeWidth="1.6"
              />
              <line x1="-18" y1="-4" x2="48" y2="-1" stroke="#ffffff" strokeWidth="1.6" opacity="0.85" />
            </g>
          </g>
        </g>

        {/* ================= BEAT 4: FULL HARMONIOUS REFERENCE IMAGE COLLAGE ================= */}
        <g transform="translate(8, 12)">
          <g ref={collageGroupRef}>
          {/* 1. Watermelon Wedge Left */}
          <g transform="translate(40, 32)">
            <path d="M-24,18 C-28,62 6,102 68,108 L4,14 Z" fill="#16a34a" stroke={outline} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M-16,18 C-20,56 12,92 64,98 L6,18 Z" fill="#e11d48" stroke={outline} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="14" cy="48" r="2.2" fill="#0f172a" />
            <circle cx="28" cy="62" r="2.2" fill="#0f172a" />
            <circle cx="18" cy="76" r="2.2" fill="#0f172a" />
            <circle cx="42" cy="82" r="2.2" fill="#0f172a" />
          </g>

          {/* 2. Ripe Green Pear Back-Right */}
          <g transform="translate(184, 96)">
            <path d="M-2,-46 Q4,-58 12,-58" stroke="#78350f" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path
              d="M0,-44 C-14,-44 -20,-16 -30,4 C-38,24 -24,44 0,44 C24,44 38,24 30,4 C20,-16 14,-44 0,-44 Z"
              fill="#a3e635"
              stroke={outline}
              strokeWidth="2.8"
            />
            <ellipse cx="10" cy="14" rx="7" ry="14" transform="rotate(-12 10 14)" fill="#fef9c3" opacity="0.6" />
          </g>

          {/* 3. Vibrant Orange Center with Curved Green Leaf */}
          <g transform="translate(128, 102)">
            <circle r="36" fill="#f59e0b" stroke={outline} strokeWidth="2.8" />
            <ellipse cx="14" cy="8" rx="9" ry="13" fill="#fef08a" opacity="0.5" />
            <path d="M12,-32 L18,-42" stroke="#65a30d" strokeWidth="4" strokeLinecap="round" />
            <path d="M12,-42 Q-6,-72 -42,-60 Q-14,-36 12,-42 Z" fill="#4d7c0f" stroke={outline} strokeWidth="2.4" />
            <path d="M10,-43 Q-14,-56 -34,-57" stroke="#bef264" strokeWidth="1.4" fill="none" />
          </g>

          {/* 4. Pair of Curved Yellow Bananas Front-Left */}
          <g transform="translate(48, 98)">
            <path
              d="M12,-14 Q28,32 94,16 Q72,48 22,42 Q-6,36 4,-14 Z"
              fill="#facc15"
              stroke={outline}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M6,-8 Q22,36 90,26 Q66,58 16,52 Q-12,44 -2,-8 Z"
              fill="#fde047"
              stroke={outline}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <rect x="1" y="-16" width="8" height="5" rx="2" fill="#84cc16" stroke={outline} strokeWidth="1.8" />
          </g>

          {/* 5. Cluster of Purple Blueberries Bottom-Right (Bounces in Beat 4!) */}
          <g ref={collageBerriesRef}>
            <g transform="translate(166, 132)">
              {[
                [0, -10, 12],
                [-12, 2, 12],
                [14, -2, 12],
                [-2, 16, 12],
                [16, 20, 12],
                [38, 4, 11],
              ].map(([bx, by, br], idx) => (
                <g key={idx} transform={`translate(${bx}, ${by})`}>
                  <circle r={br} fill="#7c3aed" stroke={outline} strokeWidth="2.2" />
                  <circle cx="-3" cy="-4" r={br * 0.25} fill="#c4b5fd" opacity="0.65" />
                  <circle cx="4" cy="4" r="2.8" fill="#4c1d95" stroke="#c4b5fd" strokeWidth="0.9" />
                </g>
              ))}
            </g>
          </g>

          {/* 6. Twin Glossy Red Cherries Bottom-Center (Bounces in Beat 4!) */}
          <g ref={collageCherriesRef}>
            <g transform="translate(132, 140)">
              <path d="M-8,8 Q2,-10 12,-24 Q8,-6 10,8" fill="none" stroke="#3f6212" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="-8" cy="12" r="8" fill="#dc2626" stroke={outline} strokeWidth="2.2" />
              <circle cx="10" cy="12" r="8" fill="#dc2626" stroke={outline} strokeWidth="2.2" />
              <circle cx="-10" cy="10" r="2" fill="#fecaca" />
              <circle cx="8" cy="10" r="2" fill="#fecaca" />
            </g>
          </g>
        </g>
        </g>
      </g>
    </svg>
  );
};

/**
 * Dispatcher matching dynamic backend category names to bespoke animated 3D visuals.
 */
export const CategoryVisual3D = ({ name = '', isDark, isHovered = false }) => {
  const n = name.toLowerCase();
  if (n.includes('grain')) return <GrainsScene isDark={isDark} />;
  if (n.includes('spice')) return <SpicesScene isDark={isDark} />;
  if (n.includes('oil') || n.includes('ghee')) return <OilGheeScene isDark={isDark} />;
  if (n.includes('dairy') || n.includes('milk')) return <DairyScene isDark={isDark} isHovered={isHovered} />;
  if (n.includes('personal') || n.includes('care')) {
    return <PersonalCareScene isDark={isDark} isHovered={isHovered} />;
  }
  if (n.includes('organic')) {
    return <OrganicProductsScene isDark={isDark} isHovered={isHovered} />;
  }
  if (n.includes('poultry') || n.includes('egg')) {
    return <PoultryScene isDark={isDark} isHovered={isHovered} />;
  }
  if (n.includes('veg')) {
    return <VegetablesScene isDark={isDark} isHovered={isHovered} />;
  }
  if (n.includes('fruit')) {
    return <FruitsScene isDark={isDark} isHovered={isHovered} />;
  }
  return <OrganicProductsScene />;
};
