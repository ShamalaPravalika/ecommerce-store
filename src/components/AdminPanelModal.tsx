import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Shield, Plus, Trash2, Edit3, Package, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Product, Order, Category } from '../types';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  categories: Category[];
  onCreateProduct: (prod: Omit<Product, 'id' | 'rating' | 'reviewCount'>) => Promise<Product>;
  onDeleteProduct: (id: string) => Promise<void>;
  onFetchAllOrders: () => Promise<Order[]>;
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => Promise<Order>;
  onResetDatabase: () => Promise<void>;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  products,
  categories,
  onCreateProduct,
  onDeleteProduct,
  onFetchAllOrders,
  onUpdateOrderStatus,
  onResetDatabase,
}) => {
  const [tab, setTab] = useState<'inventory' | 'orders'>('inventory');
  const [orders, setOrders] = useState<Order[]>([]);

  // New product form fields
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newProdName, setNewProdName] = useState<string>('');
  const [newProdDesc, setNewProdDesc] = useState<string>('');
  const [newProdPrice, setNewProdPrice] = useState<number>(49.99);
  const [newProdCategory, setNewProdCategory] = useState<string>('electronics');
  const [newProdImage, setNewProdImage] = useState<string>(
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80'
  );
  const [newProdStock, setNewProdStock] = useState<number>(20);

  const loadAllOrders = async () => {
    try {
      const list = await onFetchAllOrders();
      setOrders(list);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAllOrders();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCreateProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onCreateProduct({
        name: newProdName,
        slug: newProdName.toLowerCase().replace(/\s+/g, '-'),
        description: newProdDesc,
        price: Number(newProdPrice),
        category: newProdCategory,
        image: newProdImage,
        stock: Number(newProdStock),
        tags: ['new', newProdCategory],
      });
      setShowAddForm(false);
      setNewProdName('');
      setNewProdDesc('');
    } catch (err: any) {
      alert(err.message || 'Failed to add product');
    }
  };

  const handleStatusChange = async (orderId: string, status: Order['status']) => {
    try {
      await onUpdateOrderStatus(orderId, status);
      await loadAllOrders();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden text-slate-100 relative flex flex-col my-8"
        >
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white">Store Administration Dashboard</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Subheader Navigation */}
          <div className="flex items-center justify-between px-6 border-b border-slate-800 bg-slate-950/40 text-xs font-semibold">
            <div className="flex gap-4">
              <button
                id="admin-tab-inventory"
                onClick={() => setTab('inventory')}
                className={`py-3 border-b-2 transition-colors ${
                  tab === 'inventory'
                    ? 'border-indigo-500 text-indigo-400 font-bold'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                Product Inventory ({products.length})
              </button>
              <button
                id="admin-tab-orders"
                onClick={() => setTab('orders')}
                className={`py-3 border-b-2 transition-colors ${
                  tab === 'orders'
                    ? 'border-indigo-500 text-indigo-400 font-bold'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                All Orders ({orders.length})
              </button>
            </div>

            <button
              id="admin-reset-db-btn"
              onClick={async () => {
                if (confirm('Reset store database to factory seed data?')) {
                  await onResetDatabase();
                  loadAllOrders();
                }
              }}
              className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Reset Seed Data
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[75vh]">
            {tab === 'inventory' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Manage Store Products</h3>
                  <button
                    id="add-new-product-toggle-btn"
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1 shadow-md"
                  >
                    <Plus className="w-4 h-4" /> Add Product
                  </button>
                </div>

                {/* Add Product Form */}
                {showAddForm && (
                  <form
                    onSubmit={handleCreateProductSubmit}
                    className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-3 text-xs"
                  >
                    <h4 className="font-bold text-indigo-300">Create New Product Listing</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-400 mb-1">Product Title</label>
                        <input
                          required
                          type="text"
                          value={newProdName}
                          onChange={(e) => setNewProdName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Category</label>
                        <select
                          value={newProdCategory}
                          onChange={(e) => setNewProdCategory(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                        >
                          {categories
                            .filter((c) => c.id !== 'all')
                            .map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Price ($)</label>
                        <input
                          required
                          type="number"
                          step="0.01"
                          value={newProdPrice}
                          onChange={(e) => setNewProdPrice(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Initial Stock</label>
                        <input
                          required
                          type="number"
                          value={newProdStock}
                          onChange={(e) => setNewProdStock(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-slate-400 mb-1">Image URL</label>
                        <input
                          required
                          type="url"
                          value={newProdImage}
                          onChange={(e) => setNewProdImage(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-slate-400 mb-1">Description</label>
                        <textarea
                          required
                          rows={2}
                          value={newProdDesc}
                          onChange={(e) => setNewProdDesc(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg"
                      >
                        Save Product
                      </button>
                    </div>
                  </form>
                )}

                {/* Inventory Table */}
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-3">Product</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Price</th>
                        <th className="p-3">Stock</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-800/40">
                          <td className="p-3 flex items-center gap-2">
                            <img
                              src={p.image}
                              alt=""
                              className="w-8 h-8 rounded-md object-cover bg-slate-950 border border-slate-800"
                            />
                            <span className="font-semibold text-white line-clamp-1">{p.name}</span>
                          </td>
                          <td className="p-3 uppercase text-[10px] text-indigo-400 font-bold">{p.category}</td>
                          <td className="p-3 font-bold text-white">${p.price.toFixed(2)}</td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                p.stock > 10
                                  ? 'bg-emerald-950 text-emerald-400'
                                  : p.stock > 0
                                  ? 'bg-amber-950 text-amber-400'
                                  : 'bg-rose-950 text-rose-400'
                              }`}
                            >
                              {p.stock} remaining
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => onDeleteProduct(p.id)}
                              className="p-1 text-slate-400 hover:text-rose-400"
                              title="Delete Product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'orders' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white">Store Orders & Fulfillment</h3>

                <div className="space-y-3">
                  {orders.length > 0 ? (
                    orders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 text-xs space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 pb-2">
                          <div>
                            <span className="font-mono font-bold text-indigo-300">{order.id}</span>
                            <span className="text-slate-400 block text-[11px]">
                              Buyer: {order.userEmail} ({order.shippingAddress.fullName})
                            </span>
                          </div>

                          {/* Status changer select */}
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400 font-medium">Status:</span>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                handleStatusChange(order.id, e.target.value as Order['status'])
                              }
                              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white font-bold"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-slate-300">
                              <span>
                                {item.quantity}x {item.productName}
                              </span>
                              <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex justify-between border-t border-slate-700/60 pt-2 font-bold text-white">
                          <span>Total Amount</span>
                          <span>${order.total.toFixed(2)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-slate-400">No store orders recorded yet.</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
