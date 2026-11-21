"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/lib/site";
import { SubscribeLink } from "./Subscribe";

export function Masthead() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu after navigating.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="masthead">
      <div className="wrap masthead__inner">
        <Link className="wordmark" href="/" aria-label="Johnnie L. Watlington, home">
          <span className="wordmark__mono" aria-hidden="true">
            JLW
          </span>
          <span className="wordmark__name">Johnnie L. Watlington</span>
        </Link>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
        >
          Menu
        </button>
        <nav id="site-nav" className={`nav${open ? " is-open" : ""}`} aria-label="Main">
          {nav.map((item) => {
            const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} aria-current={current ? "page" : undefined}>
                {item.label}
              </Link>
            );
          })}
          <SubscribeLink className="nav__cta">Get his letters</SubscribeLink>
        </nav>
      </div>
    </header>
  );
}
