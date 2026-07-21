import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-6 py-24 text-center">
      <h1 className="text-6xl font-extrabold text-brand-600 mb-4">404</h1>
      <p className="text-slate-500 mb-6">Page not found.</p>
      <Link to="/" className="btn-primary inline-flex">Back home</Link>
    </div>
  );
}
