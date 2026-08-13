import React from 'react';
import type { Product } from '../types';

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  if (!product) return null;

  return (
    <div className="modal-backdrop open" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
        <button className="close-modal-btn" onClick={onClose}>×</button>
        <div className="quick-view-grid">
          <div className="qv-image">
            <img 
              src={product.image} 
              alt={product.name} 
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23FFEBEB"/><text x="50" y="55" font-size="30" text-anchor="middle">📀</text></svg>';
              }}
            />
          </div>
          <div className="qv-details">
            <div>
              <span className="qv-weight">{product.weight}</span>
              <h3 className="qv-name">{product.name}</h3>
              <p className="qv-desc">{product.description}</p>
              {product.ingredients && (
                <div className="qv-ingredients">
                  <strong>🌿 Main Ingredients:</strong>
                  {product.ingredients}
                </div>
              )}
            </div>
            
            <div className="qv-footer">
              <div className="price-container">
                <span className="price" style={{ fontSize: '24px' }}>₹{product.price}</span>
                {product.originalPrice > product.price && (
                  <span className="original" style={{ fontSize: '15px' }}>₹{product.originalPrice}</span>
                )}
              </div>
              <button 
                className="add-cart-btn" 
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                style={{ padding: '12px 24px', fontSize: '15px' }}
              >
                🛒 Add to Basket
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
