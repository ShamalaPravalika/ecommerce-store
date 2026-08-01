import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Package, Clock, Search, Truck, CheckCircle, Printer } from 'lucide-react';
import { Order, User } from '../types';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onFetchOrders: (email?: string) => Promise<Order[]>;
}

export const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({
  isOpen,
  onClose,
  user,
  onFetchOrders,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchEmail, setSearchEmail] = useState<string>(user?.email || '');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const loadOrders = async (emailToQuery?: string) => {
    setIsLoading(true);
    try {
      const data = await onFetchOrders(emailToQuery || user?.email || searchEmail);
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadOrders();
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden text-slate-100 relative flex flex-col my-8"
        >
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white">My Orders & Purchase History</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Email Search Lookup for Guest Users */}
          {!user && (
            <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex gap-2">
              <input
                type="email"
                placeholder="Enter email to lookup guest orders..."
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={() => loadOrders(searchEmail)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg flex items-center gap-1"
              >
                <Search className="w-3.5 h-3.5" /> Lookup
              </button>
            </div>
          )}

          {/* Content list */}
          <div className="p-6 overflow-y-auto max-h-[70vh] space-y-4">
            {isLoading ? (
              <div className="text-center py-12 text-slate-400 text-xs font-medium">
                Loading order history...
              </div>
            ) : orders.length > 0 ? (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 pb-2 text-xs">
                    <div>
                      <span className="font-mono font-bold text-indigo-300">{order.id}</span>
                      <span className="text-slate-400 block text-[11px]">
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                          order.status === 'Delivered'
                            ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/50'
                            : order.status === 'Shipped'
                            ? 'bg-sky-950/80 text-sky-400 border border-sky-800/50'
                            : 'bg-amber-950/80 text-amber-400 border border-amber-800/50'
                        }`}
                      >
                        {order.status}
                      </span>
                      <button
                        onClick={() => window.print()}
                        className="text-slate-400 hover:text-white p-1"
                        title="Print order invoice"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-xs">
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="w-10 h-10 rounded-lg object-cover bg-slate-900 border border-slate-700"
                        />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-semibold text-slate-100 line-clamp-1">
                            {item.productName}
                          </h5>
                          <span className="text-slate-400 text-[11px]">
                            Qty: {item.quantity} x ${item.price.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Total */}
                  <div className="flex justify-between items-center pt-2 border-t border-slate-700/60 text-xs font-bold text-white">
                    <span className="text-slate-400 font-normal">Total Paid</span>
                    <span>${order.total.toFixed(2)}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 px-4">
                <Package className="w-12 h-12 text-slate-500 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-white">No orders found</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  You haven't placed any orders yet. Once you make a purchase, your orders will appear here.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
