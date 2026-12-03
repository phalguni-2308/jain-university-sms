import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import logoAsset from "@/assets/jain-university-logo.jpeg.asset.json";

const sectionLinks = [
  { label: "About", hash: "about" },
  { label: "Faculties", hash: "programs" },
  { label: "At a glance", hash: "numbers" },
  { label: "Contact", hash: "contact" },
];

export function SiteHeader({ active }: { active?: "verify" }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link
          to="/"
          className="site-brand"
          aria-label="JAIN University home"
          onClick={() => setMenuOpen(false)}
        >
          <img src={logoAsset.url} alt="JAIN University" />
          <span className="site-brand__rule" aria-hidden="true" />
          <span className="site-brand__caption">Deemed-to-be University</span>
        </Link>

        <nav className="site-nav" aria-label="Main navigation">
          {sectionLinks.map((item) => (
            <Link key={item.hash} to="/" hash={item.hash}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-header__actions">
          <Button asChild size="sm" className="site-header__cta">
            <Link to="/verify" data-active={active === "verify"}>
              Verify a student <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="site-menu-toggle"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      <nav className="site-mobile-menu" data-open={menuOpen} aria-label="Mobile navigation">
        {sectionLinks.map((item) => (
          <Link
            key={item.hash}
            to="/"
            hash={item.hash}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <span>© {new Date().getFullYear()} JAIN (Deemed-to-be University)</span>
        <div className="site-footer__links">
          <Link to="/">University</Link>
          <Link to="/verify">Student verification</Link>
          <a href="https://www.jainuniversity.ac.in/" target="_blank" rel="noreferrer">
            Official website
          </a>
        </div>
      </div>
    </footer>
  );
}