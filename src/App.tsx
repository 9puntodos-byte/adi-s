import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from './context/ConfigContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { Header } from './components/Header';
import { ProductGrid } from './components/ProductGrid';
import { CartDrawer } from './components/CartDrawer';
import { Login } from './components/Login';
import { AdminPanel } from './components/AdminPanel';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from './lib/firebase';
import { useDocumentData } from 'react-firebase-hooks/firestore';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

const CatalogPage: React.FC<{ onCartOpen: () => void }> = ({ onCartOpen }) => (
  <main>
    <Header />
    <ProductGrid />
  </main>
);

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, loading] = useAuthState(auth);
  const [isAdminDoc, adminLoading] = useDocumentData(user ? doc(db, 'admins', user.uid) : null);

  // Special case for bootstrapping the fixed email
  useEffect(() => {
    if (user?.email === '9puntodos@gmail.com' && !isAdminDoc && !adminLoading) {
      // Bootstrap the admin doc
      import('firebase/firestore').then(({ setDoc, doc }) => {
        setDoc(doc(db, 'admins', user.uid), {
          email: user.email,
          role: 'owner',
          createdAt: new Date().toISOString()
        }).catch(err => {
          import('./lib/firebase').then(({ handleFirestoreError, OperationType }) => {
            handleFirestoreError(err, OperationType.WRITE, `admins/${user.uid}`);
          });
        });
      });
    }
  }, [user, isAdminDoc, adminLoading]);

  const isBootstrapAdmin = user?.email === '9puntodos@gmail.com';

  if (loading || adminLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (!user) return <Login />;
  
  if (!isAdminDoc && !isBootstrapAdmin) {
    return (
      <div className="text-center py-20 px-4">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Acceso Denegado</h2>
        <p className="text-slate-500">No tienes permisos de administrador.</p>
        <button 
          onClick={() => auth.signOut()}
          className="mt-4 text-primary font-bold underline"
        >
          Cerrar Sesión
        </button>
      </div>
    );
  }

  return <>{children}</>;
};

export default function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <ConfigProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-slate-50 font-sans">
            <Navbar onCartOpen={() => setIsCartOpen(true)} />
            
            <Routes>
              <Route path="/" element={<CatalogPage onCartOpen={() => setIsCartOpen(true)} />} />
              <Route 
                path="/admin" 
                element={
                  <AdminRoute>
                    <AdminPanel />
                  </AdminRoute>
                } 
              />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>

            <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
            
            <footer className="bg-bento-muted border-t border-bento-border py-6 px-8 mt-20">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-[#A8A29E] font-bold uppercase tracking-widest">
                <div className="flex gap-6">
                  <span>Bolsos • Maletines • Carteras • Sombrillas • Lanyard • Chapas</span>
                </div>
                <div className="flex gap-6">
                  <span>© {new Date().getFullYear()} By Esther</span>
                  <span className="flex items-center gap-1">Hecho con <span className="text-accent">❤️</span> en Venezuela</span>
                </div>
              </div>
            </footer>
          </div>
        </BrowserRouter>
      </CartProvider>
    </ConfigProvider>
  );
}
