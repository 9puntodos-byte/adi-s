import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useCollection, useDocumentData } from 'react-firebase-hooks/firestore';
import { Product, AppConfig } from '../types';
import { 
  Package, Settings, LogOut, Plus, Edit2, Trash2, Save, 
  Image as ImageIcon, Loader2, CheckCircle2, AlertCircle, X 
} from 'lucide-react';
import { cn } from '../lib/utils';

const CATEGORIES = ["Bolsos", "Carteras", "Sombrillas", "Lanyard", "Soluciones", "+"];

export const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'config'>('products');
  const [productsSnapshot, productsLoading] = useCollection(collection(db, 'products'));
  const products = productsSnapshot?.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[] | undefined;
  
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [configDoc, configLoading] = useDocumentData(doc(db, 'config', 'settings')) as [AppConfig | undefined, boolean, any, any];
  const [tempConfig, setTempConfig] = useState<AppConfig | null>(null);

  useEffect(() => {
    if (configDoc) setTempConfig(configDoc);
  }, [configDoc]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleProductImageChange = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic size check (approx 800KB limit for Firestore)
    if (file.size > 800 * 1024) {
      alert("La imagen es muy pesada. Por favor sube una imagen de menos de 800KB.");
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      const newImages = [...(editingProduct?.images || ['', ''])];
      newImages[idx] = base64;
      setEditingProduct(prev => ({ ...prev!, images: newImages }));
    } catch (err) {
      console.error("Error converting file:", err);
    }
  };

  const handleConfigImageChange = async (key: 'logoUrl' | 'headerImageUrl', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      alert("La imagen excede el límite de 1MB.");
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setTempConfig(prev => prev ? ({ ...prev, [key]: base64 }) : null);
    } catch (err) {
      console.error("Error converting file:", err);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.price) return;

    setIsSaving(true);
    try {
      const { id, ...cleanData } = editingProduct;
      const dataToSend: any = {
        ...cleanData,
        price: Number(editingProduct.price),
        updatedAt: serverTimestamp(),
        createdAt: id ? editingProduct.createdAt : serverTimestamp(),
      };

      if (id) {
        await updateDoc(doc(db, 'products', id), dataToSend);
      } else {
        await addDoc(collection(db, 'products'), dataToSend);
      }
      setEditingProduct(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, editingProduct.id ? `products/${editingProduct.id}` : 'products');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm("¿Estás seguro de eliminar este producto?")) {
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
      }
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempConfig) return;
    setIsSaving(true);
    try {
      await setDoc(doc(db, 'config', 'settings'), tempConfig);
      alert("Configuración guardada");
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'config/settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Panel de Control</h1>
          <p className="text-slate-500">Gestiona tu catálogo y configuración</p>
        </div>
        <button 
          onClick={() => auth.signOut()}
          className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-red-600 transition-colors"
        >
          <LogOut size={20} />
          Cerrar Sesión
        </button>
      </div>

      <div className="flex border-b border-slate-200 mb-8">
        <button 
          onClick={() => setActiveTab('products')}
          className={cn(
            "px-6 py-3 font-medium transition-all border-b-2",
            activeTab === 'products' ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700"
          )}
        >
          <div className="flex items-center gap-2">
            <Package size={20} />
            Productos
          </div>
        </button>
        <button 
          onClick={() => setActiveTab('config')}
          className={cn(
            "px-6 py-3 font-medium transition-all border-b-2",
            activeTab === 'config' ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700"
          )}
        >
          <div className="flex items-center gap-2">
            <Settings size={20} />
            Configuración
          </div>
        </button>
      </div>

      {activeTab === 'products' ? (
        <div className="space-y-6">
          <button 
            onClick={() => setEditingProduct({ images: ['', ''], category: 'Bolsos' })}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20"
          >
            <Plus size={20} />
            Nuevo Producto
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products?.map(p => (
              <div key={p.id} className="bg-white border border-slate-100 rounded-2xl p-4 flex gap-4 shadow-sm">
                {p.images[0] ? (
                  <img src={p.images[0]} alt={p.name} className="w-20 h-20 rounded-lg object-cover bg-slate-50" />
                ) : (
                  <div className="w-20 h-20 rounded-lg bg-slate-100 flex items-center justify-center text-slate-300">
                    <ImageIcon size={24} />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 line-clamp-1">{p.name}</h3>
                  <p className="text-sm text-slate-500">${p.price.toFixed(2)}</p>
                  <p className="text-xs text-primary font-medium">{p.category}</p>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => setEditingProduct(p)} className="p-2 text-slate-400 hover:text-primary transition-colors">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-10 shadow-sm">
          <form onSubmit={handleSaveConfig} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 border-b pb-2">Valores de Mercado</h3>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tasa BCV (Bolívares por Dólar)</label>
                  <input 
                    type="number" step="0.01"
                    value={tempConfig?.bcvRate ?? ""}
                    onChange={e => {
                      const val = e.target.value;
                      setTempConfig(prev => prev ? ({ ...prev, bcvRate: val === "" ? 0 : Number(val) }) : null);
                    }}
                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">WhatsApp de Pedidos (Formato: 58412...)</label>
                  <input 
                    type="text"
                    value={tempConfig?.whatsappNumber ?? ""}
                    onChange={e => setTempConfig(prev => prev ? ({ ...prev, whatsappNumber: e.target.value }) : null)}
                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-primary/20"
                    placeholder="Ej: 584121234567"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 border-b pb-2">Identidad Visual</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Color Principal</label>
                    <input 
                      type="color"
                      value={tempConfig?.primaryColor || "#db2777"}
                      onChange={e => setTempConfig(prev => prev ? ({ ...prev, primaryColor: e.target.value }) : null)}
                      className="w-full h-10 p-1 border rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Color Acento</label>
                    <input 
                      type="color"
                      value={tempConfig?.accentColor || "#be185d"}
                      onChange={e => setTempConfig(prev => prev ? ({ ...prev, accentColor: e.target.value }) : null)}
                      className="w-full h-10 p-1 border rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-slate-700">Logotipo de la Tienda</label>
                  <div className="flex items-center gap-4">
                    {tempConfig?.logoUrl ? (
                      <img src={tempConfig.logoUrl} className="h-16 w-16 object-contain border rounded-lg bg-slate-50" />
                    ) : null}
                    <label className="flex-1 cursor-pointer">
                      <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-xl hover:border-primary transition-colors">
                        <ImageIcon className="text-slate-400 mb-2" size={24} />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cambiar Logotipo</span>
                        <input 
                          type="file" 
                          accept="image/*"
                          className="hidden" 
                          onChange={(e) => handleConfigImageChange('logoUrl', e)}
                        />
                      </div>
                    </label>
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-slate-700">Imagen de Cabecera</label>
                  <div className="space-y-2">
                    {tempConfig?.headerImageUrl ? (
                      <img src={tempConfig.headerImageUrl} className="w-full h-24 object-cover border rounded-lg" />
                    ) : null}
                    <label className="block cursor-pointer">
                      <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl hover:border-primary transition-colors">
                        <ImageIcon className="text-slate-400 mb-2" size={24} />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cambiar Imagen de Banner</span>
                        <input 
                          type="file" 
                          accept="image/*"
                          className="hidden" 
                          onChange={(e) => handleConfigImageChange('headerImageUrl', e)}
                        />
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isSaving}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all flex items-center justify-center gap-2"
            >
              {isSaving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
              Guardar Configuración
            </button>
          </form>
        </div>
      )}

      {/* Product Editor Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-6 md:p-8 shadow-2xl relative max-h-[95vh] overflow-y-auto">
            <button onClick={() => setEditingProduct(null)} className="absolute top-4 right-4 p-2 hover:bg-slate-50 rounded-full">
              <X size={24} />
            </button>

            <h2 className="text-2xl font-display font-bold mb-6">
              {editingProduct.id ? "Editar Producto" : "Nuevo Producto"}
            </h2>

            <form onSubmit={handleSaveProduct} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
                  <input 
                    required
                    type="text"
                    value={editingProduct.name || ""}
                    onChange={e => setEditingProduct(prev => ({ ...prev!, name: e.target.value }))}
                    className="w-full px-4 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Precio ($ USD)</label>
                  <input 
                    required
                    type="number" step="0.01"
                    value={editingProduct.price ?? ""}
                    onChange={e => {
                      const val = e.target.value;
                      setEditingProduct(prev => ({ ...prev!, price: val === "" ? 0 : Number(val) }));
                    }}
                    className="w-full px-4 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Categoría</label>
                  <select 
                    value={editingProduct.category || ""}
                    onChange={e => setEditingProduct(prev => ({ ...prev!, category: e.target.value }))}
                    className="w-full px-4 py-2 border rounded-xl"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                  <textarea 
                    rows={3}
                    value={editingProduct.description || ""}
                    onChange={e => setEditingProduct(prev => ({ ...prev!, description: e.target.value }))}
                    className="w-full px-4 py-2 border rounded-xl"
                  />
                </div>
                <div className="md:col-span-2 space-y-4">
                  <h4 className="text-sm font-bold text-slate-900 border-b pb-1 uppercase tracking-widest">Imágenes del Producto (Mínimo 2)</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {[0, 1].map(idx => (
                      <div key={idx} className="space-y-2">
                        <label className="block text-xs font-bold text-slate-400 uppercase">Imagen {idx + 1}</label>
                        <label className="cursor-pointer group">
                          <div className={cn(
                            "relative aspect-square flex flex-col items-center justify-center border-2 border-dashed rounded-2xl transition-all overflow-hidden",
                            editingProduct.images?.[idx] ? "border-slate-100" : "border-slate-200 hover:border-primary"
                          )}>
                            {editingProduct.images?.[idx] ? (
                              <>
                                <img 
                                  src={editingProduct.images[idx]} 
                                  className="w-full h-full object-cover" 
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                  <span className="text-white text-xs font-bold tracking-widest">CAMBIAR</span>
                                </div>
                              </>
                            ) : (
                              <>
                                <ImageIcon className="text-slate-300 mb-2" size={32} />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cargar</span>
                              </>
                            )}
                            <input 
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleProductImageChange(idx, e)}
                            />
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSaving}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
              >
                {isSaving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
                {editingProduct.id ? "Actualizar Producto" : "Crear Producto"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
