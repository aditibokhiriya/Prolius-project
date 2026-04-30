import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../utils/api';

interface SettingsContextType {
  primaryColor: string;
  logoUrl: string;
  proliusUrl: string;
  loading: boolean;
  refreshSettings: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [primaryColor, setPrimaryColor] = useState('#1e3a5f');
  const [logoUrl, setLogoUrl] = useState('');
  const [proliusUrl, setProliusUrl] = useState('https://icl.prolius.app');
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const settings = await api.get('/settings');
      if (settings && settings.siteAppearance) {
        const color = settings.siteAppearance.primaryColor || '#1e3a5f';
        setPrimaryColor(color);
        setLogoUrl(settings.siteAppearance.logoUrl || '');
        setProliusUrl(settings.siteAppearance.proliusUrl || 'https://icl.prolius.app');
        applyTheme(color);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyTheme = (color: string) => {
    const root = document.documentElement;
    root.style.setProperty('--primary-brand', color);
    
    // Generate soft version for backgrounds
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : { r: 30, g: 58, b: 95 };
    };

    const rgb = hexToRgb(color);
    root.style.setProperty('--primary-brand-soft', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ primaryColor, logoUrl, proliusUrl, loading, refreshSettings: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
