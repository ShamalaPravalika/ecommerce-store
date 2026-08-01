import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { ProductList } from './components/ProductList';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AuthModal } from './components/AuthModal';
import { OrderHistoryModal } from './components/OrderHistoryModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { ToastNotification, ToastMessage } from './components/ToastNotification';
import { api } from './services/api';
import { Product, CartItem, User, Category, Order } from './types';
import { Sparkles, ShieldCheck, Truck, Headphones, RotateCcw, ArrowRight } from 'lucide-react';

export default function App() {
  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);

  // Modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);

  // Applied Promo
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountPercent: number } | undefined>();

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Data Loading
  const loadInitialData = useCallback(async () => {
    try {
      const [cats, prods, activeUser, savedCart] = await Promise.all([
        api.getCategories(),
        api.getProducts(),
        api.getCurrentUser(),
        api.getCart(),
      ]);

      setCategories(cats);
      setProducts(prods);
      setUser(activeUser);
      setCart(savedCart);
    } catch (err) {
      console.error('Error loading store data:', err);
      addToast('error', 'Store Sync Error', 'Could not sync with store backend server.');
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Cart Operations
  const handleAddToCart = async (product: Product, quantityToAdd = 1) => {
    if (product.stock <= 0) {
      addToast('error', 'Out of Stock', `${product.name} is currently sold out.`);
      return;
    }

    let updated: CartItem[];
    const existingIndex = cart.findIndex((item) => item.product.id === product.id);

    if (existingIndex > -1) {
      updated = [...cart];
      const newQty = updated[existingIndex].quantity + quantityToAdd;
      updated[existingIndex].quantity = Math.min(product.stock, newQty);
    } else {
      updated = [...cart, { product, quantity: Math.min(product.stock, quantityToAdd) }];
    }

    setCart(updated);
    await api.saveCart(updated);
    addToast('success', 'Added to Cart', `${quantityToAdd}x ${product.name}`);
  };

  const handleUpdateCartQuantity = async (productId: string, delta: number) => {
    const updated = cart
      .map((item) => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: Math.min(item.product.stock, newQty) } : null;
        }
        return item;
      })
      .filter(Boolean) as CartItem[];

    setCart(updated);
    await api.saveCart(updated);
  };

  const handleRemoveCartItem = async (productId: string) => {
    const updated = cart.filter((item) => item.product.id !== productId);
    setCart(updated);
    await api.saveCart(updated);
    addToast('info', 'Item Removed', 'Product removed from shopping cart.');
  };

  // Auth Handlers
  const handleLogin = async (e: string, p: string) => {
    const res = await api.login(e, p);
    setUser(res.user);
    addToast('success', 'Welcome Back!', `Signed in as ${res.user.name}`);
    return res;
  };

  const handleRegister = async (n: string, e: string, p: string, r?: 'customer' | 'admin') => {
    const res = await api.register(n, e, p, r);
    setUser(res.user);
    addToast('success', 'Account Created', `Welcome to AuraStore, ${res.user.name}!`);
    return res;
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    addToast('info', 'Logged Out', 'You have been safely signed out.');
  };

  // Review submission
  const handleAddReview = async (productId: string, rating: number, comment: string) => {
    const updatedProduct = await api.addReview(productId, rating, comment);
    setProducts((prev) => prev.map((p) => (p.id === productId ? updatedProduct : p)));
    setSelectedProduct(updatedProduct);
    addToast('success', 'Review Published', 'Thank you for rating this product!');
  };

  // Order Handlers
  const handleProceedToCheckout = (promo?: { code: string; discountPercent: number }) => {
    setAppliedPromo(promo);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderCompleted = async (_order: Order) => {
    setCart([]);
    await api.saveCart([]);
    // Reload products to get updated stock counts
    const updatedProds = await api.getProducts();
    setProducts(updatedProds);
    addToast('success', 'Order Confirmed', 'Your order was processed successfully!');
  };

  // Admin handlers
  const handleCreateProduct = async (prodData: Omit<Product, 'id' | 'rating' | 'reviewCount'>) => {
    const newProd = await api.createProduct(prodData);
    setProducts((prev) => [newProd, ...prev]);
    addToast('success', 'Product Created', `${newProd.name} added to inventory.`);
    return newProd;
  };

  const handleDeleteProduct = async (id: string) => {
    await api.deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    addToast('info', 'Product Removed', 'Product deleted from inventory.');
  };

  const handleResetDatabase = async () => {
    await api.resetDatabase();
    await loadInitialData();
    addToast('success', 'Database Reset', 'Store restored to initial seed state.');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Navigation Header */}
      <Navbar
        user={user}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cart.reduce((a, b) => a + b.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Featured Hero Banner */}
        {selectedCategory === 'all' && !searchQuery && (
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 text-white shadow-xl p-8 md:p-12">
            <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-xl relative z-10 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> New Season Showcase
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Next-Gen Tech & Premium Essentials.
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Discover our curated collection of noise-canceling acoustics, smart wearables, handcrafted leather goods, and ergonomic living tools.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  onClick={() => setSelectedCategory('audio')}
                  className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-md flex items-center gap-2 transition-all"
                >
                  <span>Explore Audio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedCategory('electronics')}
                  className="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Shop Smart Tech
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Product Catalog Grid */}
        <ProductList
          products={products}
          categories={categories}
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
          onQuickView={(prod) => setSelectedProduct(prod)}
          onAddToCart={handleAddToCart}
          onResetFilters={() => {
            setSelectedCategory('all');
            setSearchQuery('');
          }}
        />

        {/* Guarantee Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200">
          <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Free Express Shipping</h4>
              <p className="text-[11px] text-slate-500">On all global orders over $50</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">2-Year Official Warranty</h4>
              <p className="text-[11px] text-slate-500">100% genuine product coverage</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">30-Day Easy Returns</h4>
              <p className="text-[11px] text-slate-500">No questions asked guarantee</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-100">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">24/7 Priority Support</h4>
              <p className="text-[11px] text-slate-500">Dedicated customer care team</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 text-slate-600 text-xs mt-12 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <span className="text-lg font-bold text-slate-900 tracking-tight">EQUIP. Store Platform</span>
              <p className="text-slate-500 leading-relaxed">
                Full-stack Node.js + Express + Vite application providing instant catalog browsing, real-time inventory sync, user authentication, and order fulfillment.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-3 uppercase tracking-wider text-[11px]">Shop Categories</h4>
              <ul className="space-y-2">
                <li><button onClick={() => setSelectedCategory('electronics')} className="hover:text-indigo-600">Electronics & Tech</button></li>
                <li><button onClick={() => setSelectedCategory('audio')} className="hover:text-indigo-600">Audio & Acoustics</button></li>
                <li><button onClick={() => setSelectedCategory('apparel')} className="hover:text-indigo-600">Apparel & Wear</button></li>
                <li><button onClick={() => setSelectedCategory('home')} className="hover:text-indigo-600">Home & Living</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-3 uppercase tracking-wider text-[11px]">Customer Care</h4>
              <ul className="space-y-2">
                <li><button onClick={() => setIsOrdersOpen(true)} className="hover:text-indigo-600">Track Order</button></li>
                <li><button onClick={() => setIsAuthOpen(true)} className="hover:text-indigo-600">Account Login</button></li>
                <li><span className="hover:text-indigo-600 cursor-pointer">Shipping Policy</span></li>
                <li><span className="hover:text-indigo-600 cursor-pointer">Privacy & Terms</span></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-3 uppercase tracking-wider text-[11px]">Database Status</h4>
              <p className="text-slate-500 mb-2">
                Active server node connected to atomic JSON file database store.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Backend Express Server Online
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-slate-400">
            <span>© 2026 EQUIP. E-Commerce Platform. All rights reserved.</span>
            <span>Built with React 19, Express.js, TypeScript & Tailwind CSS</span>
          </div>
        </div>
      </footer>

      {/* Modals & Slide-overs */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(prod, qty) => {
          handleAddToCart(prod, qty);
          setSelectedProduct(null);
        }}
        onAddReview={handleAddReview}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        user={user}
        appliedPromo={appliedPromo}
        onOrderCompleted={handleOrderCompleted}
        onCreateOrderApi={api.createOrder}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      <OrderHistoryModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
        user={user}
        onFetchOrders={api.getOrders}
      />

      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        products={products}
        categories={categories}
        onCreateProduct={handleCreateProduct}
        onDeleteProduct={handleDeleteProduct}
        onFetchAllOrders={api.getOrders}
        onUpdateOrderStatus={api.updateOrderStatus}
        onResetDatabase={handleResetDatabase}
      />

      <ToastNotification toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
}
