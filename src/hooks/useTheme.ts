import { createContext, useContext } from "react";

export type Theme = "light" | "dark" | "system";

type ThemeState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

export const ThemeProviderContext = createContext<ThemeState>({
  theme: "system",
  setTheme: () => null,
});

export const useTheme = () => useContext(ThemeProviderContext);
