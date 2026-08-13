import React from 'react';

interface HeroProps {
  onShopClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onShopClick }) => {
  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-banner" id="hero-banner-section">
          <div className="hero-content">
            <span className="hero-badge">🌾 100% Traditional Recipe 🌾</span>
            <h2>Taste of South Indians</h2>
            <p>
              Experience the crunchy delight of hand-rolled Urad Dal Appalams, rich ghee sweets, 
              spicy pickles, and authentic home-style snacks. Handcrafted with love in Madurai.
            </p>
            <button className="hero-btn" id="hero-shop-btn" onClick={onShopClick}>
              🛒 Shop Crispy Appalams Now
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
