import { cn } from '../../lib/utils';

/** Keyword inside a title: just darker (#1F1F1F) and bold, no underline. */
export default function Highlight({ children, className }) {
  return <span className={cn('font-bold text-cuncuna-ink', className)}>{children}</span>;
}
