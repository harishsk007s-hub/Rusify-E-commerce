import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingBag, Trash2, Sparkles, AlertCircle, ArrowRight, Lock } from 'lucide-react';
import type { CartItem } from '../types';

interface CartProps {
  cartItems: CartItem[];
  onUpdateQty: (productId: string, quantity: number, weight: number) => void;
  onRemoveItem: (productId: string, weight: number) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  isCouponApplied: boolean;
  setIsCouponApplied: (applied: boolean) => void;
}

export const Cart: React.FC<CartProps> = ({
  cartItems,
  onUpdateQty,
  onRemoveItem,
  couponCode,
  setCouponCode,
  isCouponApplied,
  setIsCouponApplied,
}) => {
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState(couponCode);
  const [errorMsg, setErrorMsg] = useState('');

  // Calculations: scale price based on selected weight (base price is for 0.5 kg)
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
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Title */}
      <div className="border-b border-stone-250/20 pb-6 mb-8 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Basket Details</span>
          <h2 className="font-editorial text-3xl font-semibold text-stone-900 mt-1 flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-primary" /> Shopping Cart
          </h2>
        </div>
        <Link to="/product" className="text-xs font-bold text-stone-600 hover:text-primary transition-colors underline">
          Continue Shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-100 p-8 flex flex-col items-center shadow-sm">
          <span className="text-5xl mb-4">🥨</span>
          <h4 className="font-editorial text-lg font-bold text-stone-900">Your shopping cart is empty</h4>
          <p className="text-xs text-stone-400 mt-1 max-w-[280px] leading-relaxed">
            Add some gourmet South Indian snacks, appalams, and sweets to begin your delivery checkout!
          </p>
          <Link
            to="/product"
            className="mt-6 rounded-full bg-primary hover:bg-primary-hover text-white px-8 py-3 text-xs font-bold transition-all shadow-md shadow-primary/10"
          >
            Browse Store Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Side: Cart Items Table Card */}
          <div className="lg:col-span-8 bg-white border border-stone-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            
            {/* Free Shipping Tracker */}
            <div className="rounded-2xl border border-stone-100 bg-stone-50/50 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-750">
                {remainingForFreeShipping > 0 ? (
                  <span>Add <strong className="text-primary">₹{remainingForFreeShipping}</strong> more for <strong>FREE Delivery</strong></span>
                ) : (
                  <span className="text-emerald-700 flex items-center gap-1 font-bold">
                    <Sparkles className="h-4.5 w-4.5 fill-emerald-500/20" /> You qualify for FREE Delivery!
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

            {/* Cart Header Desktop */}
            <div className="hidden sm:grid sm:grid-cols-12 gap-4 pb-4 border-b border-stone-200 text-[10px] font-extrabold uppercase tracking-widest text-stone-400">
              <div className="col-span-6">Product</div>
              <div className="col-span-3 text-center">Quantity</div>
              <div className="col-span-2 text-right">Total</div>
              <div className="col-span-1"></div>
            </div>

            {/* Cart list rows */}
            <div className="divide-y divide-stone-100">
              {cartItems.map((item) => {
                const itemPrice = getScaledPrice(item);
                return (
                  <div
                    key={`${item.product.id}-${item.selectedWeight}`}
                    id={`cart-item-${item.product.id}`}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-4 py-5 items-center first:pt-0 last:pb-0"
                  >
                    {/* Column 1: Image & Description details */}
                    <div className="col-span-12 sm:col-span-6 flex gap-4 items-center">
                      <div className="h-16 w-16 rounded-2xl bg-stone-50 border border-stone-100 p-1 overflow-hidden shrink-0">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="h-full w-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F3F4F6"/><circle cx="50" cy="50" r="30" fill="%23E5E7EB"/></svg>';
                          }}
                        />
                      </div>
                      <div className="flex flex-col text-left">
                        <Link to={`/product/${item.product.id}`} className="text-base sm:text-lg font-bold text-stone-900 hover:text-primary transition-colors">
                          {item.product.name}
                        </Link>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mt-1">
                          {item.product.category} • {item.selectedWeight.toFixed(1)} kg pack
                        </span>
                      </div>
                    </div>

                    {/* Column 2: Quantity controller */}
                    <div className="col-span-6 sm:col-span-3 flex justify-start sm:justify-center">
                      <div className="flex items-center rounded-full border border-stone-200 bg-stone-50 p-1">
                        <button
                          onClick={() => onUpdateQty(item.product.id, item.quantity - 1, item.selectedWeight)}
                          disabled={item.quantity <= 1}
                          className="h-7 w-7 flex items-center justify-center rounded-full text-stone-600 disabled:opacity-40 font-bold transition-colors hover:bg-white"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-stone-900">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQty(item.product.id, item.quantity + 1, item.selectedWeight)}
                          className="h-7 w-7 flex items-center justify-center rounded-full text-stone-600 font-bold transition-colors hover:bg-white"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Column 3: Row Total price */}
                    <div className="col-span-4 sm:col-span-2 text-left sm:text-right text-base sm:text-lg font-extrabold text-stone-950">
                      ₹{itemPrice * item.quantity}
                    </div>

                    {/* Column 4: Trash action */}
                    <div className="col-span-2 sm:col-span-1 text-right">
                      <button
                        onClick={() => onRemoveItem(item.product.id, item.selectedWeight)}
                        className="text-stone-300 hover:text-red-650 p-2 transition-colors inline-flex rounded-full border border-transparent hover:border-stone-100 hover:bg-stone-50"
                        title="Remove Item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Side: Order Summary Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-stone-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left">
              <h3 className="font-editorial text-lg font-bold text-stone-900 border-b border-stone-100 pb-3">
                Order Summary
              </h3>

              {/* Coupon input code */}
              <div className="space-y-2">
                <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">
                  Have a Promo Code?
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Promo Code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    disabled={isCouponApplied}
                    className="flex-grow rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-primary disabled:bg-stone-50 disabled:text-stone-400 font-semibold"
                  />
                  {isCouponApplied ? (
                    <button
                      onClick={handleRemoveCoupon}
                      className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      onClick={handleApplyCoupon}
                      className="rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </div>

                {isCouponApplied && (
                  <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 fill-emerald-500/20" /> Promo code applied: 8% Store Discount!
                  </p>
                )}
                {errorMsg && (
                  <p className="text-[11px] font-bold text-red-650 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" /> {errorMsg}
                  </p>
                )}
              </div>

              {/* Cost breakdown details */}
              <div className="space-y-3.5 pt-4 border-t border-stone-100 text-sm text-stone-500">
                <div className="flex justify-between font-semibold">
                  <span>Cart Subtotal</span>
                  <span className="text-stone-850">₹{subtotal}</span>
                </div>
                {isCouponApplied && (
                  <div className="flex justify-between font-semibold text-emerald-700">
                    <span>Store Discount (8%)</span>
                    <span>-₹{Math.round(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold">
                  <span>Delivery Charge</span>
                  <span className="text-stone-850">
                    {shippingCharge === 0 ? 'FREE' : `₹${shippingCharge}`}
                  </span>
                </div>
                
                <div className="flex justify-between font-extrabold text-base sm:text-lg text-stone-950 pt-3 border-t border-stone-200/60">
                  <span>Estimated Total</span>
                  <span className="text-primary text-lg sm:text-xl font-bold">₹{Math.round(total)}</span>
                </div>
              </div>

              {/* CTA Checkout */}
              <div className="pt-2">
                <button
                  onClick={() => navigate('/checkout')}
                  id="cart-checkout-btn"
                  className="w-full rounded-full bg-primary hover:bg-primary-hover text-white py-4.5 text-sm sm:text-base font-extrabold tracking-wider uppercase transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-lg shadow-primary/10 hover:shadow-primary/20"
                >
                  Checkout Now <ArrowRight className="h-5 w-5" />
                </button>
              </div>

              {/* Secure Checkout details */}
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-stone-400 pt-2 text-center">
                <Lock className="h-3.5 w-3.5 text-stone-450" /> Secure Payments Powered by SSL
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
};
