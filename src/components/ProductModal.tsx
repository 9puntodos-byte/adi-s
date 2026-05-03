import React, { useState } from 'react';
import { Product } from '../types';
import { useConfig } from '../context/ConfigContext';
import { formatVES } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { X, Plus, Minus, ShoppingCart, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductModal: React.FC<Props> = ({ product, isOpen, onClose }) => {
  const { config } = useConfig();
  const { addToCart } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);

  const priceVES = config ? formatVES(product.price, config.bcvRate) : '...';

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-white/50 hover:bg-white rounded-full transition-colors text-slate-900"
          >
            <X size={20} />
          </button>

          {/* Left: Images */}
          <div className="w-full md:w-1/2 bg-slate-100 flex flex-col">
            <div 
              className={`relative flex-1 overflow-hidden cursor-crosshair transition-transform duration-300 ${isZoomed ? 'scale-150' : 'scale-100'}`}
              onClick={() => setIsZoomed(!isZoomed)}
            >
              {product.images[activeImage] ? (
                <img 
                  src={product.images[activeImage]} 
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-100">
                  <ImageIcon size={64} className="text-slate-300" />
                </div>
              )}
            </div>
            
            <div className="p-4 flex gap-2 justify-center bg-white/50">
              {product.images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-primary shadow-md' : 'border-transparent'}`}
                >
                  {img ? <img src={img} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-slate-200" />}
                </button>
              ))}
            </div>
            <p className="text-center text-[10px] text-slate-500 pb-2">Haz click para ampliar la imagen</p>
          </div>

          {/* Right: Details */}
          <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col overflow-y-auto">
            <div className="mb-auto">
              <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">{product.category}</p>
              <h2 className="text-3xl font-display font-bold text-slate-900 mb-4">{product.name}</h2>
              
              <div className="flex items-baseline gap-4 mb-6">
                <span className="text-3xl font-bold text-slate-900">${product.price.toFixed(2)}</span>
                <span className="text-lg font-medium text-primary">Bs. {priceVES}</span>
              </div>

              <div className="prose prose-sm text-slate-600 mb-8 max-w-none">
                <p>{product.description}</p>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Cantidad</span>
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                  <button 
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="p-3 hover:bg-slate-50 transition-colors text-slate-600"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-12 text-center font-bold">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(q => q + 1)}
                    className="p-3 hover:bg-slate-50 transition-colors text-slate-600"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <button 
                onClick={() => {
                  addToCart(product, quantity);
                  onClose();
                }}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <ShoppingCart size={20} />
                Agregar al Carrito
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
