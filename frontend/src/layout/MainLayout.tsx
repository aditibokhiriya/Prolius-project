import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';
import { SidebarProvider } from '../context/SidebarContext';

interface MainLayoutProps {
  children: React.ReactNode;
}

const LayoutInner: React.FC<MainLayoutProps> = ({ children }) => {

  return (
    <div className="flex h-screen bg-white font-sans antialiased text-gray-900 overflow-hidden">
      {/* Sidebar — fixed on mobile, sticky on desktop */}
      <Sidebar />

      {/* Main content — flex-1 fills remaining width after sticky sidebar */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <Header />
        <main className="flex-1 px-1 pt-1 pb-0 overflow-y-auto flex flex-col">
          <div className="w-full flex-1">
            {children}
          </div>
          <div>
            <Footer />
          </div>
        </main>
      </div>
    </div>
  );
};

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <SidebarProvider>
      <LayoutInner>{children}</LayoutInner>
    </SidebarProvider>
  );
};

export default MainLayout;
