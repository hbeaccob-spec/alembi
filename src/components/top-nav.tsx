"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Transfers", href: "/" },
  { label: "Gap Analysis", href: "/gap-analysis" },
  { label: "Parameters", href: "/parameters" },
  { label: "Reports", href: "/reports" },
];

export function TopNav({ projectContext }: { projectContext?: string }) {
  const pathname = usePathname();

  return (
    <header className="border-b border-border/60 bg-card/80 backdrop-blur-sm px-6 py-0 sticky top-0 z-50">
      <div className="flex items-center justify-between h-14">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <svg viewBox="0 0 120 140" className="w-8 h-9" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M46 8C46 3.58 49.58 0 54 0h12c4.42 0 8 3.58 8 8v4H46V8z" fill="none" stroke="hsl(var(--primary))" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
              <ellipse cx="60" cy="10" rx="14" ry="8" fill="none" stroke="hsl(var(--primary))" strokeWidth="8"/>
              <path d="M46 16L16 130c-1.5 5.5 2.5 10 8 10h72c5.5 0 9.5-4.5 8-10L74 16" fill="none" stroke="hsl(var(--primary))" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="52" cy="95" r="8" fill="hsl(var(--primary))" opacity="0.4"/>
              <circle cx="72" cy="108" r="5" fill="hsl(var(--primary))" opacity="0.3"/>
            </svg>
            <span className="font-bold text-[15px] tracking-tight text-foreground">ALEMBI</span>
          </Link>
          {/* Nav links */}
          <nav className="flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {projectContext && (
            <span className="text-xs text-muted-foreground truncate max-w-[300px]">
              {projectContext}
            </span>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/30 flex items-center justify-center text-xs font-bold text-primary">
              HB
            </div>
            <span className="text-sm text-foreground/80">Unither</span>
          </div>
        </div>
      </div>
    </header>
  );
}
