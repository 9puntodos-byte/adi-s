import React, { useState } from 'react';
import { Product } from '../types';
import { useConfig } from '../context/ConfigContext';
import { formatVES } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { Plus, Maximize2, Image as ImageIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { ProductModal } from './ProductModal';

interface Props {
  product: Product;
}

export const ProductCard: React.FC<Props> = ({ product }) => {
  const { config } = useConfig();
  const { addToCart } = useCart();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const priceVES = config ? formatVES(product.price, config.bcvRate) : '...';

  return (
    <>
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="group bento-card overflow-hidden flex flex-col h-full hover:shadow-lg"
      >
        <div className="relative aspect-square overflow-hidden bg-bento-muted p-4">
          <div className="w-full h-full rounded-2xl overflow-hidden bg-white shadow-inner flex items-center justify-center relative">
            {product.images[0] ? (
              <img 
                src={product.images[0]} 
                alt={product.name} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-300">
                <ImageIcon size={48} />
              </div>
            )}
            <button 
              onClick={() => setIsModalOpen(true)}
              className="absolute bottom-3 right-3 p-2 bg-white/90 backdrop-blur rounded-xl opacity-0 group-hover:opacity-100 transition-all text-slate-600 hover:text-primary shadow-sm hover:scale-110"
            >
              <Maximize2 size={16} />
            </button>
          </div>
        </div>
        
        <div className="p-5 flex flex-col flex-1">
          <div className="flex justify-between items-start mb-2">
            <p className="text-[9px] uppercase tracking-[0.15em] text-[#A8A29E] font-black">{product.category}</p>
          </div>
          <h3 className="font-display font-bold text-[#2D2926] transition-colors line-clamp-1 mb-3 text-lg">
            {product.name}
          </h3>
          
          <div className="mt-auto space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-[#2D2926]">${product.price.toFixed(2)}</span>
              <span className="text-[10px] font-medium text-[#A8A29E] whitespace-nowrap">/ {priceVES} Bs.</span>
            </div>

            <button 
              onClick={(e) => {
                e.stopPropagation();
                addToCart(product);
              }}
              className="w-full py-3 bg-[#2D2926] hover:bg-primary text-white rounded-2xl transition-all flex items-center justify-center gap-2 font-bold text-sm"
            >
              <Plus size={18} />
              Añadir
            </button>
          </div>
        </div>
      </motion.div>

      <ProductModal 
        product={product} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
};
