import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { TilluLogo } from "@/components/ui/TilluLogo";
import { FooterContactForm } from "@/components/forms/FooterContactForm";
import { TILLU_CONTACT } from "@/lib/content";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#190134] pt-16 pb-10">
      <div
        className="pointer-events-none absolute -bottom-32 left-1/4 h-[320px] w-[540px] rounded-full bg-[#4c1d95]/30 blur-[130px]"
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* About Us column matching official Tillu footer */}
          <div className="lg:col-span-4">
            <Link href="/" aria-label="Tillu Home">
              <TilluLogo />
            </Link>
            <h3 className="mt-6 text-sm font-bold text-white">About Us</h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/80">
              Tillu is a virtual &amp; hybrid events platform that helps
              organizations reach global audiences. Using Tillu, you can start
              hosting online conferences, trade shows, Virtual Museum, job fairs
              &amp; more.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-xs text-white/85">
              <Link
                href="/privacy"
                className="underline decoration-white/40 underline-offset-4 transition hover:text-[#FFC400]"
              >
                Privacy Policy
              </Link>
              <span className="text-white/45">&amp;</span>
              <Link
                href="/terms"
                className="underline decoration-white/40 underline-offset-4 transition hover:text-[#FFC400]"
              >
                Terms of Use
              </Link>
            </div>
          </div>

          {/* Contact Info column matching official Tillu footer */}
          <div className="lg:col-span-4">
            <h3 className="text-sm font-bold text-white">Contact Info</h3>
            <ul className="mt-5 space-y-4 text-sm text-white/90">
              <li className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#190134]">
                  <Mail className="h-4 w-4" />
                </span>
                <a
                  href={`mailto:${TILLU_CONTACT.email}`}
                  className="mt-1 break-all transition hover:text-[#FFC400]"
                >
                  {TILLU_CONTACT.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#190134]">
                  <Phone className="h-4 w-4" />
                </span>
                <a
                  href={TILLU_CONTACT.phoneHref}
                  className="mt-1 transition hover:text-[#FFC400]"
                >
                  {TILLU_CONTACT.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#190134]">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="mt-0.5 leading-relaxed text-white/80">
                  {TILLU_CONTACT.primaryAddress}
                </span>
              </li>
            </ul>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/75">
              <Link href="/features" className="transition hover:text-[#FFC400]">
                Features
              </Link>
              <Link href="/pricing" className="transition hover:text-[#FFC400]">
                Pricing
              </Link>
              <Link href="/about" className="transition hover:text-[#FFC400]">
                About Us
              </Link>
              <Link href="/gallery" className="transition hover:text-[#FFC400]">
                Gallery
              </Link>
              <Link href="/blog" className="transition hover:text-[#FFC400]">
                Blog
              </Link>
              <Link href="/workspace" className="transition hover:text-[#FFC400]">
                Client Portal
              </Link>
              <Link href="/admin" className="transition hover:text-[#FFC400]">
                Admin
              </Link>
            </div>
          </div>

          {/* Contact Us Form matching official Tillu footer */}
          <div className="lg:col-span-4">
            <h3 className="text-sm font-bold text-white">Contact Us</h3>
            <div className="mt-5">
              <FooterContactForm />
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-white/15 pt-7 text-xs text-white/60">
          <p>© {year} Tillu. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
