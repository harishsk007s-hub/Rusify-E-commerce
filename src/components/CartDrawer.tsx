import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, ShoppingBag, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import type { CartItem, Product } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQty: (productId: string, quantity: number, weight: number) => void;
  onRemoveItem: (productId: string, weight: number) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  isCouponApplied: boolean;
  setIsCouponApplied: (applied: boolean) => void;
  onCheckout: () => void;
  products: Product[];
  onAddToCart: (product: Product, weight: number) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  couponCode,
  setCouponCode,
  isCouponApplied,
  setIsCouponApplied,
  onCheckout,
  products,
  onAddToCart,
}) => {
  const [couponInput, setCouponInput] = useState(couponCode);
  const [errorMsg, setErrorMsg] = useState('');

  // Scaled pricing based on weight (base 0.5 kg)
  const getScaledPrice = (item: CartItem) => Math.round(item.product.price * (item.selectedWeight / 0.5));

  const subtotal = cartItems.reduce((acc, item) => acc + (getScaledPrice(item) * item.quantity), 0);
  const discount = isCouponApplied ? Math.round(subtotal * 0.08 * 100) / 100 : 0;
  const netSubtotal = subtotal - discount;

  const freeShippingThreshold = 899;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - netSubtotal);
  const shippingCharge = (netSubtotal >= freeShippingThreshold || subtotal === 0) ? 0 : 50;
  const total = netSubtotal + shippingCharge;

  const handleApplyCoupon = () => {
    const code = couponInput.toUpperCase().trim();
    if (code === '8OFFER' || code === 'VINOTH8' || code === '8%OFFER') {
      setCouponCode(code);
      setIsCouponApplied(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Invalid code! Try "8OFFER"');
      setIsCouponApplied(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setIsCouponApplied(false);
    setCouponInput('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            id="cart-drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col justify-between"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-primary" />
                <h3 className="font-serif text-lg font-bold text-stone-900">Your Shopping Basket</h3>
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-bold text-stone-500">
                  {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              </div>
              <button
                onClick={onClose}
                className="h-8 w-8 rounded-full border border-stone-250/20 flex items-center justify-center text-stone-600 hover:bg-stone-50 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-20">
                  <span className="text-4xl mb-4">🥨</span>
                  <h4 className="font-editorial text-base font-bold text-stone-900">Basket is empty</h4>
                  <p className="text-xs text-stone-400 mt-1 max-w-[220px]">
                    Add some crispy appalams and traditional sweets to start celebrating!
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 rounded-full bg-primary hover:bg-primary-hover text-white px-6 py-2 text-xs font-bold transition-all shadow-md shadow-primary/10"
                  >
                    Browse Gourmet Catalog
                  </button>
                </div>
              ) : (
                <>
                  {/* Free Shipping Tracker */}
                  <div className="rounded-2xl border border-stone-100 bg-stone-50/50 p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
                      {remainingForFreeShipping > 0 ? (
                        <span>Add <strong className="text-primary">₹{remainingForFreeShipping}</strong> more for <strong>FREE Delivery</strong></span>
                      ) : (
                        <span className="text-emerald-700 flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5 fill-emerald-500/20" /> You qualify for <strong>FREE Delivery</strong>!
                        </span>
                      )}
                      <span className="text-stone-400">₹{Math.round(netSubtotal)} / ₹899</span>
                    </div>
                    <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (netSubtotal / freeShippingThreshold) * 100)}%` }}
                        transition={{ duration: 0.5 }}
                        className="h-full bg-primary"
                      />
                    </div>
                  </div>

                  {/* Cart Items List */}
                  <div className="space-y-4">
                    {cartItems.map((item) => {
                      const itemPrice = getScaledPrice(item);
                      return (
                        <div
                          key={`${item.product.id}-${item.selectedWeight}`}
                          className="flex gap-4 pb-4 border-b border-stone-100 items-start group"
                          id={`cart-item-${item.product.id}`}
                        >
                          <div className="h-16 w-16 rounded-xl bg-stone-50 border border-stone-100 p-1 shrink-0 overflow-hidden">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="h-full w-full object-contain"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F3F4F6"/><circle cx="50" cy="50" r="30" fill="%23E5E7EB"/></svg>';
                              }}
                            />
                          </div>

                          <div className="flex-grow flex flex-col">
                            <h4 className="text-xs font-bold text-stone-900 line-clamp-1">
                              {item.product.name}
                            </h4>
                            <span className="text-[10px] text-stone-400 font-bold mt-0.5">
                              {item.selectedWeight.toFixed(1)} kg pack
                            </span>

                            <div className="flex justify-between items-center mt-3">
                              {/* Quantity Controls */}
                              <div className="flex items-center rounded-full border border-stone-250/20 bg-stone-50/50 p-0.5">
                                <button
                                  onClick={() => onUpdateQty(item.product.id, item.quantity - 1, item.selectedWeight)}
                                  disabled={item.quantity <= 1}
                                  className="h-6 w-6 flex items-center justify-center rounded-full text-stone-600 disabled:opacity-40 font-bold"
                                >
                                  -
                                </button>
                                <span className="w-8 text-center text-xs font-bold text-stone-900">{item.quantity}</span>
                                <button
                                  onClick={() => onUpdateQty(item.product.id, item.quantity + 1, item.selectedWeight)}
                                  className="h-6 w-6 flex items-center justify-center rounded-full text-stone-600 font-bold"
                                >
                                  +
                                </button>
                              </div>

                              <span className="text-xs font-bold text-stone-950">
                                ₹{itemPrice * item.quantity}
                              </span>
                            </div>
                          </div>

                          {/* Delete Item */}
                          <button
                            onClick={() => onRemoveItem(item.product.id, item.selectedWeight)}
                            className="text-stone-300 hover:text-red-600 p-1 transition-colors self-start"
                            title="Remove Item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Upsell Mini Section */}
                  <div className="border-t border-stone-100 pt-5 space-y-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-accent" /> Recommended Add-ons
                    </span>
                    <div className="rounded-2xl border border-stone-150/40 p-3 flex items-center justify-between gap-3 bg-stone-50/30">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">🌶️</span>
                        <div>
                          <h5 className="text-[11px] font-bold text-stone-800 leading-none">Spicy Gunpowder (Idli Podi)</h5>
                          <span className="text-[10px] text-stone-400">₹110 (200g)</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          const gunpowderItem = products.find(p => p.id === 'pwd-01');
                          if (gunpowderItem) onAddToCart(gunpowderItem, 0.5);
                        }}
                        className="rounded-full bg-stone-900 text-white px-3 py-1 text-[10px] font-bold hover:bg-stone-800 transition-colors cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer Summary */}
            {cartItems.length > 0 && (
              <div className="border-t border-stone-150/40 bg-stone-50/50 p-6 space-y-4">
                
                {/* Coupon Code section */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Promo Code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    disabled={isCouponApplied}
                    className="flex-grow rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-primary disabled:bg-stone-100 disabled:text-stone-400 font-semibold"
                  />
                  {isCouponApplied ? (
                    <button
                      onClick={handleRemoveCoupon}
                      className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs font-bold tracking-wide transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      onClick={handleApplyCoupon}
                      className="rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 text-xs font-bold tracking-wide transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </div>

                {isCouponApplied && (
                  <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 mt-1">
                    <Sparkles className="h-3 w-3 fill-emerald-500/20" /> Promo code applied: 8% Store Discount!
                  </p>
                )}
                {errorMsg && (
                  <p className="text-[11px] font-bold text-red-650 flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" /> {errorMsg}
                  </p>
                )}

                {/* Subtotals */}
                <div className="space-y-2 border-t border-stone-200/50 pt-3 text-xs text-stone-500">
                  <div className="flex justify-between font-semibold">
                    <span>Cart Subtotal</span>
                    <span className="text-stone-850">₹{subtotal}</span>
                  </div>
                  {isCouponApplied && (
                    <div className="flex justify-between font-semibold text-emerald-700">
                      <span>Discount (8%)</span>
                      <span>-₹{Math.round(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold">
                    <span>Delivery Charge</span>
                    <span className="text-stone-850">{shippingCharge === 0 ? 'FREE' : `₹${shippingCharge}`}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-stone-950 pt-2 border-t border-stone-200/60">
                    <span>Total Amount</span>
                    <span className="text-primary text-base">₹{Math.round(total)}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={onCheckout}
                  id="drawer-checkout-btn"
                  className="w-full rounded-full bg-primary hover:bg-primary-hover text-white py-3.5 text-xs font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-primary/10 hover:shadow-primary/20"
                >
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
