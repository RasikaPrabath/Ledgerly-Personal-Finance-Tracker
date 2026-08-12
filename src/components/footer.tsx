import { Link } from "@tanstack/react-router";
import { Wallet, Github, Twitter, Globe } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 mt-8 border-t border-[#d2e9e2] text-[#0a4a35]">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-12">
        {/* Top: Logo + nav columns */}
        <div className="grid gap-10 grid-cols-2 lg:grid-cols-5">
          {/* Brand column */}
          <div className="col-span-2 lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group w-fit">
              <span className="grid size-9 place-items-center rounded-xl bg-[#0a4a35] text-white shadow-xs">
                <Wallet className="size-4" />
              </span>
              <span className="font-bold text-xl tracking-tight text-[#0a4a35]">Ledgerly</span>
            </Link>
            <p className="text-sm text-[#0a4a35]/85 max-w-sm leading-relaxed font-normal">
              Open-source, self-hosted friendly personal finance engine designed to let you see your
              habits without sacrificing your data privacy.
            </p>
            <div className="flex gap-4 pt-1">
              <a
                href="https://github.com/RasikaPrabath/fullcycle-engineer"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
              >
                <Github className="size-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
              >
                <Twitter className="size-5" />
              </a>
              <a href="#" className="text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors">
                <Globe className="size-5" />
              </a>
            </div>
          </div>

          {/* Nav columns container - grouped to be horizontal on mobile */}
          <div className="col-span-2 lg:col-span-3 grid grid-cols-3 gap-4 sm:gap-6">
            {/* Product Column */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0a4a35]">
                Product
              </h3>
              <ul className="mt-3.5 space-y-2">
                <li>
                  <a
                    href="#features"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#pricing"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    Pricing
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    Changelog
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    Roadmap
                  </a>
                </li>
              </ul>
            </div>

            {/* Resources Column */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0a4a35]">
                Resources
              </h3>
              <ul className="mt-3.5 space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    Doc.
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    Hosting
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    Privacy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    Terms
                  </a>
                </li>
              </ul>
            </div>

            {/* Developers Column */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0a4a35]">
                Devs
              </h3>
              <ul className="mt-3.5 space-y-2">
                <li>
                  <a
                    href="https://github.com/RasikaPrabath/fullcycle-engineer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    API
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    Issues
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-normal text-[#0a4a35]/80 hover:text-[#0a4a35] transition-colors"
                  >
                    Contrib.
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-10 pt-6 border-t border-[#d2e9e2] flex flex-row items-center justify-between gap-4 text-xs font-normal text-[#0a4a35]/75 w-full">
          <p>
            © {new Date().getFullYear()} Ledgerly.{" "}
            <span className="hidden sm:inline">Released under the MIT License.</span>
          </p>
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
