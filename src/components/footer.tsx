import { Link } from "@tanstack/react-router";
import { Wallet, Github, Twitter, Globe } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 mt-8 border-t border-border/20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-14">
        {/* Top: Logo + nav columns */}
        <div className="grid gap-10 grid-cols-2 lg:grid-cols-5">
          {/* Brand column */}
          <div className="col-span-2 lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 group w-fit">
              <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary border border-primary/20">
                <Wallet className="size-4" />
              </span>
              <span className="font-bold tracking-tight text-foreground">Ledgerly</span>
            </Link>
            <p className="mt-4 text-sm text-muted-foreground max-w-sm leading-relaxed">
              Open-source, self-hosted friendly personal finance engine designed to let you see your
              habits without sacrificing your data privacy.
            </p>
            <div className="mt-6 flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <Github className="size-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <Twitter className="size-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <Globe className="size-5" />
              </a>
            </div>
          </div>

          {/* Nav columns container - grouped to be horizontal on mobile */}
          <div className="col-span-2 lg:col-span-3 grid grid-cols-3 gap-4 sm:gap-6">
            {/* Product Column */}
            <div>
              <h3 className="text-[11px] sm:text-xs md:text-sm font-bold uppercase tracking-wider text-foreground">Product</h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href="#features"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#pricing"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Pricing
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Changelog
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Roadmap
                  </a>
                </li>
              </ul>
            </div>

            {/* Resources Column */}
            <div>
              <h3 className="text-[11px] sm:text-xs md:text-sm font-bold uppercase tracking-wider text-foreground">
                Resources
              </h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Doc.
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Hosting
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Privacy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Terms
                  </a>
                </li>
              </ul>
            </div>

            {/* Developers Column */}
            <div>
              <h3 className="text-[11px] sm:text-xs md:text-sm font-bold uppercase tracking-wider text-foreground">
                Devs
              </h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    API
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Issues
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Contrib.
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-8 border-t border-border/10 flex flex-row items-center justify-between gap-4 text-xs text-muted-foreground w-full">
          <p>© {new Date().getFullYear()} Ledgerly. <span className="hidden sm:inline">Released under the MIT License.</span></p>
          <div className="flex gap-4">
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
