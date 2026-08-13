import React from 'react';
import type { Category } from '../types';

interface CategoryFiltersProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

const categoryEmojis: Record<string, string> = {
  offers: "🏷️",
  sweets: "🍬",
  snacks: "🥨",
  appalam: "🥞",
  millets: "🌾",
  pickles: "🏺",
  powders: "🌶️",
  vadagam: "🧆",
  combos: "📦",
};

export const CategoryFilters: React.FC<CategoryFiltersProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <section className="categories-section" id="categories-filter-section">
      <div className="container">
        <h3 className="section-title">Popular Categories</h3>
        <div className="category-scroll">
          <button
            className={`category-pill ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => onSelectCategory('all')}
            id="cat-pill-all"
          >
            🍛 All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`category-pill ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => onSelectCategory(cat.id)}
              id={`cat-pill-${cat.id}`}
            >
              {categoryEmojis[cat.id] || "🍛"} {cat.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
