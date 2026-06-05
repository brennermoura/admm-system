import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Admin from "./pages/Admin";
import GalleryPage from "./pages/GalleryPage";
import DevotionalsPage from "./pages/DevotionalsPage";
import BibleStudiesPage from "./pages/BibleStudiesPage";
import BibleStudyArticlePage from "./pages/BibleStudyArticlePage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/galeria" element={<GalleryPage />} />
          <Route path="/devocionais" element={<DevotionalsPage />} />
          <Route path="/estudos-biblicos" element={<BibleStudiesPage />} />
          <Route path="/estudos-biblicos/:slug" element={<BibleStudyArticlePage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
