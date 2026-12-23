import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { TilluLogo } from "@/components/ui/TilluLogo";
import { FooterContactForm } from "@/components/forms/FooterContactForm";
import { TILLU_CONTACT } from "@/lib/content";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-[#48D8FF]/18 bg-[#030916] pt-16 pb-10">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden bg-white/10">
        <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
      </div>
      <div
        className="animate-aurora pointer-events-none absolute -bottom-32 left-1/4 h-[320px] w-[540px] rounded-full bg-[#287BFF]/12 blur-[130px]"
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* About Us column matching verified Tillu footer */}
          <div className="lg:col-span-4">
            <Link href="/" aria-label="Tillu Home">
              <TilluLogo />
            </Link>
            <h3 className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-[#48D8FF]">
              About Us
            </h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#A9B8CC]">
              Tillu is a virtual &amp; hybrid events platform that helps
              organizations reach global audiences. Using Tillu, you can start
              hosting online conferences, trade shows, Virtual Museum, job fairs
              &amp; more.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-300">
              <Link href="/privacy" className="underline decoration-white/25 underline-offset-4 transition hover:text-[#48D8FF]">
                Privacy Policy
              </Link>
              <span className="text-slate-600">&amp;</span>
              <Link href="/terms" className="underline decoration-white/25 underline-offset-4 transition hover:text-[#48D8FF]">
                Terms of Use
              </Link>
            </div>
          </div>

          {/* Contact Info column matching verified Tillu footer */}
          <div className="lg:col-span-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#48D8FF]">
              Contact Info
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-slate-200">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#48D8FF]" />
                <a
                  href={`mailto:${TILLU_CONTACT.email}`}
                  className="break-all transition hover:text-[#48D8FF]"
                >
                  {TILLU_CONTACT.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#48D8FF]" />
                <a
                  href={TILLU_CONTACT.phoneHref}
                  className="transition hover:text-[#48D8FF]"
                >
                  {TILLU_CONTACT.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#48D8FF]" />
                <span className="leading-relaxed text-[#A9B8CC]">
                  {TILLU_CONTACT.primaryAddress}
                </span>
              </li>
            </ul>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#A9B8CC]">
              <Link href="/features" className="transition hover:text-[#48D8FF]">
                Features
              </Link>
              <Link href="/pricing" className="transition hover:text-[#48D8FF]">
                Pricing
              </Link>
              <Link href="/about" className="transition hover:text-[#48D8FF]">
                About Us
              </Link>
              <Link href="/gallery" className="transition hover:text-[#48D8FF]">
                Gallery
              </Link>
              <Link href="/blog" className="transition hover:text-[#48D8FF]">
                Blog
              </Link>
              <Link href="/workspace" className="transition hover:text-[#48D8FF]">
                Client Portal
              </Link>
              <Link href="/admin" className="transition hover:text-[#48D8FF]">
                Admin
              </Link>
            </div>
          </div>

          {/* Live Backend-Connected Contact Us Form matching verified Tillu footer */}
          <div className="lg:col-span-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#48D8FF]">
              Contact Us
            </h3>
            <div className="mt-5">
              <FooterContactForm />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {year} Tillu. All rights reserved.</p>
          <a
            href="https://tillu.co.uk/"
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-[#48D8FF]"
          >
            tillu.co.uk
          </a>
        </div>
      </div>
    </footer>
  );
}
