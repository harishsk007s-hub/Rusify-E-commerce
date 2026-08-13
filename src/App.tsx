import { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';

// Pages
import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { ProductDetails } from './pages/ProductDetails';
import { Cart } from './pages/Cart';
import { Wishlist } from './pages/Wishlist';
import { Checkout } from './pages/Checkout';
import { ComboPacks } from './pages/ComboPacks';
import { TrackOrder } from './pages/TrackOrder';
import { Profile } from './pages/Profile';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';

// Types
import type { Product, Category, CartItem } from './types';

function App() {
  const navigate = useNavigate();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Cart & Wishlist state loaded from localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('vinoth_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('vinoth_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  // Automatically apply the 8% discount code by default
  const [couponCode, setCouponCode] = useState('8OFFER');
  const [isCouponApplied, setIsCouponApplied] = useState(true);

  const location = useLocation();

  // Scroll to top on every route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Save Cart to LocalStorage
  useEffect(() => {
    localStorage.setItem('vinoth_cart', JSON.stringify(cart));
  }, [cart]);

  // Save Wishlist to LocalStorage
  useEffect(() => {
    localStorage.setItem('vinoth_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Fetch categories on mount
  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error('Error fetching categories:', err));
  }, []);

  // Fetch all products
  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error('Error fetching products:', err));
  }, []);

  // Add to cart with custom quantity and weight
  const handleAddToCart = (product: Product, quantity: number = 1, weight: number = 0.5) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.selectedWeight === weight
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.selectedWeight === weight
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity, selectedWeight: weight }];
    });
  };

  // Update cart item quantity
  const handleUpdateQty = (productId: string, quantity: number, weight: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.selectedWeight === weight
          ? { ...item, quantity }
          : item
      )
    );
  };

  // Remove item from cart
  const handleRemoveFromCart = (productId: string, weight: number) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.selectedWeight === weight))
    );
  };

  // Toggle wishlist item
  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  // Clear cart upon order success
  const handleClearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const isAdminPath = location.pathname.startsWith('/admin');

  return (
    <div>
      {!isAdminPath && (
        <Header
          cartCount={cartCount}
          wishlistCount={wishlist.length}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenCart={() => setIsCartOpen(true)}
          categories={categories}
        />
      )}

      <Routes>
        <Route
          path="/"
          element={
            <Home
              products={products}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={(p, w) => handleAddToCart(p, 1, w)}
            />
          }
        />
        <Route
          path="/product"
          element={
            <Shop
              products={products}
              categories={categories}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={(p, w) => handleAddToCart(p, 1, w)}
              searchQuery={searchQuery}
            />
          }
        />
        <Route
          path="/product/:id"
          element={
            <ProductDetails
              products={products}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
            />
          }
        />
        <Route
          path="/combo-packs"
          element={
            <ComboPacks
              products={products}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={(p, w) => handleAddToCart(p, 1, w)}
            />
          }
        />
        <Route
          path="/track-order"
          element={<TrackOrder />}
        />
        <Route
          path="/profile"
          element={<Profile />}
        />
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />
        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />
        <Route
          path="/admin/orders"
          element={<AdminDashboard />}
        />
        <Route
          path="/admin/products"
          element={<AdminDashboard />}
        />
        <Route
          path="/admin/categories"
          element={<AdminDashboard />}
        />
        <Route
          path="/admin/customers"
          element={<AdminDashboard />}
        />
        <Route
          path="/admin/combos"
          element={<AdminDashboard />}
        />
        <Route
          path="/admin/analytics"
          element={<AdminDashboard />}
        />
        <Route
          path="/admin/settings"
          element={<AdminDashboard />}
        />

        <Route
          path="/cart"
          element={
            <Cart
              cartItems={cart}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveFromCart}
              couponCode={couponCode}
              setCouponCode={setCouponCode}
              isCouponApplied={isCouponApplied}
              setIsCouponApplied={setIsCouponApplied}
            />
          }
        />
        <Route
          path="/wishlist"
          element={
            <Wishlist
              wishlistItems={wishlistedProducts}
              onRemoveFromWishlist={handleToggleWishlist}
              onAddToCart={(p) => handleAddToCart(p, 1, 0.5)}
            />
          }
        />
        <Route
          path="/checkout"
          element={
            <Checkout
              cartItems={cart}
              couponCode={couponCode}
              isCouponApplied={isCouponApplied}
              onClearCart={handleClearCart}
            />
          }
        />
      </Routes>

      {!isAdminPath && <Footer />}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveFromCart}
        couponCode={couponCode}
        setCouponCode={setCouponCode}
        isCouponApplied={isCouponApplied}
        setIsCouponApplied={setIsCouponApplied}
        onCheckout={() => {
          setIsCartOpen(false);
          navigate('/checkout');
        }}
        products={products}
        onAddToCart={(p, w) => handleAddToCart(p, 1, w)}
      />
    </div>
  );
}

export default App;
