import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-center">
      <div>
        <h1 className="text-6xl font-bold text-navy-900">404</h1>
        <p className="mt-3 text-slate-600">Page not found</p>
        <Link to="/" className="btn-primary mt-5">Go Home</Link>
      </div>
    </main>
  );
}

export default NotFoundPage;
