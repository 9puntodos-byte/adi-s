import React from 'react';
import { useConfig } from '../context/ConfigContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, LogIn, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../lib/firebase';

export const Navbar: React.FC<{ onCartOpen: () => void }> = ({ onCartOpen }) => {
  const { config } = useConfig();
  const { totalItems } = useCart();
  const [user] = useAuthState(auth);

  return (
    <nav className="sticky top-0 z-40 w-full bg-white border-b border-bento-border">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          {config?.logoUrl ? (
            <img src={config.logoUrl} alt="Logo" className="h-8 w-auto" />
          ) : (
            <span className="font-serif font-bold text-2xl text-primary tracking-tight">By Esther</span>
          )}
        </Link>

        <div className="flex items-center gap-3">
          {config?.bcvRate && (
            <div className="hidden sm:flex items-center gap-2 text-[10px] font-bold bg-bento-muted py-1.5 px-3 rounded-full text-slate-500 uppercase tracking-wider">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              BCV: {config.bcvRate} Bs.
            </div>
          )}
          
          <Link 
            to="/admin" 
            className="p-2.5 text-[#A8A29E] hover:text-primary hover:bg-bento-muted rounded-full transition-all"
            title="Administración"
          >
            <LogIn size={20} />
          </Link>
          
          <button 
            onClick={onCartOpen}
            className="relative p-2.5 text-[#2D2926] hover:bg-bento-muted rounded-full transition-all"
          >
            <ShoppingCart size={22} />
            {totalItems > 0 && (
              <span className="absolute top-1 right-1 h-5 min-w-[20px] px-1 bg-accent text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
};
