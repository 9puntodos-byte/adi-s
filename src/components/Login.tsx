import React from 'react';
import { signInWithGoogle } from '../lib/firebase';
import { LogIn } from 'lucide-react';

export const Login: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-4 text-center">
      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6 text-primary">
        <LogIn size={32} />
      </div>
      <h1 className="text-2xl font-display font-bold text-slate-900 mb-2">Acceso Administrativo</h1>
      <p className="text-slate-500 mb-8 max-w-xs">Inicia sesión con tu cuenta de Google autorizada para gestionar el catálogo.</p>
      
      <button 
        onClick={signInWithGoogle}
        className="flex items-center gap-3 px-8 py-3 bg-white border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50 transition-all shadow-sm active:scale-95"
      >
        <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
        Continuar con Google
      </button>
    </div>
  );
};
