import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Slide 1 Visual: Exact 3-Stage Story inside 3D Hand-Held Smartphone over Smart Farming Landscape
 *   - Transparent vignette backdrop (matches OrderPackingBoxScene seamlessly, no hard box edges)
 *   - Theme-aware: Bright Morning Farm in Light Mode, Starry Moonlit Night Farm in Dark Mode
 *   Stage 1 (Pic 1): Smart Farming Dashboard + Rotating Wind Turbines & Red Barn Landscape
 *   Stage 2 (Pic 2): Fresh Fruit & Vegetable App UI + Adding Product + Tapping SELL Button
 *   Stage 3 (Pic 3): Farmer Handing Fresh Crate to Customer inside the Phone Screen
 */
export const SmartFarmingPhoneScene = ({ mouseTilt, replayKey, isDark = true }) => {
  const stageRef = useRef(null);
  const phoneCardRef = useRef(null);
  const turbineRefs = useRef([]);
  const screen1Ref = useRef(null);
  const screen2Ref = useRef(null);
  const screen3Ref = useRef(null);
  const addSheetRef = useRef(null);
  const sellBtnRef = useRef(null);
  const tapCursorRef = useRef(null);
  const tapRingRef = useRef(null);
  const farmerGroupRef = useRef(null);
  const buyerGroupRef = useRef(null);
  const soldBadgeRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Continuous rotation for all 4 wind turbines in background
      turbineRefs.current.filter(Boolean).forEach((blades, i) => {
        gsap.to(blades, {
          rotation: 360,
          duration: 3.8 + i * 0.4,
          repeat: -1,
          ease: 'none',
          transformOrigin: '50% 50%',
        });
      });

      // Reset all phone screen stages
      gsap.set(screen1Ref.current, { opacity: 1, scale: 1 });
      gsap.set(screen2Ref.current, { opacity: 0, x: 24 });
      gsap.set(screen3Ref.current, { opacity: 0, scale: 0.92 });
      gsap.set(addSheetRef.current, { y: 90, opacity: 0 });
      gsap.set(tapCursorRef.current, { opacity: 0, x: 40, y: 40, scale: 1 });
      gsap.set(tapRingRef.current, { opacity: 0, scale: 0.3 });
      gsap.set(soldBadgeRef.current, { opacity: 0, scale: 0.5, y: 10 });

      const tl = gsap.timeline();

      // 1. Hand + Phone enters smoothly in 3D
      tl.fromTo(
        phoneCardRef.current,
        { y: 55, opacity: 0, rotateY: -18, scale: 0.9 },
        { y: 0, opacity: 1, rotateY: 0, scale: 1, duration: 0.85, ease: 'back.out(1.45)' }
      )
        // Pause briefly on Stage 1 (Smart Farming)
        .to({}, { duration: 1.5 })

        // 2. Transition to Stage 2: Fresh Fruit & Vegetable App Screen (Pic 2)
        .to(screen1Ref.current, { opacity: 0, scale: 0.94, duration: 0.4, ease: 'power2.in' })
        .to(screen2Ref.current, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' }, '<0.12')

        // Slide up "Add Produce & Sell" Sheet inside phone
        .to(addSheetRef.current, { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.5)' }, '+=0.55')

        // Move finger/cursor onto the SELL button & click!
        .to(tapCursorRef.current, { opacity: 1, x: 0, y: 0, duration: 0.45, ease: 'power2.out' })
        .to(tapCursorRef.current, { scale: 0.82, duration: 0.14 })
        .to(sellBtnRef.current, { scale: 0.92, duration: 0.14 }, '<')
        .to(tapRingRef.current, { opacity: 0.9, scale: 1.9, duration: 0.35, ease: 'power2.out' })
        .to(tapRingRef.current, { opacity: 0, duration: 0.15 })
        .to(sellBtnRef.current, { scale: 1, duration: 0.18 }, '<-0.2')
        .to(tapCursorRef.current, { opacity: 0, scale: 1, duration: 0.25 })

        // 3. Transition to Stage 3: Farmer handing crate to Buyer (Pic 3) inside the phone screen!
        .to(screen2Ref.current, { opacity: 0, y: -16, duration: 0.38, ease: 'power2.in' })
        .to(screen3Ref.current, { opacity: 1, scale: 1, duration: 0.48, ease: 'back.out(1.4)' }, '<0.1')
        .fromTo(
          buyerGroupRef.current,
          { x: -24, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.55, ease: 'power2.out' },
          '<'
        )
        .fromTo(
          farmerGroupRef.current,
          { x: 34, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.3)' },
          '<0.1'
        )
        .to(soldBadgeRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(2)' });
    }, stageRef);

    return () => ctx.revert();
  }, [replayKey]);

  // Smooth 3D mouse-follow tilt on the whole stage + deeper tilt on the phone
  useEffect(() => {
    if (stageRef.current) {
      gsap.to(stageRef.current, {
        rotateY: mouseTilt.x * 8,
        rotateX: -mouseTilt.y * 6,
        transformPerspective: 1100,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    if (phoneCardRef.current) {
      gsap.to(phoneCardRef.current, {
        rotateY: mouseTilt.x * 12,
        rotateX: -mouseTilt.y * 9,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }, [mouseTilt]);

  const WindTurbine = ({ x, y, scale = 1, idx, beacon = false }) => (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <polygon
        points="-3,0 3,0 1.2,-82 -1.2,-82"
        fill={isDark ? '#64748b' : '#cbd5e1'}
        opacity={isDark ? 0.85 : 0.95}
      />
      <g
        ref={(el) => (turbineRefs.current[idx] = el)}
        transform="translate(0, -82)"
      >
        {[0, 120, 240].map((deg) => (
          <path
            key={deg}
            d="M-2,0 L0,-44 L3,-44 L2,0 Z"
            fill={isDark ? '#cbd5e1' : '#ffffff'}
            transform={`rotate(${deg})`}
          />
        ))}
        <circle r="4" fill={isDark ? '#94a3b8' : '#cbd5e1'} />
        {isDark && beacon && <circle cy="-6" r="2.2" fill="#f87171" />}
      </g>
    </g>
  );

  return (
    <div
      ref={stageRef}
      style={{ transformStyle: 'preserve-3d' }}
      className="relative flex h-full w-full items-center justify-center"
    >
      {/* Background: Transparent Floating Smart Farming Diorama (Morning in Light / Starry Night in Dark) */}
      <svg
        viewBox="0 0 640 420"
        preserveAspectRatio="xMidYMid meet"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 76% 72% at 52% 55%, #000 52%, rgba(0,0,0,0.58) 76%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 76% 72% at 52% 55%, #000 52%, rgba(0,0,0,0.58) 76%, transparent 100%)',
        }}
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
        aria-hidden="true"
      >
        <defs>

          {/* Morning Sun & Night Moon Glows */}
          <radialGradient id="sfMorningSun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#fde047" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sfMoonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.35" />
            <stop offset="45%" stopColor="#34d399" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sfWheatGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? '#1e3a2f' : '#fde68a'} stopOpacity={isDark ? 0.78 : 0.85} />
            <stop offset="100%" stopColor={isDark ? '#132a21' : '#fcd34d'} stopOpacity={isDark ? 0.9 : 0.9} />
          </linearGradient>
          <linearGradient id="sfMeadowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? '#0f3823' : '#65a30d'} stopOpacity="0.92" />
            <stop offset="65%" stopColor={isDark ? '#092416' : '#4d7c0f'} stopOpacity="0.82" />
            <stop offset="100%" stopColor={isDark ? '#05150d' : '#4d7c0f'} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Celestial Layer (Completely Transparent Sky Backdrop!) */}
        {isDark ? (
          <g>
            {/* Glowing Moon + Soft Night Aura */}
            <circle cx="486" cy="76" r="56" fill="url(#sfMoonGlow)" />
            <path
              d="M494,54 A20,20 0 1,0 508,82 A15,15 0 1,1 494,54 Z"
              fill="#f1f5f9"
              opacity="0.92"
            />
            {/* Twinkling Night Stars */}
            {[
              [84, 58, 1.8, 0.85],
              [142, 42, 1.3, 0.65],
              [224, 72, 1.6, 0.75],
              [312, 48, 2.0, 0.9],
              [388, 86, 1.4, 0.7],
              [432, 42, 1.5, 0.8],
              [564, 54, 1.8, 0.85],
              [592, 108, 1.2, 0.6],
              [96, 118, 1.2, 0.55],
            ].map(([sx, sy, sr, so], i) => (
              <circle key={i} cx={sx} cy={sy} r={sr} fill="#e2e8f0" opacity={so} />
            ))}
          </g>
        ) : (
          <g>
            {/* Warm Morning Sunrise Glow + Translucent Morning Clouds */}
            <circle cx="500" cy="78" r="78" fill="url(#sfMorningSun)" />
            <circle cx="500" cy="78" r="22" fill="#fef9c3" opacity="0.95" />
            <ellipse cx="380" cy="74" rx="46" ry="12" fill="#38bdf8" opacity="0.16" />
            <ellipse cx="445" cy="108" rx="54" ry="13" fill="#0ea5e9" opacity="0.14" />
            <ellipse cx="140" cy="84" rx="42" ry="11" fill="#38bdf8" opacity="0.15" />
          </g>
        )}

        {/* Feathered Transparent Landscape Island */}
        <g>
          {/* Distant Hills */}
          <path
            d="M0,255 Q190,210 380,248 T640,228 L640,275 L0,275 Z"
            fill={isDark ? '#123128' : '#7dd3fc'}
            opacity={isDark ? 0.75 : 0.45}
          />
          <path
            d="M0,262 Q220,226 420,254 T640,242 L640,278 L0,278 Z"
            fill={isDark ? '#153b2e' : '#86efac'}
            opacity={isDark ? 0.65 : 0.45}
          />

          {/* 4 Rotating Wind Turbines */}
          <WindTurbine x={52} y={258} scale={0.75} idx={0} />
          <WindTurbine x={282} y={260} scale={0.7} idx={1} />
          <WindTurbine x={360} y={255} scale={1.1} idx={2} beacon />
          <WindTurbine x={515} y={255} scale={0.9} idx={3} />

          {/* Wheat / Pasture Field */}
          <path
            d="M0,255 Q320,248 640,255 L640,355 L0,355 Z"
            fill="url(#sfWheatGrad)"
          />
          <path
            d="M0,280 L640,265 L640,272 L0,290 Z"
            fill={isDark ? '#34d399' : '#facc15'}
            opacity={isDark ? 0.08 : 0.35}
          />

          {/* Hay Bales in Field */}
          {[
            [48, 305, 16],
            [74, 266, 12],
            [310, 276, 13],
            [378, 294, 15],
            [408, 268, 12],
            [596, 264, 12],
          ].map(([bx, by, br], i) => (
            <g key={i} transform={`translate(${bx}, ${by})`}>
              <rect
                x={-br}
                y={-br * 0.7}
                width={br * 1.6}
                height={br * 1.4}
                rx="5"
                fill={isDark ? '#78350f' : '#d97706'}
              />
              <circle
                cx={br * 0.55}
                cy="0"
                r={br * 0.7}
                fill={isDark ? '#92400e' : '#f59e0b'}
                stroke={isDark ? '#451a03' : '#b45309'}
                strokeWidth="1.5"
              />
              <circle
                cx={br * 0.55}
                cy="0"
                r={br * 0.35}
                fill="none"
                stroke={isDark ? '#fde68a' : '#fef3c7'}
                strokeWidth="1"
                opacity={isDark ? 0.45 : 1}
              />
            </g>
          ))}

          {/* Lattice Windmill behind Barn */}
          <g
            transform="translate(558, 232)"
            stroke={isDark ? '#64748b' : '#334155'}
            strokeWidth="2"
            fill="none"
            opacity={isDark ? 0.75 : 1}
          >
            <line x1="-12" y1="60" x2="-3" y2="-45" />
            <line x1="12" y1="60" x2="3" y2="-45" />
            <line x1="-8" y1="20" x2="8" y2="20" />
            <line x1="-6" y1="-10" x2="6" y2="-10" />
            <circle cx="0" cy="-48" r="16" stroke={isDark ? '#94a3b8' : '#475569'} strokeWidth="2.5" />
            {[0, 45, 90, 135].map((a) => (
              <line
                key={a}
                x1="0"
                y1="-48"
                x2={Math.cos((a * Math.PI) / 180) * 16}
                y2={-48 + Math.sin((a * Math.PI) / 180) * 16}
                stroke={isDark ? '#94a3b8' : '#64748b'}
              />
            ))}
          </g>

          {/* Foreground Meadow Slope */}
          <path d="M0,342 Q260,312 640,322 L640,420 L0,420 Z" fill="url(#sfMeadowGrad)" />

          {/* Classic Red Barn + White X-Doors + White Fence (Warm Lit Windows in Night Mode!) */}
          <g transform="translate(442, 238)">
            {/* Tree */}
            <circle cx="-10" cy="70" r="18" fill={isDark ? '#14532d' : '#65a30d'} />
            <circle cx="-22" cy="82" r="14" fill={isDark ? '#052e16' : '#4d7c0f'} />
            {/* Roof */}
            <polygon
              points="0,35 45,0 112,0 142,35 142,46 0,46"
              fill={isDark ? '#0f172a' : '#1e4d6b'}
            />
            {/* Front & Side Red Walls */}
            <rect x="6" y="45" width="78" height="62" fill={isDark ? '#991b1b' : '#dc2626'} />
            <polygon
              points="84,45 138,45 138,107 84,107"
              fill={isDark ? '#7f1d1d' : '#b91c1c'}
            />
            {/* Warm Cozy Light Spill on Meadow at Night */}
            {isDark && (
              <ellipse cx="45" cy="111" rx="28" ry="6" fill="#fbbf24" opacity="0.24" />
            )}
            {/* Square Loft Window (Glows Amber at Night) */}
            <rect
              x="37"
              y="25"
              width="16"
              height="14"
              fill={isDark ? '#fde047' : '#991b1b'}
              stroke={isDark ? '#e2e8f0' : '#ffffff'}
              strokeWidth="2.2"
            />
            {/* Double X Barn Doors */}
            <g
              stroke={isDark ? '#e2e8f0' : '#ffffff'}
              strokeWidth="2.2"
              fill={isDark ? '#7f1d1d' : '#b91c1c'}
            >
              <rect x="20" y="64" width="24" height="43" />
              <line x1="20" y1="64" x2="44" y2="107" />
              <line x1="44" y1="64" x2="20" y2="107" />
              <rect x="46" y="64" width="24" height="43" />
              <line x1="46" y1="64" x2="70" y2="107" />
              <line x1="70" y1="64" x2="46" y2="107" />
            </g>
            {/* White Fence */}
            <g stroke={isDark ? '#cbd5e1' : '#ffffff'} strokeWidth="2.5">
              <line x1="78" y1="88" x2="155" y2="88" />
              <line x1="78" y1="98" x2="155" y2="98" />
              {[82, 100, 118, 136, 152].map((fx) => (
                <line key={fx} x1={fx} y1="78" x2={fx} y2="108" />
              ))}
            </g>
          </g>
        </g>
      </svg>

      {/* Hand + Smartphone Container in 3D Foreground */}
      <div
        ref={phoneCardRef}
        style={{ transform: 'translateZ(35px)', transformStyle: 'preserve-3d' }}
        className="relative z-10 flex h-full w-full items-end justify-center pb-3 pt-4 sm:justify-start sm:pl-14"
      >
        <div className="relative h-[365px] w-[265px] sm:h-[405px] sm:w-[290px]">
          {/* Hand Holding Phone (SVG matching Pic 1 hand & red sleeve) */}
          <svg
            viewBox="0 0 300 410"
            className={`pointer-events-none absolute inset-0 h-full w-full select-none ${
              isDark
                ? 'drop-shadow-[0_18px_32px_rgba(16,185,129,0.22)]'
                : 'drop-shadow-[0_18px_24px_rgba(0,0,0,0.22)]'
            }`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="sfCuffFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isDark ? '#dc2626' : '#ef4444'} stopOpacity="1" />
                <stop offset="70%" stopColor={isDark ? '#b91c1c' : '#dc2626'} stopOpacity="0.9" />
                <stop offset="100%" stopColor="#991b1b" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="sfIphoneTitanium" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="50%" stopColor="#475569" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>
            {/* Palm & Thumb & Wrist */}
            <path
              d="M34,408 L58,315 C42,272 34,210 38,145 C40,122 52,110 64,120 L74,250 L195,295 L165,365 L138,408 Z"
              fill="#f4a889"
            />
            {/* Smooth Fading Red Shirt Cuff */}
            <polygon points="8,410 30,358 156,394 150,410" fill="url(#sfCuffFade)" />
            {/* 4 Fingers curling around right side of iPhone */}
            <rect x="218" y="96" width="38" height="22" rx="11" transform="rotate(-12 218 96)" fill="#f4a889" />
            <rect x="216" y="140" width="32" height="22" rx="11" transform="rotate(-8 216 140)" fill="#f19b79" />
            <rect x="214" y="180" width="30" height="22" rx="11" transform="rotate(-8 214 180)" fill="#f4a889" />
            <rect x="208" y="218" width="28" height="21" rx="11" transform="rotate(-8 208 218)" fill="#f19b79" />

            {/* Sleek iPhone 15 Pro Max Titanium Shell + Side Hardware Buttons */}
            <rect x="61" y="92" width="3.5" height="16" rx="1.5" fill="#64748b" />
            <rect x="61" y="116" width="3.5" height="28" rx="1.5" fill="#64748b" />
            <rect x="229.5" y="112" width="3.5" height="34" rx="1.5" fill="#64748b" />
            <rect
              x="64"
              y="28"
              width="166"
              height="316"
              rx="28"
              fill="url(#sfIphoneTitanium)"
              stroke={isDark ? '#64748b' : '#334155'}
              strokeWidth="2.2"
            />
            <rect x="68.5" y="32.5" width="157" height="307" rx="24" fill="#090d16" />
          </svg>

          {/* Edge-to-Edge Interactive Animated iPhone Screen Viewport */}
          <div className="absolute left-[23.7%] top-[8.6%] h-[73.4%] w-[50.6%] overflow-hidden rounded-[1.35rem] bg-white shadow-inner">
            {/* Dynamic Island */}
            <div className="pointer-events-none absolute left-1/2 top-1.5 z-30 flex h-3 w-12 -translate-x-1/2 items-center justify-end rounded-full bg-black px-1">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-800 ring-1 ring-sky-400/35" />
            </div>

            {/* STAGE 1: SMART FARMING DASHBOARD (Pic 1) */}
            <div
              ref={screen1Ref}
              className="absolute inset-0 flex flex-col justify-between bg-white px-2.5 pb-4 pt-6 text-slate-800"
            >
              <div className="text-center">
                <p className="text-[15px] font-black leading-none tracking-wide text-[#2c3e5a]">
                  FARMERS
                </p>
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#3b5278]">
                  LOGIN
                </p>
              </div>

              {/* Sprout + Sensor Icons */}
              <svg viewBox="0 0 140 72" className="mx-auto h-16 w-full">
                <polyline points="20,18 42,18 52,32" fill="none" stroke="#475569" strokeWidth="1.2" />
                <polyline points="120,18 98,18 88,32" fill="none" stroke="#475569" strokeWidth="1.2" />
                <line x1="20" y1="42" x2="48" y2="42" stroke="#475569" strokeWidth="1.2" />
                <line x1="92" y1="42" x2="120" y2="42" stroke="#475569" strokeWidth="1.2" />
                {/* Icons */}
                <circle cx="14" cy="18" r="5" fill="#0284c7" />
                <rect x="12" y="36" width="4" height="11" rx="2" fill="#ef4444" />
                <circle cx="126" cy="18" r="5.5" fill="#f59e0b" />
                <path d="M126,35 C122,41 122,46 126,46 C130,46 130,41 126,35 Z" fill="#0ea5e9" />
                {/* Sprout */}
                <ellipse cx="70" cy="64" rx="18" ry="4" fill="#92400e" />
                <line x1="70" y1="63" x2="70" y2="24" stroke="#65a30d" strokeWidth="2.5" />
                <ellipse cx="60" cy="48" rx="9" ry="4.5" transform="rotate(-25 60 48)" fill="#84cc16" />
                <ellipse cx="80" cy="42" rx="9" ry="4.5" transform="rotate(25 80 42)" fill="#65a30d" />
                <ellipse cx="62" cy="32" rx="8" ry="4" transform="rotate(-25 62 32)" fill="#a3e635" />
                <ellipse cx="78" cy="27" rx="8" ry="4" transform="rotate(25 78 27)" fill="#84cc16" />
              </svg>

              {/* Green Bar Chart */}
              <div className="flex items-end justify-between gap-1 border-b border-slate-300 px-1 pb-1">
                {[55, 85, 38, 92, 62, 74].map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${Math.round(h * 0.34)}px` }}
                    className={`w-2.5 rounded-t-sm ${i % 2 === 0 ? 'bg-[#65a30d]' : 'bg-[#a3e635]'}`}
                  />
                ))}
              </div>

              {/* Bottom 2 Data Boxes */}
              <div className="grid grid-cols-2 gap-1.5">
                {[0, 1].map((box) => (
                  <div key={box} className="space-y-1 rounded border border-slate-200 p-1">
                    <div className="h-1 w-full rounded bg-emerald-700/60" />
                    <div className="h-1 w-4/5 rounded bg-slate-300" />
                    <div className="h-1 w-3/5 rounded bg-slate-300" />
                  </div>
                ))}
              </div>
            </div>

            {/* STAGE 2: FRESH FRUIT & VEGETABLE APP + ADD PRODUCT + SELL CLICK (Pic 2) */}
            <div
              ref={screen2Ref}
              className="absolute inset-0 flex flex-col justify-between bg-white pb-2.5 text-slate-900"
            >
              {/* Coral-Orange Header */}
              <div className="bg-[#f47c48] px-2 pb-2 pt-2 text-white">
                <div className="flex items-center justify-between text-[7px] font-semibold">
                  <span>9:41</span>
                  <span>5G • 100%</span>
                </div>
                <div className="mt-1 rounded-full border border-white/60 bg-white/15 px-2 py-0.5 text-[7px] text-white/95">
                  Search for fruits and vegetables
                </div>
              </div>

              {/* Product Grids */}
              <div className="flex-1 space-y-1.5 overflow-hidden px-2 py-1.5">
                <div>
                  <p className="text-[8px] font-extrabold text-slate-800">Fresh Fruit</p>
                  <div className="mt-1 grid grid-cols-3 gap-1 text-center">
                    {[
                      { name: 'Bananas', price: '₹80', color: 'bg-amber-100', dot: 'bg-yellow-400' },
                      { name: 'Oranges', price: '₹90', color: 'bg-orange-100', dot: 'bg-orange-500' },
                      { name: 'Melon', price: '₹120', color: 'bg-emerald-100', dot: 'bg-rose-500' },
                    ].map((p) => (
                      <div key={p.name} className="rounded border border-slate-100 p-1">
                        <div className={`mx-auto flex h-6 w-6 items-center justify-center rounded ${p.color}`}>
                          <span className={`h-3.5 w-3.5 rounded-full ${p.dot}`} />
                        </div>
                        <p className="mt-0.5 truncate text-[6px] font-bold">{p.name}</p>
                        <p className="text-[6px] text-slate-500">{p.price}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[8px] font-extrabold text-slate-800">Fresh Vegetable</p>
                  <div className="mt-1 grid grid-cols-3 gap-1 text-center">
                    {[
                      { name: 'Spinach', price: '₹40', color: 'bg-emerald-100', dot: 'bg-emerald-600' },
                      { name: 'Tomatoes', price: '₹55', color: 'bg-rose-100', dot: 'bg-red-500' },
                      { name: 'Peppers', price: '₹70', color: 'bg-yellow-100', dot: 'bg-amber-500' },
                    ].map((p) => (
                      <div key={p.name} className="rounded border border-slate-100 p-1">
                        <div className={`mx-auto flex h-6 w-6 items-center justify-center rounded ${p.color}`}>
                          <span className={`h-3.5 w-3.5 rounded-full ${p.dot}`} />
                        </div>
                        <p className="mt-0.5 truncate text-[6px] font-bold">{p.name}</p>
                        <p className="text-[6px] text-slate-500">{p.price}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Add Product + SELL Button Sheet */}
              <div
                ref={addSheetRef}
                className="relative border-t border-emerald-200 bg-emerald-50 px-2 py-1.5 shadow-lg"
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-100 text-[10px]">
                      🍅
                    </span>
                    <div>
                      <p className="text-[7px] font-extrabold text-emerald-900">+ Add Harvest</p>
                      <p className="text-[6px] text-emerald-700">Tomatoes • 10 kg • ₹55</p>
                    </div>
                  </div>
                  <div className="relative">
                    <span
                      ref={tapRingRef}
                      className="pointer-events-none absolute inset-0 rounded-full bg-emerald-400"
                    />
                    <div
                      ref={sellBtnRef}
                      className="rounded-full bg-emerald-600 px-2.5 py-1 text-[7px] font-extrabold text-white shadow"
                    >
                      SELL
                    </div>
                    {/* Animated Tap Pointer */}
                    <div
                      ref={tapCursorRef}
                      className="pointer-events-none absolute -bottom-2 -right-1 text-sm drop-shadow"
                    >
                      👆
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* STAGE 3: FARMER HANDING CRATE TO CUSTOMER (Pic 3) */}
            <div
              ref={screen3Ref}
              className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-emerald-50 to-white px-1.5 pb-4 pt-6"
            >
              <div
                ref={soldBadgeRef}
                className="mb-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[7px] font-extrabold uppercase tracking-wider text-white shadow"
              >
                Sold Direct! ✓
              </div>

              <svg viewBox="0 0 220 220" className="h-[84%] w-full select-none">
                {/* Ground Shadow */}
                <ellipse cx="110" cy="198" rx="88" ry="8" fill="#d6c4a8" />

                {/* LEFT: Customer in Red Polka-Dot Dress holding Grocery Bag */}
                <g ref={buyerGroupRef}>
                  {/* Legs & Heels */}
                  <rect x="44" y="148" width="7" height="36" fill="#f3c6a5" />
                  <rect x="64" y="148" width="7" height="36" fill="#f3c6a5" />
                  <polygon points="40,182 54,186 52,194 40,194" fill="#27272a" />
                  <polygon points="60,182 74,186 72,194 60,194" fill="#27272a" />

                  {/* Red Polka-Dot Dress */}
                  <path d="M40,86 L68,86 L84,154 L26,154 Z" fill="#dc2626" />
                  {[
                    [45, 98],
                    [58, 96],
                    [40, 114],
                    [54, 112],
                    [66, 116],
                    [34, 134],
                    [48, 130],
                    [62, 132],
                    [74, 136],
                    [42, 146],
                    [58, 146],
                    [72, 148],
                  ].map(([dx, dy], i) => (
                    <circle key={i} cx={dx} cy={dy} r="2.1" fill="#ffffff" />
                  ))}

                  {/* Baguette & Greens in Brown Grocery Bag */}
                  <ellipse cx="80" cy="84" rx="5" ry="18" transform="rotate(28 80 84)" fill="#facc15" />
                  <circle cx="62" cy="86" r="8" fill="#65a30d" />
                  <polygon points="52,92 78,92 74,126 56,126" fill="#b48a64" />
                  {/* Purse */}
                  <line x1="56" y1="86" x2="36" y2="122" stroke="#18181b" strokeWidth="2.5" />
                  <rect x="28" y="120" width="18" height="15" rx="2" fill="#27272a" />

                  {/* Pointing Arm */}
                  <line x1="66" y1="98" x2="90" y2="96" stroke="#f3c6a5" strokeWidth="5.5" strokeLinecap="round" />

                  {/* Head & Hair Bun */}
                  <circle cx="52" cy="54" r="7" fill="#7c2d12" />
                  <circle cx="54" cy="68" r="13" fill="#f3c6a5" />
                  <path d="M41,66 Q54,54 67,66 Q62,53 54,54 Q45,54 41,66 Z" fill="#9a3412" />
                  <circle cx="51" cy="68" r="1.3" fill="#1e293b" />
                  <circle cx="59" cy="68" r="1.3" fill="#1e293b" />
                  <path d="M52,74 Q55,77 58,74" fill="none" stroke="#dc2626" strokeWidth="1.5" />
                </g>

                {/* RIGHT: Smiling Farmer in White Apron handing Wooden Produce Crate */}
                <g ref={farmerGroupRef}>
                  {/* Legs & Brown Boots */}
                  <path d="M150,145 L146,184 L154,184 L158,145 Z" fill="#60a5fa" />
                  <path d="M164,138 L184,154 L196,144 L192,138 L182,146 L168,132 Z" fill="#60a5fa" />
                  <rect x="142" y="182" width="16" height="12" rx="2" fill="#78350f" />
                  <rect x="192" y="136" width="12" height="18" rx="2" fill="#78350f" />

                  {/* Red Top + White Apron */}
                  <rect x="142" y="84" width="28" height="36" rx="6" fill="#dc2626" />
                  <polygon points="144,96 170,96 174,148 138,148" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
                  <line x1="149" y1="84" x2="147" y2="98" stroke="#ffffff" strokeWidth="2.5" />
                  <line x1="163" y1="84" x2="165" y2="98" stroke="#ffffff" strokeWidth="2.5" />

                  {/* Head & Hair Bun */}
                  <circle cx="164" cy="54" r="8" fill="#78350f" />
                  <circle cx="154" cy="68" r="13" fill="#f3c6a5" />
                  <path d="M141,66 Q154,53 167,66 Q162,52 154,53 Q145,53 141,66 Z" fill="#78350f" />
                  <circle cx="149" cy="68" r="1.3" fill="#1e293b" />
                  <circle cx="157" cy="68" r="1.3" fill="#1e293b" />
                  <path d="M149,73 Q153,77 157,73" fill="#ffffff" stroke="#b45309" strokeWidth="1" />

                  {/* Produce inside Wooden Crate */}
                  <g transform="translate(96, 82)">
                    <circle cx="18" cy="6" r="8" fill="#f97316" />
                    <ellipse cx="32" cy="5" rx="4" ry="8" fill="#ea580c" />
                    <ellipse cx="44" cy="8" rx="5" ry="7" fill="#701a75" />
                    <circle cx="52" cy="4" r="4" fill="#dc2626" />
                    <path d="M4,8 L10,-4 M8,8 L14,-2 M28,6 L32,-6" stroke="#16a34a" strokeWidth="2" />
                    {/* Wooden Crate */}
                    <rect x="0" y="8" width="58" height="22" rx="2" fill="#854d27" />
                    <line x1="0" y1="15" x2="58" y2="15" stroke="#5c3317" strokeWidth="2" />
                    <line x1="0" y1="22" x2="58" y2="22" stroke="#5c3317" strokeWidth="2" />
                  </g>

                  {/* Arms holding Crate */}
                  <line x1="146" y1="96" x2="122" y2="108" stroke="#f3c6a5" strokeWidth="5.5" strokeLinecap="round" />
                </g>
              </svg>
            </div>

            {/* Bottom iPhone Home Indicator Pill */}
            <div className="pointer-events-none absolute bottom-1.5 left-1/2 z-30 h-1 w-12 -translate-x-1/2 rounded-full bg-slate-900/35" />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Slide 2 Visual: Exact replica of the Open Cardboard Order Box (Pic 3 from previous turn)
 * with GSAP Gravity Drop-In Animation from the top INTO the box!
 */
export const OrderPackingBoxScene = ({ mouseTilt, replayKey }) => {
  const stageRef = useRef(null);
  const boxGroupRef = useRef(null);
  const dropItemRefs = useRef([]);

  useEffect(() => {
    const items = dropItemRefs.current.filter(Boolean);
    const box = boxGroupRef.current;
    if (!box || items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        box,
        { scale: 0.78, y: 40, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' }
      );

      items.forEach((el, idx) => {
        const startRot = (idx % 2 === 0 ? -1 : 1) * (10 + (idx % 3) * 6);
        gsap.fromTo(
          el,
          { y: -310, opacity: 0, scale: 0.85, rotation: startRot },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 0.72,
            delay: 0.25 + idx * 0.13,
            ease: 'bounce.out',
          }
        );
      });

      gsap.to(box, {
        scaleY: 0.95,
        scaleX: 1.03,
        duration: 0.18,
        delay: 0.65,
        yoyo: true,
        repeat: 3,
        ease: 'power1.inOut',
        transformOrigin: '50% 90%',
      });
    }, stageRef);

    return () => ctx.revert();
  }, [replayKey]);

  useEffect(() => {
    if (!stageRef.current) return;
    gsap.to(stageRef.current, {
      rotateY: mouseTilt.x * 11,
      rotateX: -mouseTilt.y * 8,
      transformPerspective: 1000,
      duration: 0.4,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }, [mouseTilt]);

  const setDropRef = (idx) => (el) => {
    dropItemRefs.current[idx] = el;
  };

  return (
    <div ref={stageRef} className="relative flex h-full w-full items-center justify-center">
      <svg
        viewBox="0 0 540 500"
        className="h-full max-h-[430px] w-full overflow-visible select-none drop-shadow-[0_22px_28px_rgba(0,0,0,0.32)]"
        aria-label="Fresh farm groceries packing into delivery box"
      >
        <g ref={boxGroupRef}>
          <polygon points="75,270 250,210 250,310 75,355" fill="#9a6840" stroke="#784b2a" strokeWidth="2" />
          <polygon points="250,210 435,270 435,355 250,310" fill="#855632" stroke="#784b2a" strokeWidth="2" />
          <polygon points="75,270 50,212 225,165 250,210" fill="#c08b5c" stroke="#8c5e3a" strokeWidth="2" />
          <polygon points="250,210 282,165 462,218 435,270" fill="#b37c4d" stroke="#8c5e3a" strokeWidth="2" />

          {/* 0. Milk Carton */}
          <g ref={setDropRef(0)}>
            <g transform="translate(132, 118)">
              <polygon points="10,45 78,24 114,44 114,175 46,195 10,175" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
              <polygon points="78,24 114,44 114,175 78,155" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
              <polygon points="10,45 48,6 92,0 78,24" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
              <ellipse cx="44" cy="38" rx="14" ry="11" fill="#2563eb" stroke="#1d4ed8" strokeWidth="2" />
              <ellipse cx="44" cy="35" rx="11" ry="8" fill="#3b82f6" />
              <text
                x="18"
                y="128"
                transform="rotate(-14 18 128)"
                fill="#1e40af"
                fontWeight="900"
                fontSize="24"
                fontFamily="serif"
              >
                MILK
              </text>
            </g>
          </g>

          {/* 1. Baguettes */}
          <g ref={setDropRef(1)}>
            <g transform="translate(216, 48)">
              <path d="M12,135 C8,45 20,4 44,4 C66,4 74,45 70,135 Z" fill="#d99b52" stroke="#92400e" strokeWidth="2" />
              <ellipse cx="42" cy="40" rx="16" ry="5" transform="rotate(-24 42 40)" fill="#fef3c7" opacity="0.85" />
              <ellipse cx="40" cy="70" rx="16" ry="5" transform="rotate(-24 40 70)" fill="#fef3c7" opacity="0.85" />
              <ellipse cx="38" cy="100" rx="16" ry="5" transform="rotate(-24 38 100)" fill="#fef3c7" opacity="0.85" />
              <path d="M74,140 C74,55 88,16 110,16 C132,16 140,58 134,140 Z" fill="#c7873f" stroke="#92400e" strokeWidth="2" />
              <ellipse cx="108" cy="52" rx="15" ry="5" transform="rotate(-22 108 52)" fill="#fef3c7" opacity="0.85" />
              <ellipse cx="106" cy="82" rx="15" ry="5" transform="rotate(-22 106 82)" fill="#fef3c7" opacity="0.85" />
              <ellipse cx="104" cy="112" rx="15" ry="5" transform="rotate(-22 104 112)" fill="#fef3c7" opacity="0.85" />
              <polygon points="4,120 144,120 124,225 24,225" fill="#e5c59e" stroke="#a16207" strokeWidth="1.8" />
              <line x1="20" y1="185" x2="128" y2="185" stroke="#78350f" strokeWidth="4" />
            </g>
          </g>

          {/* 2. Corn Cob */}
          <g ref={setDropRef(2)}>
            <g transform="translate(330, 150) rotate(22)">
              <path d="M-24,70 Q-26,-5 -12,-30 Q-6,25 4,75 Z" fill="#65a30d" stroke="#365314" strokeWidth="1.5" />
              <path d="M40,70 Q42,-5 28,-30 Q22,25 12,75 Z" fill="#4d7c0f" stroke="#365314" strokeWidth="1.5" />
              <ellipse cx="8" cy="30" rx="26" ry="58" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
              {[-10, 4, 18, 32, 46].map((y) => (
                <g key={y} fill="#fef08a" opacity="0.8">
                  <circle cx="-4" cy={y} r="3.5" />
                  <circle cx="8" cy={y} r="3.5" />
                  <circle cx="20" cy={y} r="3.5" />
                </g>
              ))}
            </g>
          </g>

          {/* 3. Red Can */}
          <g ref={setDropRef(3)}>
            <g transform="translate(362, 200) rotate(18)">
              <rect x="0" y="10" width="58" height="84" rx="10" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
              <path d="M2,45 Q28,30 56,55 L56,70 Q28,45 2,60 Z" fill="#ffffff" opacity="0.9" />
              <ellipse cx="29" cy="10" rx="28" ry="10" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
              <ellipse cx="29" cy="10" rx="20" ry="6" fill="#cbd5e1" />
            </g>
          </g>

          {/* 4. Lettuce */}
          <g ref={setDropRef(4)}>
            <g transform="translate(230, 255)">
              <circle cx="0" cy="0" r="56" fill="#65a30d" />
              <path
                d="M-54,-8 C-62,-42 -26,-60 4,-48 C34,-62 62,-32 52,0 C60,34 26,58 -6,48 C-40,56 -64,26 -54,-8 Z"
                fill="#a3e635"
              />
              <path
                d="M-28,-6 C-30,-32 0,-42 18,-28 C38,-22 36,16 14,28 C-10,36 -32,18 -28,-6 Z"
                fill="#d9f99d"
                opacity="0.8"
              />
            </g>
          </g>

          {/* 5. Beetroot */}
          <g ref={setDropRef(5)}>
            <g transform="translate(155, 255)">
              <g stroke="#be123c" strokeWidth="4" strokeLinecap="round">
                <line x1="-10" y1="-20" x2="-66" y2="-82" />
                <line x1="-2" y1="-22" x2="-46" y2="-106" />
                <line x1="6" y1="-18" x2="-18" y2="-96" />
              </g>
              <ellipse cx="-78" cy="-86" rx="26" ry="14" transform="rotate(-12 -78 -86)" fill="#4d7c0f" />
              <ellipse cx="-50" cy="-112" rx="18" ry="28" transform="rotate(14 -50 -112)" fill="#65a30d" />
              <ellipse cx="-18" cy="-102" rx="16" ry="26" transform="rotate(24 -18 -102)" fill="#4d7c0f" />
              <circle cx="0" cy="8" r="36" fill="#9f1239" stroke="#881337" strokeWidth="2" />
              <ellipse cx="-12" cy="-4" rx="10" ry="6" fill="#fb7185" opacity="0.35" />
            </g>
          </g>

          {/* 6. Broccoli */}
          <g ref={setDropRef(6)}>
            <g transform="translate(322, 268)">
              <rect x="-12" y="10" width="24" height="38" rx="6" fill="#84cc16" />
              <circle cx="-22" cy="-4" r="22" fill="#15803d" />
              <circle cx="0" cy="-16" r="24" fill="#16a34a" />
              <circle cx="24" cy="-2" r="22" fill="#15803d" />
              <circle cx="0" cy="4" r="20" fill="#22c55e" />
            </g>
          </g>

          {/* 7. Tomato */}
          <g ref={setDropRef(7)}>
            <g transform="translate(262, 304)">
              <ellipse cx="0" cy="0" rx="34" ry="29" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
              <ellipse cx="-10" cy="-10" rx="10" ry="6" fill="#fca5a5" opacity="0.55" />
              <path d="M-12,-24 L0,-18 L12,-24 L4,-32 L0,-42 L-4,-32 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.5" />
            </g>
          </g>

          {/* Front Box Walls & Flaps */}
          <polygon points="75,270 250,335 250,470 75,395" fill="#c68f5d" stroke="#8c5e3a" strokeWidth="2" />
          <polygon points="250,335 435,270 435,395 250,470" fill="#b47c4c" stroke="#8c5e3a" strokeWidth="2" />
          <polygon points="75,270 250,335 215,402 42,332" fill="#dca978" stroke="#9a6840" strokeWidth="2" />
          <polygon points="250,335 435,270 472,332 285,402" fill="#cfa06f" stroke="#9a6840" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Slide 3 Visual: 4-Step Blog Cultivation Journey ("Tap, Learn, Grow: Explore Our Farming Blog")
 * Matches the 4 reference scenes cleanly on a 100% transparent backdrop (Light Morning / Dark Night):
 *   Step 1: iPhone 15 Pro Max Farmers Login Home UI -> 3D hand taps glowing "Blog" button
 *   Step 2: "FARMERS BLOG - How to Cultivate Veggies & Fruits" -> hand taps glowing "Tomato" card
 *   Step 3: "Tomato Cultivation Steps" animated 4-step checklist timeline + "Ready to Start →"
 *   Step 4: Open Field Cultivation Scene (exact kneeling farmer planting rows, watering can & goat)
 */
export const BlogCultivationScene = ({ mouseTilt, replayKey, isDark = true }) => {
  const stageRef = useRef(null);
  const phoneShellRef = useRef(null);
  const leafRefs = useRef([]);
  const step1Ref = useRef(null);
  const step2Ref = useRef(null);
  const step3Ref = useRef(null);
  const step4Ref = useRef(null);
  const blogBtnRef = useRef(null);
  const finger1Ref = useRef(null);
  const ripple1Ref = useRef(null);
  const tomatoCardRef = useRef(null);
  const finger2Ref = useRef(null);
  const ripple2Ref = useRef(null);
  const timelineCheckRefs = useRef([]);
  const timelineLineRef = useRef(null);
  const readyBtnRef = useRef(null);
  const farmerFieldRef = useRef(null);
  const shovelRef = useRef(null);
  const cropRefs = useRef([]);
  const pelletRefs = useRef([]);
  const stepBadgeRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Gentle ambient float on 3D floating leaves
      leafRefs.current.filter(Boolean).forEach((leaf, idx) => {
        gsap.to(leaf, {
          y: idx % 2 === 0 ? -10 : 10,
          rotation: idx % 2 === 0 ? 6 : -6,
          duration: 2.6 + idx * 0.35,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      // Reset all 4 stages cleanly
      gsap.set(phoneShellRef.current, { opacity: 1, scale: 1, rotateY: -12, rotateX: 4, y: 0 });
      gsap.set(step1Ref.current, { opacity: 1, scale: 1 });
      gsap.set(step2Ref.current, { opacity: 0, x: 26 });
      gsap.set(step3Ref.current, { opacity: 0, x: 26 });
      gsap.set(step4Ref.current, { opacity: 0, scale: 0.9 });
      gsap.set(finger1Ref.current, { opacity: 0, x: 32, y: 36, scale: 1 });
      gsap.set(ripple1Ref.current, { opacity: 0, scale: 0.35 });
      gsap.set(finger2Ref.current, { opacity: 0, x: 34, y: 34, scale: 1 });
      gsap.set(ripple2Ref.current, { opacity: 0, scale: 0.35 });
      gsap.set(tomatoCardRef.current, { scale: 1 });
      gsap.set(timelineLineRef.current, { scaleY: 0, transformOrigin: 'top center' });
      timelineCheckRefs.current.filter(Boolean).forEach((el) => gsap.set(el, { scale: 0.65, opacity: 0.35 }));
      cropRefs.current.filter(Boolean).forEach((el) => gsap.set(el, { scaleY: 0, opacity: 0, transformOrigin: 'bottom center' }));
      gsap.set(stepBadgeRef.current, { opacity: 0, y: 14, scale: 0.9 });

      const tl = gsap.timeline();

      // STEP 1: Phone enters -> Hand taps "Blog" button
      tl.fromTo(
        phoneShellRef.current,
        { y: 36, opacity: 0, rotateY: -22, scale: 0.9 },
        { y: 0, opacity: 1, rotateY: -12, rotateX: 4, scale: 1, duration: 0.65, ease: 'back.out(1.4)' }
      )
        .to(finger1Ref.current, { opacity: 1, x: 0, y: 0, duration: 0.4, ease: 'power2.out' }, '+=0.25')
        .to(finger1Ref.current, { scale: 0.84, duration: 0.14 })
        .to(blogBtnRef.current, { scale: 0.94, duration: 0.14 }, '<')
        .to(ripple1Ref.current, { opacity: 0.95, scale: 2.1, duration: 0.35, ease: 'power2.out' })
        .to(ripple1Ref.current, { opacity: 0, duration: 0.14 })
        .to(blogBtnRef.current, { scale: 1, duration: 0.15 }, '<-0.18')
        .to(finger1Ref.current, { opacity: 0, scale: 1, duration: 0.18 })

        // STEP 2: "How to Cultivate Veggies & Fruits" -> Hand taps "Tomato"
        .to(phoneShellRef.current, { rotateY: 0, rotateX: 2, duration: 0.4, ease: 'power2.out' })
        .to(step1Ref.current, { opacity: 0, scale: 0.94, duration: 0.3, ease: 'power2.in' }, '<')
        .to(step2Ref.current, { opacity: 1, x: 0, duration: 0.38, ease: 'power3.out' }, '<0.1')
        .to(finger2Ref.current, { opacity: 1, x: 0, y: 0, duration: 0.4, ease: 'power2.out' }, '+=0.28')
        .to(tomatoCardRef.current, { scale: 1.07, duration: 0.26, ease: 'back.out(1.8)' })
        .to(finger2Ref.current, { scale: 0.84, duration: 0.14 }, '<')
        .to(ripple2Ref.current, { opacity: 0.95, scale: 2.1, duration: 0.35, ease: 'power2.out' })
        .to(ripple2Ref.current, { opacity: 0, duration: 0.14 })
        .to(finger2Ref.current, { opacity: 0, duration: 0.18 })

        // STEP 3: "Tomato Cultivation Steps" animated 4-step checklist
        .to(phoneShellRef.current, { rotateY: 9, rotateX: 3, duration: 0.4, ease: 'power2.out' })
        .to(step2Ref.current, { opacity: 0, x: -20, duration: 0.3, ease: 'power2.in' }, '<')
        .to(step3Ref.current, { opacity: 1, x: 0, duration: 0.38, ease: 'power3.out' }, '<0.1')
        .addLabel('step3Checks')
        .to(timelineLineRef.current, { scaleY: 1, duration: 1.25, ease: 'power1.inOut' }, 'step3Checks');

      timelineCheckRefs.current.filter(Boolean).forEach((el, i) => {
        tl.to(el, { scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(2)' }, `step3Checks+=${i * 0.32}`);
      });

      tl.fromTo(
        readyBtnRef.current,
        { scale: 0.95 },
        { scale: 1.05, duration: 0.22, yoyo: true, repeat: 1, ease: 'power1.inOut' }
      )
        // STEP 4: Farmer digging with spade & planting corn/crops (Exact Pic 2 Vector Diorama)
        .to(phoneShellRef.current, { opacity: 0, scale: 0.86, y: -14, duration: 0.42, ease: 'power2.in' }, '+=0.35')
        .to(step4Ref.current, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }, '<0.18')
        .fromTo(
          farmerFieldRef.current,
          { x: -28, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.4)' },
          '<0.1'
        )
        .addLabel('farmerDigging');

      // Shovel dig motion loop + sprouting cornstalks + flying seeds
      if (shovelRef.current) {
        gsap.to(shovelRef.current, {
          y: 6,
          rotation: -6,
          transformOrigin: '40% 25%',
          duration: 0.55,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      cropRefs.current.filter(Boolean).forEach((crop, idx) => {
        tl.to(
          crop,
          { scaleY: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' },
          `farmerDigging+=${idx * 0.16}`
        );
      });

      pelletRefs.current.filter(Boolean).forEach((pellet, idx) => {
        tl.fromTo(
          pellet,
          { y: -18, opacity: 0, scale: 0.6 },
          { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'bounce.out' },
          `farmerDigging+=${0.15 + idx * 0.08}`
        );
      });

      tl.to(stepBadgeRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'back.out(1.8)' }, 'farmerDigging+=0.25');
    }, stageRef);

    return () => ctx.revert();
  }, [replayKey]);

  // Interactive 3D parallax follow
  useEffect(() => {
    if (!stageRef.current) return;
    gsap.to(stageRef.current, {
      rotateY: mouseTilt.x * 10,
      rotateX: -mouseTilt.y * 8,
      transformPerspective: 1050,
      duration: 0.4,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }, [mouseTilt]);

  const guideSteps = [
    { step: 'Step 1:', title: 'Seed Sowing & Nursery', icon: '🌱' },
    { step: 'Step 2:', title: 'Transplanting', icon: '🚿' },
    { step: 'Step 3:', title: 'Care & Staking', icon: '🍅' },
    { step: 'Step 4:', title: 'Harvest Day', icon: '🧺' },
  ];

  return (
    <div
      ref={stageRef}
      style={{ transformStyle: 'preserve-3d' }}
      className="relative flex h-full w-full items-center justify-center"
    >
      {/* Floating Micro-Leaves & Dewy Particles (Transparent over Hero background) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {[
          'left-6 top-16 rotate-[-22deg]',
          'right-10 top-24 rotate-[28deg]',
          'left-10 bottom-20 rotate-[18deg]',
          'right-12 bottom-28 rotate-[-15deg]',
        ].map((pos, idx) => (
          <svg
            key={pos}
            ref={(el) => (leafRefs.current[idx] = el)}
            viewBox="0 0 40 40"
            className={`absolute h-9 w-9 drop-shadow-[0_6px_12px_rgba(16,185,129,0.3)] ${pos}`}
          >
            <path d="M6,32 Q8,8 34,6 Q32,30 6,32 Z" fill={idx % 2 === 0 ? '#4ade80' : '#22c55e'} />
            <path d="M6,32 Q18,20 30,10" stroke="#14532d" strokeWidth="1.8" fill="none" />
          </svg>
        ))}
      </div>

      {/* STEPS 1–3: Floating 3D iPhone 15 Pro Max */}
      <div
        ref={phoneShellRef}
        style={{ transformStyle: 'preserve-3d', transform: 'translateZ(30px)' }}
        className="relative z-10 h-[375px] w-[198px] sm:h-[415px] sm:w-[218px]"
      >
        {/* Realistic Metallic Titanium Outer Bezel */}
        <div
          className={`relative h-full w-full rounded-[2.2rem] border-[4px] p-1.5 shadow-[0_26px_55px_rgba(0,0,0,0.45)] ${
            isDark
              ? 'border-slate-500/80 bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 ring-1 ring-emerald-400/25'
              : 'border-slate-600 bg-gradient-to-b from-slate-700 to-slate-900 ring-1 ring-black/15'
          }`}
        >
          {/* Side hardware buttons */}
          <span className="absolute -left-1.5 top-20 h-6 w-1 rounded-l bg-slate-500" />
          <span className="absolute -left-1.5 top-28 h-10 w-1 rounded-l bg-slate-500" />
          <span className="absolute -right-1.5 top-24 h-12 w-1 rounded-r bg-slate-500" />

          {/* Screen Viewport */}
          <div className="relative h-full w-full overflow-hidden rounded-[1.8rem] bg-[#061810] text-white">
            {/* Dynamic Island */}
            <div className="absolute left-1/2 top-2 z-30 flex h-3.5 w-16 -translate-x-1/2 items-center justify-end rounded-full bg-black px-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-950 ring-1 ring-emerald-500/40" />
            </div>

            {/* ================= STEP 1: FARMERS LOGIN APP HOME -> TAP BLOG (Pic 1) ================= */}
            <div ref={step1Ref} className="absolute inset-0 flex flex-col justify-between p-3 pt-7">
              <div>
                <div className="flex items-center justify-between text-[7px] text-white/75">
                  <span>9:41</span>
                  <span>5G • 100%</span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-500/20 text-[10px]">
                      🌿
                    </span>
                    <div>
                      <p className="text-[8px] font-black tracking-wide">FARMERS LOGIN</p>
                      <p className="text-[6px] text-emerald-300/80">Farm to Home</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[9px]">🔔</span>
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[7px] font-bold text-slate-950">
                      A
                    </span>
                  </div>
                </div>
                <div className="mt-2 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[7px] text-slate-300">
                  🔍 Search
                </div>
              </div>

              {/* Hero Card inside App Screen */}
              <div className="rounded-xl border border-emerald-400/25 bg-gradient-to-br from-emerald-950 via-[#0a2719] to-emerald-900/70 p-2.5 shadow-inner">
                <p className="text-[11px] font-black leading-tight">
                  Order Anytime,
                  <br />
                  <span className="text-emerald-300">Anywhere</span>
                </p>
                <p className="mt-1 text-[6.5px] leading-snug text-emerald-100/80">
                  Fresh fruits & crisp vegetables delivered within 1 hour.
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[11px]">🍅🫑🥕</span>
                  <div className="flex gap-1">
                    <span className="h-1 w-3 rounded-full bg-emerald-400" />
                    <span className="h-1 w-1 rounded-full bg-white/30" />
                    <span className="h-1 w-1 rounded-full bg-white/30" />
                  </div>
                </div>
              </div>

              {/* Glassmorphic Blog & Settings Menu Buttons */}
              <div className="relative space-y-2 pb-2">
                <div
                  ref={blogBtnRef}
                  className="relative flex items-center justify-between rounded-xl border border-emerald-400/70 bg-emerald-500/20 px-3 py-2.5 shadow-[0_0_18px_rgba(16,185,129,0.45)]"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[11px]">📰</span>
                    <span className="text-[10px] font-bold">Blog</span>
                  </div>
                  <span className="text-[10px] text-emerald-300">›</span>

                  {/* 3D Touch Finger + Pulse Ring */}
                  <div ref={finger1Ref} className="pointer-events-none absolute -bottom-3 right-3 z-20">
                    <span
                      ref={ripple1Ref}
                      className="absolute -left-2 -top-2 h-6 w-6 rounded-full border-2 border-emerald-300 bg-emerald-400/35"
                    />
                    <span className="relative block text-lg drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">👆</span>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 opacity-75">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px]">⚙️</span>
                    <span className="text-[9px] font-semibold">Settings</span>
                  </div>
                  <span className="text-[9px] text-white/40">›</span>
                </div>
              </div>
            </div>

            {/* ================= STEP 2: FARMERS BLOG - CULTIVATION GRID (Pic 2) ================= */}
            <div ref={step2Ref} className="absolute inset-0 flex flex-col p-3 pt-7">
              <div className="flex items-center justify-between text-[8px] font-bold text-emerald-100">
                <span>‹</span>
                <span className="tracking-wider">FARMERS BLOG</span>
                <span className="w-2" />
              </div>
              <div className="mt-2 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[7px] text-slate-300">
                🔍 Search
              </div>
              <p className="mt-2.5 text-[11px] font-extrabold leading-tight">
                How to Cultivate Veggies &amp; Fruits
              </p>

              {/* 2x2 Glossy Crop Bento Grid */}
              <div className="relative mt-2.5 grid flex-1 grid-cols-2 gap-2 pb-2">
                {/* Highlighted Tomato Card */}
                <div
                  ref={tomatoCardRef}
                  className="relative flex flex-col justify-between rounded-xl border border-emerald-400/80 bg-emerald-500/15 p-2 shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                >
                  <svg viewBox="0 0 64 46" className="mx-auto h-11 w-full">
                    <path d="M18,10 Q32,4 46,12" stroke="#22c55e" strokeWidth="2.5" fill="none" />
                    <circle cx="20" cy="24" r="10" fill="#dc2626" />
                    <circle cx="40" cy="22" r="11" fill="#ef4444" />
                    <circle cx="29" cy="33" r="11" fill="#b91c1c" />
                    <circle cx="26" cy="29" r="3" fill="#fca5a5" opacity="0.45" />
                    <path d="M26,20 L30,14 L34,20 Z" fill="#16a34a" />
                  </svg>
                  <div>
                    <p className="text-[9px] font-extrabold">Tomato</p>
                    <p className="text-[5.5px] text-emerald-200/80">Solanum lycopersicum</p>
                  </div>

                  {/* Finger tapping Tomato */}
                  <div ref={finger2Ref} className="pointer-events-none absolute -bottom-2 -right-2 z-20">
                    <span
                      ref={ripple2Ref}
                      className="absolute -left-2 -top-2 h-6 w-6 rounded-full border-2 border-emerald-300 bg-emerald-400/35"
                    />
                    <span className="relative block text-lg drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">👆</span>
                  </div>
                </div>

                {[
                  { name: 'Carrot', emoji: '🥕', tint: 'bg-orange-500/10' },
                  { name: 'Grapes', emoji: '🍇', tint: 'bg-purple-500/10' },
                  { name: 'Mango', emoji: '🥭', tint: 'bg-amber-500/10' },
                ].map((crop) => (
                  <div
                    key={crop.name}
                    className={`flex flex-col justify-between rounded-xl border border-white/10 ${crop.tint} p-2`}
                  >
                    <div className="flex flex-1 items-center justify-center text-2xl">{crop.emoji}</div>
                    <p className="text-[8.5px] font-bold text-white/90">{crop.name}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* ================= STEP 3: TOMATO CULTIVATION STEPS TIMELINE (Pic 3) ================= */}
            <div ref={step3Ref} className="absolute inset-0 flex flex-col justify-between p-3 pt-7">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="flex h-4 w-4 items-center justify-center rounded bg-white/10 text-[8px]">←</span>
                  <div>
                    <p className="text-[7.5px] font-bold">Tomato Cultivation Guide</p>
                    <p className="text-[6px] text-emerald-300/75">4 Steps to Harvest</p>
                  </div>
                </div>
                <p className="mt-2 text-[11px] font-black leading-tight">
                  Tomato Cultivation
                  <br />
                  Steps 🍅
                </p>
              </div>

              {/* Animated Vertical Checklist */}
              <div className="relative my-1.5 flex-1 space-y-1.5 pl-4">
                <div className="absolute bottom-3 left-[6px] top-3 w-0.5 bg-white/15" />
                <div
                  ref={timelineLineRef}
                  className="absolute bottom-3 left-[6px] top-3 w-0.5 bg-emerald-400 shadow-[0_0_8px_#34d399]"
                />
                {guideSteps.map((s, idx) => (
                  <div
                    key={s.step}
                    className="relative flex items-center justify-between rounded-lg border border-emerald-400/25 bg-emerald-950/75 px-2 py-1.5"
                  >
                    <span
                      ref={(el) => (timelineCheckRefs.current[idx] = el)}
                      className="absolute -left-[15px] flex h-3.5 w-3.5 items-center justify-center rounded bg-emerald-400 text-[8px] font-black text-slate-950 shadow-[0_0_8px_#34d399]"
                    >
                      ✓
                    </span>
                    <div>
                      <p className="text-[6px] text-emerald-300">{s.step}</p>
                      <p className="text-[7.5px] font-bold leading-tight">{s.title}</p>
                    </div>
                    <span className="text-sm">{s.icon}</span>
                  </div>
                ))}
              </div>

              <div
                ref={readyBtnRef}
                className="mb-1 rounded-xl bg-emerald-500 py-1.5 text-center text-[8.5px] font-extrabold text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.5)]"
              >
                Ready to Start →
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= STEP 4: FARMER DIGGING & PLANTING SCENE (Exact Attached Vector Image 2) ================= */}
      <div
        ref={step4Ref}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <svg
          viewBox="0 0 600 410"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full select-none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="digDomeGlow" cx="50%" cy="62%" r="55%">
              <stop
                offset="0%"
                stopColor={isDark ? '#14532d' : '#fefce8'}
                stopOpacity={isDark ? 0.55 : 0.95}
              />
              <stop
                offset="65%"
                stopColor={isDark ? '#0b2b1d' : '#fef3c7'}
                stopOpacity={isDark ? 0.3 : 0.65}
              />
              <stop offset="100%" stopColor={isDark ? '#05150d' : '#ffffff'} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="digSunOrb" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={isDark ? '#fde68a' : '#ffffff'} stopOpacity={isDark ? 0.4 : 0.98} />
              <stop offset="100%" stopColor={isDark ? '#34d399' : '#fef08a'} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Arched Sunlit / Moonlit Transparent Dome Silhouette */}
          <path d="M55,340 A245,250 0 0,1 545,340 Z" fill="url(#digDomeGlow)" />
          <circle cx="325" cy="180" r="64" fill="url(#digSunOrb)" />

          {/* Night Stars (Dark Mode) / Morning Sky Accent */}
          {isDark &&
            [
              [175, 110],
              [245, 78],
              [395, 84],
              [445, 128],
            ].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r="1.8" fill="#e2e8f0" opacity="0.7" />
            ))}

          {/* Flying V-Birds */}
          {[
            [316, 102, 1],
            [355, 124, 0.78],
            [295, 146, 0.7],
            [405, 152, 0.75],
          ].map(([bx, by, bs], idx) => (
            <path
              key={idx}
              d="M-7,-4 L0,3 L7,-4"
              transform={`translate(${bx}, ${by}) scale(${bs})`}
              fill="none"
              stroke={isDark ? '#a7f3d0' : '#a16207'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          ))}

          {/* Background Hills & Farmhouse Barn (Left) + Wooden Fence (Right) */}
          <path
            d="M55,335 Q160,260 280,295 T545,290 L545,345 L55,345 Z"
            fill={isDark ? '#14532d' : '#f3d06b'}
            opacity="0.78"
          />
          <path
            d="M55,340 Q210,285 360,312 T545,315 L545,350 L55,350 Z"
            fill={isDark ? '#166534' : '#eab308'}
            opacity="0.45"
          />

          {/* Cozy Orange-Brown Barn with X-Doors */}
          <g transform="translate(88, 232)">
            <rect x="6" y="0" width="8" height="22" fill={isDark ? '#78350f' : '#9a3412'} />
            <polygon points="0,34 38,4 76,34" fill={isDark ? '#9a3412' : '#c2410c'} />
            <rect x="8" y="34" width="60" height="54" fill={isDark ? '#7c2d12' : '#d97706'} />
            {/* 2 Upper Loft Windows */}
            <rect
              x="18"
              y="40"
              width="12"
              height="12"
              fill={isDark ? '#fef08a' : '#9a3412'}
              stroke="#ffffff"
              strokeWidth="2"
            />
            <rect
              x="46"
              y="40"
              width="12"
              height="12"
              fill={isDark ? '#fef08a' : '#9a3412'}
              stroke="#ffffff"
              strokeWidth="2"
            />
            {/* Double X Barn Doors */}
            <g stroke="#ffffff" strokeWidth="2" fill={isDark ? '#451a03' : '#b45309'}>
              <rect x="16" y="60" width="20" height="28" />
              <line x1="16" y1="60" x2="36" y2="88" />
              <line x1="36" y1="60" x2="16" y2="88" />
              <rect x="40" y="60" width="20" height="28" />
              <line x1="40" y1="60" x2="60" y2="88" />
              <line x1="60" y1="60" x2="40" y2="88" />
            </g>
          </g>

          {/* Right Picket Fence */}
          <g transform="translate(432, 272)" fill={isDark ? '#78350f' : '#b45309'}>
            <rect x="0" y="14" width="86" height="6" rx="2" />
            {[6, 24, 42, 60, 78].map((fx) => (
              <path key={fx} d={`M${fx},4 L${fx + 4},0 L${fx + 8},4 L${fx + 8},42 L${fx},42 Z`} />
            ))}
          </g>

          {/* 4 Animated Growing Cornstalk Crops on Right */}
          {[
            { x: 266, scale: 0.72 },
            { x: 306, scale: 1.0 },
            { x: 364, scale: 0.85 },
            { x: 408, scale: 0.68 },
            { x: 444, scale: 0.92 },
          ].map((c, idx) => (
            <g
              key={idx}
              ref={(el) => (cropRefs.current[idx] = el)}
              transform={`translate(${c.x}, 342) scale(${c.scale})`}
            >
              {/* Main Green Stalk */}
              <rect x="-4" y="-115" width="8" height="115" rx="4" fill="#65a30d" />
              {/* Broad Leaves */}
              <path d="M-2,-45 Q-32,-68 -42,-42 Q-22,-42 -2,-32 Z" fill="#22c55e" />
              <path d="M2,-56 Q34,-82 44,-54 Q22,-54 2,-42 Z" fill="#16a34a" />
              <path d="M-2,-82 Q-30,-105 -38,-82 Q-18,-80 -2,-70 Z" fill="#4ade80" />
              <path d="M2,-92 Q28,-112 36,-90 Q18,-88 2,-80 Z" fill="#22c55e" />
              {/* Golden Corn Cob Top */}
              <ellipse cx="0" cy="-120" rx="8" ry="18" fill="#facc15" stroke="#eab308" strokeWidth="1" />
              {/* Side Corn Ears */}
              <ellipse cx="-14" cy="-76" rx="6" ry="15" transform="rotate(-32 -14 -76)" fill="#fde047" />
              <ellipse cx="14" cy="-64" rx="6" ry="15" transform="rotate(32 14 -64)" fill="#facc15" />
            </g>
          ))}

          {/* Curved Foreground Terracotta Soil Mound */}
          <ellipse cx="300" cy="360" rx="255" ry="30" fill={isDark ? '#451a03' : '#9a3412'} />
          <ellipse cx="300" cy="354" rx="225" ry="20" fill={isDark ? '#7c2d12' : '#c2410c'} />

          {/* Cream Watering Can on Soil Mound Right */}
          <g transform="translate(464, 302)">
            <path d="M8,16 Q16,-2 26,16" fill="none" stroke="#d6d3d1" strokeWidth="3.5" />
            <rect x="2" y="14" width="28" height="34" rx="4" fill="#f5f5f4" stroke="#d6d3d1" strokeWidth="1.2" />
            <path d="M30,36 L48,18" stroke="#e7e5e4" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="10" cy="20" r="2.2" fill="#92400e" />
          </g>

          {/* Animated Scattering Seeds / Corn Kernels around Spade */}
          {[
            [218, 355, 8],
            [248, 362, 7],
            [284, 352, 8],
            [302, 364, 7],
            [334, 356, 7],
          ].map(([px, py, pr], i) => (
            <g key={i} ref={(el) => (pelletRefs.current[i] = el)}>
              <ellipse
                cx={px}
                cy={py}
                rx={pr}
                ry={pr * 0.48}
                transform={`rotate(${i % 2 === 0 ? -18 : 22} ${px} ${py})`}
                fill="#fde047"
                stroke="#ca8a04"
                strokeWidth="1"
              />
              <circle cx={px + 12} cy={py + 4} r="3" fill="#f8fafc" />
            </g>
          ))}

          {/* Exact Smiling Farmer Digging with Wooden Spade (Image 2) */}
          <g ref={farmerFieldRef} transform="translate(88, 92)">
            {/* Back Leg & Black Boot */}
            <path d="M104,132 L134,158 L120,218 L98,216 L108,164 L82,148 Z" fill="#2e345e" />
            <path d="M98,214 L132,214 Q138,224 134,229 L96,229 Z" fill="#0f172a" />
            <rect x="96" y="229" width="38" height="4" rx="2" fill="#f8fafc" />

            {/* Rolled-Sleeve Cream Tee & Shoulder */}
            <path d="M56,102 Q86,88 112,110 L96,158 L54,142 Z" fill="#fef3c7" />
            {/* Bent Front Leg & Black Boot planted on Soil */}
            <path d="M62,152 L54,230 L78,230 L92,164 Z" fill="#3b4278" />
            <path d="M46,232 L92,232 Q98,244 92,250 L44,250 Z" fill="#0f172a" />
            <rect x="44" y="250" width="50" height="5" rx="2.5" fill="#f8fafc" />

            {/* Navy Blue Denim Overalls + Chest U-Pocket */}
            <path d="M68,108 L108,128 L98,176 L56,162 Z" fill="#3b4278" />
            <path d="M74,104 L68,136" stroke="#282d54" strokeWidth="6" strokeLinecap="round" />
            <path d="M98,116 L90,146" stroke="#282d54" strokeWidth="6" strokeLinecap="round" />
            <path d="M66,140 Q76,158 88,144 Z" fill="#4f589c" stroke="#282d54" strokeWidth="1.5" />

            {/* Left Back Arm + Animated Shovel Dig Group */}
            <g ref={shovelRef}>
              {/* Back Arm & Handle Grip */}
              <path d="M64,104 L34,122 L68,162" fill="none" stroke="#f5b082" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="44" y="106" width="16" height="8" rx="3" transform="rotate(-35 44 106)" fill="#ffffff" />

              {/* Long Wooden Spade Handle */}
              <line x1="14" y1="92" x2="118" y2="218" stroke="#b45309" strokeWidth="11" strokeLinecap="round" />
              {/* Wide Silver Shovel Blade */}
              <path
                d="M100,206 Q128,188 148,224 Q158,248 134,256 Q104,250 100,206 Z"
                fill="#cbd5e1"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              <path d="M110,214 Q128,202 140,224 Q146,238 132,244 Q112,240 110,214 Z" fill="#e2e8f0" />

              {/* Front Arm Reaching to Spade */}
              <path d="M98,126 L104,196" fill="none" stroke="#f8c29d" strokeWidth="13" strokeLinecap="round" />
              <rect x="92" y="148" width="15" height="7" rx="3" fill="#ffffff" />
              <circle cx="105" cy="198" r="8" fill="#f8c29d" />
              <circle cx="68" cy="162" r="8" fill="#f5b082" />
            </g>

            {/* Smiling Farmer Head + Mustache + Brown Hat */}
            <g transform="translate(88, 36)">
              {/* Neck */}
              <rect x="10" y="42" width="14" height="16" rx="5" fill="#f5b082" />
              {/* Face */}
              <ellipse cx="22" cy="30" rx="18" ry="22" transform="rotate(14 22 30)" fill="#f8c29d" />
              {/* Hair sideburns */}
              <path d="M4,20 Q8,12 18,12 L10,30 Z" fill="#0f172a" />
              {/* Eyes + Expressive Brows */}
              <circle cx="19" cy="24" r="4.2" fill="#ffffff" />
              <circle cx="30" cy="26" r="4.2" fill="#ffffff" />
              <circle cx="20" cy="24.5" r="2.2" fill="#1e293b" />
              <circle cx="31" cy="26.5" r="2.2" fill="#1e293b" />
              {/* Rosy Nose */}
              <ellipse cx="24" cy="31" rx="3.2" ry="4.5" fill="#ef4444" opacity="0.75" />
              {/* Mustache & Big Happy Smile */}
              <path d="M12,37 Q20,33 28,40" fill="none" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M12,41 Q19,48 25,43 Z" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.2" />
              {/* Brimmed Brown Hat */}
              <ellipse cx="24" cy="12" rx="28" ry="7" transform="rotate(14 24 12)" fill="#78350f" />
              <path d="M8,6 L16,-14 L42,-8 L40,14 Z" fill="#92400e" />
              <path d="M10,2 L40,10" stroke="#451a03" strokeWidth="4" />
            </g>
          </g>
        </svg>

        {/* Clean Minimal Badge */}
        <div
          ref={stepBadgeRef}
          className="pointer-events-none absolute left-4 top-8 z-20 flex items-center gap-2.5 rounded-2xl border border-emerald-400/50 bg-[#081d14]/90 px-3.5 py-2 text-white shadow-xl backdrop-blur-md"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-sm">
            🌽
          </span>
          <div>
            <p className="text-[9px] font-extrabold tracking-wide text-emerald-300">START CULTIVATING ✓</p>
            <p className="text-[11px] font-bold">Dig Soil &amp; Sow Seeds</p>
          </div>
        </div>
      </div>
    </div>
  );
};
