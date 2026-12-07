import { Link } from "react-router";
import { COMPANY_PAGES } from "./company/config";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/5 px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-white/40 sm:flex-row">
        <div className="text-shield flex items-center gap-2">
          <img src="/logos/aura-labs-logo.svg" alt="" width={24} height={24} className="h-6 w-6" />
          Aura Labs
        </div>
        <p className="text-shield">&copy; {year} Aura Labs. All rights reserved.</p>
        <a href="mailto:contact@byauralabs.com" className="text-shield hover:text-white/70">
          contact@byauralabs.com
        </a>
      </div>
      <nav className="text-shield mx-auto mt-6 flex w-fit max-w-6xl flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-white/40">
        {COMPANY_PAGES.map((page) => (
          <Link key={page.to} to={page.to} className="hover:text-white/70">
            {page.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
