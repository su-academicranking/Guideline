import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface SnowfallOverlayProps {
  enabled: boolean;
}

interface SnowflakeParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
  isStar: boolean;
  rotation: number;
  rotSpeed: number;
}

/**
 * Lightweight 60fps canvas snowfall effect with soft white flakes and subtle gold ice sparkles.
 */
export const SnowfallOverlay: React.FC<SnowfallOverlayProps> = ({ enabled }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animFrame = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(Math.max(Math.floor(width / 26), 28), 64);
    const particles: SnowflakeParticle[] = Array.from({ length: count }, () => {
      const isStar = Math.random() < 0.22;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isStar ? 2.6 + Math.random() * 2.6 : 1.4 + Math.random() * 2.9,
        speedY: 0.45 + Math.random() * 0.95,
        driftX: (Math.random() - 0.5) * 0.25,
        swayAmp: 0.25 + Math.random() * 0.65,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        opacity: isStar ? 0.55 + Math.random() * 0.35 : 0.4 + Math.random() * 0.45,
        isStar,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.015,
      };
    });

    const drawCrystal = (p: SnowflakeParticle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.strokeStyle = `rgba(217, 119, 6, ${p.opacity * 0.55})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-p.radius, 0);
        ctx.lineTo(p.radius, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.2, p.radius * 0.42), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawFlake = (p: SnowflakeParticle) => {
      // Soft icy rim so flakes show gently on both light and dark surfaces
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 1.9);
      grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, p.opacity + 0.15)})`);
      grad.addColorStop(0.55, `rgba(226, 232, 240, ${p.opacity * 0.65})`);
      grad.addColorStop(1, 'rgba(203, 213, 225, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 1.9, 0, Math.PI * 2);
      ctx.fill();
    };

    let tick = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      tick += 1;

      for (const p of particles) {
        if (!prefersReduced) {
          p.y += p.speedY;
          p.x += Math.sin(tick * p.swayFreq + p.phase) * p.swayAmp + p.driftX;
          p.rotation += p.rotSpeed;

          if (p.y > height + 12) {
            p.y = -12;
            p.x = Math.random() * width;
          }
          if (p.x > width + 12) p.x = -12;
          if (p.x < -12) p.x = width + 12;
        }

        if (p.isStar) {
          drawCrystal(p);
        } else {
          drawFlake(p);
        }
      }

      if (!prefersReduced) {
        animFrame = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, [enabled]);

  return (
    <AnimatePresence>
      {enabled && (
        <motion.canvas
          ref={canvasRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          aria-hidden="true"
          className="fixed inset-0 z-30 pointer-events-none select-none"
        />
      )}
    </AnimatePresence>
  );
};

/**
 * Slim warm fairy-light string hanging seamlessly beneath the sticky header bar.
 */
export const ChristmasLightsStrand: React.FC = () => {
  const palette = [
    { color: '#DC2626', glow: 'rgba(220,38,38,0.42)', cap: '#175647' }, // Crimson
    { color: '#F59E0B', glow: 'rgba(245,158,11,0.46)', cap: '#175647' }, // Warm gold
    { color: '#16A34A', glow: 'rgba(22,163,74,0.38)', cap: '#175647' }, // Pine green
    { color: '#FDE68A', glow: 'rgba(251,191,36,0.45)', cap: '#175647' }, // Warm ivory
  ];

  const segments = 16;
  const segWidth = 90;
  const wirePath =
    'M0,2 ' +
    Array.from({ length: segments }, (_, i) => {
      const start = i * segWidth;
      const ctrlX = start + segWidth / 2;
      const end = start + segWidth;
      return `Q${ctrlX},14 ${end},2`;
    }).join(' ');

  const bulbs = Array.from({ length: segments }, (_, idx) => {
    const x = idx * segWidth + segWidth / 2;
    const y = 8;
    return { x, y, ...palette[idx % palette.length], alt: idx % 2 === 0 };
  });

  return (
    <div
      aria-hidden="true"
      className="absolute top-full left-0 right-0 h-7 overflow-hidden pointer-events-none select-none"
    >
      <svg
        viewBox="0 0 1440 28"
        preserveAspectRatio="xMidYMin slice"
        className="w-full h-7 block"
      >
        {/* Scalloped dark pine wire */}
        <path
          d={wirePath}
          fill="none"
          stroke="#175647"
          strokeWidth="1.6"
          strokeOpacity="0.65"
        />

        {/* Delicate bulbs hanging flush from each scallop apex */}
        {bulbs.map((b, i) => (
          <g key={i}>
            <rect
              x={b.x - 2.3}
              y={b.y - 0.5}
              width="4.6"
              height="3.4"
              rx="1"
              fill={b.cap}
            />
            <circle
              cx={b.x}
              cy={b.y + 6.5}
              r="7"
              fill={b.glow}
              className={b.alt ? 'xmas-bulb-a' : 'xmas-bulb-b'}
              style={{ animationDelay: `${(i % 5) * 0.35}s` }}
            />
            <ellipse
              cx={b.x}
              cy={b.y + 6.5}
              rx="3.3"
              ry="4.6"
              fill={b.color}
              className={b.alt ? 'xmas-bulb-a' : 'xmas-bulb-b'}
              style={{ animationDelay: `${(i % 5) * 0.35}s` }}
            />
            <ellipse
              cx={b.x - 1}
              cy={b.y + 5}
              rx="0.9"
              ry="1.6"
              fill="rgba(255,255,255,0.78)"
            />
          </g>
        ))}
      </svg>
    </div>
  );
};

/**
 * Miniature Santa hat SVG tucked gently onto the university logo when Christmas mode is active.
 */
export const MiniSantaHat: React.FC = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 40 32"
    className="absolute -top-2.5 -right-2.5 w-6 h-5 sm:w-7 sm:h-6 pointer-events-none select-none rotate-[18deg] drop-shadow-xs"
  >
    <path
      d="M5 24 C6 11, 17 4, 29 7 C33 8, 35 12, 34 15 C30 12, 24 12, 22 24 Z"
      fill="#C81E1E"
    />
    <path
      d="M6 23 C12 20, 20 20, 24 23 C25 25, 24 27, 21 27 L8 27 C5 27, 4 25, 6 23 Z"
      fill="#FFFFFF"
      stroke="#E2E8F0"
      strokeWidth="0.7"
    />
    <circle cx="35" cy="15.5" r="3.4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.7" />
  </svg>
);

/**
 * Hanging bauble ornaments shown subtly in the upper-right of the home hero section.
 */
export const HeroChristmasOrnaments: React.FC = () => (
  <div
    aria-hidden="true"
    className="hidden md:block absolute top-0 left-6 lg:left-10 z-20 pointer-events-none select-none"
  >
    <div className="flex items-start gap-5">
      {/* Tall gold bauble */}
      <div className="flex flex-col items-center xmas-sway" style={{ animationDelay: '0s' }}>
        <div className="w-[1.5px] h-10 bg-amber-600/50" />
        <div className="w-3 h-1.5 rounded-t-xs bg-amber-500" />
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 shadow-sm border border-amber-200/70 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-white/60 -translate-x-1 -translate-y-1" />
        </div>
      </div>

      {/* Lower crimson bauble */}
      <div className="flex flex-col items-center xmas-sway" style={{ animationDelay: '0.8s' }}>
        <div className="w-[1.5px] h-16 bg-emerald-800/40" />
        <div className="w-3.5 h-1.5 rounded-t-xs bg-amber-400" />
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-500 via-red-600 to-red-800 shadow-md border border-rose-300/60 flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-white/50 -translate-x-1.5 -translate-y-1.5" />
        </div>
      </div>

      {/* Short pine-green teardrop / star bauble */}
      <div className="flex flex-col items-center xmas-sway" style={{ animationDelay: '1.4s' }}>
        <div className="w-[1.5px] h-8 bg-emerald-800/40" />
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-amber-400 drop-shadow-xs fill-current">
          <path d="M12 2l2.6 6.4L21 9.3l-4.9 4.5 1.4 6.7L12 17.2 6.5 20.5l1.4-6.7L3 9.3l6.4-.9L12 2z" />
        </svg>
      </div>
    </div>
  </div>
);

/**
 * Festive evergreen pine, holly & gift accents framing the top edge of the footer.
 */
export const FooterChristmasGarland: React.FC = () => (
  <div
    aria-hidden="true"
    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 mb-6 flex items-end justify-between pointer-events-none select-none overflow-hidden"
  >
    {/* Left pine sprig & holly */}
    <svg viewBox="0 0 180 42" className="w-36 sm:w-44 h-9 sm:h-10">
      <path d="M0,36 Q35,14 82,28 Q125,40 165,20" fill="none" stroke="#1E705C" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="26" cy="24" rx="14" ry="5.5" transform="rotate(-22 26 24)" fill="#248870" />
      <ellipse cx="52" cy="18" rx="13" ry="5" transform="rotate(18 52 18)" fill="#175647" />
      <ellipse cx="78" cy="28" rx="13" ry="5" transform="rotate(-14 78 28)" fill="#2A9D80" />
      <ellipse cx="106" cy="30" rx="12" ry="4.5" transform="rotate(16 106 30)" fill="#175647" />
      <ellipse cx="136" cy="25" rx="12" ry="4.5" transform="rotate(-24 136 25)" fill="#248870" />
      {/* Holly berries */}
      <circle cx="48" cy="26" r="3.6" fill="#C81E1E" />
      <circle cx="55" cy="29" r="3.6" fill="#DC2626" />
      <circle cx="51" cy="21" r="3.2" fill="#B91C1C" />
      <circle cx="116" cy="26" r="3" fill="#D97706" />
      <circle cx="122" cy="30" r="3" fill="#C81E1E" />
    </svg>

    {/* Center miniature Christmas tree & gift boxes */}
    <div className="flex items-end gap-2 sm:gap-3">
      {/* Small gift box */}
      <svg viewBox="0 0 28 28" className="w-6 h-6 hidden sm:block">
        <rect x="4" y="11" width="20" height="15" rx="2" fill="#C81E1E" />
        <rect x="2.5" y="8" width="23" height="4.5" rx="1.2" fill="#DC2626" />
        <rect x="12.2" y="8" width="3.6" height="18" fill="#FDE68A" />
        <path d="M14,8 C10,2 6,6 10,8 Z M14,8 C18,2 22,6 18,8 Z" fill="#F59E0B" />
      </svg>

      {/* Pine tree */}
      <svg viewBox="0 0 44 48" className="w-9 h-10 sm:w-10 sm:h-11">
        <rect x="19" y="38" width="6" height="8" rx="1" fill="#78350F" />
        <polygon points="22,12 6,38 38,38" fill="#175647" />
        <polygon points="22,8 9,29 35,29" fill="#1E705C" />
        <polygon points="22,4 13,20 31,20" fill="#2A9D80" />
        <circle cx="22" cy="4" r="3" fill="#F59E0B" />
        <circle cx="17" cy="24" r="2" fill="#DC2626" />
        <circle cx="27" cy="30" r="2" fill="#FDE68A" />
        <circle cx="15" cy="34" r="2" fill="#F59E0B" />
        <circle cx="28" cy="20" r="1.7" fill="#FFFFFF" />
      </svg>

      {/* Small emerald gift box */}
      <svg viewBox="0 0 28 28" className="w-5 h-5 hidden sm:block">
        <rect x="4" y="12" width="20" height="14" rx="2" fill="#1E705C" />
        <rect x="2.5" y="9" width="23" height="4" rx="1.2" fill="#2A9D80" />
        <rect x="12.2" y="9" width="3.6" height="17" fill="#DC2626" />
        <path d="M14,9 C10,4 7,7 10,9 Z M14,9 C18,4 21,7 18,9 Z" fill="#EF4444" />
      </svg>
    </div>

    {/* Right pine sprig & holly (mirrored) */}
    <svg viewBox="0 0 180 42" className="w-36 sm:w-44 h-9 sm:h-10 -scale-x-100">
      <path d="M0,36 Q35,14 82,28 Q125,40 165,20" fill="none" stroke="#1E705C" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="26" cy="24" rx="14" ry="5.5" transform="rotate(-22 26 24)" fill="#248870" />
      <ellipse cx="52" cy="18" rx="13" ry="5" transform="rotate(18 52 18)" fill="#175647" />
      <ellipse cx="78" cy="28" rx="13" ry="5" transform="rotate(-14 78 28)" fill="#2A9D80" />
      <ellipse cx="106" cy="30" rx="12" ry="4.5" transform="rotate(16 106 30)" fill="#175647" />
      <ellipse cx="136" cy="25" rx="12" ry="4.5" transform="rotate(-24 136 25)" fill="#248870" />
      <circle cx="48" cy="26" r="3.6" fill="#C81E1E" />
      <circle cx="55" cy="29" r="3.6" fill="#DC2626" />
      <circle cx="51" cy="21" r="3.2" fill="#B91C1C" />
      <circle cx="116" cy="26" r="3" fill="#D97706" />
      <circle cx="122" cy="30" r="3" fill="#C81E1E" />
    </svg>
  </div>
);

interface ChristmasToggleButtonProps {
  enabled: boolean;
  onToggle: () => void;
}

/**
 * Floating bottom-left toggle control allowing users to turn Christmas effects & decorations on/off.
 */
export const ChristmasToggleButton: React.FC<ChristmasToggleButtonProps> = ({
  enabled,
  onToggle,
}) => {
  return (
    <div className="fixed bottom-6 left-4 sm:left-6 z-40 select-none">
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={onToggle}
        aria-label={enabled ? 'ปิดเอฟเฟกต์คริสต์มาส' : 'เปิดเอฟเฟกต์คริสต์มาส'}
        title={enabled ? 'คลิกเพื่อปิดเอฟเฟกต์คริสต์มาส' : 'คลิกเพื่อเปิดเอฟเฟกต์คริสต์มาส'}
        className={`relative inline-flex items-center w-[58px] h-[30px] p-[3px] rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.16)] transition-all duration-300 ease-out cursor-pointer hover:scale-[1.04] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
          enabled
            ? 'bg-gradient-to-r from-[#175647] via-[#007A6D] to-[#2A9D80] focus-visible:ring-[#2A9D80]'
            : 'bg-[#8E8E93] focus-visible:ring-slate-500'
        }`}
      >
        {/* Subtle festive star sparkles on active track */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-2.5 flex flex-col items-center gap-0.5 transition-opacity duration-300 ${
            enabled ? 'opacity-90' : 'opacity-0'
          }`}
        >
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-amber-200 fill-current">
            <path d="M8 1l1.5 4.2L14 6.5l-3.6 2.8L11.6 14 8 11.4 4.4 14l1.2-4.7L2 6.5l4.5-1.3L8 1z" />
          </svg>
        </span>

        {/* White sliding knob containing miniature Christmas tree */}
        <span
          className={`relative z-10 w-6 h-6 rounded-full bg-white shadow-sm flex items-center justify-center transform transition-transform duration-300 ease-out ${
            enabled ? 'translate-x-[28px]' : 'translate-x-0'
          }`}
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <rect
              x="10.5"
              y="18"
              width="3"
              height="3.2"
              rx="0.6"
              fill={enabled ? '#78350F' : '#94A3B8'}
            />
            <polygon
              points="12,7 4.5,18.2 19.5,18.2"
              fill={enabled ? '#175647' : '#94A3B8'}
            />
            <polygon
              points="12,4.5 6.5,13 17.5,13"
              fill={enabled ? '#2A9D80' : '#CBD5E1'}
            />
            <circle
              cx="12"
              cy="3.8"
              r="1.7"
              fill={enabled ? '#F59E0B' : '#CBD5E1'}
            />
            {enabled && (
              <>
                <circle cx="9.6" cy="15.2" r="1.1" fill="#DC2626" />
                <circle cx="14.3" cy="16.2" r="1.1" fill="#FDE68A" />
                <circle cx="12.5" cy="10.2" r="0.9" fill="#FFFFFF" />
              </>
            )}
          </svg>
        </span>
      </button>
    </div>
  );
};
