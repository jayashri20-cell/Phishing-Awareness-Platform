import { Link } from 'react-router-dom';
import { ShieldQuestion, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f7fb] px-4 text-center grid-bg">
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-200 bg-teal-50 text-teal-700">
      <ShieldQuestion className="h-8 w-8" />
    </div>
    <h1 className="mt-6 text-5xl font-extrabold text-navy-950">404</h1>
    <p className="mt-2 text-lg font-bold text-teal-700">Page Not Found</p>
    <p className="mt-2 max-w-md text-sm text-slate-600">
      The route you requested does not exist or may have been moved.
    </p>
    <Link to="/" className="btn-primary mt-6">
      <ArrowLeft className="h-4 w-4" />
      Return Home
    </Link>
  </div>
);

export default NotFoundPage;
