import React, { useState } from 'react';
import { Mail, Phone, MapPin, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-8 border-t border-stone-850" id="store-footer">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Footer Top: Newsletter and Brand Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pb-12 border-b border-stone-800">
          
          <div className="lg:col-span-2 flex flex-col justify-center">
            <h3 className="font-serif text-2xl font-semibold text-white tracking-wide">
              Join Our Culinary Journey
            </h3>
            <p className="mt-2 text-stone-400 text-sm max-w-xl">
              Subscribe to receive updates on fresh batches, seasonal delicacies, traditional South Indian recipes, and exclusive store discounts.
            </p>
          </div>

          <div className="flex items-center">
            {subscribed ? (
              <div className="w-full rounded-xl bg-emerald-950/30 border border-emerald-800/30 p-4 text-center text-sm font-semibold text-emerald-400">
                🎉 Thank you! You've been subscribed to our newsletter.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex w-full items-center gap-2">
                <div className="relative flex-grow">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-stone-500" />
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder-stone-500 outline-none transition-colors focus:border-accent"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-accent hover:bg-accent-hover text-stone-950 px-5 py-2.5 text-sm font-bold tracking-wide transition-all shadow-md shadow-accent/10 hover:shadow-accent/20 cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Footer Middle: Grid of Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 py-12">
          
          {/* Col 1: About & Story */}
          <div className="flex flex-col gap-4">
            <span className="font-serif text-xl font-bold text-white tracking-tight">
              Vinoth Store
            </span>
            <p className="text-sm text-stone-400 leading-relaxed">
              Serving traditional South Indian flavours since 1994. From the crispiness of hand-rolled Appalams to the melt-in-mouth goodness of Ghee Mysore Pak, we bring you grandmother's recipes with modern premium packaging.
            </p>
            <span className="text-sm font-semibold text-accent italic">
              Vanakkam &amp; Nandri!
            </span>
          </div>

          {/* Col 2: Locations & Hours */}
          <div className="flex flex-col gap-3.5">
            <span className="text-sm font-extrabold uppercase tracking-wider text-white">
              Our Boutiques
            </span>
            <ul className="flex flex-col gap-3 text-sm text-stone-400 leading-relaxed">
              <li className="flex gap-2">
                <MapPin className="h-4.5 w-4.5 shrink-0 text-accent" />
                <span>
                  <strong>Madurai:</strong> 12, East Masi Street, Madurai - 625001, Tamil Nadu.
                </span>
              </li>
              <li className="flex gap-2">
                <MapPin className="h-4.5 w-4.5 shrink-0 text-accent" />
                <span>
                  <strong>Chennai:</strong> 45, Usman Road, T. Nagar, Chennai - 600017.
                </span>
              </li>
              <li className="text-stone-500 mt-1">
                Open Daily: 9:00 AM – 9:00 PM
              </li>
            </ul>
          </div>

          {/* Col 3: Support & contact */}
          <div className="flex flex-col gap-3.5">
            <span className="text-sm font-extrabold uppercase tracking-wider text-white">
              Customer Concierge
            </span>
            <ul className="flex flex-col gap-3 text-sm text-stone-400">
              <li className="flex items-center gap-2">
                <Phone className="h-4.5 w-4.5 text-accent" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4.5 w-4.5 text-accent" />
                <span>support@vinothappalam.com</span>
              </li>
              <li className="text-stone-500 mt-1">
                For bulk pricing, custom corporate gifting hampers, or wedding orders, drop us a line.
              </li>
            </ul>
          </div>

          {/* Col 4: Cultural Tradition Trivia */}
          <div className="flex flex-col gap-3.5 bg-stone-950/40 rounded-2xl p-5 border border-stone-850/50">
            <span className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-red-500" /> Heritage Trivia
            </span>
            <p className="text-xs text-stone-400 leading-relaxed italic">
              "In traditional South Indian banana leaf feasts (Sadya), Appalams are served on the bottom left. Folding the leaf inward from top to bottom at the end signifies appreciation and complete satisfaction!"
            </p>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-stone-850 text-sm text-stone-500">
          <div>
            © {new Date().getFullYear()} Vinoth Appalam Store. Handcrafted in Tamil Nadu. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs text-stone-400">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" /> 100% Secure Checkout
            </span>
            {/* Secure Payment Badges Mock */}
            <div className="flex items-center gap-2 opacity-60">
              <div className="bg-stone-800 px-2 py-0.5 rounded text-[10px] font-bold text-white tracking-widest">VISA</div>
              <div className="bg-stone-800 px-2 py-0.5 rounded text-[10px] font-bold text-white tracking-widest">MC</div>
              <div className="bg-stone-800 px-2 py-0.5 rounded text-[10px] font-bold text-white tracking-widest">UPI</div>
              <div className="bg-stone-800 px-2 py-0.5 rounded text-[10px] font-bold text-white tracking-widest">RUPAY</div>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
};
