import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { User, Mail, Phone, MapPin, CreditCard, Smartphone, ShieldCheck, CheckCircle2 } from 'lucide-react';
import type { CartItem, Order, CustomerDetails } from '../types';

interface CheckoutProps {
  cartItems: CartItem[];
  couponCode: string;
  isCouponApplied: boolean;
  onClearCart: () => void;
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const Checkout: React.FC<CheckoutProps> = ({
  cartItems,
  couponCode,
  isCouponApplied,
  onClearCart,
}) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<CustomerDetails>({
    customerName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: 'Tamil Nadu',
    zip: '',
    paymentMethod: 'UPI / Online Card Payment',
  });
  const [loading, setLoading] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isPaymentSimulated, setIsPaymentSimulated] = useState(false);

  // Pre-fill form if customer is logged in
  useEffect(() => {
    const savedUser = localStorage.getItem('vinoth_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setFormData(prev => ({
          ...prev,
          customerName: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          address: user.address || '',
          city: user.city || '',
          zip: user.zip || '',
          state: user.state || 'Tamil Nadu'
        }));
      } catch (err) {
        console.error(err);
      }
    }
  }, []);

  // Trigger confetti upon successful order placement
  useEffect(() => {
    if (placedOrder) {
      // Explode confetti twice for maximum premium delight
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.65 },
        colors: ['#0D5C3A', '#D49B37', '#ffffff', '#22C55E']
      });
      setTimeout(() => {
        confetti({
          particleCount: 80,
          spread: 50,
          origin: { y: 0.7 },
          colors: ['#0D5C3A', '#D49B37', '#ffffff']
        });
      }, 350);
    }
  }, [placedOrder]);

  // Calculations: scale price based on weight (base price is for 0.5 kg)
  const getScaledPrice = (item: CartItem) => Math.round(item.product.price * (item.selectedWeight / 0.5));

  const subtotal = cartItems.reduce((acc, item) => acc + (getScaledPrice(item) * item.quantity), 0);
  const discount = isCouponApplied ? Math.round(subtotal * 0.08 * 100) / 100 : 0;
  const netSubtotal = subtotal - discount;
  const shippingCharge = netSubtotal >= 899 ? 0 : 50;
  const total = netSubtotal + shippingCharge;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.email || !formData.phone || !formData.address || !formData.city || !formData.zip) {
      setErrorMsg('Please fill in all the required details.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const token = localStorage.getItem('vinoth_user_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...formData,
          items: cartItems.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            selectedWeight: item.selectedWeight,
          })),
          couponCode: isCouponApplied ? couponCode : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Error processing your checkout.');
      }

      if (data.simulated) {
        // Simulated fallback mode
        setIsPaymentSimulated(true);
        setPlacedOrder(data.order);
        onClearCart();
        return;
      }

      // Razorpay mode
      setIsPaymentSimulated(false);
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        throw new Error('Failed to load Razorpay payment SDK. Please check your internet connection.');
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Vinoth Appalam Store',
        description: 'South Indian traditional treats',
        order_id: data.razorpayOrderId,
        handler: async (paymentResponse: any) => {
          setLoading(true);
          setErrorMsg('');
          try {
            const verifyResponse = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpayPaymentId: paymentResponse.razorpay_payment_id,
                razorpayOrderId: paymentResponse.razorpay_order_id,
                razorpaySignature: paymentResponse.razorpay_signature,
                orderId: data.orderId,
              }),
            });

            const verifyData = await verifyResponse.json();
            if (!verifyResponse.ok) {
              throw new Error(verifyData.message || 'Payment signature verification failed.');
            }

            // Signature verified successfully
            setPlacedOrder({
              ...data.order,
              status: 'Order Placed',
            });
            onClearCart();
          } catch (err: any) {
            setErrorMsg(err.message || 'Verification failed. Please contact support.');
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: formData.customerName,
          email: formData.email,
          contact: formData.phone,
        },
        theme: {
          color: '#0D5C3A',
        },
        modal: {
          ondismiss: () => {
            setErrorMsg('Payment cancelled by user.');
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // SUCCESS SCREEN REDESIGN
  if (placedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white border border-stone-100 rounded-3xl p-8 sm:p-10 shadow-xl shadow-stone-200/50 text-center space-y-8 relative overflow-hidden"
        >
          {/* Top aesthetic border line */}
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-primary via-accent to-primary" />

          <div className="flex flex-col items-center">
            <div className="h-16 w-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6 border border-emerald-100">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Order Registered</span>
            <h2 className="font-editorial text-3xl font-bold text-stone-900 mt-2">Vanakkam &amp; Nandri!</h2>
            <p className="text-xs text-stone-500 mt-2 max-w-md mx-auto leading-relaxed">
              Your gourmet South Indian snack parcel has been queued. We are preparing it fresh today and will ship it via express transit.
            </p>
          </div>

          {/* Ticket Invoice Layout */}
          <div className="border border-dashed border-stone-200 bg-stone-50/50 rounded-2xl p-6 text-left space-y-5">
            <div className="flex justify-between items-center text-xs font-bold text-stone-400 uppercase tracking-wide border-b border-stone-200/60 pb-3">
              <span>Invoice ID: <strong className="text-stone-850">{placedOrder.id}</strong></span>
              <span>{new Date(placedOrder.createdAt).toLocaleDateString()}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed text-stone-600">
              <div>
                <strong className="text-stone-850 block mb-1">Shipping Details:</strong>
                <p>{placedOrder.customerName}</p>
                <p className="text-stone-500">{placedOrder.address}, {placedOrder.city}</p>
                <p className="text-stone-500">{placedOrder.state} - {placedOrder.zip}</p>
              </div>
              <div>
                <strong className="text-stone-850 block mb-1">Contact:</strong>
                <p>{placedOrder.phone}</p>
                <p className="text-stone-500">{placedOrder.email}</p>
                <p className="text-stone-500 mt-2 font-bold text-[10px] uppercase tracking-wider text-accent">Payment: {placedOrder.paymentMethod}</p>
                {placedOrder.paymentMethod === 'UPI / Online Card Payment' && (
                  <div className="mt-2.5 inline-block text-[9px] font-bold uppercase tracking-wider">
                    {isPaymentSimulated ? (
                      <span className="text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-xl block">
                        💡 Simulated Fallback (No live credentials)
                      </span>
                    ) : (
                      <span className="text-emerald-700 bg-emerald-50 border border-emerald-250 px-2.5 py-1.5 rounded-xl block">
                        🛡️ Payment Confirmed via Razorpay
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-stone-200/60 pt-4 space-y-2">
              <h5 className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400 mb-2">Selected Items</h5>
              {placedOrder.items.map((item: any, i) => (
                <div className="flex justify-between text-xs text-stone-600 font-semibold" key={i}>
                  <span>
                    {item.name} {item.selectedWeight ? `(${item.selectedWeight.toFixed(1)} kg)` : ''} <span className="text-stone-400 font-normal">x{item.quantity}</span>
                  </span>
                  <span className="text-stone-900">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Receipt Totals */}
            <div className="border-t border-stone-200/60 pt-4 space-y-2 text-xs text-stone-500">
              <div className="flex justify-between font-semibold">
                <span>Subtotal:</span>
                <span className="text-stone-850">₹{placedOrder.subtotal}</span>
              </div>
              {placedOrder.discountApplied > 0 && (
                <div className="flex justify-between font-semibold text-emerald-700">
                  <span>Discount Applied (8%):</span>
                  <span>-₹{placedOrder.discountApplied}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold">
                <span>Delivery Fee:</span>
                <span className="text-stone-850">{placedOrder.shippingCharge === 0 ? 'FREE' : `₹${placedOrder.shippingCharge}`}</span>
              </div>
              <div className="flex justify-between font-extrabold text-sm text-stone-950 pt-3 border-t border-dashed border-stone-250">
                <span>Total Paid:</span>
                <span className="text-primary text-base">₹{placedOrder.total}</span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/product')}
              className="rounded-full bg-primary hover:bg-primary-hover text-white px-8 py-3 text-xs font-bold tracking-wide transition-all shadow-md shadow-primary/10"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => window.print()}
              className="rounded-full bg-white border border-stone-200 hover:border-stone-300 text-stone-600 px-8 py-3 text-xs font-bold tracking-wide transition-all"
            >
              Print Invoice
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // MAIN CHECKOUT FORM
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Title */}
      <div className="border-b border-stone-250/20 pb-6 mb-8 text-left">
        <span className="text-xs sm:text-sm font-extrabold tracking-widest text-primary uppercase">Secure Checkout</span>
        <h2 className="font-editorial text-4xl sm:text-5xl font-extrabold text-stone-900 mt-1.5">Shipping &amp; Checkout</h2>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-100 p-8 flex flex-col items-center shadow-sm">
          <span className="text-4xl mb-4">🥨</span>
          <h4 className="font-editorial text-lg font-bold text-stone-900">Your basket is empty</h4>
          <p className="text-xs text-stone-400 mt-1">Add items to place your order.</p>
          <button
            onClick={() => navigate('/product')}
            className="mt-6 rounded-full bg-primary text-white px-6 py-2.5 text-xs font-bold"
          >
            Shop Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-8 bg-white border border-stone-100 rounded-3xl p-6 sm:p-8 shadow-sm text-left">
            <h3 className="font-editorial text-xl sm:text-2xl font-bold text-stone-900 mb-6 pb-2 border-b border-stone-50">
              Delivery Address
            </h3>

            {errorMsg && (
              <div className="rounded-xl bg-red-50 border border-red-150 p-4 text-xs font-bold text-red-650 mb-6">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Receiver Name */}
              <div className="space-y-2">
                <label className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-stone-400 flex items-center gap-1.5">
                  <User className="h-4 w-4 text-stone-400" /> Receiver Full Name
                </label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  placeholder="e.g. Vinoth Kumar"
                  required
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4.5 py-3 text-sm sm:text-base outline-none focus:bg-white focus:border-primary font-bold"
                />
              </div>

              {/* Email & Mobile Number Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-stone-400 flex items-center gap-1.5">
                    <Mail className="h-4 w-4 text-stone-400" /> Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. vinoth@store.com"
                    required
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4.5 py-3 text-sm sm:text-base outline-none focus:bg-white focus:border-primary font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-stone-400 flex items-center gap-1.5">
                    <Phone className="h-4 w-4 text-stone-400" /> Mobile Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. 9876543210"
                    required
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4.5 py-3 text-sm sm:text-base outline-none focus:bg-white focus:border-primary font-bold"
                  />
                </div>
              </div>

              {/* Shipping Address */}
              <div className="space-y-2">
                <label className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-stone-400 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-stone-400" /> Shipping Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Flat/House No, Building name, Street details"
                  required
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4.5 py-3 text-sm sm:text-base outline-none focus:bg-white focus:border-primary font-bold"
                />
              </div>

              {/* City, State, Pincode Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <label className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-stone-400">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Madurai"
                    required
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4.5 py-3 text-sm sm:text-base outline-none focus:bg-white focus:border-primary font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-stone-400">State</label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4.5 py-3 text-sm sm:text-base outline-none focus:bg-white focus:border-primary font-bold text-stone-700 cursor-pointer"
                  >
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Puducherry">Puducherry</option>
                    <option value="Other States">Other States</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-stone-400">Pincode</label>
                  <input
                    type="text"
                    name="zip"
                    value={formData.zip}
                    onChange={handleChange}
                    placeholder="e.g. 625001"
                    required
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4.5 py-3 text-sm sm:text-base outline-none focus:bg-white focus:border-primary font-bold"
                  />
                </div>
              </div>

              {/* Mock Payment Selector Details */}
              <div className="space-y-3 pt-4 border-t border-stone-100">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">
                  Select Secured Payment Method
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Option 1: Cards */}
                  <label className={`rounded-2xl border p-4 flex gap-3 cursor-pointer items-start transition-all ${
                    formData.paymentMethod === 'UPI / Online Card Payment'
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="UPI / Online Card Payment"
                      checked={formData.paymentMethod === 'UPI / Online Card Payment'}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <Smartphone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-bold text-stone-900 block">UPI / Cards / NetBanking</span>
                      <span className="text-[10px] text-stone-400 mt-1 block">Pay securely with PhonePe, GPay, Credit/Debit cards (Simulated).</span>
                    </div>
                  </label>

                  {/* Option 2: Bank transfer */}
                  <label className={`rounded-2xl border p-4 flex gap-3 cursor-pointer items-start transition-all ${
                    formData.paymentMethod === 'Net Banking'
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Net Banking"
                      checked={formData.paymentMethod === 'Net Banking'}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <CreditCard className="h-5 w-5 text-stone-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-bold text-stone-900 block">Direct Net Banking</span>
                      <span className="text-[10px] text-stone-400 mt-1 block">Pay directly using bank transfers (Simulated).</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Checkout button */}
              <div className="pt-4 border-t border-stone-100">
                <button
                  type="submit"
                  disabled={loading}
                  id="submit-order-btn"
                  className="w-full rounded-full bg-primary hover:bg-primary-hover text-white py-4.5 text-sm sm:text-base font-extrabold tracking-wider uppercase transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-lg shadow-primary/20"
                >
                  <ShieldCheck className="h-5 w-5" />
                  {loading ? 'Processing Secure Order...' : `Authorize & Place Order (₹${Math.round(total)})`}
                </button>
              </div>

            </form>
          </div>

          {/* Right Column: Invoice Preview */}
          <div className="lg:col-span-4 bg-stone-50 border border-stone-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left">
            <h3 className="font-editorial text-lg font-bold text-stone-900 border-b border-stone-200/60 pb-3">
              Order Summary
            </h3>

            {/* Cart items list in check-out */}
            <div className="max-h-56 overflow-y-auto space-y-3.5 pr-2">
              {cartItems.map((item) => {
                const itemPrice = getScaledPrice(item);
                return (
                  <div key={`${item.product.id}-${item.selectedWeight}`} className="flex justify-between items-center text-xs">
                    <div className="max-w-[70%]">
                      <span className="font-bold text-stone-800 block line-clamp-1">{item.product.name}</span>
                      <span className="text-[10px] text-stone-400 font-bold uppercase">{item.selectedWeight.toFixed(1)} kg pack • Qty x{item.quantity}</span>
                    </div>
                    <span className="font-extrabold text-stone-950">₹{itemPrice * item.quantity}</span>
                  </div>
                );
              })}
            </div>

            {/* Checkout Invoice Totals */}
            <div className="space-y-3 pt-5 border-t border-stone-200/60 text-xs text-stone-550">
              <div className="flex justify-between font-semibold">
                <span>Subtotal</span>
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
                <span className="text-stone-850">{shippingCharge === 0 ? 'FREE' : `₹${shippingCharge}`}</span>
              </div>
              <div className="flex justify-between font-extrabold text-sm text-stone-950 pt-3 border-t border-dashed border-stone-250">
                <span>Amount Payable</span>
                <span className="text-primary text-base">₹{Math.round(total)}</span>
              </div>
            </div>

            {/* Trust highlights */}
            <div className="pt-4 border-t border-stone-200/60 space-y-2 text-[10px] text-stone-400 font-semibold leading-relaxed">
              <p>✓ Shipped fresh in food-grade, vacuum-sealed packaging.</p>
              <p>✓ Automated invoice sent to email upon place order.</p>
              <p>✓ Easy replacement policy on packaging defects.</p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
