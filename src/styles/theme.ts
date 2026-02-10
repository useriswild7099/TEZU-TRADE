export const COLORS = {
  primary: '#800000', // Deep Bordeaux
  secondary: '#008080', // Teal
  accent: '#FFD700', // Gold
  dark: {
    background: '#121212',
    surface: '#1E1E1E',
    border: '#2C2C2E',
    text: '#FFFFFF',
    textSecondary: '#A0A0A0',
  },
  light: {
    background: '#F8F9FA',
    surface: '#FFFFFF',
    border: '#E5E5E5',
    text: '#1A1A1A',
    textSecondary: '#666666',
  },
  status: {
    success: '#4CAF50',
    error: '#FF5252',
    warning: '#FB8C00',
    info: '#2196F3',
  }
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  sm: 4,
  md: 12,
  lg: 20,
  xl: 30,
  full: 9999,
};

export const SHADOWS = {
  light: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  heavy: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  }
};
