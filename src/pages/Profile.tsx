import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Phone, MapPin, Package, LogOut, Lock, UserPlus, Eye, EyeOff } from 'lucide-react';

interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  selectedWeight: number;
}

interface CustomerOrder {
  id: string;
  createdAt: string;
  status: string;
  total: number;
  items: OrderItem[];
  paymentMethod: string;
}

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  
  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regZip, setRegZip] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Check login status on mount
  useEffect(() => {
    const token = localStorage.getItem('vinoth_user_token');
    const savedUser = localStorage.getItem('vinoth_user');
    if (token && savedUser) {
      setIsLoggedIn(true);
      setUser(JSON.parse(savedUser));
      fetchCustomerOrders(token);
    }
  }, []);

  const fetchCustomerOrders = async (token: string) => {
    setOrdersLoading(true);
    try {
      const response = await fetch('/api/customer/orders', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setErrorMsg('Please fill in all credentials.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      localStorage.setItem('vinoth_user_token', data.token);
      localStorage.setItem('vinoth_user', JSON.stringify(data.user));
      setUser(data.user);
      setIsLoggedIn(true);
      setSuccessMsg('Welcome back! Login successful.');
      fetchCustomerOrders(data.token);
      
      // Auto-clear message
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPassword || !regPhone) {
      setErrorMsg('Please fill in Name, Email, Password, and Phone.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          phone: regPhone,
          address: regAddress,
          city: regCity,
          state: 'Tamil Nadu',
          zip: regZip
        })
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      localStorage.setItem('vinoth_user_token', data.token);
      localStorage.setItem('vinoth_user', JSON.stringify(data.user));
      setUser(data.user);
      setIsLoggedIn(true);
      setSuccessMsg('Vanakkam! Account created successfully.');
      setOrders([]);
      
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('vinoth_user_token');
    localStorage.removeItem('vinoth_user');
    setIsLoggedIn(false);
    setUser(null);
    setOrders([]);
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      {/* Messages */}
      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-650 text-xs font-semibold">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold">
          {successMsg}
        </div>
      )}

      {isLoggedIn ? (
        // LOGGED IN DASHBOARD
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar / User Card */}
          <div className="bg-white border border-stone-200/60 rounded-3xl p-6 h-fit shadow-md shadow-stone-100/40 space-y-6">
            <div className="flex flex-col items-center text-center space-y-3 pb-6 border-b border-stone-150/40">
              <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center text-primary font-editorial text-2xl font-bold">
                {user?.name?.charAt(0)}
              </div>
              <div>
                <h3 className="font-editorial text-lg font-bold text-stone-900">{user?.name}</h3>
                <span className="text-[10px] bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider mt-1 inline-block">
                  Verified Customer
                </span>
              </div>
            </div>

            <div className="space-y-4 text-xs font-medium text-stone-600">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-stone-400 shrink-0" />
                <span className="truncate">{user?.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-stone-400 shrink-0" />
                <span>{user?.phone || 'No phone set'}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-stone-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-stone-850 font-semibold">Default Delivery Address:</p>
                  <p className="text-stone-500 mt-1 leading-relaxed">
                    {user?.address ? (
                      <>
                        {user.address},<br />
                        {user.city}, Tamil Nadu - {user.zip}
                      </>
                    ) : (
                      'No default address configured.'
                    )}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 rounded-full border border-stone-200 hover:border-red-200 text-stone-650 hover:text-red-650 py-3 text-xs font-bold transition-colors mt-6 bg-stone-50/50 hover:bg-red-50/30"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>

          {/* Orders list */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-stone-200/60 rounded-3xl p-6 sm:p-8 shadow-md shadow-stone-100/40">
              <div className="flex items-center gap-2 mb-6 border-b border-stone-150/40 pb-4">
                <Package className="h-5 w-5 text-primary" />
                <h3 className="font-editorial text-xl font-bold text-stone-900">Your Order History</h3>
              </div>

              {ordersLoading ? (
                <div className="py-12 text-center text-xs text-stone-400 font-bold">
                  Retrieving your delicious shipments...
                </div>
              ) : orders.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <p className="text-xs text-stone-400 font-semibold">No orders registered under this account yet.</p>
                  <button
                    onClick={() => navigate('/product')}
                    className="rounded-full bg-primary text-white hover:bg-primary-hover px-6 py-2.5 text-xs font-bold transition-all shadow-md shadow-primary/10"
                  >
                    Browse Gourmet Snacks
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-stone-200 font-bold text-stone-400 uppercase tracking-wider text-[10px]">
                        <th className="pb-3">Order ID</th>
                        <th className="pb-3">Date</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Total</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 text-stone-700 font-medium">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-stone-50/50 transition-colors">
                          <td className="py-3.5 font-bold text-stone-900">{order.id}</td>
                          <td className="py-3.5 text-stone-500">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide border ${
                              order.status === 'Delivered'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                : order.status === 'Cancelled'
                                ? 'bg-red-50 text-red-700 border-red-100'
                                : 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3.5 font-extrabold text-stone-900">₹{order.total}</td>
                          <td className="py-3.5 text-right">
                            <button
                              onClick={() => navigate(`/track-order?orderId=${order.id}`)}
                              className="rounded-full border border-stone-200 hover:border-primary text-stone-600 hover:text-primary px-3.5 py-1.5 font-bold transition-all bg-white hover:shadow-sm"
                            >
                              Track Status
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        // LOGIN / REGISTER TABS
        <div className="mx-auto max-w-md bg-white border border-stone-200/60 rounded-3xl p-6 sm:p-8 shadow-xl shadow-stone-200/20">
          <div className="flex border-b border-stone-150/40 mb-6">
            <button
              onClick={() => { setActiveTab('login'); setErrorMsg(''); }}
              className={`flex-1 pb-4 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${
                activeTab === 'login'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-stone-400 hover:text-stone-600'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setActiveTab('register'); setErrorMsg(''); }}
              className={`flex-1 pb-4 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${
                activeTab === 'register'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-stone-400 hover:text-stone-600'
              }`}
            >
              Create Account
            </button>
          </div>

          {activeTab === 'login' ? (
            // LOGIN FORM
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Email Address</label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3.5 h-4 w-4 text-stone-400" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-3 pl-10 pr-4 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Password</label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 h-4 w-4 text-stone-400" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-3 pl-10 pr-10 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3.5 text-stone-450 hover:text-stone-600"
                  >
                    {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-primary hover:bg-primary-hover text-white py-3 text-xs font-bold uppercase tracking-wide transition-all shadow-md shadow-primary/10 mt-6 disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
              </button>
            </form>
          ) : (
            // REGISTER FORM
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Name"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 px-3.5 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="Phone"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 px-3.5 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Email Address</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 px-3.5 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Password</label>
                <div className="relative flex items-center">
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 px-3.5 pr-10 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-3.5 text-stone-450 hover:text-stone-600"
                  >
                    {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Street Address</label>
                <input
                  type="text"
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="Door No, Street Name"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 px-3.5 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">City</label>
                  <input
                    type="text"
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="City"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 px-3.5 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">ZIP Code</label>
                  <input
                    type="text"
                    value={regZip}
                    onChange={(e) => setRegZip(e.target.value)}
                    placeholder="6-digit ZIP"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 px-3.5 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover text-white py-3 text-xs font-bold uppercase tracking-wide transition-all shadow-md shadow-primary/10 mt-6 disabled:opacity-50"
              >
                <UserPlus className="h-3.5 w-3.5" />
                {loading ? 'Creating Account...' : 'Register'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
export default Profile;
