import React from 'react';
import type { Product } from '../types';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistItems: Product[];
  onRemoveFromWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  wishlistItems,
  onRemoveFromWishlist,
  onAddToCart,
}) => {
  return (
    <>
      <div className={`drawer-backdrop ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <div className={`drawer ${isOpen ? 'open' : ''}`} id="wishlist-drawer-panel">
        <div className="drawer-header">
          <h3>❤️ Saved Wishlist</h3>
          <button className="close-drawer-btn" onClick={onClose}>×</button>
        </div>

        <div className="drawer-body">
          {wishlistItems.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">🤍</span>
              <h4>Your wishlist is empty!</h4>
              <p>Save items you like for later by tapping the heart icon.</p>
              <button className="add-cart-btn" style={{ marginTop: '15px' }} onClick={onClose}>
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {wishlistItems.map((prod) => (
                <div className="cart-item" key={prod.id} id={`wishlist-item-${prod.id}`}>
                  <div className="cart-item-image">
                    <img src={prod.image} alt={prod.name} />
                  </div>
                  <div className="cart-item-details">
                    <h4 className="cart-item-name">{prod.name}</h4>
                    <span className="cart-item-weight">{prod.weight}</span>
                    <div className="cart-item-bottom">
                      <span className="cart-item-price">₹{prod.price}</span>
                      <button 
                        className="add-cart-btn"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                        onClick={() => {
                          onAddToCart(prod);
                          onRemoveFromWishlist(prod.id);
                        }}
                      >
                        + Add to Basket
                      </button>
                    </div>
                  </div>
                  <button 
                    className="remove-item-btn" 
                    onClick={() => onRemoveFromWishlist(prod.id)}
                    title="Remove Item"
                  >
                    🗑
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
