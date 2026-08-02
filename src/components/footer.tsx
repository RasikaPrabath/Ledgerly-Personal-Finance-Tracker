import { Link } from "@tanstack/react-router";
import {
  Wallet,
  Github,
  Twitter,
  Globe,
  ShieldCheck,
  BookOpen,
  LifeBuoy,
  FileText,
  Code2,
  GitFork,
  AlertCircle,
  BarChart3,
  Zap,
  Users,
} from "lucide-react";

const YEAR = new Date().getFullYear();

const NAV_COLUMNS = [
  {
    label: "Product",
    links: [
      { label: "Features", href: "#features", icon: Zap },
      { label: "Pricing", href: "#pricing", icon: BarChart3 },
      { label: "About", href: "#about", icon: Users },
      { label: "FAQ", href: "#faq", icon: LifeBuoy },
    ],
  },
  {
    label: "Resources",
    links: [
      { label: "Documentation", href: "https://github.com/RasikaPrabath/fullcycle-engineer/blob/main/README.md", icon: BookOpen },
      { label: "Privacy Policy", href: "#", icon: ShieldCheck },
      { label: "Terms of Use", href: "#", icon: FileText },
      { label: "Changelog", href: "https://github.com/RasikaPrabath/fullcycle-engineer/commits/main", icon: GitFork },
    ],
  },
  {
    label: "Open Source",
    links: [
      { label: "GitHub Repo", href: "https://github.com/RasikaPrabath/fullcycle-engineer", icon: Github },
      { label: "Issues & Bugs", href: "https://github.com/RasikaPrabath/fullcycle-engineer/issues", icon: AlertCircle },
      { label: "Contribute", href: "https://github.com/RasikaPrabath/fullcycle-engineer/pulls", icon: Code2 },
      { label: "MIT License", href: "https://github.com/RasikaPrabath/fullcycle-engineer/blob/main/LICENSE", icon: Globe },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative z-10 mt-4">
      {/* Glowing top separator */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.09 0.014 245) 0%, oklch(0.07 0.012 245) 100%)",
        }}
      >
        {/* Ambient blobs */}
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-chart-2/5 rounded-full blur-3xl pointer-events-none" />

        <div className="mx-auto max-w-7xl px-5 lg:px-8 pt-14 pb-8 relative z-10">
          {/* Top Grid: Brand + Nav columns */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
            {/* ── Brand Column ── */}
            <div className="col-span-2 lg:col-span-2">
              <Link to="/" className="flex items-center gap-2.5 group w-fit">
                <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary border border-primary/20 group-hover:bg-primary/25 transition-colors">
                  <Wallet className="size-4" />
                </span>
                <span className="font-extrabold tracking-tight text-lg text-foreground">
                  Ledgerly
                </span>
              </Link>

              <p className="mt-4 text-sm text-muted-foreground max-w-xs leading-relaxed">
                Open-source personal finance tracker. Know where your money went, keep budgets
                honest, and let AI help you improve every month.
              </p>


              {/* Social links */}
              <div className="mt-6 flex items-center gap-3">
                <a
                  href="https://github.com/RasikaPrabath/fullcycle-engineer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid size-8 place-items-center rounded-lg border border-border/30 bg-white/[0.03] text-muted-foreground hover:text-foreground hover:border-border/60 hover:bg-white/[0.06] transition-all duration-200"
                  aria-label="GitHub"
                >
                  <Github className="size-3.5" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid size-8 place-items-center rounded-lg border border-border/30 bg-white/[0.03] text-muted-foreground hover:text-foreground hover:border-border/60 hover:bg-white/[0.06] transition-all duration-200"
                  aria-label="Twitter"
                >
                  <Twitter className="size-3.5" />
                </a>
                <a
                  href="https://github.com/RasikaPrabath/fullcycle-engineer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid size-8 place-items-center rounded-lg border border-border/30 bg-white/[0.03] text-muted-foreground hover:text-foreground hover:border-border/60 hover:bg-white/[0.06] transition-all duration-200"
                  aria-label="Website"
                >
                  <Globe className="size-3.5" />
                </a>
              </div>
            </div>

            {/* ── Nav Columns ── */}
            <div className="col-span-2 lg:col-span-3 grid grid-cols-3 gap-4 sm:gap-6">
              {NAV_COLUMNS.map((col) => (
                <div key={col.label}>
                  <h3 className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-foreground/60 mb-4">
                    {col.label}
                  </h3>
                  <ul className="space-y-2.5">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          target={link.href.startsWith("http") ? "_blank" : undefined}
                          rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="group flex items-center gap-1.5 text-[11px] sm:text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                        >
                          <link.icon className="size-3 shrink-0 opacity-50 group-hover:opacity-100 group-hover:text-primary transition-all" />
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>



          {/* Bottom copyright bar */}
          <div className="mt-8 pt-6 border-t border-border/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <span>© {YEAR} Ledgerly. Open-source personal finance tracker.</span>
              <span>Released under the
                <a
                  href="https://github.com/RasikaPrabath/fullcycle-engineer/blob/main/LICENSE"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline font-bold ml-1"
                >
                  MIT License
                </a>.
              </span>
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="hover:text-foreground transition-colors">
                Privacy
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                Terms
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                Cookies
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
