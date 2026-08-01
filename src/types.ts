export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  rating: number; // 1 to 5
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  fullDescription?: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  additionalImages?: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  specs?: Record<string, string>;
  isFeatured?: boolean;
  isNew?: boolean;
  reviews?: ProductReview[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  address?: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  phone?: string;
  createdAt: string;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId?: string;
  userEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  shippingFee: number;
  total: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  shippingAddress: ShippingAddress;
  paymentMethod: 'credit_card' | 'upi' | 'cod';
  paymentStatus: 'paid' | 'pending' | 'failed';
  promoCode?: string;
  createdAt: string;
  estimatedDelivery: string;
}

export interface Category {
  id: string;
  name: string;
  iconName?: string;
  itemCount?: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}
