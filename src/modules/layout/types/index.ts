export type LayoutMode = 
  | 'default' 
  | 'fullscreen' 
  | 'minimal' 
  | 'focus';

export interface LayoutWidget {
  id: string;
  type: 'stats' | 'current-books' | 'pomodoro' | 'goals' | 'calendar';
  position: { x: number; y: number };
  size: { width: number; height: number };
  enabled: boolean;
}

export interface LayoutPreferences {
  mode: LayoutMode;
  sidebarVisible: boolean;
  sidebarPosition: 'left' | 'right';
  widgets: LayoutWidget[];
  compactMode: boolean;
}
