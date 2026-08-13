import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Heart, ShoppingBag, Truck, Calendar, CheckCircle, ShieldCheck } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';

interface ProductDetailsProps {
  products: Product[];
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, quantity: number, weight: number) => void;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({
  products,
  wishlist,
  onToggleWishlist,
  onAddToCart,
}) => {
  const { id } = useParams<{ id: string }>();
  const [qty, setQty] = useState(1);
  const [selectedWeight, setSelectedWeight] = useState<number>(0.5);
  const [activeTab, setActiveTab] = useState<string>('ingredients');
  const [pincode, setPincode] = useState<string>('');
  const [deliveryMessage, setDeliveryMessage] = useState<string>('');
  const [added, setAdded] = useState(false);

  const product = products.find((p) => p.id === id);

  useEffect(() => {
    setQty(1);
    setSelectedWeight(0.5);
    setDeliveryMessage('');
    setPincode('');
    window.scrollTo(0, 0);
  }, [id]);

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <span className="text-4xl">🥨</span>
        <h2 className="font-editorial text-2xl font-bold text-stone-900 mt-4">Product Not Found</h2>
        <p className="text-xs text-stone-400 mt-2">The product you are looking for does not exist or has been removed.</p>
        <Link
          to="/product"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-primary hover:bg-primary-hover text-white px-6 py-2.5 text-xs font-bold transition-all shadow-md shadow-primary/10"
        >
          Back to Shop Catalog
        </Link>
      </div>
    );
  }

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const isWishlisted = wishlist.includes(product.id);

  // Generate weight options from 0.5 kg to 5.0 kg (step 0.5 kg)
  const weightOptions: number[] = [];
  for (let w = 0.5; w <= 5.0; w += 0.5) {
    weightOptions.push(w);
  }

  // Scale the price proportionally based on selectedWeight (base is 0.5 kg)
  const currentPrice = Math.round(product.price * (selectedWeight / 0.5));
  const currentOriginalPrice = Math.round(product.originalPrice * (selectedWeight / 0.5));

  const handleCheckDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.trim().length === 6 && /^\d+$/.test(pincode)) {
      const isTN = pincode.startsWith('6'); // Tamil Nadu pincodes start with 6
      if (isTN) {
        setDeliveryMessage('🚀 Express Delivery in 1–2 Days available!');
      } else {
        setDeliveryMessage('📅 Standard Delivery in 3–5 Days available!');
      }
    } else {
      setDeliveryMessage('❌ Please enter a valid 6-digit Pincode.');
    }
  };

  const handleAddToBasket = () => {
    onAddToCart(product, qty, selectedWeight);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Premium Breadcrumbs */}
      <nav className="flex text-xs font-semibold text-stone-400 gap-1.5 uppercase tracking-wider mb-8">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <span>/</span>
        <Link to="/product" className="hover:text-primary transition-colors">Shop</Link>
        <span>/</span>
        <Link to={`/product?category=${product.category}`} className="hover:text-primary transition-colors">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-stone-850 truncate">{product.name}</span>
      </nav>

      {/* Product Details Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start bg-white rounded-3xl border border-stone-100 p-6 sm:p-10 shadow-sm">
        
        {/* Left Side: Product Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative overflow-hidden rounded-2xl bg-stone-50 border border-stone-100 aspect-square flex items-center justify-center p-8 group">
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-contain max-h-[420px] transition-transform duration-700 ease-out group-hover:scale-105"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F3F4F6"/><circle cx="50" cy="50" r="30" fill="%23E5E7EB"/></svg>';
              }}
            />
            {product.discount > 0 && (
              <span className="absolute top-4 left-4 rounded-full bg-red-50 px-3 py-1 text-[10px] font-bold tracking-wider text-red-600 uppercase">
                {product.discount}% OFF
              </span>
            )}
          </div>
          
          {/* Subtle info badges below gallery */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-stone-50 border border-stone-100 p-3 text-[10px] font-bold text-stone-500 uppercase tracking-wider flex flex-col items-center justify-center gap-1">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
              <span>100% Organic</span>
            </div>
            <div className="rounded-xl bg-stone-50 border border-stone-100 p-3 text-[10px] font-bold text-stone-500 uppercase tracking-wider flex flex-col items-center justify-center gap-1">
              <CheckCircle className="h-4.5 w-4.5 text-primary" />
              <span>Preservative Free</span>
            </div>
            <div className="rounded-xl bg-stone-50 border border-stone-100 p-3 text-[10px] font-bold text-stone-500 uppercase tracking-wider flex flex-col items-center justify-center gap-1">
              <Calendar className="h-4.5 w-4.5 text-accent" />
              <span>Freshly Packed</span>
            </div>
          </div>
        </div>

        {/* Right Side: Product Buy Details */}
        <div className="lg:col-span-6 flex flex-col justify-between text-left space-y-6">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">
              {product.category}
            </span>
            <h2 className="font-editorial text-4xl sm:text-5xl font-extrabold text-stone-950 mt-1 leading-tight">
              {product.name}
            </h2>

            {/* Rating */}
            <div className="flex items-center gap-1.5 mt-3">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-stone-200'}`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-stone-700">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-xs text-stone-400 font-medium">
                ({product.reviewsCount} verified reviews)
              </span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="flex items-baseline gap-4 pb-4 border-b border-stone-100">
            <span className="text-4xl sm:text-5xl font-extrabold text-stone-950">₹{currentPrice}</span>
            {currentOriginalPrice > currentPrice && (
              <>
                <span className="text-lg text-stone-400 line-through">₹{currentOriginalPrice}</span>
                <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600 uppercase tracking-wide">
                  Save ₹{currentOriginalPrice - currentPrice}
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            {product.description}
          </p>

          {/* Dynamic Weight Option Selector */}
          <div className="space-y-2.5">
            <label htmlFor="detail-weight-select" className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-stone-400">
              Select Package Weight
            </label>
            <select
              id="detail-weight-select"
              value={selectedWeight}
              onChange={(e) => setSelectedWeight(parseFloat(e.target.value))}
              className="w-full sm:w-72 rounded-xl border border-stone-200 bg-white px-4.5 py-3 text-sm font-bold text-stone-700 outline-none transition-colors hover:border-stone-300 focus:border-primary cursor-pointer"
            >
              {weightOptions.map((w) => (
                <option key={w} value={w}>
                  {w.toFixed(1)} kg pack
                </option>
              ))}
            </select>
          </div>

          {/* Quantity Controls & Add to Cart Basket */}
          <div className="flex flex-wrap items-center gap-4 pt-4">
            
            <div className="flex items-center rounded-full border border-stone-200 p-1.5 bg-stone-50">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1}
                className="h-10 w-10 flex items-center justify-center rounded-full text-stone-600 hover:bg-white disabled:opacity-40 transition-colors font-bold text-lg"
              >
                -
              </button>
              <span className="w-12 text-center text-sm sm:text-base font-extrabold text-stone-900">{qty}</span>
              <button
                onClick={() => setQty(qty + 1)}
                className="h-10 w-10 flex items-center justify-center rounded-full text-stone-600 hover:bg-white transition-colors font-bold text-lg"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToBasket}
              id="details-add-to-cart-btn"
              className={`flex-grow sm:flex-grow-0 sm:w-72 rounded-full py-4.5 text-sm sm:text-base font-extrabold tracking-wider uppercase transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-lg ${
                added
                  ? 'bg-emerald-600 text-white shadow-emerald-150'
                  : 'bg-primary hover:bg-primary-hover text-white shadow-primary/20'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              {added ? 'Added to Basket!' : 'Add to Shopping Basket'}
            </button>

            <button
              onClick={() => onToggleWishlist(product.id)}
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                isWishlisted
                  ? 'border-red-100 bg-red-50 text-red-500'
                  : 'border-stone-200 text-stone-500 hover:bg-stone-50'
              }`}
              title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
            >
              <Heart className={`h-4.5 w-4.5 ${isWishlisted ? 'fill-red-500' : ''}`} />
            </button>
          </div>

          {/* Pincode / Delivery Estimator */}
          <div className="rounded-2xl border border-stone-100 bg-stone-50/50 p-4 space-y-3">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400 flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-primary" /> Delivery Estimator
            </span>
            <form onSubmit={handleCheckDelivery} className="flex gap-2 max-w-sm">
              <input
                type="text"
                placeholder="Enter 6-digit Pincode"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="flex-grow rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary placeholder-stone-400 font-semibold"
              />
              <button
                type="submit"
                className="rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 text-xs font-bold tracking-wide transition-colors cursor-pointer"
              >
                Check
              </button>
            </form>
            {deliveryMessage && (
              <p className={`text-[11px] font-bold ${deliveryMessage.startsWith('❌') ? 'text-red-600' : 'text-emerald-700'}`}>
                {deliveryMessage}
              </p>
            )}
          </div>

          {/* Accordion Tabs details */}
          <div className="border-t border-stone-100 pt-6">
            <div className="flex gap-6 border-b border-stone-100 pb-2 text-xs font-bold uppercase tracking-wider text-stone-400">
              <button
                onClick={() => setActiveTab('ingredients')}
                className={`pb-2 border-b-2 transition-all ${
                  activeTab === 'ingredients' ? 'border-primary text-primary' : 'border-transparent hover:text-stone-700'
                }`}
              >
                Ingredients
              </button>
              <button
                onClick={() => setActiveTab('serving')}
                className={`pb-2 border-b-2 transition-all ${
                  activeTab === 'serving' ? 'border-primary text-primary' : 'border-transparent hover:text-stone-700'
                }`}
              >
                Serving Suggestions
              </button>
              <button
                onClick={() => setActiveTab('storage')}
                className={`pb-2 border-b-2 transition-all ${
                  activeTab === 'storage' ? 'border-primary text-primary' : 'border-transparent hover:text-stone-700'
                }`}
              >
                Storage
              </button>
            </div>

            <div className="py-4 text-xs sm:text-sm leading-relaxed text-stone-600">
              {activeTab === 'ingredients' && (
                <div className="space-y-1">
                  <p><strong>Pure Ingredients:</strong> {product.ingredients || "Traditional mix, Urad dal flour, pure spices, salt, and cold-pressed oil."}</p>
                  <p className="text-stone-400 text-xs mt-2 italic">100% natural, preservative-free preparation.</p>
                </div>
              )}
              {activeTab === 'serving' && (
                <p>
                  Perfect accompaniment to standard South Indian Sambar rice, Rasam rice, or Curd rice. 
                  Can also be served as a crispy evening tea-time snack with hot tea or filter coffee.
                </p>
              )}
              {activeTab === 'storage' && (
                <p>
                  Store in a cool, dry place inside an airtight container. Keep away from moisture and direct sunlight. 
                  Appalams are best consumed within 3 months of packaging.
                </p>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Related Products Showcase */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-stone-200/40 pt-16" id="related-products-section">
          <div className="flex items-end justify-between border-b border-stone-100 pb-5 mb-8">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Explore More</span>
              <h3 className="font-editorial text-2xl font-semibold text-stone-900 mt-1">Related Delicacies</h3>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                isWishlisted={wishlist.includes(prod.id)}
                onToggleWishlist={() => onToggleWishlist(prod.id)}
                onAddToCart={(weight) => onAddToCart(prod, 1, weight)}
              />
            ))}
          </div>
        </section>
      )}

    </div>
  );
};
