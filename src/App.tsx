import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { WelcomeGate } from "@/components/WelcomeGate";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import AuthPage from "./pages/Auth.tsx";
import Builder from "./pages/Builder.tsx";
import Wheels from "./pages/Wheels.tsx";
import Inventory from "./pages/Inventory.tsx";
import Topup from "./pages/Topup.tsx";
import Admin from "./pages/Admin.tsx";
import Guide from "./pages/Guide.tsx";
import Terms from "./pages/Terms.tsx";
import Privacy from "./pages/Privacy.tsx";
import About from "./pages/About.tsx";
import ViewSite from "./pages/ViewSite.tsx";

const queryClient = new QueryClient();

// Detect subdomain logic
const getSubdomain = () => {
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname.startsWith('127.0.0.1')) return null;
  const parts = hostname.split('.');
  
  // Ignore Vercel default domains
  if (hostname.endsWith('.vercel.app')) return null;

  // If it's something like mysite.domain.com, parts.length > 2
  // Or for local testing: mysite.localhost (len 2)
  if (parts.length >= 2) {
    const subdomain = parts[0];
    if (subdomain !== 'www' && subdomain !== 'localhost' && subdomain !== 'app' && subdomain !== 'ai-wheel-builder') {
      return subdomain;
    }
  }
  return null;
};

const subdomain = getSubdomain();

const App = () => {
  if (subdomain) {
    return (
      <QueryClientProvider client={queryClient}>
        <ViewSite subdomain={subdomain} />
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <TooltipProvider>
            <WelcomeGate />
            <Toaster />
            <Sonner position="top-center" theme="dark" richColors closeButton />
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/builder" element={<ProtectedRoute><Builder /></ProtectedRoute>} />
                <Route path="/wheels" element={<ProtectedRoute><Wheels /></ProtectedRoute>} />
                <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
                <Route path="/projects" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
                <Route path="/topup" element={<ProtectedRoute><Topup /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
                <Route path="/view/:id" element={<ViewSite />} />
                <Route path="/guide" element={<Guide />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
};

export default App;
