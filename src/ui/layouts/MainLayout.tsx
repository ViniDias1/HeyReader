import React from 'react';
import { useLayoutStore } from '../../modules/layout/store';

interface MainLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children, sidebar }) => {
  const { sidebarVisible, sidebarPosition, mode, compactMode } = useLayoutStore();

  const isFullscreen = mode === 'fullscreen' || mode === 'focus';
  const showSidebar = sidebarVisible && !isFullscreen && sidebar;

  return (
    <div className="min-h-screen w-full" style={{ 
      backgroundColor: 'var(--color-background)', 
      color: 'var(--color-text-primary)' 
    }}>
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        {showSidebar && sidebarPosition === 'left' && (
          <aside
            className="w-64 overflow-y-auto"
            style={{ backgroundColor: 'var(--color-surface)' }}
            role="complementary"
            aria-label="Barra lateral"
          >
            {sidebar}
          </aside>
        )}

        {/* Main Content */}
        <main
          className="flex-1 overflow-y-auto"
          role="main"
        >
          <div className={`container mx-auto p-6 ${mode === 'minimal' ? 'max-w-4xl' : 'max-w-7xl'}`}>
            {children}
          </div>
        </main>

        {/* Sidebar Right */}
        {showSidebar && sidebarPosition === 'right' && (
          <aside
            className="w-64 overflow-y-auto"
            style={{ backgroundColor: 'var(--color-surface)' }}
            role="complementary"
            aria-label="Barra lateral"
          >
            {sidebar}
          </aside>
        )}
      </div>
    </div>
  );
};
