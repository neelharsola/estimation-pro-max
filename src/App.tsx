import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Estimations from "./pages/Estimations";
import EstimationsNew from "./pages/EstimationsNew";
import PricingNew from "./pages/PricingNew";
import Pricing from "./pages/Pricing";
import Users from "./pages/Users";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Index from "./pages/Index";
import Signup from "./pages/Signup";
import { useCurrentUser } from "@/hooks/use-current-user";

const queryClient = new QueryClient();

const RequireAuth = ({ children }: { children: JSX.Element }) => {
  const token = localStorage.getItem("access_token");
  const location = useLocation();
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
};

const RequireRole = ({ role, children }: { role: "admin" | "estimator" | "reviewer" | "ops"; children: JSX.Element }) => {
  const { user, loading } = useCurrentUser();
  const location = useLocation();
  if (loading) return null;
  if (!user || user.role !== role) {
    return <Navigate to={"/"} state={{ from: location }} replace />;
  }
  return children;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Index />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/*"
            element={
              <AppLayout>
                <Routes>
                  <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
                  <Route path="/estimations" element={<RequireAuth><EstimationsNew /></RequireAuth>} />
                  <Route path="/pricing" element={<RequireAuth><PricingNew /></RequireAuth>} />
                  <Route path="/users" element={<RequireAuth><RequireRole role="admin"><Users /></RequireRole></RequireAuth>} />
                  <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </AppLayout>
            }
          />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
