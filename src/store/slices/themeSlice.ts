import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  mode: ThemeMode;
  isDark: boolean;
}

const getInitialTheme = (): ThemeState => {
  const stored = localStorage.getItem('theme') as ThemeMode | null;
  const mode = stored || 'system';
  
  let isDark = false;
  if (mode === 'dark') {
    isDark = true;
  } else if (mode === 'system') {
    isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  
  return { mode, isDark };
};

const initialState: ThemeState = getInitialTheme();

// Apply theme to document
const applyTheme = (isDark: boolean) => {
  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

// Apply initial theme
applyTheme(initialState.isDark);

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.mode = action.payload;
      localStorage.setItem('theme', action.payload);
      
      if (action.payload === 'dark') {
        state.isDark = true;
      } else if (action.payload === 'light') {
        state.isDark = false;
      } else {
        state.isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      
      applyTheme(state.isDark);
    },
    toggleTheme: (state) => {
      state.isDark = !state.isDark;
      state.mode = state.isDark ? 'dark' : 'light';
      localStorage.setItem('theme', state.mode);
      applyTheme(state.isDark);
    },
  },
});

export const { setTheme, toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
