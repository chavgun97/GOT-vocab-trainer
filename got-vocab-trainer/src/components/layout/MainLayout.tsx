import React from 'react';
import { cn } from '@/lib/utils';
import Sidebar from './Sidebar';
import type { TabType } from './Sidebar';

interface MainLayoutProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  children: React.ReactNode;
  className?: string;
}

const MainLayout: React.FC<MainLayoutProps> = ({ 
  activeTab, 
  onTabChange, 
  children, 
  className 
}) => {
  return (
    <div className="min-h-screen bg-got-bg text-got-text overflow-hidden">
      {/* Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={onTabChange}
      />
      
      {/* Main Content Area */}
      <div className="ml-64 min-h-screen">
        {/* Background decoration */}
        <div className="fixed inset-0 pointer-events-none ml-64">
          <div className="absolute top-0 right-0 w-96 h-96 bg-got-gold/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-got-warning/5 rounded-full blur-3xl" />
        </div>
        
        {/* Content wrapper */}
        <main className={cn(
          'relative z-10 min-h-screen p-8',
          className
        )}>
          {/* Page header with current tab info */}
          <header className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-cinzel font-bold text-got-gold text-shadow capitalize">
                  {activeTab}
                </h1>
                <div className="mt-2 h-1 bg-gradient-to-r from-got-gold to-transparent w-32 rounded-full" />
              </div>
              
              {/* Status indicator */}
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 text-sm text-got-text-secondary">
                  <div className="w-2 h-2 bg-got-success rounded-full animate-pulse" />
                  <span>Ready</span>
                </div>
              </div>
            </div>
          </header>
          
          {/* Page content */}
          <div className="animate-fade-in">
            {children}
          </div>
        </main>
        
        {/* Scroll indicator */}
        <div className="fixed bottom-8 right-8 z-20">
          <div className="w-1 h-16 bg-got-border rounded-full overflow-hidden">
            <div className="w-full h-1/3 bg-got-gold rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;