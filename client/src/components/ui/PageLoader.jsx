import Blob from './Blob';

export default function PageLoader({ label = 'Cargando…' }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cuncuna-cream" role="status" aria-live="polite">
      <div className="relative h-20 w-20 animate-pulse">
        <Blob shape={1} color="yellow" className="absolute inset-0" />
        <Blob shape={4} color="pink" className="absolute inset-3" opacity={0.7} />
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
