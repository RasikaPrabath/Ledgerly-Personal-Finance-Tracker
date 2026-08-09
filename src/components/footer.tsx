import { Link } from "@tanstack/react-router";
import { Wallet, Github, Twitter, Globe } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 mt-8 border-t border-[#d2e9e2] text-[#0a4a35]">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-14">
        {/* Top: Logo + nav columns */}
        <div className="grid gap-10 grid-cols-2 lg:grid-cols-5">
          {/* Brand column */}
          <div className="col-span-2 lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group w-fit">
              <span className="grid size-9 place-items-center rounded-xl bg-[#0a4a35] text-white shadow-xs">
                <Wallet className="size-4" />
              </span>
              <span className="font-extrabold text-xl tracking-tight text-[#0a4a35]">Ledgerly</span>
            </Link>
            <p className="text-sm text-[#0a4a35] max-w-sm leading-relaxed font-semibold">
              Open-source, self-hosted friendly personal finance engine designed to let you see your
              habits without sacrificing your data privacy.
            </p>
            <div className="flex gap-4 pt-1">
              <a href="https://github.com/RasikaPrabath/fullcycle-engineer" target="_blank" rel="noopener noreferrer" className="text-[#0a4a35] hover:opacity-80 transition-opacity">
                <Github className="size-5" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-[#0a4a35] hover:opacity-80 transition-opacity">
                <Twitter className="size-5" />
              </a>
              <a href="#" className="text-[#0a4a35] hover:opacity-80 transition-opacity">
                <Globe className="size-5" />
              </a>
            </div>
          </div>

          {/* Nav columns container - grouped to be horizontal on mobile */}
          <div className="col-span-2 lg:col-span-3 grid grid-cols-3 gap-4 sm:gap-6">
            {/* Product Column */}
            <div>
              <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#0a4a35]">Product</h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href="#features"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#pricing"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    Pricing
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    Changelog
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    Roadmap
                  </a>
                </li>
              </ul>
            </div>

            {/* Resources Column */}
            <div>
              <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#0a4a35]">
                Resources
              </h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    Doc.
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    Hosting
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    Privacy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    Terms
                  </a>
                </li>
              </ul>
            </div>

            {/* Developers Column */}
            <div>
              <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#0a4a35]">
                Devs
              </h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href="https://github.com/RasikaPrabath/fullcycle-engineer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    API
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    Issues
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-xs sm:text-sm font-bold text-[#0a4a35] hover:opacity-75 transition-opacity"
                  >
                    Contrib.
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-8 border-t border-[#d2e9e2] flex flex-row items-center justify-between gap-4 text-xs font-bold text-[#0a4a35] w-full">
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
