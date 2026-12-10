import { Link } from 'react-router-dom';
import Blob from '../components/ui/Blob';

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <Blob shape={2} color="yellow" className="absolute h-[70vmin] w-[70vmin]" opacity={0.7} />
      <Blob shape={5} color="pink" className="absolute left-[55%] top-[55%] h-[25vmin] w-[25vmin]" />
      <div className="relative">
        <p className="text-7xl font-bold">404</p>
        <h1 className="mt-4 text-2xl font-semibold">Esta cuncuna se perdió en el camino 🐛</h1>
        <Link to="/" className="mt-8 inline-flex rounded-full bg-cuncuna-pink px-6 py-3 font-semibold hover:bg-cuncuna-pink-deep">
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
