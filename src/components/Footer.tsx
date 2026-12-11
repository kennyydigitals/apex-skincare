import { Instagram, Facebook, Mail, Phone, MapPin, Sparkles, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { replaceBrokenImage } from '@/lib/productImages';
import { hasOpenBeautyFactsImages } from '@/productImageOverrides';

export default function Footer({ onNavigate, onTrackOrder }: { onNavigate: (filter: { type: string; value: string }) => void; onTrackOrder: () => void }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer className="bg-stone-900 text-stone-300">
      {/* Newsletter */}
      <div className="border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-4 py-10 sm:py-12 grid md:grid-cols-2 gap-6 items-center">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-green-500" />
              <h3 className="text-lg sm:text-xl font-bold text-white">Join the glow club</h3>
            </div>
            <p className="text-sm text-stone-400">Get 10% off your first order plus exclusive skincare tips and early access to sales.</p>
          </div>
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
            />
            <button
              type="submit"
              className={`px-6 py-3 rounded-xl font-medium transition-colors whitespace-nowrap ${subscribed ? 'bg-emerald-600 text-white' : 'bg-green-600 text-white hover:bg-green-700'}`}
            >
              {subscribed ? 'Subscribed!' : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>

      {/* Links */}
      <div className="max-w-7xl mx-auto px-4 py-10 sm:py-12 grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Shop</h4>
          <ul className="space-y-2.5">
            <li><button onClick={() => onNavigate({ type: 'productType', value: 'Cleansers' })} className="text-sm text-stone-400 hover:text-white transition-colors">Cleansers</button></li>
            <li><button onClick={() => onNavigate({ type: 'productType', value: 'Serums' })} className="text-sm text-stone-400 hover:text-white transition-colors">Serums</button></li>
            <li><button onClick={() => onNavigate({ type: 'productType', value: 'Moisturizers' })} className="text-sm text-stone-400 hover:text-white transition-colors">Moisturizers</button></li>
            <li><button onClick={() => onNavigate({ type: 'productType', value: 'Sunscreen' })} className="text-sm text-stone-400 hover:text-white transition-colors">Sunscreen</button></li>
            <li><button onClick={() => onNavigate({ type: 'bestsellers', value: '' })} className="text-sm text-stone-400 hover:text-white transition-colors">Bestsellers</button></li>
            <li><button onClick={() => onNavigate({ type: 'sale', value: '' })} className="text-sm text-green-400 hover:text-green-300 transition-colors">Sale</button></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Help</h4>
          <ul className="space-y-2.5">
            <li><button onClick={onTrackOrder} className="text-sm text-stone-400 hover:text-white transition-colors text-left">Track your order</button></li>
            <li><a href="https://wa.me/2349119892036?text=Hello! I'd like to know about shipping and delivery." target="_blank" rel="noopener noreferrer" className="text-sm text-stone-400 hover:text-white transition-colors">Shipping & delivery</a></li>
            <li><a href="https://wa.me/2349119892036?text=Hello! I'd like to know about returns and exchanges." target="_blank" rel="noopener noreferrer" className="text-sm text-stone-400 hover:text-white transition-colors">Returns & exchanges</a></li>
            <li><a href="https://wa.me/2349119892036?text=Hello! I have a question." target="_blank" rel="noopener noreferrer" className="text-sm text-stone-400 hover:text-white transition-colors">FAQs</a></li>
            <li><a href="mailto:apexskincare332@gmail.com" className="text-sm text-stone-400 hover:text-white transition-colors">Contact us</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">About</h4>
          <ul className="space-y-2.5">
            <li><a href="https://wa.me/2349119892036?text=Hello! I'd like to hear your story." target="_blank" rel="noopener noreferrer" className="text-sm text-stone-400 hover:text-white transition-colors">Our story</a></li>
            <li><a href="https://wa.me/2349119892036?text=Hello! Tell me about your authenticity guarantee." target="_blank" rel="noopener noreferrer" className="text-sm text-stone-400 hover:text-white transition-colors">Authenticity guarantee</a></li>
            <li><a href="https://wa.me/2349119892036?text=Hello! I'm interested in wholesale." target="_blank" rel="noopener noreferrer" className="text-sm text-stone-400 hover:text-white transition-colors">Wholesale</a></li>
            <li><a href="https://wa.me/2349119892036?text=Hello! I'd like to partner with you." target="_blank" rel="noopener noreferrer" className="text-sm text-stone-400 hover:text-white transition-colors">Partner with us</a></li>
            <li><a href="https://www.tiktok.com/@nedu_official4" target="_blank" rel="noopener noreferrer" className="text-sm text-stone-400 hover:text-white transition-colors">Blog</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Visit us</h4>
          <ul className="space-y-3">
            <li className="flex items-start gap-2 text-sm text-stone-400">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-green-500" />
              <a
                href="https://maps.google.com/?q=Main+Market+Onitsha+Anambra+Nigeria"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Shop B3/B4 Kano Street, Main Market, Onitsha, Anambra
              </a>
            </li>
            <li className="flex items-center gap-2 text-sm text-stone-400">
              <MessageCircle className="w-4 h-4 shrink-0 text-green-500" />
              <a
                href="https://wa.me/2349119892036"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                WhatsApp: 09119892036
              </a>
            </li>
            <li className="flex items-center gap-2 text-sm text-stone-400">
              <Mail className="w-4 h-4 shrink-0 text-green-500" />
              <a
                href="mailto:apexskincare332@gmail.com"
                className="hover:text-white transition-colors"
              >
                apexskincare332@gmail.com
              </a>
            </li>
          </ul>
          <div className="flex gap-3 mt-4">
            <a href="https://www.tiktok.com/@nedu_official4" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-stone-800 flex items-center justify-center hover:bg-green-600 transition-colors" aria-label="TikTok">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
            </a>
            <a href="https://www.facebook.com/100078922730895" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-stone-800 flex items-center justify-center hover:bg-green-600 transition-colors" aria-label="Facebook">
              <Facebook className="w-4.5 h-4.5" />
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-stone-800 flex items-center justify-center hover:bg-green-600 transition-colors" aria-label="Instagram">
              <Instagram className="w-4.5 h-4.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm flex items-center gap-2">
            <img
              src="/Black_and_White_Modern_T_Initials_Logo__3_-removebg-preview.png"
              alt="Apex Skincare logo"
              onError={(event) => replaceBrokenImage(event.currentTarget)}
              className="w-8 h-8 object-contain"
            />
            <span className="text-xl font-bold text-white">apex<span className="text-green-500"> skincare</span></span>
          </div>
          <p className="text-xs text-stone-500">© 2026 Apex Skincare. All rights reserved. Buy from us, buy PEACE.</p>
        </div>
        {hasOpenBeautyFactsImages && (
          <p className="max-w-7xl mx-auto px-4 pb-6 text-center text-[10px] text-stone-500">
            Some product images are sourced from{' '}
            <a href="https://world.openbeautyfacts.org/" target="_blank" rel="noopener noreferrer" className="underline hover:text-stone-300">
              Open Beauty Facts contributors
            </a>{' '}
            are licensed under{' '}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer" className="underline hover:text-stone-300">
              CC BY-SA 3.0
            </a>
            . Open Beauty Facts database content is available under the{' '}
            <a href="https://opendatacommons.org/licenses/odbl/1.0/" target="_blank" rel="noopener noreferrer" className="underline hover:text-stone-300">
              ODbL 1.0
            </a>
            .
          </p>
        )}
      </div>
    </footer>
  );
}
