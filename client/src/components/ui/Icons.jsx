// Inline icons (no icon library needed).

export function WhatsAppIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M16.004 3C9.38 3 4 8.38 4 15.004c0 2.117.553 4.183 1.604 6.004L4 29l8.2-1.57a11.94 11.94 0 0 0 3.804.62h.004C22.624 28.05 28 22.67 28 16.046 28 9.42 22.628 3 16.004 3Zm0 22.86h-.003a9.86 9.86 0 0 1-5.03-1.378l-.36-.214-4.87.932.95-4.74-.236-.373A9.87 9.87 0 0 1 6.13 15c0-5.44 4.43-9.87 9.874-9.87 5.44 0 9.866 4.43 9.866 9.873 0 5.443-4.427 10.857-9.866 10.857Zm5.414-7.39c-.297-.148-1.757-.867-2.03-.966-.272-.1-.47-.148-.668.149-.198.297-.767.966-.94 1.164-.173.199-.346.223-.643.075-.297-.149-1.254-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.148-.174.198-.298.297-.496.1-.198.05-.372-.025-.52-.074-.149-.668-1.611-.916-2.206-.241-.579-.486-.5-.668-.51l-.57-.01a1.09 1.09 0 0 0-.792.372c-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.71.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.757-.718 2.005-1.412.248-.694.248-1.289.173-1.413-.074-.123-.272-.198-.57-.346Z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function MailIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export function PinIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

export function ClockIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function HeartLineIcon({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.2 4.5c2 0 3.4 1.1 4.8 2.9 1.4-1.8 2.8-2.9 4.8-2.9 3.2 0 5.6 3.1 4.4 6.6C19.5 15.9 12 20.5 12 20.5Z" />
    </svg>
  );
}

export function PlayIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

export function PauseIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <rect x="6" y="5" width="4.2" height="14" rx="1.5" />
      <rect x="13.8" y="5" width="4.2" height="14" rx="1.5" />
    </svg>
  );
}

export function PrevIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <rect x="5" y="5" width="2.5" height="14" rx="1" />
      <path d="M19 6.2v11.6a1 1 0 0 1-1.55.83L9.3 13.2a1.5 1.5 0 0 1 0-2.4l8.15-5.43A1 1 0 0 1 19 6.2Z" />
    </svg>
  );
}

export function NextIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <rect x="16.5" y="5" width="2.5" height="14" rx="1" />
      <path d="M5 6.2v11.6a1 1 0 0 0 1.55.83l8.15-5.43a1.5 1.5 0 0 0 0-2.4L6.55 5.37A1 1 0 0 0 5 6.2Z" />
    </svg>
  );
}

export function CloseIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function ChevronIcon({ className = 'h-5 w-5', direction = 'right' }) {
  const rotate = { right: 0, left: 180, down: 90, up: -90 }[direction];
  return (
    <svg viewBox="0 0 24 24" className={className} style={{ transform: `rotate(${rotate}deg)` }} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function ExternalIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function DownloadIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" />
    </svg>
  );
}

/** Illustrated, rounded line icons for "¿Qué es Cuncuna?" blocks. */
export function IllustratedIcon({ name, className = 'h-14 w-14' }) {
  const common = { fill: 'none', stroke: '#4A4A4A', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const shapes = {
    family: (
      <>
        <circle cx="22" cy="18" r="7" fill="#FDB0B8" stroke="none" />
        <circle cx="42" cy="26" r="5" fill="#C5E5F5" stroke="none" />
        <circle cx="22" cy="18" r="7" {...common} />
        <circle cx="42" cy="26" r="5" {...common} />
        <path d="M10 50c0-9 5.5-15 12-15s12 6 12 15M33 50c0-6 4-10 9-10s9 4 9 10" {...common} />
      </>
    ),
    drum: (
      <>
        <ellipse cx="32" cy="24" rx="18" ry="7" fill="#F9E4A0" stroke="none" />
        <ellipse cx="32" cy="24" rx="18" ry="7" {...common} />
        <path d="M14 24v16c0 4 8 7 18 7s18-3 18-7V24M20 30l6 12M32 31v14M44 30l-6 12" {...common} />
        <path d="M42 8 50 18M22 8l-8 10" {...common} />
      </>
    ),
    sprout: (
      <>
        <path d="M32 54V30" {...common} />
        <path d="M32 34c-12 0-18-8-18-18 10 0 18 6 18 18Z" fill="#C5E5F5" />
        <path d="M32 30c0-10 7-16 18-16 0 10-7 16-18 16Z" fill="#FDB0B8" />
        <path d="M32 34c-12 0-18-8-18-18 10 0 18 6 18 18ZM32 30c0-10 7-16 18-16 0 10-7 16-18 16Z" {...common} />
        <path d="M22 54h20" {...common} />
      </>
    ),
    hands: (
      <>
        <path d="M32 50S12 38 12 24c0-6 4-10 9-10 5 0 8 3 11 7 3-4 6-7 11-7 5 0 9 4 9 10 0 14-20 26-20 26Z" fill="#FDB0B8" stroke="none" />
        <path d="M32 50S12 38 12 24c0-6 4-10 9-10 5 0 8 3 11 7 3-4 6-7 11-7 5 0 9 4 9 10 0 14-20 26-20 26Z" {...common} />
        <path d="M24 28h4l2-4 4 8 2-4h4" {...common} />
      </>
    ),
    snail: (
      <>
        <circle cx="30" cy="32" r="14" fill="#F9E4A0" stroke="none" />
        <path d="M30 32m-14 0a14 14 0 1 0 28 0a14 14 0 1 0-28 0M30 32a6 6 0 1 1 6 6" {...common} />
        <path d="M8 48h40c4 0 8-3 8-8V26M56 26l-3-8M56 26l3-7" {...common} />
      </>
    ),
    circle: (
      <>
        <circle cx="22" cy="24" r="10" fill="#FDB0B8" stroke="none" opacity="0.9" />
        <circle cx="42" cy="24" r="10" fill="#C5E5F5" stroke="none" opacity="0.9" />
        <circle cx="32" cy="40" r="10" fill="#F9E4A0" stroke="none" opacity="0.9" />
        <circle cx="22" cy="24" r="10" {...common} />
        <circle cx="42" cy="24" r="10" {...common} />
        <circle cx="32" cy="40" r="10" {...common} />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      {shapes[name]}
    </svg>
  );
}
