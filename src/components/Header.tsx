import React from 'react';
import { useConfig } from '../context/ConfigContext';

export const Header: React.FC = () => {
  const { config } = useConfig();

  return (
    <div className="relative w-full h-[45vh] min-h-[350px] bg-bento-muted overflow-hidden">
      {config?.headerImageUrl ? (
        <img 
          src={config.headerImageUrl} 
          alt="Store Banner" 
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-white p-6 text-center">
          <span className="bg-accent text-white text-[10px] px-4 py-1 rounded-full uppercase tracking-[0.2em] font-bold mb-4">Nueva Colección</span>
          <h1 className="font-serif text-5xl md:text-7xl text-primary mb-4 tracking-tight">By Esther</h1>
          <p className="text-[#6B635C] text-lg max-w-xl font-medium">Piezas atemporales diseñadas para acompañarte en cada momento.</p>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-bento-bg/80 via-transparent to-transparent flex items-end p-8">
        <div className="max-w-7xl mx-auto w-full">
           {config?.logoUrl && <img src={config.logoUrl} alt="Logo" className="h-16 w-auto mb-4 border border-bento-border rounded-2xl bg-white p-2 shadow-sm" />}
        </div>
      </div>
    </div>
  );
};
