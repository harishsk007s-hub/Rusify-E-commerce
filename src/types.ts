export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  discount: number;
  weight: string;
  image: string;
  description: string;
  ingredients: string;
  rating: number;
  reviewsCount: number;
  bestSeller?: boolean;
  featured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedWeight: number;
}

export interface Category {
  id: string;
  name: string;
  image: string;
}

export interface CustomerDetails {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  paymentMethod: string;
}

export interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }[];
  subtotal: number;
  discountApplied: number;
  shippingCharge: number;
  total: number;
  paymentMethod: string;
  createdAt: string;
  status: string;
}
