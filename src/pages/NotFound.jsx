import SEO from "../services/SEO.jsx";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <>
    <SEO title="Page Not Found | Syed Tech Companies" description="This page does not exist." url={`https://www.syedtechcompanies.com${window.location.pathname}`} robots="noindex, follow" isLocalBusiness={false} />
    <section className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-semibold text-text-label">404</p>
      <h1 className="mt-2 text-4xl font-bold text-text-dark sm:text-5xl">Page not found</h1>
      <p className="mt-3 max-w-md text-text-label">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-dark">
        Back to home
      </Link>
    </section>
    </>
  );
}
