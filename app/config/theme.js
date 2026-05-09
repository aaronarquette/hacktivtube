// Based on YouTube's "Dark Mode" and modern Material Design 3 influences
export const COLORS = {
  primary: '#FF0000',      // YouTube Red
  white: '#FFFFFF',
  black: '#0F0F0F',        // YouTube's specific background black
  surface: '#272727',      // Card/Search bar background
  surfaceLight: '#3F3F3F', // Hover/Active states
  text: '#F1F1F1',         // Primary text
  textLight: '#AAAAAA',    // Secondary text (views, timestamps)
  accent: '#3EA6FF',       // Link/Subscribe blue
  border: 'rgba(255, 255, 255, 0.1)',
  error: '#FF4E45',
  success: '#2BA640',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,                  // YouTube uses 12px often for horizontal padding
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const FONT_SIZES = {
  xs: 10,                  // Badge text
  sm: 12,                  // Metadata (views/time)
  md: 14,                  // Standard body/Video titles
  lg: 16,                  // Section headers
  xl: 18,                  // Title in watch page
  xxl: 20,
  xxxl: 28,
};

export const FONT_WEIGHTS = {
  regular: '400',
  medium: '500',           // Used for video titles
  semibold: '600',
  bold: '700',
};

export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,                  // Video thumbnail rounding
  xl: 18,                  // Search bar/Pill buttons
  round: 9999,             // Channel avatars
};