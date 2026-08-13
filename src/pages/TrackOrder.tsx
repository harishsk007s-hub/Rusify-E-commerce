import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Calendar, RefreshCw, Box, Check } from 'lucide-react';

interface TrackingStep {
  id: number;
  status: string;
  description: string;
  createdAt: string;
}

interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  selectedWeight: number;
}

interface OrderDetails {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  subtotal: number;
  discountApplied: number;
  shippingCharge: number;
  total: number;
  paymentMethod: string;
  status: string;
  deliveryPerson: string | null;
  createdAt: string;
  items: OrderItem[];
  trackingHistory: TrackingStep[];
}

export const TrackOrder: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryOrderId = searchParams.get('orderId') || '';
  
  const [orderIdInput, setOrderIdInput] = useState(queryOrderId);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [customerOrders, setCustomerOrders] = useState<any[]>([]);
  const [isPolled, setIsPolled] = useState(false);
  
  const intervalRef = useRef<any>(null);

  // Default timeline statuses in order
  const TIMELINE_STEPS = [
    { key: 'Order Placed', label: 'Order Placed', icon: '📝' },
    { key: 'Payment Confirmed', label: 'Payment Confirmed', icon: '💳' },
    { key: 'Preparing', label: 'Preparing Your Order', icon: '👨‍🍳' },
    { key: 'Packed', label: 'Packed', icon: '📦' },
    { key: 'Out for Delivery', label: 'Out for Delivery', icon: '🚚' },
    { key: 'Delivered', label: 'Delivered', icon: '✅' }
  ];

  // Fetch logged in customer's orders for quick tracking links
  useEffect(() => {
    const token = localStorage.getItem('vinoth_user_token');
    if (token) {
      fetch('/api/customer/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setCustomerOrders(data);
          }
        })
        .catch(err => console.error('Error fetching customer orders:', err));
    }
  }, []);

  // Fetch tracking details when queryOrderId changes
  useEffect(() => {
    if (queryOrderId) {
      fetchTrackingDetails(queryOrderId);
      
      // Setup polling every 10 seconds to auto-update
      if (intervalRef.current) clearInterval(intervalRef.current);
      
      intervalRef.current = setInterval(() => {
        fetchTrackingDetails(queryOrderId, true);
      }, 10000);
    } else {
      setOrderDetails(null);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [queryOrderId]);

  const fetchTrackingDetails = async (id: string, isSilent = false) => {
    if (!isSilent) {
      setLoading(true);
      setErrorMsg('');
    }
    
    try {
      const response = await fetch(`/api/orders/${id.trim()}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Order not found. Please double check the ID.');
        } else {
          throw new Error('Failed to load tracking information.');
        }
      }
      const data = await response.json();
      setOrderDetails(data);
      
      if (isSilent) {
        setIsPolled(true);
        setTimeout(() => setIsPolled(false), 1500);
      }
    } catch (err: any) {
      if (!isSilent) {
        setErrorMsg(err.message || 'Error connecting to database.');
        setOrderDetails(null);
      }
    } finally {
      if (!isSilent) {
        setLoading(false);
      }
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderIdInput.trim()) return;
    setSearchParams({ orderId: orderIdInput.trim() });
  };

  // Timeline computation logic
  const getTimelineStatus = (stepKey: string) => {
    if (!orderDetails) return 'pending';
    
    // Check if status exists in tracking history
    const historyIndex = orderDetails.trackingHistory.findIndex(h => 
      h.status.toLowerCase().includes(stepKey.toLowerCase()) || 
      (stepKey === 'Preparing' && h.status.toLowerCase().includes('prepare'))
    );
    
    if (historyIndex === -1) {
      return 'pending';
    }
    
    // Determine if it is the current active step (most recent history step matching order status)
    const isCurrentStatus = orderDetails.status.toLowerCase().includes(stepKey.toLowerCase()) || 
      (stepKey === 'Preparing' && orderDetails.status.toLowerCase().includes('prepare'));
      
    return isCurrentStatus ? 'current' : 'completed';
  };

  const getStepHistoryInfo = (stepKey: string) => {
    if (!orderDetails) return null;
    return orderDetails.trackingHistory.find(h => 
      h.status.toLowerCase().includes(stepKey.toLowerCase()) || 
      (stepKey === 'Preparing' && h.status.toLowerCase().includes('prepare'))
    );
  };

  // Helper to format date/time
  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return {
      date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
    };
  };

  // Estimated delivery calculation helper
  const getEstimatedDeliveryDate = (createdAtStr: string) => {
    const date = new Date(createdAtStr);
    // Tamil Nadu shipping 1-3 days, rest 4-7. Default add 2 days.
    date.setDate(date.getDate() + 2);
    return date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 min-h-screen text-left">
      {/* Title */}
      <div className="border-b border-stone-250/20 pb-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Track Shipment</span>
          <h2 className="font-editorial text-3xl font-semibold text-stone-900 mt-1">Live Order Status</h2>
        </div>
        
        {/* Quick select dropdown for logged in users */}
        {customerOrders.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Quick Select:</span>
            <select
              value={queryOrderId}
              onChange={(e) => {
                if (e.target.value) {
                  setSearchParams({ orderId: e.target.value });
                  setOrderIdInput(e.target.value);
                }
              }}
              className="rounded-xl border border-stone-200 bg-white py-2 px-3 text-xs outline-none focus:border-primary text-stone-850 font-semibold cursor-pointer max-w-xs shadow-sm"
            >
              <option value="">-- Choose your Order --</option>
              {customerOrders.map(o => (
                <option key={o.id} value={o.id}>{o.id} (₹{o.total})</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Search Input Bar */}
      <form onSubmit={handleSearchSubmit} className="mx-auto max-w-lg mb-10">
        <div className="relative flex items-center rounded-full border border-stone-200 bg-white p-1 hover:border-stone-300 focus-within:border-primary transition-all shadow-sm">
          <Search className="absolute left-4 h-4.5 w-4.5 text-stone-400" />
          <input
            type="text"
            placeholder="Enter Order ID (e.g. VIN-ORD-123456)..."
            value={orderIdInput}
            onChange={(e) => setOrderIdInput(e.target.value)}
            className="w-full bg-transparent py-3 pl-11 pr-24 text-xs font-semibold outline-none placeholder-stone-400 text-stone-850"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-1 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-bold transition-all shadow-md shadow-primary/10 disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Track'}
          </button>
        </div>
        {errorMsg && <p className="text-center text-xs text-red-650 font-semibold mt-3">{errorMsg}</p>}
      </form>

      {loading && (
        <div className="py-24 text-center text-xs font-bold text-stone-400">
          Querying WAMP database...
        </div>
      )}

      {!loading && orderDetails && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Timeline - Left 2 Columns */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-stone-200/60 rounded-3xl p-6 sm:p-8 shadow-md shadow-stone-100/40 relative">
              
              {/* Polling Indicator */}
              <div className="absolute top-6 right-6 flex items-center gap-2 text-[10px] font-bold text-stone-400 tracking-wider">
                <RefreshCw className={`h-3 w-3 ${isPolled ? 'animate-spin text-primary' : 'animate-[spin_4s_linear_infinite]'}`} />
                <span>Auto-refreshing</span>
              </div>

              <div className="flex items-center gap-2 mb-8 border-b border-stone-150/40 pb-4">
                <Box className="h-5 w-5 text-primary" />
                <h3 className="font-editorial text-xl font-bold text-stone-900">Shipment Timeline</h3>
              </div>

              {/* Vertical Timeline implementation */}
              <div className="space-y-6 relative ml-4">
                {/* Connector line */}
                <div className="absolute left-[13px] top-4 bottom-4 w-0.5 bg-stone-200" />

                {TIMELINE_STEPS.map((step) => {
                  const state = getTimelineStatus(step.key);
                  const history = getStepHistoryInfo(step.key);
                  
                  let iconNode;
                  if (state === 'completed') {
                    iconNode = (
                      <div className="h-7 w-7 rounded-full bg-emerald-500 border-2 border-emerald-500 text-white flex items-center justify-center shadow-md relative z-10">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </div>
                    );
                  } else if (state === 'current') {
                    iconNode = (
                      <div className="h-7 w-7 rounded-full bg-amber-500 border-2 border-amber-500 text-white flex items-center justify-center shadow-md relative z-10 animate-pulse ring-4 ring-amber-100">
                        <span className="text-[11px] font-bold">{step.icon}</span>
                      </div>
                    );
                  } else {
                    iconNode = (
                      <div className="h-7 w-7 rounded-full bg-stone-100 border-2 border-stone-250 text-stone-400 flex items-center justify-center relative z-10">
                        <span className="text-[11px] grayscale">{step.icon}</span>
                      </div>
                    );
                  }

                  const stepTimeInfo = history ? formatDateTime(history.createdAt) : null;

                  return (
                    <div className="flex items-start gap-4 relative" key={step.key}>
                      {iconNode}
                      
                      <div className="flex-1 -mt-0.5 space-y-1">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <h4 className={`text-xs font-bold uppercase tracking-wider ${
                            state === 'completed' ? 'text-emerald-700' : state === 'current' ? 'text-amber-700' : 'text-stone-400'
                          }`}>
                            {step.label}
                          </h4>
                          {stepTimeInfo && (
                            <span className="text-[10px] font-semibold text-stone-400">
                              {stepTimeInfo.date} &bull; {stepTimeInfo.time}
                            </span>
                          )}
                        </div>
                        <p className={`text-xs leading-relaxed ${
                          state !== 'pending' ? 'text-stone-600' : 'text-stone-400'
                        }`}>
                          {history ? history.description : `Pending fulfillment phase.`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Extra check for special status values (Cancelled/Returned) */}
              {(orderDetails.status === 'Cancelled' || orderDetails.status === 'Returned') && (
                <div className="mt-8 p-4 rounded-2xl bg-red-50 border border-red-150 text-red-800 text-xs font-medium space-y-1">
                  <p className="font-bold uppercase tracking-wider">Exception Status: {orderDetails.status}</p>
                  <p className="text-red-600">This order contains abnormal execution status. Refer to the timeline logs or contact concierge support.</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Receipt Card - Right Column */}
          <div className="space-y-6">
            <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-md shadow-stone-100/40 space-y-6">
              
              <div className="border-b border-stone-150/40 pb-4 text-left">
                <span className="text-[9px] font-bold tracking-widest text-primary uppercase">Order Invoice</span>
                <h3 className="font-editorial text-lg font-bold text-stone-900 mt-1">{orderDetails.id}</h3>
                <p className="text-[10px] font-bold text-stone-400 mt-1 uppercase">Method: {orderDetails.paymentMethod}</p>
              </div>

              {/* Estimated Delivery */}
              <div className="bg-primary/5 rounded-2xl p-4 space-y-1.5 text-xs text-primary font-semibold border border-primary/10">
                <p className="text-[10px] uppercase font-bold tracking-wider text-stone-400">Estimated Delivery</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{getEstimatedDeliveryDate(orderDetails.createdAt)}</span>
                </div>
                <p className="text-[10px] text-stone-400 font-normal">Delivery depends on regional postal queues.</p>
              </div>

              {/* Products list summary */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">Items Ordered</h4>
                <div className="space-y-2">
                  {orderDetails.items.map((item, idx) => (
                    <div className="flex justify-between items-start gap-4 text-xs font-semibold text-stone-600" key={idx}>
                      <span className="leading-tight">
                        {item.name} <span className="text-stone-400 font-normal">({item.selectedWeight.toFixed(1)} kg) x{item.quantity}</span>
                      </span>
                      <span className="text-stone-900 shrink-0">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Address */}
              <div className="border-t border-stone-150/40 pt-4 space-y-2 text-xs text-stone-600 font-medium">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400 mb-2">Delivery Details</h4>
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-stone-450 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-stone-850">{orderDetails.customerName}</p>
                    <p className="text-stone-500 mt-0.5">{orderDetails.address}, {orderDetails.city}</p>
                    <p className="text-stone-500">{orderDetails.state} - {orderDetails.zip}</p>
                    <p className="text-stone-450 text-[10px] font-bold mt-1 uppercase">Phone: {orderDetails.phone}</p>
                  </div>
                </div>
              </div>

              {/* Billing totals */}
              <div className="border-t border-stone-150/40 pt-4 space-y-2 text-xs font-semibold text-stone-500">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="text-stone-900">₹{orderDetails.subtotal}</span>
                </div>
                {orderDetails.discountApplied > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount Applied:</span>
                    <span>-₹{orderDetails.discountApplied}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span className="text-stone-900">{orderDetails.shippingCharge === 0 ? 'FREE' : `₹${orderDetails.shippingCharge}`}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-stone-900 border-t border-dashed border-stone-200 pt-3">
                  <span className="text-stone-900">Amount Paid:</span>
                  <span className="text-primary text-base">₹{orderDetails.total}</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

      {!loading && !orderDetails && !queryOrderId && (
        <div className="bg-stone-50/50 border border-stone-200/50 rounded-3xl p-12 text-center max-w-lg mx-auto mt-6">
          <p className="text-xs text-stone-400 font-semibold leading-relaxed">
            Please enter your Order ID or select an order from the list above to view its live shipment tracking history.
          </p>
        </div>
      )}
    </div>
  );
};
export default TrackOrder;
