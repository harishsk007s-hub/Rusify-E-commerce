import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const [searchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || '';

  const categories = [
    { id: 'appalam', name: 'Appalam', emoji: '🥞' },
    { id: 'sweets', name: 'Sweets', emoji: '🍬' },
    { id: 'snacks', name: 'Snacks', emoji: '🥨' },
    { id: 'millets', name: 'Millets', emoji: '🌾' },
    { id: 'pickles', name: 'Pickles', emoji: '🏺' },
    { id: 'powders', name: 'Powders', emoji: '🌶️' },
    { id: 'vadagam', name: 'Vadagam', emoji: '🧆' },
    { id: 'combos', name: 'Combos', emoji: '📦' },
  ];

  return (
    <div className="w-full bg-stone-50/50 border-b border-stone-100 py-2.5 overflow-x-auto scrollbar-none">
      <div className="mx-auto max-w-7xl px-4 flex items-center justify-start md:justify-center gap-1.5 md:gap-3 whitespace-nowrap">
        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mr-2 select-none hidden sm:inline">
          Categories:
        </span>
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <Link
              key={cat.id}
              to={`/product?category=${cat.id}`}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-all border ${
                isActive
                  ? 'bg-primary text-white border-primary shadow-sm'
                  : 'bg-white text-stone-600 border-stone-200/60 hover:text-primary hover:border-stone-300'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
