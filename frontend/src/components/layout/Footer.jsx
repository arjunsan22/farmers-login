import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Sprout } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-20 border-t border-emerald-900/15 bg-[#063e29] text-emerald-50 dark:border-emerald-500/15 dark:bg-[#050d09]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <Sprout className="h-5 w-5" />
            </div>
            <h3 className="font-display text-xl font-bold tracking-wide text-white">
              FARMERS LOGIN
            </h3>
          </div>
          <p className="mb-5 text-sm leading-relaxed text-emerald-100/80">
            AS Mart has been serving farmers for over 76 years—connecting local farms directly to homes with fair pricing and fresh produce.
          </p>
          <div className="space-y-2 text-sm text-emerald-100/85">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-400" /> Near Ettumanoor Temple, Kottayam
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-400" /> +91-9924762476
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-emerald-400" /> arjsan2476@gmail.com
            </p>
          </div>
        </div>

        <div>
          <h4 className="mb-4 font-display text-base font-bold uppercase tracking-wider text-emerald-300">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-sm text-emerald-100/80">
            <li>
              <Link to="/" className="transition hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link to="/shop" className="transition hover:text-white">
                Shop Produce
              </Link>
            </li>
            <li>
              <Link to="/blogs" className="transition hover:text-white">
                Farming Blog
              </Link>
            </li>
            <li>
              <Link to="/contact" className="transition hover:text-white">
                Contact &amp; Terms
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-display text-base font-bold uppercase tracking-wider text-emerald-300">
            Why Farmers Login?
          </h4>
          <p className="mb-4 text-sm leading-relaxed text-emerald-100/80">
            Verified farmers, transparent minimum-price charts, pesticide-free harvest, and instant wallet rewards.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
            Direct Harvest Marketplace &bull; Est. 1948
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-emerald-100/70">
        All Rights Reserved. &copy; {new Date().getFullYear()} Farmers Login &bull; Designed by Arjun Sandhya
      </div>
    </footer>
  );
};
