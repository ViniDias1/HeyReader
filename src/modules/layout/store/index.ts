import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LayoutMode, LayoutPreferences, LayoutWidget } from '../types';

interface LayoutState extends LayoutPreferences {
  // Actions
  setMode: (mode: LayoutMode) => void;
  toggleSidebar: () => void;
  setSidebarPosition: (position: 'left' | 'right') => void;
  toggleCompactMode: () => void;
  addWidget: (widget: Omit<LayoutWidget, 'id'>) => void;
  updateWidget: (id: string, updates: Partial<LayoutWidget>) => void;
  removeWidget: (id: string) => void;
  toggleWidget: (id: string) => void;
}

const DEFAULT_LAYOUT: LayoutPreferences = {
  mode: 'default',
  sidebarVisible: true,
  sidebarPosition: 'left',
  widgets: [],
  compactMode: false,
};

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set) => ({
      ...DEFAULT_LAYOUT,

      setMode: (mode) => {
        set({ mode });
        
        // Aplicar mudanças específicas do modo
        switch (mode) {
          case 'fullscreen':
            set({ sidebarVisible: false });
            break;
          case 'minimal':
            set({ sidebarVisible: false, compactMode: true });
            break;
          case 'focus':
            set({ sidebarVisible: false });
            // Desabilitar widgets que possam distrair
            set((state) => ({
              widgets: state.widgets.map((w) => 
                w.type === 'pomodoro' ? w : { ...w, enabled: false }
              ),
            }));
            break;
          default:
            set({ sidebarVisible: true, compactMode: false });
        }
      },

      toggleSidebar: () => {
        set((state) => ({ sidebarVisible: !state.sidebarVisible }));
      },

      setSidebarPosition: (position) => {
        set({ sidebarPosition: position });
      },

      toggleCompactMode: () => {
        set((state) => ({ compactMode: !state.compactMode }));
      },

      addWidget: (widgetData) => {
        const newWidget: LayoutWidget = {
          ...widgetData,
          id: crypto.randomUUID(),
        };
        set((state) => ({
          widgets: [...state.widgets, newWidget],
        }));
      },

      updateWidget: (id, updates) => {
        set((state) => ({
          widgets: state.widgets.map((widget) =>
            widget.id === id ? { ...widget, ...updates } : widget
          ),
        }));
      },

      removeWidget: (id) => {
        set((state) => ({
          widgets: state.widgets.filter((widget) => widget.id !== id),
        }));
      },

      toggleWidget: (id) => {
        set((state) => ({
          widgets: state.widgets.map((widget) =>
            widget.id === id ? { ...widget, enabled: !widget.enabled } : widget
          ),
        }));
      },
    }),
    {
      name: 'layout-storage',
    }
  )
);
