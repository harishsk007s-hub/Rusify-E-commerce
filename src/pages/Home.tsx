import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Award, Sparkles, Star } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';

interface HomeProps {
  products: Product[];
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, weight: number) => void;
}

export const Home: React.FC<HomeProps> = ({
  products,
  wishlist,
  onToggleWishlist,
  onAddToCart,
}) => {

  const bestSellers = products.filter((p) => p.bestSeller).slice(0, 4);
  const featuredCombos = products.filter((p) => p.category === 'combos').slice(0, 2);
  const featuredOffers = products.filter((p) => p.category === 'offers').slice(0, 2);

  const testimonials = [
    {
      name: "Meenakshi Sundaram",
      role: "Verified Buyer, Chennai",
      comment: "The pepper appalam took me back to my grandmother's house in Madurai. Extremely crisp, low oil absorption, and authentic spices!",
      rating: 5,
    },
    {
      name: "Karthik Raja",
      role: "Verified Buyer, Bangalore",
      comment: "The Tirunelveli Halwa is absolute heaven. Just warm it up for 10 seconds. Absolutely premium ghee flavor!",
      rating: 5,
    },
    {
      name: "Priyanjali Sen",
      role: "Verified Buyer, Mumbai",
      comment: "My kids love the Sprouted Ragi Laddus. A healthy snack option that actually tastes incredible. Highly recommend this store!",
      rating: 5,
    },
  ];

  return (
    <div className="overflow-hidden">
      
      {/* Editorial Luxury Hero Section */}
      <section className="relative bg-gradient-to-br from-stone-50 via-luxury-bg to-stone-100/50 py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#e5e5e0_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Hero Text Content */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-bold tracking-wider text-primary uppercase"
              >
                <Sparkles className="h-3.5 w-3.5" /> Traditional Madurai Handcrafts
              </motion.span>

              <motion.h2
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="font-editorial text-5xl sm:text-7xl lg:text-8xl font-bold tracking-tight text-stone-900 mt-6 leading-[1.05]"
              >
                The Pure Taste of <br />
                <span className="text-primary italic">South Indian</span> Heritage.
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-stone-600 text-base sm:text-lg lg:text-xl mt-6 leading-relaxed max-w-xl"
              >
                Experience the authentic crispness of hand-rolled Appalams, rich ghee-laden sweets, 
                stone-ground spice powders, and sun-dried vadagams. Handcrafted in Madurai by local women artisans, shipped fresh to your doorstep.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
              >
                <Link
                  to="/product"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-primary hover:bg-primary-hover text-white px-10 py-4.5 text-base sm:text-lg font-extrabold tracking-wide transition-all shadow-lg shadow-primary/20 hover:shadow-primary/30"
                  id="hero-shop-btn"
                >
                  Shop the Collection <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  to="/combo-packs"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-white border border-stone-200 hover:border-stone-300 text-stone-700 px-10 py-4.5 text-base sm:text-lg font-extrabold tracking-wide transition-all"
                >
                  Explore Gift Boxes
                </Link>
              </motion.div>

              {/* Trust Badges */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="mt-12 flex flex-wrap items-center gap-6 text-xs text-stone-500 pt-6 border-t border-stone-200/60 w-full"
              >
                <span className="flex items-center gap-1.5 font-semibold">
                  <Award className="h-4.5 w-4.5 text-accent" /> 100% Traditional Recipes
                </span>
                <span className="flex items-center gap-1.5 font-semibold">
                  <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" /> Preservative-Free Batches
                </span>
              </motion.div>
            </div>

            {/* Hero Right Visual Column */}
            <div className="lg:col-span-5 hidden lg:block relative">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="relative mx-auto w-full max-w-[380px] aspect-square rounded-[2rem] bg-gradient-to-tr from-accent/25 via-stone-200 to-white/40 border border-white p-6 shadow-2xl shadow-stone-300/40"
              >
                {/* Decorative floating shapes */}
                <div className="absolute -top-6 -right-6 h-14 w-14 rounded-full bg-accent/20 blur-xl animate-pulse" />
                <div className="absolute -bottom-8 -left-8 h-20 w-20 rounded-full bg-primary/15 blur-2xl" />

                <div className="h-full w-full rounded-2xl bg-white shadow-lg overflow-hidden flex flex-col justify-center items-center text-center p-6 border border-stone-100">
                  <span className="text-5xl font-editorial">🥞</span>
                  <h3 className="font-serif text-lg font-bold text-stone-900 mt-4 leading-tight">
                    Vinoth Pepper Appalam
                  </h3>
                  <p className="text-xs text-stone-400 mt-1 max-w-[200px]">
                    Seasoned with black pepper from Kerala. Crunchy & spicy.
                  </p>
                  <Link
                    to="/product/app-01"
                    className="mt-6 inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:text-primary-hover uppercase tracking-wider transition-colors"
                  >
                    Quick View Details <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* Category Row completely removed here */}

      {/* Best Sellers Grid */}
      {bestSellers.length > 0 && (
        <section className="py-20 bg-luxury-bg/30" id="bestselling-products">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between border-b border-stone-100 pb-5">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-primary uppercase">
                  Best Sellers
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 mt-1">
                  Customer Favourites
                </h3>
              </div>
              <Link
                to="/product"
                className="group flex items-center gap-1 text-xs font-bold text-stone-600 hover:text-primary transition-colors"
              >
                Explore More <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
              {bestSellers.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  isWishlisted={wishlist.includes(prod.id)}
                  onToggleWishlist={() => onToggleWishlist(prod.id)}
                  onAddToCart={(weight) => onAddToCart(prod, weight)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Luxury Brand Story Editorial Section */}
      <section className="py-24 bg-stone-900 text-stone-300 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-5 flex flex-col justify-center text-left">
              <span className="text-[10px] font-bold tracking-widest text-accent uppercase">Our Legacy</span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-semibold text-white mt-3 leading-tight">
                Authentic Stone-Ground Recipes, Crafted by Hand.
              </h3>
              <p className="text-stone-400 text-xs sm:text-sm mt-6 leading-relaxed">
                For over three decades, Vinoth Appalam has committed itself to preserving the authentic, unadulterated flavours of South India. 
                Our products are prepared by skilled women artisans using double-sun-drying techniques, local wood-pressed oils, and spices sourced straight from native spice gardens.
              </p>
              <div className="mt-8 flex flex-col gap-4 text-xs font-semibold text-stone-200">
                <div className="flex gap-3 items-start">
                  <span className="text-accent text-sm">✓</span>
                  <div>
                    <span className="text-white block font-bold">Empowering Women Artisans</span>
                    <span className="text-stone-400 font-normal">Supporting local rural communities and micro-entrepreneurs.</span>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="text-accent text-sm">✓</span>
                  <div>
                    <span className="text-white block font-bold">Grandmother's Stone-Milled Spices</span>
                    <span className="text-stone-400 font-normal">Milled in traditional cold mills to retain rich natural oils and aromas.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="bg-stone-850 p-8 rounded-2xl border border-stone-800 flex flex-col justify-between">
                <span className="text-3xl">🌿</span>
                <div className="mt-6">
                  <h4 className="font-serif text-base font-bold text-white">100% Preservative Free</h4>
                  <p className="text-xs text-stone-400 mt-2 leading-relaxed">
                    We prepare products in micro-batches. No synthetic preservatives, artificial colors, or flavour enhancers.
                  </p>
                </div>
              </div>

              <div className="bg-stone-850 p-8 rounded-2xl border border-stone-800 flex flex-col justify-between">
                <span className="text-3xl">🌞</span>
                <div className="mt-6">
                  <h4 className="font-serif text-base font-bold text-white">Natural Sun Drying</h4>
                  <p className="text-xs text-stone-400 mt-2 leading-relaxed">
                    Our Appalams and Vadagams are sun-dried on clean white muslin cloths in open fields under the warm Madurai sun.
                  </p>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Featured Offers Promo section */}
      {featuredOffers.length > 0 && (
        <section className="py-20 bg-white" id="featured-offers">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between border-b border-stone-100 pb-5">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-primary uppercase">
                  Seasonal savings
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 mt-1">
                  Festive Value Offers
                </h3>
              </div>
              <Link
                to="/product?category=offers"
                className="group flex items-center gap-1 text-xs font-bold text-stone-600 hover:text-primary transition-colors"
              >
                All Special Offers <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {featuredOffers.map((prod) => (
                <div
                  className="group relative flex flex-col md:flex-row justify-between gap-6 overflow-hidden rounded-2xl border border-dashed border-stone-200 bg-stone-50/50 p-6 transition-all duration-300 hover:shadow-xl hover:shadow-stone-200/50 hover:bg-white"
                  key={prod.id}
                >
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-primary uppercase">
                        Save {prod.discount}%
                      </span>
                      <h3 className="font-editorial text-lg font-bold text-stone-900 mt-3">{prod.name}</h3>
                      <p className="text-xs text-stone-500 mt-2 leading-relaxed">{prod.description}</p>
                    </div>
                    <div className="mt-6 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-primary">₹{prod.price}</span>
                      <span className="text-xs text-stone-400 line-through">₹{prod.originalPrice}</span>
                    </div>
                  </div>

                  <div className="w-full md:w-44 flex flex-col items-center justify-between gap-4">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="h-28 w-28 object-contain transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F3F4F6"/><circle cx="50" cy="50" r="30" fill="%23E5E7EB"/></svg>';
                      }}
                    />
                    <button
                      onClick={() => onAddToCart(prod, 0.5)}
                      className="w-full rounded-full bg-stone-950 hover:bg-stone-850 text-white py-2 text-xs font-bold tracking-wide shadow-md transition-colors cursor-pointer"
                    >
                      Add Offer to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Combos Promo section */}
      {featuredCombos.length > 0 && (
        <section className="py-20 bg-luxury-bg/30" id="combo-packs">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between border-b border-stone-100 pb-5">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-primary uppercase">
                  Curated boxes
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 mt-1">
                  Traditional Combo Gifts
                </h3>
              </div>
              <Link
                to="/product?category=combos"
                className="group flex items-center gap-1 text-xs font-bold text-stone-600 hover:text-primary transition-colors"
              >
                All Combos <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {featuredCombos.map((prod) => (
                <div
                  className="group relative flex flex-col md:flex-row justify-between gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-stone-900 to-stone-950 p-8 border border-stone-800 text-stone-300 transition-all duration-300 hover:shadow-xl hover:shadow-stone-950/20"
                  key={prod.id}
                >
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <span className="inline-flex rounded-full bg-accent/20 px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-accent uppercase">
                        Gift Box
                      </span>
                      <h3 className="font-editorial text-lg font-bold text-white mt-3">{prod.name}</h3>
                      <p className="text-xs text-stone-400 mt-2 leading-relaxed">{prod.description}</p>
                    </div>
                    <div className="mt-6 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-accent">₹{prod.price}</span>
                      <span className="text-xs text-stone-500 line-through">₹{prod.originalPrice}</span>
                    </div>
                  </div>

                  <div className="w-full md:w-44 flex flex-col items-center justify-between gap-4">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="h-28 w-28 object-contain transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F3F4F6"/><circle cx="50" cy="50" r="30" fill="%23E5E7EB"/></svg>';
                      }}
                    />
                    <button
                      onClick={() => onAddToCart(prod, 0.5)}
                      className="w-full rounded-full bg-accent hover:bg-accent-hover text-stone-950 py-2 text-xs font-bold tracking-wide shadow-md transition-colors cursor-pointer"
                    >
                      Add Combo to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials section */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center pb-12 border-b border-stone-100">
            <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Patron Reviews</span>
            <h3 className="font-editorial text-3xl font-semibold text-stone-900 mt-2">
              Loved by Food Connoisseurs
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
            {testimonials.map((test, index) => (
              <div key={index} className="flex flex-col justify-between bg-stone-50/50 border border-stone-100 rounded-2xl p-6 hover:shadow-md transition-all">
                <div>
                  <div className="flex text-amber-400 mb-4">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-stone-600 italic leading-relaxed">
                    "{test.comment}"
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-stone-200/60">
                  <h4 className="text-xs font-bold text-stone-900">{test.name}</h4>
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wide">{test.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};
