import React from 'react';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { formatVES } from '../lib/utils';
import { X, ShoppingBag, Trash2, Plus, Minus, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<Props> = ({ isOpen, onClose }) => {
  const { cart, removeFromCart, updateQuantity, totalUSD, totalItems, clearCart } = useCart();
  const { config } = useConfig();

  const totalVES = config ? (totalUSD * config.bcvRate) : 0;

  const handleCheckout = () => {
    if (!config?.whatsappNumber) return;

    const message = `*Nuevo Pedido - By Esther*\n\n` + 
      cart.map(item => `• ${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`).join('\n') +
      `\n\n*Total USD:* $${totalUSD.toFixed(2)}` +
      `\n*Total VES:* Bs. ${new Intl.NumberFormat('es-VE').format(totalVES)}` +
      `\n*Tasa BCV:* ${config.bcvRate}`;

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${config.whatsappNumber}?text=${encodedMessage}`, '_blank');
    clearCart();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col rounded-l-[3rem]"
          >
            <div className="p-8 border-b border-bento-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag className="text-accent" size={24} />
                <h2 className="text-2xl font-serif font-bold">Tu Carrito</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-bento-muted rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {cart.length > 0 ? (
                cart.map(item => (
                  <div key={item.id} className="flex gap-4 items-center border-b border-bento-muted pb-6 last:border-0">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-bento-muted flex-shrink-0">
                      <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-[#2D2926] line-clamp-1 text-sm">{item.name}</h3>
                      <p className="text-xs text-[#A8A29E] mb-3">Unitario: ${item.price.toFixed(2)}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center bg-bento-muted rounded-xl px-1">
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-2 hover:text-primary transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center font-bold text-xs">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-2 hover:text-primary transition-colors"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="text-[#A8A29E] hover:text-red-500 transition-colors p-2"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <p className="font-bold text-sm ml-2">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-24 h-24 bg-bento-muted rounded-full flex items-center justify-center mb-6 text-[#A8A29E]">
                    <ShoppingBag size={40} />
                  </div>
                  <p className="text-[#6B635C] font-medium">Empieza a llenar tu carrito</p>
                </div>
              )}
            </div>

            <div className="p-8 border-t border-bento-border bg-white space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between text-sm text-[#6B635C]">
                  <span>Subtotal (USD)</span>
                  <span className="font-bold text-[#2D2926]">${totalUSD.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-[#2D2926]">
                  <span>Total (VES)</span>
                  <span className="text-accent underline decoration-accent/30 underline-offset-4">{new Intl.NumberFormat('es-VE').format(totalVES)} Bs.</span>
                </div>
              </div>

              <button 
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="w-full py-5 bg-[#25D366] hover:bg-[#128C7E] disabled:bg-slate-200 text-white rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-green-100 transition-all active:scale-95"
              >
                <Send size={20} />
                Enviar Pedido por WhatsApp
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
