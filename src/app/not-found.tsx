import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[75vh] flex-col items-center justify-center px-5 pt-28 text-center">
      <p className="font-mono text-sm uppercase tracking-[0.22em] text-cyan-300">
        Error 404
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-base text-slate-400">
        The page you are looking for has moved or does not exist. Explore our
        virtual, hybrid and in-person event platform from the homepage.
      </p>
      <Link
        href="/"
        className="btn-primary-glow mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </section>
  );
}
