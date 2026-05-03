import React, { useState } from 'react';
import { collection } from 'firebase/firestore';
import { useCollection } from 'react-firebase-hooks/firestore';
import { db } from '../lib/firebase';
import { Product } from '../types';
import { Search, SlidersHorizontal, Loader2 } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { motion, AnimatePresence } from 'motion/react';

const CATEGORIES = ["Todos", "Bolsos", "Carteras", "Sombrillas", "Lanyard", "Soluciones", "+"];

export const ProductGrid: React.FC = () => {
  const [productsSnapshot, loading] = useCollection(collection(db, 'products'));
  const products = productsSnapshot?.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[] | undefined;
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const filteredProducts = products?.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                         p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "Todos" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="animate-spin text-primary mb-4" size={40} />
        <p className="text-slate-500">Cargando productos...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center gap-6 mb-12">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A8A29E]" size={18} />
          <input 
            type="text"
            placeholder="Buscar en el catálogo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bento-input w-full pl-12 h-12 text-base"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar w-full md:w-auto">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2.5 rounded-full whitespace-nowrap text-xs font-bold uppercase tracking-wider transition-all ${
                selectedCategory === cat 
                ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                : 'bg-white text-[#6B635C] border border-bento-border hover:border-accent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filteredProducts && filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-slate-500 text-lg">No se encontraron productos.</p>
        </div>
      )}
    </div>
  );
};
