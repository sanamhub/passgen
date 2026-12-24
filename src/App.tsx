import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/ThemeProvider";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const isHome = window.location.pathname === "/";

const App = () => (
  <ThemeProvider defaultTheme="system">
    <Toaster />
    {isHome ? <Index /> : <NotFound />}
  </ThemeProvider>
);

export default App;
