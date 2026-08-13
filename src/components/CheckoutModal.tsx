import React, { useState } from 'react';
import type { CartItem, Order, CustomerDetails } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  couponCode: string;
  isCouponApplied: boolean;
  onClearCart: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  couponCode,
  isCouponApplied,
  onClearCart,
}) => {
  const [formData, setFormData] = useState<CustomerDetails>({
    customerName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: 'Tamil Nadu',
    zip: '',
    paymentMethod: 'Cash on Delivery',
  });
  const [loading, setLoading] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Calculations
  const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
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
      setErrorMsg('Please fill in all the shipping details.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          items: cartItems.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
          couponCode: isCouponApplied ? couponCode : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong while placing order.');
      }

      setPlacedOrder(data.order);
      onClearCart();
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPlacedOrder(null);
    setFormData({
      customerName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: 'Tamil Nadu',
      zip: '',
      paymentMethod: 'Cash on Delivery',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className={`modal-backdrop ${isOpen ? 'open' : ''}`}>
      <div className="modal-content">
        <button className="close-modal-btn" onClick={handleClose}>×</button>

        {placedOrder ? (
          // Success Screen
          <div className="success-screen">
            <div className="kolam-animation" />
            <div className="success-icon">✨🏆✨</div>
            <h2>Vanakkam &amp; Nandri!</h2>
            <p>Your order has been placed successfully. A traditional snack package is coming your way!</p>

            <div className="invoice-box">
              <div className="invoice-header">
                <span>Order ID: {placedOrder.id}</span>
                <span>{new Date(placedOrder.createdAt).toLocaleDateString()}</span>
              </div>
              <div style={{ marginBottom: '10px' }}>
                <strong>Deliver To:</strong> {placedOrder.customerName} <br />
                <strong>Address:</strong> {placedOrder.address}, {placedOrder.city}, {placedOrder.state} - {placedOrder.zip} <br />
                <strong>Phone:</strong> {placedOrder.phone}
              </div>
              
              <h5 style={{ margin: '15px 0 5px', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Items</h5>
              {placedOrder.items.map((item: any) => (
                <div className="invoice-item" key={item.productId}>
                  <span>{item.name} (x{item.quantity})</span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}

              <div className="invoice-totals">
                <div className="invoice-item">
                  <span>Subtotal:</span>
                  <span>₹{placedOrder.subtotal}</span>
                </div>
                {placedOrder.discountApplied > 0 && (
                  <div className="invoice-item" style={{ color: 'var(--banana-green)' }}>
                    <span>Discount Applied (8%):</span>
                    <span>-₹{placedOrder.discountApplied}</span>
                  </div>
                )}
                <div className="invoice-item">
                  <span>Delivery Charge:</span>
                  <span>{placedOrder.shippingCharge === 0 ? 'FREE' : `₹${placedOrder.shippingCharge}`}</span>
                </div>
                <div className="grand-total">
                  <span>Total Amount Paid:</span>
                  <span>₹{placedOrder.total}</span>
                </div>
              </div>
            </div>

            <button className="checkout-btn" onClick={handleClose}>
              Continue Shopping
            </button>
          </div>
        ) : (
          // Form Screen
          <div className="checkout-modal-body">
            <h2>🚚 Enter Delivery Details</h2>
            {errorMsg && <p style={{ color: 'var(--festive-red)', textAlign: 'center', marginBottom: '15px', fontWeight: 'bold' }}>{errorMsg}</p>}
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  placeholder="e.g. Vinoth Kumar"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. vinoth@example.com"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Mobile Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. 9876543210"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street name, Flat/House No."
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Madurai"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <select name="state" value={formData.state} onChange={handleChange}>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Puducherry">Puducherry</option>
                    <option value="Other States">Other States</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>PIN Code</label>
                  <input
                    type="text"
                    name="zip"
                    value={formData.zip}
                    onChange={handleChange}
                    placeholder="625001"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Payment Method</label>
                <select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange}>
                  <option value="Cash on Delivery">💵 Cash on Delivery (COD)</option>
                  <option value="UPI / Online Payments">📱 UPI / Net Banking (Simulated)</option>
                </select>
              </div>

              <div style={{ marginTop: '20px', borderTop: '1px dashed #ccc', paddingTop: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '15px' }}>
                  <span>Total Payable:</span>
                  <strong style={{ color: 'var(--primary-orange)', fontSize: '18px' }}>₹{Math.round(total)}</strong>
                </div>
              </div>

              <button type="submit" className="place-order-btn" disabled={loading} id="submit-order-btn">
                {loading ? 'Processing Order...' : '🎉 Place Order (Cash on Delivery)'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
