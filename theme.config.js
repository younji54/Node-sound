/** @type {const} */
const themeColors = {
  // Primary: Baseball blue (야구 테마 파란색)
  primary: { light: '#FF7A00', dark: '#FF7A00' },
  // Background: Dark for baseball stadium environment
  background: { light: '#ffffff', dark: '#0f1419' },
  // Surface: Slightly lighter than background for cards
  surface: { light: '#f5f5f5', dark: '#1a2332' },
  // Foreground: Text color (white-ish for dark mode)
  foreground: { light: '#11181C', dark: '#f0f4f8' },
  // Muted: Secondary text (gray)
  muted: { light: '#687076', dark: '#8b95a5' },
  // Border: Divider lines
  border: { light: '#E5E7EB', dark: '#2d3e52' },
  // Success: Green for hits, scores (안타, 득점)
  success: { light: '#22C55E', dark: '#4ADE80' },
  // Warning: Orange for strikeouts (삼진)
  warning: { light: '#F59E0B', dark: '#FBBF24' },
  // Error: Red for outs (아웃)
  error: { light: '#EF4444', dark: '#F87171' },
};

module.exports = { themeColors };
