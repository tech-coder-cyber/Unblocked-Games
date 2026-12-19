import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import recessLogo from '../assets/images/recess_arcade_logo_1797455966411.jpg';

export default function AnimatedRecessLogo({
  sizeClass = 'w-8 h-8',
  radiusClass = 'rounded-lg',
  innerRadiusClass = 'rounded-[6px]',
  iconClass = 'w-4 h-4',
  alt = 'Recess Arcade logo',
  decorative = false,
  hero = false,
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`${sizeClass} ${radiusClass} bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0`}
        aria-hidden={decorative ? 'true' : undefined}
      >
        <Gamepad2 className={`${iconClass} accent-fg`} aria-hidden="true" />
      </span>
    );
  }

  return (
    <span
      className={`recess-logo-frame ${hero ? 'recess-logo-hero' : ''} ${sizeClass} ${radiusClass} relative inline-flex items-center justify-center p-[1.5px] shrink-0 overflow-hidden select-none`}
      aria-hidden={decorative ? 'true' : undefined}
    >
      <span className="recess-logo-ring" aria-hidden="true" />
      <span
        className={`relative z-10 w-full h-full ${innerRadiusClass} overflow-hidden bg-slate-950 block`}
      >
        <img
          src={recessLogo}
          alt={decorative ? '' : alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          draggable="false"
          className="recess-logo-media w-full h-full object-cover block"
        />
        <span className="recess-logo-sheen" aria-hidden="true" />
        <span className="recess-logo-pulse-overlay" aria-hidden="true" />
      </span>
    </span>
  );
}
