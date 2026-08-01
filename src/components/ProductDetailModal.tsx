import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, ShoppingBag, Truck, ShieldCheck, Check, MessageSquare, Send } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onAddReview: (productId: string, rating: number, comment: string) => Promise<void>;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onAddReview,
}) => {
  if (!product) return null;

  const [selectedImage, setSelectedImage] = useState<string>(product.image);
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'details' | 'specs' | 'reviews'>('details');

  // New review form
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [reviewSuccess, setReviewSuccess] = useState<boolean>(false);

  const images = [product.image, ...(product.additionalImages || [])];

  const handleAddToCart = () => {
    onAddToCart(product, quantity);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setIsSubmittingReview(true);
      await onAddReview(product.id, newRating, newComment.trim());
      setNewComment('');
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden relative text-slate-100 flex flex-col my-8"
        >
          {/* Close Button */}
          <button
            id="close-detail-modal-btn"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-8">
            {/* Left: Gallery */}
            <div className="space-y-4">
              <div className="aspect-square bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 relative">
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(img)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                        selectedImage === img
                          ? 'border-indigo-500 scale-105'
                          : 'border-slate-800 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Info */}
            <div className="flex flex-col">
              <div className="mb-2">
                <span className="uppercase text-[11px] font-bold text-indigo-400 tracking-wider">
                  {product.category}
                </span>
                <h2 className="text-2xl font-extrabold text-white mt-1 leading-snug">
                  {product.name}
                </h2>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4 text-sm">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-bold text-slate-200">{product.rating}</span>
                <span className="text-slate-400">({product.reviewCount} customer reviews)</span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-3xl font-black text-white">${product.price.toFixed(2)}</span>
                {product.originalPrice && (
                  <span className="text-lg text-slate-400 line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
                {product.originalPrice && (
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/50 px-2 py-0.5 rounded-full">
                    Save ${(product.originalPrice - product.price).toFixed(2)}
                  </span>
                )}
              </div>

              {/* Quantity Selector & Add to Cart */}
              <div className="space-y-4 mb-6 p-4 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">Quantity</span>
                  <div className="flex items-center border border-slate-700 rounded-lg bg-slate-900 overflow-hidden">
                    <button
                      id="decrease-qty-btn"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3 py-1.5 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors font-bold"
                    >
                      -
                    </button>
                    <span className="px-4 py-1.5 text-sm font-bold text-white">{quantity}</span>
                    <button
                      id="increase-qty-btn"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="px-3 py-1.5 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  id="modal-add-to-cart-btn"
                  disabled={product.stock <= 0}
                  onClick={handleAddToCart}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{product.stock > 0 ? `Add ${quantity} to Cart` : 'Out of Stock'}</span>
                </button>
              </div>

              {/* Value props */}
              <div className="grid grid-cols-2 gap-3 text-xs text-slate-300 border-t border-slate-800 pt-4">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Fast Express Shipping</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>2 Year Warranty Included</span>
                </div>
              </div>
            </div>
          </div>

          {/* Lower Section Tabs: Overview, Specs, Customer Reviews */}
          <div className="border-t border-slate-800 bg-slate-900/50">
            <div className="flex border-b border-slate-800 px-6">
              <button
                id="tab-details"
                onClick={() => setActiveTab('details')}
                className={`py-3 px-4 font-semibold text-xs border-b-2 transition-colors ${
                  activeTab === 'details'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Description
              </button>
              <button
                id="tab-specs"
                onClick={() => setActiveTab('specs')}
                className={`py-3 px-4 font-semibold text-xs border-b-2 transition-colors ${
                  activeTab === 'specs'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Specifications
              </button>
              <button
                id="tab-reviews"
                onClick={() => setActiveTab('reviews')}
                className={`py-3 px-4 font-semibold text-xs border-b-2 transition-colors flex items-center gap-1.5 ${
                  activeTab === 'reviews'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Reviews ({product.reviews?.length || 0})
              </button>
            </div>

            <div className="p-6">
              {activeTab === 'details' && (
                <div className="text-sm text-slate-300 leading-relaxed space-y-3">
                  <p>{product.fullDescription || product.description}</p>
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {product.specs ? (
                    Object.entries(product.specs).map(([key, val]) => (
                      <div key={key} className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/50">
                        <span className="text-slate-400 block mb-0.5">{key}</span>
                        <span className="font-semibold text-white">{val}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400">No specifications declared for this product.</p>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  {/* Write a review form */}
                  <form onSubmit={handleReviewSubmit} className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60 space-y-3">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Leave a Customer Review</h4>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-400">Your Rating:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewRating(star)}
                            className="p-0.5 text-amber-400 hover:scale-110 transition-transform"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                star <= newRating ? 'fill-amber-400' : 'text-slate-600'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      required
                      rows={2}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Share your experience with this item..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex items-center justify-between">
                      {reviewSuccess && (
                        <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium">
                          <Check className="w-3.5 h-3.5" /> Review submitted!
                        </span>
                      )}
                      <button
                        type="submit"
                        disabled={isSubmittingReview || !newComment.trim()}
                        className="ml-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white font-semibold text-xs rounded-lg transition-all flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" /> Submit Review
                      </button>
                    </div>
                  </form>

                  {/* Existing Reviews List */}
                  <div className="space-y-3">
                    {product.reviews && product.reviews.length > 0 ? (
                      product.reviews.map((rev) => (
                        <div key={rev.id} className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-200">{rev.userName}</span>
                            <span className="text-[10px] text-slate-500">{rev.date}</span>
                          </div>
                          <div className="flex text-amber-400 mb-1.5">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < rev.rating ? 'fill-amber-400' : 'text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                          <p className="text-slate-300 leading-relaxed">{rev.comment}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No reviews yet. Be the first to leave one!</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
