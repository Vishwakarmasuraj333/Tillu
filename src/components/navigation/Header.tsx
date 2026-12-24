"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { TilluLogo } from "@/components/ui/TilluLogo";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "About Us", href: "/about" },
  { label: "Gallery", href: "/gallery" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 28);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-50 transition-all duration-500",
        scrolled ? "glass-nav py-3" : "bg-transparent py-5"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="rounded-lg focus-visible:outline-cyan-300"
          aria-label="Tillu Home"
        >
          <TilluLogo />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-white/10 bg-[#050d23]/55 px-2 py-1.5 backdrop-blur-xl lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group relative rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-200",
                  isActive
                    ? "text-white"
                    : "text-slate-300 hover:text-white"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full border border-cyan-400/35 bg-blue-600/28 shadow-[0_0_20px_-6px_rgba(34,211,238,0.55)]"
                  />
                )}
                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-3.5 bottom-1.5 left-3.5 h-px origin-left scale-x-0 bg-gradient-to-r from-[#287BFF] to-[#48D8FF] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href="https://digitalageexpo.com/free-ticket"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-white"
          >
            Request Demo
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#071330]/80 text-white backdrop-blur-lg transition hover:border-cyan-400/50 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-[72px] bottom-0 z-40 overflow-y-auto border-t border-cyan-400/15 bg-[#020617]/97 px-6 py-8 backdrop-blur-2xl lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="mx-auto flex max-w-md flex-col gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-2xl border px-5 py-4 text-base font-medium transition",
                      isActive
                        ? "border-cyan-400/40 bg-blue-600/20 text-white"
                        : "border-white/8 bg-white/[0.02] text-slate-200 hover:border-cyan-400/25 hover:text-white"
                    )}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-cyan-300/80" />
                  </Link>
                );
              })}

              <a
                href="https://digitalageexpo.com/free-ticket"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="btn-primary-glow mt-5 flex items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-semibold text-white"
              >
                Request a Demo
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
