import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const VARIANTS = {
  primary: 'bg-cuncuna-pink text-cuncuna-gray-dark hover:bg-cuncuna-pink-deep',
  secondary: 'bg-cuncuna-blue text-cuncuna-gray-dark hover:bg-cuncuna-blue-deep',
  yellow: 'bg-cuncuna-yellow text-cuncuna-gray-dark hover:bg-cuncuna-yellow-deep',
  outline: 'border-2 border-cuncuna-gray-dark/70 text-cuncuna-gray-dark hover:bg-white',
  ghost: 'text-cuncuna-gray-dark hover:bg-white/60',
  // WhatsApp CTAs use the logo pink (with the WhatsApp icon) instead of WhatsApp green.
  whatsapp: 'bg-cuncuna-pink text-cuncuna-gray-dark hover:bg-cuncuna-pink-deep shadow-bubble',
  dark: 'bg-cuncuna-gray-dark text-white hover:bg-black/80',
};

const SIZES = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-6 py-3.5 text-base sm:px-7 sm:text-lg',
  xl: 'px-6 py-3.5 text-base sm:px-8 sm:py-4 sm:text-lg',
};

/** Brand button: calm color transition only. Renders an <a> when `href` is passed. */
const Button = forwardRef(function Button(
  { href, variant = 'primary', size = 'md', className, children, icon, external, ...props },
  ref
) {
  const classes = cn(
    // On phones long labels wrap inside the button instead of touching the screen edges.
    'inline-flex max-w-full select-none items-center justify-center gap-2.5 text-center leading-snug sm:whitespace-nowrap rounded-full font-semibold transition-colors duration-300',
    VARIANTS[variant],
    SIZES[size],
    className
  );
  const content = (
    <>
      {icon}
      <span>{children}</span>
    </>
  );

  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...props}>
        {content}
      </a>
    );
  }
  return (
    <button ref={ref} type={props.type || 'button'} className={classes} {...props}>
      {content}
    </button>
  );
});

export default Button;
