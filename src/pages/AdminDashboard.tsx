import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, ClipboardList, ShoppingBag, Gift, Layers, Users, BarChart3, Settings, LogOut, 
  Search, Filter, Eye, Printer, Trash2, UserCheck, RotateCcw, TrendingUp
} from 'lucide-react';

interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  selectedWeight: number;
}

interface TrackingStep {
  id: number;
  status: string;
  description: string;
  createdAt: string;
}

interface Order {
  id: string;
  userId: number | null;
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

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  created_at: string;
}


// ─── Module-level admin fetch helper ──────────────────────────────────────────
// Always reads the JWT fresh from localStorage → no stale closure issues.
// Automatically injects the Authorization: Bearer header.
// Redirects to /admin/login on 401/403 so the user is never stuck.
const ADMIN_TOKEN_KEY = 'vinoth_admin_token';
const ADMIN_USER_KEY  = 'vinoth_admin';

function getAdminToken(): string {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
}

function clearAdminSession() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
}

async function adminFetch(
  url: string,
  options: RequestInit = {},
  onAuthFail?: () => void
): Promise<Response> {
  const token = getAdminToken();
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    'Authorization': `Bearer ${token}`,
    ...(options.headers as Record<string, string> || {}),
  };
  // Do NOT set Content-Type for FormData — browser sets it with the correct boundary
  if (!isFormData) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  const res = await fetch(url, { ...options, headers });

  if ((res.status === 401 || res.status === 403) && onAuthFail) {
    clearAdminSession();
    onAuthFail();
  }

  return res;
}
// ──────────────────────────────────────────────────────────────────────────────

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pathPart = pathname.split('/').pop() || 'dashboard';
  const activeTab = (['dashboard', 'orders', 'products', 'combos', 'categories', 'customers', 'analytics', 'settings'].includes(pathPart) ? pathPart : 'dashboard') as any;
  // No token state needed — adminFetch() reads directly from localStorage every call

  // Password Change States
  const [isForcePasswordChange, setIsForcePasswordChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwChangeError, setPwChangeError] = useState('');
  const [pwChangeSuccess, setPwChangeSuccess] = useState('');
  const [pwChangeLoading, setPwChangeLoading] = useState(false);
  
  // Data states
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [analytics, setAnalytics] = useState<any>({
    revenue: 0,
    todayOrders: 0,
    placedOrders: 0,
    preparingOrders: 0,
    packedOrders: 0,
    outForDeliveryOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    returnedOrders: 0
  });

  // UI state
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [assigningAgent, setAssigningAgent] = useState(false);
  const [deliveryAgentName, setDeliveryAgentName] = useState('');
  const [customStatusDesc, setCustomStatusDesc] = useState('');
  
  // Search & Filter
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');

  // Static product list for reference
  const [productsList, setProductsList] = useState<any[]>([]);
  const [categoriesList, setCategoriesList] = useState<any[]>([]);

  // Check Auth on mount
  useEffect(() => {
    const adminToken = getAdminToken();
    const adminUser = localStorage.getItem(ADMIN_USER_KEY);
    if (!adminToken || !adminUser) {
      navigate('/admin/login');
    } else {
      try {
        const user = JSON.parse(adminUser);
        if (user.requiresPasswordChange) {
          setIsForcePasswordChange(true);
        } else {
          fetchDashboardData();
          fetchCatalogData();
        }
      } catch (e) {
        console.error(e);
        navigate('/admin/login');
      }
    }
  }, [navigate]);

  const handleForcePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 4) {
      setPwChangeError('Password must be at least 4 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwChangeError('Passwords do not match.');
      return;
    }

    setPwChangeLoading(true);
    setPwChangeError('');
    setPwChangeSuccess('');

    try {
      const response = await adminFetch(
        '/api/admin/change-password',
        { method: 'PUT', body: JSON.stringify({ newPassword }) },
        () => navigate('/admin/login')
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to change password.');
      }

      setPwChangeSuccess('Password updated successfully! Welcome to Vinoth Admin.');

      // Store the fresh token returned by the server
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.user));

      setTimeout(() => {
        setIsForcePasswordChange(false);
        fetchDashboardData();
        fetchCatalogData();
      }, 1500);

    } catch (err: any) {
      setPwChangeError(err.message || 'Error updating password.');
    } finally {
      setPwChangeLoading(false);
    }
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    const authFail = () => navigate('/admin/login');
    try {
      // 1. Fetch Analytics
      const analRes = await adminFetch('/api/admin/analytics', {}, authFail);
      if (analRes.ok) setAnalytics(await analRes.json());

      // 2. Fetch Orders
      const ordRes = await adminFetch('/api/admin/orders', {}, authFail);
      if (ordRes.ok) setOrders(await ordRes.json());

      // 3. Fetch Customers
      const custRes = await adminFetch('/api/admin/customers', {}, authFail);
      if (custRes.ok) setCustomers(await custRes.json());
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCatalogData = () => {
    // Read products & categories from standard API
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProductsList(data))
      .catch(err => console.error(err));

    fetch('/api/categories')
      .then(res => res.json())
      .then(data => setCategoriesList(data))
      .catch(err => console.error(err));
  };

  // Perform a full refresh of data
  const handleRefresh = () => {
    fetchDashboardData();
    if (selectedOrder) {
      const updated = orders.find(o => o.id === selectedOrder.id);
      if (updated) setSelectedOrder(updated);
    }
  };

  // Update Status
  const handleUpdateStatus = async (orderId: string, status: string) => {
    const authFail = () => navigate('/admin/login');
    try {
      const response = await adminFetch(
        `/api/admin/orders/${orderId}/status`,
        { method: 'PUT', body: JSON.stringify({ status, description: customStatusDesc }) },
        authFail
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setCustomStatusDesc('');
      setOrders(orders.map(o => o.id === orderId ? data.order : o));
      setSelectedOrder(data.order);

      // Refresh analytics
      const analRes = await adminFetch('/api/admin/analytics', {}, authFail);
      if (analRes.ok) setAnalytics(await analRes.json());
    } catch (error: any) {
      alert(error.message || 'Failed to update order status');
    }
  };

  // Assign Delivery Person
  const handleAssignDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !deliveryAgentName.trim()) return;
    const authFail = () => navigate('/admin/login');
    try {
      const response = await adminFetch(
        `/api/admin/orders/${selectedOrder.id}/assign-delivery`,
        { method: 'PUT', body: JSON.stringify({ deliveryPerson: deliveryAgentName.trim() }) },
        authFail
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setDeliveryAgentName('');
      setAssigningAgent(false);
      setOrders(orders.map(o => o.id === selectedOrder.id ? data.order : o));
      setSelectedOrder(data.order);
      handleRefresh();
    } catch (error: any) {
      alert(error.message || 'Failed to assign agent');
    }
  };

  // Cancel Order
  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    const authFail = () => navigate('/admin/login');
    try {
      const response = await adminFetch(
        `/api/admin/orders/${orderId}`,
        { method: 'DELETE' },
        authFail
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setOrders(orders.map(o => o.id === orderId ? data.order : o));
      setSelectedOrder(data.order);
      handleRefresh();
    } catch (error: any) {
      alert(error.message || 'Failed to cancel order');
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  // Product CRUD states and operations
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [productForm, setProductForm] = useState<any>({
    id: '',
    name: '',
    category: '',
    price: 0,
    originalPrice: 0,
    discount: 0,
    weight: '0.5 kg',
    description: '',
    ingredients: '',
    image: '',
    bestSeller: false,
    featured: false
  });
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageObjectUrl, setImageObjectUrl] = useState<string>(''); // local blob URL for preview
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [isAddingNewProduct, setIsAddingNewProduct] = useState(false);

  const handleOpenAddForm = () => {
    // Revoke any previous local blob URL to free memory
    if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
    setImageObjectUrl('');
    setProductForm({
      id: '',
      name: '',
      category: categoriesList[0]?.id || 'appalam',
      price: 0,
      originalPrice: 0,
      discount: 0,
      weight: '0.5 kg',
      description: '',
      ingredients: '',
      image: '',
      bestSeller: false,
      featured: false
    });
    setImagePreview('');
    setSaveError('');
    setSaveSuccess('');
    setIsAddingNewProduct(true);
    setEditingProduct({});
  };

  const handleOpenEditForm = (prod: any) => {
    // Revoke any previous local blob URL to free memory
    if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
    setImageObjectUrl('');
    setProductForm({
      id: prod.id,
      name: prod.name,
      category: prod.category,
      price: prod.price,
      originalPrice: prod.originalPrice || prod.original_price || prod.price,
      discount: prod.discount || 0,
      weight: prod.weight || '0.5 kg',
      description: prod.description || '',
      ingredients: prod.ingredients || '',
      image: prod.image || '',
      bestSeller: !!prod.bestSeller || !!prod.best_seller,
      featured: !!prod.featured
    });
    setImagePreview(prod.image || '');
    setSaveError('');
    setSaveSuccess('');
    setIsAddingNewProduct(false);
    setEditingProduct(prod);
  };

  const handleProductImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setSaveError('Please select a JPG, JPEG, PNG, or WebP image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSaveError('Image must be smaller than 5 MB.');
      return;
    }

    // Show instant local preview using a blob URL
    if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
    const blobUrl = URL.createObjectURL(file);
    setImageObjectUrl(blobUrl);
    setImagePreview(blobUrl);

    setUploadingImage(true);
    setSaveError('');
    setSaveSuccess('');

    try {
      const formData = new FormData();
      formData.append('image', file);

      // adminFetch reads token fresh from localStorage, skips Content-Type for FormData
      const response = await adminFetch(
        '/api/admin/upload-image',
        { method: 'POST', body: formData },
        () => navigate('/admin/login')
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Image upload failed.');
      }

      // Replace blob URL with the persistent server path
      setProductForm((prev: any) => ({ ...prev, image: data.imageUrl }));
      setImagePreview(data.imageUrl);
      setSaveSuccess('Image uploaded successfully!');
      setTimeout(() => setSaveSuccess(''), 2500);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to upload image.');
      setImagePreview(productForm.image || '');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.id || !productForm.name || !productForm.category || productForm.price <= 0 || !productForm.image) {
      setSaveError('Please fill in all required fields (ID, Name, Category, Price, and Image).');
      return;
    }

    setSaveLoading(true);
    setSaveError('');
    setSaveSuccess('');

    const url = isAddingNewProduct ? '/api/admin/products' : `/api/admin/products/${productForm.id}`;
    const method = isAddingNewProduct ? 'POST' : 'PUT';

    try {
      const response = await adminFetch(
        url,
        { method, body: JSON.stringify(productForm) },
        () => navigate('/admin/login')
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to save product.');

      setSaveSuccess(isAddingNewProduct ? 'Product created successfully!' : 'Product updated successfully!');
      fetchCatalogData();
      setTimeout(() => setEditingProduct(null), 1000);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save product details.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this product? This action cannot be undone.')) {
      return;
    }
    try {
      const response = await adminFetch(
        `/api/admin/products/${productId}`,
        { method: 'DELETE' },
        () => navigate('/admin/login')
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to delete product.');
      alert('Product deleted successfully');
      fetchCatalogData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete product.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('vinoth_admin_token');
    localStorage.removeItem('vinoth_admin');
    navigate('/admin/login');
  };

  // Order Search & Filter lists
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      order.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      order.email.toLowerCase().includes(orderSearch.toLowerCase()) ||
      order.phone.includes(orderSearch);
    const matchesFilter = orderFilter ? order.status === orderFilter : true;
    return matchesSearch && matchesFilter;
  });

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.email.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.phone.includes(customerSearch)
  );

  if (isForcePasswordChange) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200 p-8 shadow-xl shadow-stone-200/30">
          <div className="flex justify-center mb-6">
            <div className="h-14 w-14 rounded-2xl bg-amber-50 border border-amber-250 flex items-center justify-center text-amber-600 shadow-sm animate-pulse">
              <Settings className="h-7 w-7" />
            </div>
          </div>

          <h2 className="font-serif text-2xl font-bold text-stone-900 text-center mb-2">Password Update Required</h2>
          <p className="text-stone-500 text-xs text-center leading-relaxed mb-6">
            For enhanced security, the default administrator password must be updated on your first successful login.
          </p>

          {pwChangeError && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-650 font-semibold">
              ⚠️ {pwChangeError}
            </div>
          )}

          {pwChangeSuccess && (
            <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-250 p-3 text-xs text-emerald-650 font-semibold">
              🎉 {pwChangeSuccess}
            </div>
          )}

          <form onSubmit={handleForcePasswordChange} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1.5">
                New Administrator Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Set new secure password"
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/50 py-3 px-4 text-sm text-stone-900 outline-none transition-all focus:border-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/50 py-3 px-4 text-sm text-stone-900 outline-none transition-all focus:border-primary focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={pwChangeLoading}
              className="w-full rounded-2xl bg-primary hover:bg-primary-hover text-white py-3.5 text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-primary/10 hover:shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {pwChangeLoading ? 'Updating credentials...' : 'Update Password & Access'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50/50 flex text-left relative font-sans">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-white border-r border-stone-200/80 hidden md:flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-6 border-b border-stone-150/40 flex items-center gap-3">
          <div className="h-9 w-9 bg-primary text-white font-serif text-lg font-bold flex items-center justify-center rounded-xl">
            V
          </div>
          <div>
            <h4 className="font-editorial text-sm font-bold text-stone-900 leading-none">Vinoth Admin</h4>
            <span className="text-[9px] font-extrabold tracking-widest text-primary uppercase mt-1 inline-block">Management</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'orders', label: 'Orders', icon: ClipboardList },
            { id: 'products', label: 'Products', icon: ShoppingBag },
            { id: 'combos', label: 'Combo Offers', icon: Gift },
            { id: 'categories', label: 'Categories', icon: Layers },
            { id: 'customers', label: 'Customers', icon: Users },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { navigate('/admin/' + tab.id); setSelectedOrder(null); }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                  isActive 
                    ? 'bg-primary text-white shadow-md shadow-primary/10' 
                    : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-stone-150/40">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold text-red-650 hover:bg-red-50/50 transition-all"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen relative print:bg-white print:p-0">
        
        {/* TOP STATUS BAR */}
        <header className="bg-white border-b border-stone-200/60 py-4 px-6 flex items-center justify-between sticky top-0 z-10 print:hidden">
          <h2 className="font-editorial text-lg font-bold text-stone-900 capitalize">
            {activeTab === 'combos' ? 'Combo Offers' : activeTab}
          </h2>
          <div className="flex items-center gap-4">
            <button
              onClick={handleRefresh}
              className="p-2 border border-stone-200 rounded-full hover:bg-stone-50 text-stone-600 transition-colors"
              title="Refresh Data"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <div className="text-right">
              <p className="text-xs font-bold text-stone-900">Vinoth Admin</p>
              <p className="text-[9px] text-stone-400 font-semibold uppercase tracking-wider">Super Administrator</p>
            </div>
          </div>
        </header>

        <div className="p-6 max-w-7xl w-full mx-auto space-y-6 flex-1 print:p-0">
          {loading ? (
            <div className="py-24 text-center text-xs font-bold text-stone-400">
              Syncing live MySQL state...
            </div>
          ) : (
            <>
              {/* TAB 1: DASHBOARD OVERVIEW */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  {/* KPI Cards Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                    {[
                      { label: "Today's Orders", val: analytics.todayOrders, col: "border-primary bg-primary/5 text-primary" },
                      { label: "Preparing Orders", val: analytics.preparingOrders, col: "border-amber-250 bg-amber-50/50 text-amber-700" },
                      { label: "Packed Orders", val: analytics.packedOrders, col: "border-blue-200 bg-blue-50/30 text-blue-700" },
                      { label: "Out for Delivery", val: analytics.outForDeliveryOrders, col: "border-violet-200 bg-violet-50/30 text-violet-750" },
                      { label: "Delivered Orders", val: analytics.deliveredOrders, col: "border-emerald-250 bg-emerald-50/40 text-emerald-700" },
                      { label: "Total Revenue", val: `₹${analytics.revenue}`, col: "border-primary bg-primary text-white lg:col-span-1 col-span-2" }
                    ].map((kpi, idx) => (
                      <div className={`border rounded-3xl p-5 shadow-sm space-y-1.5 flex flex-col justify-between ${kpi.col}`} key={idx}>
                        <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">{kpi.label}</span>
                        <span className="text-xl font-bold tracking-tight">{kpi.val}</span>
                      </div>
                    ))}
                  </div>

                  {/* Recent Orders Overview */}
                  <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="font-editorial text-base font-bold text-stone-900">Recent Queue</h4>
                      <button 
                        onClick={() => navigate('/admin/orders')}
                        className="text-[10px] text-primary hover:text-primary-hover font-bold uppercase tracking-wider"
                      >
                        View Full Sheet &rarr;
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-stone-150 text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                            <th className="pb-3">Order ID</th>
                            <th className="pb-3">Customer</th>
                            <th className="pb-3">Status</th>
                            <th className="pb-3">Total</th>
                            <th className="pb-3 text-right">Invoice</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 text-stone-700 font-medium">
                          {orders.slice(0, 5).map(o => (
                            <tr key={o.id} className="hover:bg-stone-50/50 transition-colors">
                              <td className="py-3 font-bold text-stone-900">{o.id}</td>
                              <td className="py-3">{o.customerName}</td>
                              <td className="py-3">
                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${
                                  o.status === 'Delivered' 
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                    : o.status === 'Cancelled' 
                                    ? 'bg-red-50 text-red-700 border-red-100' 
                                    : 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse'
                                }`}>
                                  {o.status}
                                </span>
                              </td>
                              <td className="py-3 font-bold text-stone-900">₹{o.total}</td>
                              <td className="py-3 text-right">
                                <button
                                  onClick={() => { setSelectedOrder(o); navigate('/admin/orders'); }}
                                  className="text-stone-500 hover:text-primary p-1 border border-stone-200 hover:border-primary rounded-lg transition-colors bg-white shadow-sm"
                                  title="View Invoice Details"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ORDERS SPREADSHEET */}
              {activeTab === 'orders' && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
                  
                  {/* Order list - Left 2 Columns */}
                  <div className="xl:col-span-2 bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm space-y-6 print:hidden">
                    <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
                      <h3 className="font-editorial text-base font-bold text-stone-900">Order Management</h3>
                      
                      {/* Search & Filter tools */}
                      <div className="flex gap-2.5">
                        <div className="relative flex items-center rounded-xl border border-stone-200 bg-stone-50/50 p-0.5 w-full sm:w-60">
                          <Search className="absolute left-3 h-3.5 w-3.5 text-stone-400" />
                          <input
                            type="text"
                            placeholder="Search orders..."
                            value={orderSearch}
                            onChange={(e) => setOrderSearch(e.target.value)}
                            className="w-full bg-transparent py-2 pl-9 pr-3 text-xs font-semibold outline-none"
                          />
                        </div>
                        <div className="relative flex items-center rounded-xl border border-stone-200 bg-stone-50/50 px-2.5 py-1.5">
                          <Filter className="h-3.5 w-3.5 text-stone-400 mr-2" />
                          <select
                            value={orderFilter}
                            onChange={(e) => setOrderFilter(e.target.value)}
                            className="bg-transparent text-xs font-semibold outline-none cursor-pointer text-stone-700"
                          >
                            <option value="">All Statuses</option>
                            <option value="Order Placed">Order Placed</option>
                            <option value="Payment Confirmed">Payment Confirmed</option>
                            <option value="Preparing">Preparing</option>
                            <option value="Preparing Your Order">Preparing Your Order</option>
                            <option value="Packed">Packed</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                            <option value="Returned">Returned</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-stone-150 text-stone-400 font-bold uppercase tracking-wider text-[10px] select-none">
                            <th className="pb-3">Order ID</th>
                            <th className="pb-3">Date</th>
                            <th className="pb-3">Customer</th>
                            <th className="pb-3">Status</th>
                            <th className="pb-3">Total</th>
                            <th className="pb-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 text-stone-700 font-medium">
                          {filteredOrders.map(o => (
                            <tr 
                              key={o.id} 
                              className={`hover:bg-stone-50/40 transition-colors cursor-pointer ${
                                selectedOrder?.id === o.id ? 'bg-primary/5 hover:bg-primary/5' : ''
                              }`}
                              onClick={() => setSelectedOrder(o)}
                            >
                              <td className="py-3.5 font-bold text-stone-900">{o.id}</td>
                              <td className="py-3.5 text-stone-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                              <td className="py-3.5">{o.customerName}</td>
                              <td className="py-3.5">
                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${
                                  o.status === 'Delivered' 
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                    : o.status === 'Cancelled' 
                                    ? 'bg-red-50 text-red-700 border-red-100' 
                                    : 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse'
                                }`}>
                                  {o.status}
                                </span>
                              </td>
                              <td className="py-3.5 font-extrabold text-stone-900">₹{o.total}</td>
                              <td className="py-3.5 text-right flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => setSelectedOrder(o)}
                                  className="p-1.5 border border-stone-200 hover:border-primary hover:text-primary rounded-lg transition-all bg-white shadow-sm"
                                  title="View Invoice"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleCancelOrder(o.id)}
                                  disabled={o.status === 'Cancelled'}
                                  className="p-1.5 border border-stone-200 hover:border-red-200 hover:text-red-650 rounded-lg transition-all bg-white shadow-sm disabled:opacity-30"
                                  title="Cancel Order"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Order Invoice/Management Drawer Panel - Right Column */}
                  <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
                    {selectedOrder ? (
                      <div className="space-y-6">
                        
                        {/* Title details (hidden on print) */}
                        <div className="flex justify-between items-start border-b border-stone-150/40 pb-4 print:hidden">
                          <div>
                            <span className="text-[9px] font-bold text-stone-400 uppercase tracking-widest block">Active Selection</span>
                            <h4 className="font-editorial text-base font-bold text-stone-900 mt-0.5">Control Panel</h4>
                          </div>
                          <button
                            onClick={handlePrintInvoice}
                            className="flex items-center gap-1.5 border border-stone-200 rounded-full px-3 py-1.5 text-[10px] font-bold text-stone-600 hover:bg-stone-50 hover:border-stone-300 transition-colors shadow-sm"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            Print
                          </button>
                        </div>

                        {/* PRINT ONLY HEADER */}
                        <div className="hidden print:block text-left mb-6">
                          <div className="flex justify-between items-center pb-4 border-b border-stone-200">
                            <div>
                              <h1 className="font-serif text-2xl font-bold text-stone-900">Vinoth Store</h1>
                              <p className="text-[10px] tracking-widest text-primary uppercase font-bold">Gourmet India</p>
                            </div>
                            <div className="text-right text-xs">
                              <p className="font-bold text-stone-900">INVOICE: {selectedOrder.id}</p>
                              <p className="text-stone-500">Date: {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </div>

                        {/* Order Header info */}
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-stone-900">Order ID: {selectedOrder.id}</p>
                          <p className="text-[10px] text-stone-500 font-semibold uppercase">Created: {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                          <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide">
                            Payment: {selectedOrder.paymentMethod}
                          </p>
                          {selectedOrder.deliveryPerson && (
                            <p className="text-[10px] font-bold text-indigo-700 uppercase tracking-wide">
                              Courier Agent: {selectedOrder.deliveryPerson}
                            </p>
                          )}
                        </div>

                        {/* Products list */}
                        <div className="border-t border-stone-150/40 pt-4 space-y-3">
                          <h5 className="text-[9px] font-extrabold uppercase tracking-widest text-stone-400">Cart Inventory</h5>
                          <div className="space-y-2">
                            {selectedOrder.items.map((item, idx) => (
                              <div className="flex justify-between text-xs font-semibold text-stone-600" key={idx}>
                                <span>
                                  {item.name} <span className="text-stone-400 font-normal">({item.selectedWeight.toFixed(1)} kg) x{item.quantity}</span>
                                </span>
                                <span className="text-stone-900">₹{item.price * item.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Customer Address Details */}
                        <div className="border-t border-stone-150/40 pt-4 space-y-2 text-xs text-stone-600 font-medium">
                          <h5 className="text-[9px] font-extrabold uppercase tracking-widest text-stone-400 mb-2">Customer Address</h5>
                          <div className="bg-stone-50/50 p-3 rounded-2xl border border-stone-200/40 leading-relaxed print:bg-transparent print:border-none print:p-0">
                            <p className="font-bold text-stone-850">{selectedOrder.customerName}</p>
                            <p className="text-stone-500 mt-0.5">{selectedOrder.address}, {selectedOrder.city}</p>
                            <p className="text-stone-500">{selectedOrder.state} - {selectedOrder.zip}</p>
                            <p className="text-[10px] font-bold text-stone-450 uppercase mt-1">Phone: {selectedOrder.phone} &bull; Email: {selectedOrder.email}</p>
                          </div>
                        </div>

                        {/* Billing summary */}
                        <div className="border-t border-stone-150/40 pt-4 space-y-2 text-xs font-semibold text-stone-500">
                          <div className="flex justify-between">
                            <span>Subtotal:</span>
                            <span className="text-stone-900">₹{selectedOrder.subtotal}</span>
                          </div>
                          {selectedOrder.discountApplied > 0 && (
                            <div className="flex justify-between text-emerald-700">
                              <span>Discount Applied (8%):</span>
                              <span>-₹{selectedOrder.discountApplied}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span>Shipping Cost:</span>
                            <span className="text-stone-900">{selectedOrder.shippingCharge === 0 ? 'FREE' : `₹${selectedOrder.shippingCharge}`}</span>
                          </div>
                          <div className="flex justify-between text-sm font-extrabold text-stone-950 pt-3 border-t border-dashed border-stone-250">
                            <span>Total Invoiced:</span>
                            <span className="text-primary text-base">₹{selectedOrder.total}</span>
                          </div>
                        </div>

                        {/* Actions Pane (Hidden on Print) */}
                        <div className="border-t border-stone-150/40 pt-4 space-y-4 print:hidden">
                          <h5 className="text-[9px] font-extrabold uppercase tracking-widest text-stone-400">Order Action Status Updates</h5>
                          
                          {/* Custom Tracking step description */}
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-stone-400 uppercase tracking-wide block">Custom tracking status log description (optional):</label>
                            <input
                              type="text"
                              value={customStatusDesc}
                              onChange={(e) => setCustomStatusDesc(e.target.value)}
                              placeholder="e.g. Preparing fresh appalams for packing..."
                              className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 px-3 text-xs outline-none focus:border-primary focus:bg-white transition-all font-medium"
                            />
                          </div>

                          {/* Order Status Action Buttons */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-2 text-[10px] font-bold uppercase tracking-wide">
                            {[
                              { key: 'Order Placed', label: 'Placed 📝', act: 'Order Placed', color: 'bg-white hover:bg-stone-50 border border-stone-250 text-stone-700' },
                              { key: 'Payment Confirmed', label: 'Confirmed 💳', act: 'Payment Confirmed', color: 'bg-white hover:bg-stone-50 border border-stone-250 text-stone-700' },
                              { key: 'Preparing Your Order', label: 'Preparing 🍳', act: 'Preparing Your Order', color: 'bg-white hover:bg-stone-50 border border-stone-250 text-stone-700' },
                              { key: 'Packed', label: 'Packed 📦', act: 'Packed', color: 'bg-white hover:bg-stone-50 border border-stone-250 text-stone-700' },
                              { key: 'Out for Delivery', label: 'Out for Delivery 🚚', act: 'Out for Delivery', color: 'bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700' },
                              { key: 'Delivered', label: 'Delivered ✅', act: 'Delivered', color: 'bg-emerald-50 hover:bg-emerald-100 border border-emerald-250 text-emerald-700' },
                              { key: 'Cancelled', label: 'Cancel ❌', act: 'Cancelled', color: 'bg-red-50 hover:bg-red-100 border border-red-200 text-red-700' },
                              { key: 'Returned', label: 'Returned 🔄', act: 'Returned', color: 'bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700' }
                            ].map(btn => (
                              <button
                                key={btn.key}
                                onClick={() => handleUpdateStatus(selectedOrder.id, btn.act)}
                                className={`py-2 px-1.5 rounded-xl transition-all select-none ${btn.color} ${
                                  selectedOrder.status === btn.act ? 'ring-2 ring-primary ring-offset-1 border-primary font-extrabold' : ''
                                }`}
                              >
                                {btn.label}
                              </button>
                            ))}
                          </div>

                          {/* Assign Courier Agent */}
                          <div className="border-t border-stone-150/40 pt-4 space-y-3">
                            <h5 className="text-[9px] font-extrabold uppercase tracking-widest text-stone-400">Logistics</h5>
                            {assigningAgent ? (
                              <form onSubmit={handleAssignDelivery} className="flex gap-2 items-center">
                                <input
                                  type="text"
                                  required
                                  value={deliveryAgentName}
                                  onChange={(e) => setDeliveryAgentName(e.target.value)}
                                  placeholder="Agent Name (e.g. Ramesh)..."
                                  className="flex-1 rounded-xl border border-stone-200 bg-stone-50/50 py-2 px-3 text-xs outline-none focus:border-primary focus:bg-white transition-all font-medium text-stone-800"
                                />
                                <button
                                  type="submit"
                                  className="rounded-xl bg-primary hover:bg-primary-hover text-white px-4 py-2 text-xs font-bold transition-all shadow-sm"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setAssigningAgent(false)}
                                  className="rounded-xl border border-stone-200 hover:bg-stone-55 px-3 py-2 text-xs font-bold text-stone-500"
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <button
                                onClick={() => { setAssigningAgent(true); setDeliveryAgentName(selectedOrder.deliveryPerson || ''); }}
                                className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-indigo-250 bg-indigo-50/10 text-indigo-700 hover:bg-indigo-50 py-2.5 text-xs font-bold transition-all"
                              >
                                <UserCheck className="h-4 w-4" />
                                {selectedOrder.deliveryPerson ? 'Change Delivery Executive' : 'Assign Delivery Executive'}
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="py-24 text-center text-xs text-stone-400 font-bold print:hidden">
                        Select an order from the list sheet to display invoice details and trigger updates.
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* TAB 3: PRODUCTS COMPLETE CRUD */}
              {activeTab === 'products' && (
                <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm space-y-6">
                  <div className="border-b border-stone-150/40 pb-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div>
                      <h3 className="font-editorial text-lg font-bold text-stone-900">Products Catalog Inventory</h3>
                      <p className="text-[10px] text-stone-400 mt-0.5">Manage product details, weights, pricing, and images.</p>
                    </div>
                    <div className="flex items-center gap-3 self-start sm:self-auto">
                      <span className="text-[10px] bg-stone-100 border border-stone-200 text-stone-600 px-3 py-1 rounded-full font-bold whitespace-nowrap">
                        {productsList.length} Items Total
                      </span>
                      <button
                        onClick={handleOpenAddForm}
                        className="rounded-xl bg-primary hover:bg-primary-hover text-white px-4 py-2 text-xs font-bold transition-all shadow-md shadow-primary/10 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        + Add Product
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {productsList.map(prod => (
                      <div className="border border-stone-200/80 rounded-2xl p-4 flex flex-col justify-between bg-stone-50/20 hover:shadow-md hover:border-stone-300 transition-all group" key={prod.id}>
                        <div>
                          <div className="h-44 w-full bg-stone-50 rounded-xl overflow-hidden flex items-center justify-center p-3 mb-4 border border-stone-100 relative">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="h-full w-full object-contain transition-transform group-hover:scale-105"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F3F4F6"/><circle cx="50" cy="50" r="30" fill="%23E5E7EB"/></svg>';
                              }}
                            />
                            <div className="absolute top-2 left-2 flex flex-col gap-1 text-[8px] font-bold uppercase tracking-wider">
                              <span className="bg-primary/95 text-white px-2 py-0.5 rounded-full">
                                {prod.category}
                              </span>
                              {(prod.bestSeller || prod.best_seller) && (
                                <span className="bg-amber-500 text-white px-2 py-0.5 rounded-full">
                                  Bestseller
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="space-y-1.5 text-xs text-stone-600 leading-tight">
                            <p className="font-bold text-stone-900 line-clamp-1" title={prod.name}>{prod.name}</p>
                            <p className="text-[10px] text-stone-400 font-bold uppercase">SKU/ID: {prod.id} &bull; {prod.weight || '0.5 kg'}</p>
                            <p className="font-extrabold text-primary pt-0.5 text-sm">
                              ₹{prod.price} 
                              {(prod.originalPrice || prod.original_price) > prod.price && (
                                <span className="text-stone-450 font-normal line-through ml-1 text-xs">
                                  ₹{prod.originalPrice || prod.original_price}
                                </span>
                              )}
                            </p>
                            <p className="text-[10px] text-stone-500 line-clamp-2 mt-1">{prod.description}</p>
                          </div>
                        </div>

                        <div className="flex gap-2 mt-4 pt-3 border-t border-stone-100 text-[10px] font-bold uppercase">
                          <button
                            onClick={() => handleOpenEditForm(prod)}
                            className="flex-1 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition-all cursor-pointer text-center"
                          >
                            Edit ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="flex-1 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-655 transition-all cursor-pointer text-center"
                          >
                            Delete 🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* EDIT/ADD PRODUCT MODAL */}
                  {editingProduct && (
                    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                      <div className="bg-white rounded-3xl w-full max-w-2xl border border-stone-200 p-6 sm:p-8 shadow-2xl relative space-y-6 overflow-y-auto max-h-[90vh]">
                        
                        <div className="flex justify-between items-center pb-4 border-b border-stone-100">
                          <h4 className="font-editorial text-lg font-bold text-stone-900">
                            {isAddingNewProduct ? 'Add New Product Inventory Item' : 'Edit Product Details'}
                          </h4>
                          <button
                            onClick={() => setEditingProduct(null)}
                            className="h-8 w-8 rounded-full border border-stone-200 hover:bg-stone-50 flex items-center justify-center font-bold text-stone-500 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>

                        {saveError && (
                          <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs font-semibold text-red-655">
                            ⚠️ {saveError}
                          </div>
                        )}

                        {saveSuccess && (
                          <div className="rounded-xl bg-emerald-50 border border-emerald-250 p-3.5 text-xs font-semibold text-emerald-655">
                            🎉 {saveSuccess}
                          </div>
                        )}

                        <form onSubmit={handleSaveProduct} className="space-y-4 text-xs font-semibold text-stone-600">
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Product SKU/ID */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">SKU / Product ID (Unique)</label>
                              <input
                                type="text"
                                required
                                disabled={!isAddingNewProduct}
                                value={productForm.id}
                                onChange={(e) => setProductForm({ ...productForm, id: e.target.value })}
                                placeholder="e.g. app-07"
                                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 outline-none focus:bg-white focus:border-primary disabled:bg-stone-100 disabled:text-stone-400 font-bold"
                              />
                            </div>

                            {/* Product Name */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">Product Title</label>
                              <input
                                type="text"
                                required
                                value={productForm.name}
                                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                                placeholder="e.g. Traditional Spicy Vadagam"
                                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 outline-none focus:bg-white focus:border-primary"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {/* Category Select */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">Category</label>
                              <select
                                value={productForm.category}
                                onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 outline-none focus:bg-white focus:border-primary font-bold text-stone-700 cursor-pointer"
                              >
                                {categoriesList.map(cat => (
                                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                              </select>
                            </div>

                            {/* Price */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">Selling Price (₹)</label>
                              <input
                                type="number"
                                required
                                min="1"
                                value={productForm.price || ''}
                                onChange={(e) => setProductForm({ ...productForm, price: parseFloat(e.target.value) || 0 })}
                                placeholder="e.g. 150"
                                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 outline-none focus:bg-white focus:border-primary font-bold"
                              />
                            </div>

                            {/* Original Price */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">Original Price (₹)</label>
                              <input
                                type="number"
                                required
                                min="1"
                                value={productForm.originalPrice || ''}
                                onChange={(e) => setProductForm({ ...productForm, originalPrice: parseFloat(e.target.value) || 0 })}
                                placeholder="e.g. 180"
                                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 outline-none focus:bg-white focus:border-primary font-bold"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {/* Weight */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">Package Weight Unit</label>
                              <input
                                type="text"
                                required
                                value={productForm.weight}
                                onChange={(e) => setProductForm({ ...productForm, weight: e.target.value })}
                                placeholder="e.g. 200g or 0.5 kg"
                                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 outline-none focus:bg-white focus:border-primary"
                              />
                            </div>

                            {/* Discount Percent */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">Discount Percentage (%)</label>
                              <input
                                type="number"
                                min="0"
                                max="99"
                                value={productForm.discount || ''}
                                onChange={(e) => setProductForm({ ...productForm, discount: parseInt(e.target.value) || 0 })}
                                placeholder="e.g. 10"
                                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 outline-none focus:bg-white focus:border-primary"
                              />
                            </div>

                            {/* Badges/Toggles */}
                            <div className="flex flex-col justify-end gap-3.5 pb-2">
                              <label className="flex items-center gap-2 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={productForm.bestSeller}
                                  onChange={(e) => setProductForm({ ...productForm, bestSeller: e.target.checked })}
                                  className="h-4 w-4 rounded border-stone-300 text-primary focus:ring-primary cursor-pointer"
                                />
                                <span className="text-[10px] font-extrabold uppercase tracking-widest text-stone-500">Mark Bestseller</span>
                              </label>

                              <label className="flex items-center gap-2 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={productForm.featured}
                                  onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                                  className="h-4 w-4 rounded border-stone-300 text-primary focus:ring-primary cursor-pointer"
                                />
                                <span className="text-[10px] font-extrabold uppercase tracking-widest text-stone-500">Feature on Home</span>
                              </label>
                            </div>
                          </div>

                          {/* Image upload selector & preview box */}
                          <div className="space-y-2 border-t border-stone-100 pt-4">
                            <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400 block">
                              Product Image {imagePreview ? '— Click to Replace' : '— Upload Required'}
                            </label>
                            <div className="flex gap-4 items-center bg-stone-50/40 p-3 rounded-2xl border border-stone-150/40">
                              {/* Preview thumbnail */}
                              <div className="h-24 w-24 rounded-2xl bg-white border border-stone-200 overflow-hidden flex items-center justify-center shrink-0 p-1 relative">
                                {imagePreview ? (
                                  <>
                                    <img
                                      src={imagePreview}
                                      className="h-full w-full object-contain"
                                      alt="Product Preview"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src = '';
                                        (e.target as HTMLImageElement).style.display = 'none';
                                      }}
                                    />
                                    {uploadingImage && (
                                      <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                                        <div className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <span className="text-stone-300 text-[10px] font-bold uppercase text-center leading-tight">No image</span>
                                )}
                              </div>
                              <div className="flex-1 space-y-2">
                                <input
                                  type="file"
                                  accept=".jpg,.jpeg,.png,.webp"
                                  onChange={handleProductImageFileChange}
                                  disabled={uploadingImage}
                                  className="w-full text-xs text-stone-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-bold file:uppercase file:bg-primary/10 file:text-primary file:hover:bg-primary/20 cursor-pointer disabled:opacity-50"
                                />
                                <p className="text-[9px] text-stone-400 font-bold uppercase leading-none">
                                  JPG · JPEG · PNG · WebP · Max 5 MB
                                </p>
                                {uploadingImage && (
                                  <p className="text-[10px] text-primary font-bold animate-pulse">⏳ Uploading to server...</p>
                                )}
                                {!uploadingImage && imagePreview && productForm.image?.startsWith('/uploads/') && (
                                  <p className="text-[9px] text-emerald-600 font-bold uppercase">✓ Saved to server storage</p>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-stone-100 pt-4">
                            {/* Description */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">Description</label>
                              <textarea
                                required
                                rows={3}
                                value={productForm.description}
                                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                                placeholder="Write attractive detailed description..."
                                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2 text-xs outline-none focus:bg-white focus:border-primary resize-none"
                              />
                            </div>

                            {/* Ingredients */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">Ingredients (Comma Separated)</label>
                              <textarea
                                rows={3}
                                value={productForm.ingredients}
                                onChange={(e) => setProductForm({ ...productForm, ingredients: e.target.value })}
                                placeholder="e.g. Premium Urad Dal, Pepper, Salt..."
                                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2 text-xs outline-none focus:bg-white focus:border-primary resize-none"
                              />
                            </div>
                          </div>

                          {/* Save & Cancel CTA */}
                          <div className="flex gap-3 justify-end pt-4 border-t border-stone-100">
                            <button
                              type="button"
                              onClick={() => setEditingProduct(null)}
                              className="rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-600 px-6 py-2.5 text-xs font-bold transition-all cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={saveLoading || uploadingImage}
                              className="rounded-xl bg-primary hover:bg-primary-hover text-white px-8 py-2.5 text-xs font-bold transition-all shadow-md shadow-primary/10 cursor-pointer disabled:opacity-50"
                            >
                              {saveLoading ? 'Saving changes...' : 'Save Product'}
                            </button>
                          </div>

                        </form>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* TAB 4: COMBO OFFERS REFERENCE */}
              {activeTab === 'combos' && (
                <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm space-y-6">
                  <div className="border-b border-stone-150/40 pb-4">
                    <h3 className="font-editorial text-base font-bold text-stone-900">Active Combos Catalog</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {productsList.filter(p => p.category === 'combos').map(combo => (
                      <div className="border border-stone-200/80 rounded-2xl p-4 flex gap-4 bg-stone-50/30 shadow-sm" key={combo.id}>
                        <div className="h-16 w-16 bg-amber-500/10 text-amber-700 rounded-xl flex items-center justify-center font-editorial font-bold text-xl shrink-0">
                          📦
                        </div>
                        <div className="space-y-1 text-xs text-stone-650 leading-relaxed">
                          <p className="font-bold text-stone-900 text-sm">{combo.name}</p>
                          <p className="text-[10px] text-stone-450 font-bold uppercase">{combo.weight}</p>
                          <p className="text-stone-500 text-[11px] line-clamp-2">{combo.description}</p>
                          <p className="font-extrabold text-primary pt-1 text-sm">₹{combo.price} <span className="text-stone-400 font-normal line-through ml-1.5 text-xs">₹{combo.originalPrice}</span></p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: CATEGORIES REFERENCE */}
              {activeTab === 'categories' && (
                <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm space-y-6">
                  <div className="border-b border-stone-150/40 pb-4">
                    <h3 className="font-editorial text-base font-bold text-stone-900">Store Categories</h3>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
                    {categoriesList.map(cat => (
                      <div className="border border-stone-200/80 rounded-2xl p-5 bg-stone-50/30 hover:border-primary transition-all flex flex-col items-center justify-center gap-2" key={cat.id}>
                        <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center text-primary text-xl font-bold">
                          🍯
                        </div>
                        <span className="text-xs font-bold text-stone-850 uppercase tracking-wide">{cat.name}</span>
                        <span className="text-[9px] text-stone-400 font-bold uppercase">ID: {cat.id}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: CUSTOMERS LIST SHEET */}
              {activeTab === 'customers' && (
                <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm space-y-6">
                  <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center border-b border-stone-150/40 pb-4">
                    <h3 className="font-editorial text-base font-bold text-stone-900">Customer Records</h3>
                    
                    <div className="relative flex items-center rounded-xl border border-stone-200 bg-stone-50/50 p-0.5 w-full sm:w-60">
                      <Search className="absolute left-3 h-3.5 w-3.5 text-stone-400" />
                      <input
                        type="text"
                        placeholder="Search customers..."
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        className="w-full bg-transparent py-2 pl-9 pr-3 text-xs font-semibold outline-none"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-stone-200 text-stone-400 font-bold uppercase tracking-wider text-[10px] select-none">
                          <th className="pb-3">Customer ID</th>
                          <th className="pb-3">Name</th>
                          <th className="pb-3">Email Address</th>
                          <th className="pb-3">Phone</th>
                          <th className="pb-3">Default Address</th>
                          <th className="pb-3 text-right">Joined Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 text-stone-700 font-medium">
                        {filteredCustomers.map(c => (
                          <tr key={c.id} className="hover:bg-stone-50/50 transition-colors">
                            <td className="py-3 font-bold text-stone-900">USR-{c.id}</td>
                            <td className="py-3 font-semibold text-stone-900">{c.name}</td>
                            <td className="py-3 text-stone-500">{c.email}</td>
                            <td className="py-3">{c.phone || 'No phone'}</td>
                            <td className="py-3 text-stone-500 truncate max-w-xs" title={c.address}>
                              {c.address ? `${c.address}, ${c.city}` : 'No default address'}
                            </td>
                            <td className="py-3 text-right text-stone-500">{new Date(c.created_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 7: ANALYTICS DETAIL */}
              {activeTab === 'analytics' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Revenue aggregate breakdown */}
                  <div className="lg:col-span-2 bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm space-y-6">
                    <h3 className="font-editorial text-base font-bold text-stone-900 border-b border-stone-150/40 pb-4">Revenue Trend Summary</h3>
                    
                    <div className="p-8 rounded-3xl bg-primary text-white space-y-3 relative overflow-hidden flex flex-col justify-between h-48 shadow-md shadow-primary/10">
                      <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-white/5" />
                      
                      <div className="flex justify-between items-start z-10">
                        <span className="text-xs uppercase tracking-wider font-semibold opacity-80">Aggregate Receipts Sales</span>
                        <TrendingUp className="h-5 w-5 opacity-85" />
                      </div>
                      
                      <div className="z-10 space-y-1">
                        <span className="text-[10px] block opacity-70">Total Net Income</span>
                        <h2 className="text-4xl font-bold tracking-tight">₹{analytics.revenue.toFixed(2)}</h2>
                      </div>
                    </div>
                  </div>

                  {/* Orders composition pie chart equivalent */}
                  <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm space-y-6">
                    <h3 className="font-editorial text-base font-bold text-stone-900 border-b border-stone-150/40 pb-4">Composition Breakdown</h3>
                    
                    <div className="space-y-4 text-xs font-semibold text-stone-600">
                      {[
                        { label: 'Delivered', val: analytics.deliveredOrders, col: 'bg-emerald-500' },
                        { label: 'Out for Delivery', val: analytics.outForDeliveryOrders, col: 'bg-violet-500' },
                        { label: 'Preparing', val: analytics.preparingOrders, col: 'bg-amber-500' },
                        { label: 'Packed', val: analytics.packedOrders, col: 'bg-blue-500' },
                        { label: 'Active Placed', val: analytics.placedOrders, col: 'bg-stone-400' },
                        { label: 'Cancelled', val: analytics.cancelledOrders, col: 'bg-red-500' }
                      ].map(item => {
                        const totalOrders = orders.length || 1;
                        const pct = Math.round((item.val / totalOrders) * 100);
                        return (
                          <div className="space-y-1.5" key={item.label}>
                            <div className="flex justify-between">
                              <span className="flex items-center gap-2 text-stone-700">
                                <span className={`h-2.5 w-2.5 rounded-full ${item.col}`} />
                                {item.label}
                              </span>
                              <span className="text-stone-900 font-bold">{item.val} ({pct}%)</span>
                            </div>
                            <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                              <div className={`h-full ${item.col}`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 8: CONSOLE SETTINGS */}
              {activeTab === 'settings' && (
                <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm max-w-2xl">
                  <h3 className="font-editorial text-base font-bold text-stone-900 border-b border-stone-150/40 pb-4">Console Configuration</h3>
                  
                  <div className="mt-6 space-y-6 text-xs text-stone-600 font-semibold leading-relaxed">
                    <div className="space-y-2">
                      <p className="font-bold text-stone-850">MySQL Database Host Connection:</p>
                      <p className="text-stone-500 font-medium">Running on local endpoint 127.0.0.1:3306 using database name: <strong>vinoth_db</strong></p>
                    </div>

                    <div className="space-y-2">
                      <p className="font-bold text-stone-850">Security Token Authorization:</p>
                      <p className="text-stone-500 font-medium">JWT auth signatures verified using dynamic server-side keys. Token lifecycle sets to 1 day.</p>
                    </div>

                    <div className="space-y-2">
                      <p className="font-bold text-stone-850">E-Commerce Merchant Branding:</p>
                      <p className="text-stone-500 font-medium">Vinoth Appalam Store. Special Traditional South Indian items merchant portal.</p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};
export default AdminDashboard;
