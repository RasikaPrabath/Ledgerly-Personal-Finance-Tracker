import { Link } from "@tanstack/react-router";
import { Wallet, Github, Twitter, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export function Footer({ isLanding = false }: { isLanding?: boolean }) {
  return (
    <footer
      className={cn(
        "relative z-10 mt-6 lg:mt-8 border-t",
        isLanding
          ? "border-white/8 text-white max-lg:bg-[#0a0b0e]/90 max-lg:backdrop-blur-xl max-lg:border-white/10"
          : "border-border text-foreground max-lg:bg-[#0a0b0e]/90 max-lg:backdrop-blur-xl max-lg:border-white/10",
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
        {/* Top: Logo + nav columns */}
        <div className="grid gap-6 lg:gap-10 grid-cols-1 lg:grid-cols-5">
          {/* Brand column */}
          <div className="lg:col-span-2 space-y-2.5 sm:space-y-3 lg:space-y-4">
            <Link to="/" className="flex items-center gap-2 group w-fit">
              <span
                className={cn(
                  "grid size-7 sm:size-8 lg:size-9 place-items-center rounded-lg lg:rounded-xl shadow-xs",
                  isLanding
                    ? "bg-white/10 border border-white/15 text-white"
                    : "bg-[#1c1c1e] dark:bg-white text-white dark:text-[#0c0d0e]",
                )}
              >
                <Wallet className="size-3.5 sm:size-4" />
              </span>
              <span
                className={cn(
                  "font-bold text-base sm:text-lg lg:text-xl tracking-tight",
                  isLanding ? "text-white" : "text-foreground",
                )}
              >
                Ledgerly
              </span>
            </Link>
            <p
              className={cn(
                "text-xs sm:text-sm max-w-sm leading-snug sm:leading-relaxed font-normal opacity-90",
                isLanding ? "text-slate-400" : "text-muted-foreground",
              )}
            >
              Open-source, self-hosted friendly personal finance engine designed to let you see your
              habits without sacrificing your data privacy.
            </p>
            <div className="flex gap-3.5 lg:gap-4 pt-0.5 lg:pt-1">
              <a
                href="https://github.com/RasikaPrabath/fullcycle-engineer"
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "transition-colors",
                  isLanding
                    ? "text-slate-500 hover:text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Github className="size-4 lg:size-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "transition-colors",
                  isLanding
                    ? "text-slate-500 hover:text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Twitter className="size-4 lg:size-5" />
              </a>
              <a
                href="#"
                className={cn(
                  "transition-colors",
                  isLanding
                    ? "text-slate-500 hover:text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Globe className="size-4 lg:size-5" />
              </a>
            </div>
          </div>

          {/* Nav columns container - grouped to be horizontal on mobile */}
          <div className="lg:col-span-3 grid grid-cols-3 gap-3 sm:gap-6 pt-1 lg:pt-0">
            {/* Product Column */}
            <div>
              <h3
                className={cn(
                  "text-[11px] sm:text-xs font-semibold uppercase tracking-wider",
                  isLanding ? "text-slate-300" : "text-foreground",
                )}
              >
                Product
              </h3>
              <ul className="mt-2 sm:mt-3.5 space-y-1.5 sm:space-y-2">
                {[
                  { label: "Features", href: "#features" },
                  { label: "Pricing", href: "#pricing" },
                  { label: "Changelog", href: "#" },
                  { label: "Roadmap", href: "#" },
                ].map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className={cn(
                        "text-xs sm:text-sm font-normal transition-colors",
                        isLanding
                          ? "text-slate-500 hover:text-white"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources Column */}
            <div>
              <h3
                className={cn(
                  "text-[11px] sm:text-xs font-semibold uppercase tracking-wider",
                  isLanding ? "text-slate-300" : "text-foreground",
                )}
              >
                Resources
              </h3>
              <ul className="mt-2 sm:mt-3.5 space-y-1.5 sm:space-y-2">
                {[
                  { label: "Doc.", href: "#" },
                  { label: "Hosting", href: "#" },
                  { label: "Privacy", href: "#" },
                  { label: "Terms", href: "#" },
                ].map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className={cn(
                        "text-xs sm:text-sm font-normal transition-colors",
                        isLanding
                          ? "text-slate-500 hover:text-white"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Developers Column */}
            <div>
              <h3
                className={cn(
                  "text-[11px] sm:text-xs font-semibold uppercase tracking-wider",
                  isLanding ? "text-slate-300" : "text-foreground",
                )}
              >
                Devs
              </h3>
              <ul className="mt-2 sm:mt-3.5 space-y-1.5 sm:space-y-2">
                {[
                  {
                    label: "GitHub",
                    href: "https://github.com/RasikaPrabath/fullcycle-engineer",
                    external: true,
                  },
                  { label: "API", href: "#" },
                  { label: "Issues", href: "#" },
                  { label: "Contrib.", href: "#" },
                ].map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                      className={cn(
                        "text-xs sm:text-sm font-normal transition-colors",
                        isLanding
                          ? "text-slate-500 hover:text-white"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div
          className={cn(
            "mt-5 sm:mt-10 pt-4 sm:pt-6 border-t flex flex-col sm:flex-row items-center sm:justify-between gap-2 sm:gap-4 text-[11px] sm:text-xs font-normal w-full text-center sm:text-left",
            isLanding ? "border-white/8 text-slate-500" : "border-border text-muted-foreground",
          )}
        >
          <p>
            © {new Date().getFullYear()} Ledgerly.{" "}
            <span className="hidden sm:inline">Released under the MIT License.</span>
          </p>
          <div className="flex gap-3 sm:gap-4">
            <a href="#" className="hover:underline">
              Privacy
            </a>
            <a href="#" className="hover:underline">
              Terms
            </a>
            <a href="#" className="hover:underline">
              Cookies
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
