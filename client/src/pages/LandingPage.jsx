import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="flex h-16 items-center justify-between px-6 lg:px-12">
        <div className="flex items-center gap-2 font-bold text-navy-900">
          <ShieldCheck className="text-blue-600" /> WarrantyVault
        </div>
        <div className="space-x-3">
          <Link to="/login" className="text-sm font-semibold text-slate-700">Login</Link>
          <Link to="/register" className="btn-primary">Get started</Link>
        </div>
      </nav>
      <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center px-6 py-12">
        <div className="max-w-2xl">
          <p className="font-semibold text-blue-600">Smart purchase management</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight text-navy-900 md:text-6xl">
            Never lose track of a warranty again.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">
            Store receipts, monitor warranty dates, track repairs, and manage every purchased product in one secure place.
          </p>
          <Link to="/register" className="mt-8 inline-flex rounded-lg bg-navy-900 px-5 py-3 font-semibold text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">
            Create free account
          </Link>
        </div>
      </section>
    </main>
  );
}

export default LandingPage;
