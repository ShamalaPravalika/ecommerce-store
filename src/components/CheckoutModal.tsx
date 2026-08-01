import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, CreditCard, Truck, ShieldCheck, MapPin, ArrowRight, ArrowLeft, Printer, ShoppingBag } from 'lucide-react';
import { CartItem, User, Order, ShippingAddress } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  user: User | null;
  appliedPromo?: { code: string; discountPercent: number };
  onOrderCompleted: (order: Order) => void;
  onCreateOrderApi: (orderData: Partial<Order>) => Promise<Order>;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cart,
  user,
  appliedPromo,
  onOrderCompleted,
  onCreateOrderApi,
}) => {
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Form Fields
  const [shipping, setShipping] = useState<ShippingAddress>({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zip || '',
    country: user?.address?.country || 'United States',
  });

  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express' | 'overnight'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'upi' | 'cod'>('credit_card');

  // Payment mock fields
  const [cardNumber, setCardNumber] = useState<string>('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState<string>('12/28');
  const [cardCvc, setCardCvc] = useState<string>('123');

  if (!isOpen) return null;

  // Calculation Math
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountPercent = appliedPromo?.discountPercent || 0;
  const discountAmount = (subtotal * discountPercent) / 100;

  const shippingCost =
    shippingMethod === 'express' ? 9.99 : shippingMethod === 'overnight' ? 19.99 : subtotal > 50 ? 0 : 5.99;

  const tax = (subtotal - discountAmount) * 0.08;
  const grandTotal = Math.max(0, subtotal - discountAmount + tax + shippingCost);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);

      const newOrderPayload: Partial<Order> = {
        items: cart.map((c) => ({
          productId: c.product.id,
          productName: c.product.name,
          productImage: c.product.image,
          price: c.product.price,
          quantity: c.quantity,
        })),
        subtotal,
        discount: discountAmount,
        tax,
        shippingFee: shippingCost,
        total: grandTotal,
        status: 'Processing',
        shippingAddress: shipping,
        paymentMethod,
        paymentStatus: 'paid',
        promoCode: appliedPromo?.code,
        userEmail: shipping.email,
        estimatedDelivery: new Date(Date.now() + 86400000 * (shippingMethod === 'overnight' ? 1 : 3)).toLocaleDateString(),
      };

      const created = await onCreateOrderApi(newOrderPayload);
      setPlacedOrder(created);
      onOrderCompleted(created);
      setStep(4); // Success Step
    } catch (err: any) {
      alert(err.message || 'Error processing order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden text-slate-100 flex flex-col relative my-8"
        >
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
            <div>
              <h2 className="text-lg font-bold text-white">Order Checkout & Processing</h2>
              <p className="text-xs text-slate-400">Step {step} of 4</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stepper Progress Bar */}
          <div className="flex border-b border-slate-800 bg-slate-950/50 text-[11px] font-semibold">
            <div className={`flex-1 py-2 text-center border-b-2 ${step >= 1 ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500'}`}>
              1. Shipping
            </div>
            <div className={`flex-1 py-2 text-center border-b-2 ${step >= 2 ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500'}`}>
              2. Delivery
            </div>
            <div className={`flex-1 py-2 text-center border-b-2 ${step >= 3 ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500'}`}>
              3. Payment
            </div>
            <div className={`flex-1 py-2 text-center border-b-2 ${step >= 4 ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500'}`}>
              4. Complete
            </div>
          </div>

          <div className="p-6 overflow-y-auto max-h-[75vh]">
            {/* STEP 1: Shipping Address */}
            {step === 1 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(2);
                }}
                className="space-y-4"
              >
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-indigo-400" /> Contact & Delivery Address
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Full Name *</label>
                    <input
                      required
                      type="text"
                      value={shipping.fullName}
                      onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Email Address *</label>
                    <input
                      required
                      type="email"
                      value={shipping.email}
                      onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-400 mb-1">Street Address *</label>
                    <input
                      required
                      type="text"
                      value={shipping.street}
                      placeholder="e.g. 123 Innovation Way, Suite 400"
                      onChange={(e) => setShipping({ ...shipping, street: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">City *</label>
                    <input
                      required
                      type="text"
                      value={shipping.city}
                      onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">State / Province *</label>
                    <input
                      required
                      type="text"
                      value={shipping.state}
                      onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Postal / Zip Code *</label>
                    <input
                      required
                      type="text"
                      value={shipping.zipCode}
                      onChange={(e) => setShipping({ ...shipping, zipCode: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Phone Number *</label>
                    <input
                      required
                      type="tel"
                      value={shipping.phone}
                      onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 transition-all"
                  >
                    <span>Continue to Delivery</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: Delivery Speed */}
            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Truck className="w-4 h-4 text-indigo-400" /> Select Shipping Speed
                </h3>

                <div className="space-y-3">
                  {[
                    { id: 'standard', name: 'Standard Delivery (3-5 Business Days)', price: subtotal > 50 ? 'FREE' : '$5.99' },
                    { id: 'express', name: 'Express Courier (2 Business Days)', price: '$9.99' },
                    { id: 'overnight', name: 'Overnight Air (Next Day Priority)', price: '$19.99' },
                  ].map((option) => (
                    <label
                      key={option.id}
                      onClick={() => setShippingMethod(option.id as any)}
                      className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                        shippingMethod === option.id
                          ? 'border-indigo-500 bg-indigo-950/40 text-white'
                          : 'border-slate-800 bg-slate-800/40 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shipping_speed"
                          checked={shippingMethod === option.id}
                          onChange={() => {}}
                          className="accent-indigo-500"
                        />
                        <span className="text-xs font-semibold">{option.name}</span>
                      </div>
                      <span className="text-xs font-bold text-indigo-300">{option.price}</span>
                    </label>
                  ))}
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 border border-slate-700 hover:bg-slate-800 text-slate-300 font-semibold text-xs rounded-xl flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2"
                  >
                    <span>Continue to Payment</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Payment */}
            {step === 3 && (
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-indigo-400" /> Payment Selection
                </h3>

                {/* Method selector */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('credit_card')}
                    className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'credit_card'
                        ? 'border-indigo-500 bg-indigo-950/60 text-white'
                        : 'border-slate-800 bg-slate-800/40 text-slate-400'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-indigo-400" />
                    <span>Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'upi'
                        ? 'border-indigo-500 bg-indigo-950/60 text-white'
                        : 'border-slate-800 bg-slate-800/40 text-slate-400'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>UPI / Wallet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'cod'
                        ? 'border-indigo-500 bg-indigo-950/60 text-white'
                        : 'border-slate-800 bg-slate-800/40 text-slate-400'
                    }`}
                  >
                    <Truck className="w-4 h-4 text-amber-400" />
                    <span>Cash on Delivery</span>
                  </button>
                </div>

                {paymentMethod === 'credit_card' && (
                  <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-400 mb-1">Expiry Date</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">CVC / CVV</label>
                        <input
                          type="text"
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Final Price Summary Box */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>Items Total ({cart.length})</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Promo Discount</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Tax & Delivery</span>
                    <span>${(tax + shippingCost).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-white text-sm pt-2 border-t border-slate-800">
                    <span>Grand Total</span>
                    <span>${grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2 border border-slate-700 hover:bg-slate-800 text-slate-300 font-semibold text-xs rounded-xl flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all active:scale-95"
                  >
                    {isSubmitting ? (
                      <span>Processing Order...</span>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>Place Order (${grandTotal.toFixed(2)})</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: Success & Printable Receipt */}
            {step === 4 && placedOrder && (
              <div id="printable-receipt" className="text-center py-4 space-y-6">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-10 h-10" />
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-white">Order Confirmed!</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Thank you for your purchase. We have received your order and are preparing shipment.
                  </p>
                  <div className="inline-block bg-slate-800 border border-slate-700 px-3 py-1 rounded-full text-xs font-mono font-bold text-indigo-300 mt-2">
                    Order ID: {placedOrder.id}
                  </div>
                </div>

                {/* Printable Order Receipt */}
                <div className="text-left bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3 text-xs">
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="font-bold text-slate-400">Date</span>
                    <span className="text-slate-200">{new Date(placedOrder.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="font-bold text-slate-400">Deliver To</span>
                    <span className="text-slate-200">
                      {placedOrder.shippingAddress.fullName} ({placedOrder.shippingAddress.city}, {placedOrder.shippingAddress.state})
                    </span>
                  </div>

                  <div className="py-2">
                    <span className="font-bold text-slate-400 block mb-2">Order Items:</span>
                    <div className="space-y-1.5">
                      {placedOrder.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-slate-300">
                          <span>
                            {it.quantity}x {it.productName}
                          </span>
                          <span className="font-medium">${(it.price * it.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-2 font-bold text-white flex justify-between text-sm">
                    <span>Total Paid</span>
                    <span>${placedOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={handlePrintReceipt}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl flex items-center gap-2"
                  >
                    <Printer className="w-4 h-4 text-indigo-400" /> Print Receipt
                  </button>
                  <button
                    onClick={onClose}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/20"
                  >
                    <ShoppingBag className="w-4 h-4" /> Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
