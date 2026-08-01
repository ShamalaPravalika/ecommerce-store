import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Product, User, Order, CartItem, ProductReview } from '../src/types';
import { INITIAL_PRODUCTS } from '../src/data/initialProducts';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'ecommerce_db.json');

export interface Session {
  token: string;
  userId: string;
  createdAt: string;
}

export interface DBData {
  products: Product[];
  users: (User & { passwordHash: string })[];
  orders: Order[];
  sessions: Session[];
  carts: Record<string, CartItem[]>; // Keyed by userId or guest Session Token
}

class Database {
  private data: DBData = {
    products: [],
    users: [],
    orders: [],
    sessions: [],
    carts: {},
  };

  constructor() {
    this.init();
  }

  private init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
      } catch (err) {
        console.error('Error reading database file, creating fresh dataset:', err);
        this.resetToSeedData();
      }
    } else {
      this.resetToSeedData();
    }
  }

  public resetToSeedData() {
    // Create demo users
    const adminPasswordHash = this.hashPassword('admin123');
    const customerPasswordHash = this.hashPassword('customer123');

    const seedUsers = [
      {
        id: 'usr-admin',
        name: 'Store Administrator',
        email: 'admin@store.com',
        role: 'admin' as const,
        passwordHash: adminPasswordHash,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'usr-demo',
        name: 'Jane Customer',
        email: 'customer@gmail.com',
        role: 'customer' as const,
        address: {
          street: '742 Evergreen Terrace',
          city: 'Springfield',
          state: 'OR',
          zip: '97477',
          country: 'United States',
        },
        phone: '+1 (555) 234-5678',
        passwordHash: customerPasswordHash,
        createdAt: new Date().toISOString(),
      },
    ];

    // Create a demo past order
    const seedOrders: Order[] = [
      {
        id: 'ORD-89421',
        userId: 'usr-demo',
        userEmail: 'customer@gmail.com',
        items: [
          {
            productId: INITIAL_PRODUCTS[0].id,
            productName: INITIAL_PRODUCTS[0].name,
            productImage: INITIAL_PRODUCTS[0].image,
            price: INITIAL_PRODUCTS[0].price,
            quantity: 1,
          },
        ],
        subtotal: 189.99,
        discount: 18.99,
        tax: 13.68,
        shippingFee: 0,
        total: 184.68,
        status: 'Delivered',
        shippingAddress: {
          fullName: 'Jane Customer',
          email: 'customer@gmail.com',
          phone: '+1 (555) 234-5678',
          street: '742 Evergreen Terrace',
          city: 'Springfield',
          state: 'OR',
          zipCode: '97477',
          country: 'United States',
        },
        paymentMethod: 'credit_card',
        paymentStatus: 'paid',
        promoCode: 'WELCOME10',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        estimatedDelivery: new Date(Date.now() - 86400000).toISOString(),
      },
    ];

    this.data = {
      products: INITIAL_PRODUCTS,
      users: seedUsers,
      orders: seedOrders,
      sessions: [],
      carts: {},
    };

    this.save();
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving database:', err);
    }
  }

  // Password Utility
  public hashPassword(password: string): string {
    return crypto.pbkdf2Sync(password, 'ecomm_salt_2026', 10000, 64, 'sha512').toString('hex');
  }

  // Auth Operations
  public registerUser(name: string, email: string, password: string, role: 'customer' | 'admin' = 'customer') {
    const existing = this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new Error('User with this email already exists.');
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role,
      passwordHash: this.hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    this.data.users.push(newUser);
    this.save();

    const token = this.createSession(newUser.id);
    const { passwordHash, ...userWithoutPassword } = newUser;
    return { user: userWithoutPassword, token };
  }

  public loginUser(email: string, password: string) {
    const hash = this.hashPassword(password);
    const user = this.data.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === hash
    );

    if (!user) {
      throw new Error('Invalid email or password.');
    }

    const token = this.createSession(user.id);
    const { passwordHash, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  public createSession(userId: string): string {
    const token = `token_${crypto.randomBytes(24).toString('hex')}`;
    this.data.sessions.push({
      token,
      userId,
      createdAt: new Date().toISOString(),
    });
    this.save();
    return token;
  }

  public getUserByToken(token: string): User | null {
    const session = this.data.sessions.find((s) => s.token === token);
    if (!session) return null;

    const user = this.data.users.find((u) => u.id === session.userId);
    if (!user) return null;

    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  public logoutUser(token: string) {
    this.data.sessions = this.data.sessions.filter((s) => s.token !== token);
    this.save();
  }

  // Products Operations
  public getProducts(): Product[] {
    return this.data.products;
  }

  public getProductById(id: string): Product | null {
    return this.data.products.find((p) => p.id === id || p.slug === id) || null;
  }

  public addProduct(productData: Omit<Product, 'id' | 'rating' | 'reviewCount'>): Product {
    const newProduct: Product = {
      ...productData,
      id: `prod-${Date.now()}`,
      rating: 5.0,
      reviewCount: 0,
      reviews: [],
    };
    this.data.products.unshift(newProduct);
    this.save();
    return newProduct;
  }

  public updateProduct(id: string, updates: Partial<Product>): Product | null {
    const index = this.data.products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    this.data.products[index] = {
      ...this.data.products[index],
      ...updates,
    };
    this.save();
    return this.data.products[index];
  }

  public deleteProduct(id: string): boolean {
    const initialLength = this.data.products.length;
    this.data.products = this.data.products.filter((p) => p.id !== id);
    if (this.data.products.length !== initialLength) {
      this.save();
      return true;
    }
    return false;
  }

  public addProductReview(productId: string, review: Omit<ProductReview, 'id' | 'date'>): Product | null {
    const product = this.getProductById(productId);
    if (!product) return null;

    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };

    const reviews = product.reviews || [];
    reviews.unshift(newReview);

    const totalScore = reviews.reduce((acc, r) => acc + r.rating, 0);
    const newRating = Number((totalScore / reviews.length).toFixed(1));

    return this.updateProduct(productId, {
      reviews,
      rating: newRating,
      reviewCount: reviews.length,
    });
  }

  // Cart Operations
  public getCart(key: string): CartItem[] {
    return this.data.carts[key] || [];
  }

  public saveCart(key: string, cart: CartItem[]) {
    this.data.carts[key] = cart;
    this.save();
    return cart;
  }

  // Order Operations
  public createOrder(orderData: Omit<Order, 'id' | 'createdAt'>): Order {
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: new Date().toISOString(),
    };

    this.data.orders.unshift(newOrder);

    // Update stock levels
    for (const item of newOrder.items) {
      const prod = this.getProductById(item.productId);
      if (prod) {
        const newStock = Math.max(0, prod.stock - item.quantity);
        this.updateProduct(prod.id, { stock: newStock });
      }
    }

    this.save();
    return newOrder;
  }

  public getOrdersByUser(userId?: string, userEmail?: string): Order[] {
    return this.data.orders.filter(
      (o) => (userId && o.userId === userId) || (userEmail && o.userEmail.toLowerCase() === userEmail.toLowerCase())
    );
  }

  public getAllOrders(): Order[] {
    return this.data.orders;
  }

  public updateOrderStatus(orderId: string, status: Order['status']): Order | null {
    const index = this.data.orders.findIndex((o) => o.id === orderId);
    if (index === -1) return null;

    this.data.orders[index].status = status;
    this.save();
    return this.data.orders[index];
  }
}

export const db = new Database();
