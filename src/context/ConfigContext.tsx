import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { AppConfig } from '../types';

const ConfigContext = createContext<{
  config: AppConfig | null;
  loading: boolean;
}>({ config: null, loading: true });

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'settings'), (doc) => {
      if (doc.exists()) {
        const data = doc.data() as AppConfig;
        setConfig(data);
        
        // Update CSS variables for colors
        document.documentElement.style.setProperty('--primary-color', data.primaryColor || '#db2777');
        document.documentElement.style.setProperty('--accent-color', data.accentColor || '#be185d');
      } else {
        // Initial fallbacks if no config exists
        setConfig({
          bcvRate: 36.5,
          whatsappNumber: '584120000000',
          primaryColor: '#db2777',
          accentColor: '#be185d',
          headerImageUrl: '',
          logoUrl: ''
        });
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'config/settings');
      setLoading(false);
    });

    return () => unsub();
  }, []);

  return (
    <ConfigContext.Provider value={{ config, loading }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => useContext(ConfigContext);
