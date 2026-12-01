import { MapPin } from 'lucide-react';
import { Fraunces, Inter } from 'next/font/google';
import { dbConnect } from '@/lib/mongodb';
import Category from '@/models/Category';
import FooterLinks from './FooterLinks';

const display = Fraunces({ subsets: ['latin'], weight: ['400'], variable: '--font-display' });
const body = Inter({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-body' });

// Blush pink palette — lavender blush footer with a raspberry top rule and plum text.
const PRIMARY   = '#F4C2C2';
const SECONDARY = '#FFF0F5';
const ACCENT    = '#C2185B';
const TEXT      = '#3D2932';
const TEXT_SOFT = 'rgba(61,41,50,0.7)';
const LINE      = PRIMARY;

async function getCategories() {
  await dbConnect();
  const categories = await Category.find({}).select('name slug').lean();
  return JSON.parse(JSON.stringify(categories));
}

export default async function Footer() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP || '919003410378';
  const instagram = process.env.NEXT_PUBLIC_INSTAGRAM ||
    'https://www.instagram.com/p/DOlGxDZkSVA/?srtk=bm5kYXp6N3UwY29n';
  const categories = await getCategories();

  const quickLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
    { label: 'Wishlist', href: '/wishlist' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <footer
      className={`${body.className} mt-16`}
      style={{ background: SECONDARY, borderTop: `1px solid ${ACCENT}` }}
    >
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 sm:grid-cols-12 gap-10 sm:gap-8">

        {/* Brand column */}
        <div className="sm:col-span-4">
          <h3 className={`${display.className} text-2xl leading-tight`} style={{ color: TEXT, fontWeight: 400 }}>
            Sri Dhandhni Boutique
          </h3>
          <p className="text-[11px] font-medium tracking-wide mb-4" style={{ color: ACCENT }}>
            Wholesale &amp; Retail
          </p>

          <p className="flex items-start gap-1.5 text-xs leading-relaxed" style={{ color: TEXT_SOFT }}>
            <MapPin size={13} className="shrink-0 mt-0.5" style={{ color: ACCENT }} />
            28, Samaspiran Street,<br />
            Opp Kalla Street,<br />
            Trichy - 620008
          </p>

          <p className="mt-3 text-xs leading-relaxed" style={{ color: TEXT_SOFT }}>
            <a href="tel:+919003410378" className="hover:opacity-75">9003410378</a><br />
            <a href="mailto:sridhandhniboutique@gmail.com" className="hover:opacity-75">sridhandhniboutique@gmail.com</a>
          </p>

          <p className="inline-flex items-center gap-1.5 mt-4 text-[11px] font-normal tracking-wide" style={{ color: TEXT_SOFT }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: ACCENT }} />
            Online sales only
          </p>
        </div>

        {/* Shop / Quick Links / Connect — accordion on mobile, columns on desktop */}
        <FooterLinks categories={categories} quickLinks={quickLinks} whatsapp={whatsapp} instagram={instagram} />
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: `1px solid ${LINE}` }}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[11px]" style={{ color: TEXT_SOFT }}>
            © {new Date().getFullYear()} Sri Dhandhni Boutique. All rights reserved.
          </p>

          <a
            href="https://www.nexirasolution.in"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-[11px] transition-opacity hover:opacity-75"
            style={{ color: TEXT_SOFT }}
          >
            Designed and developed by
            <span className="font-medium text-[11px] tracking-wide" style={{ color: TEXT }}>
              Nexira Solution
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}