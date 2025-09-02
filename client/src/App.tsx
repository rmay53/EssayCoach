import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import AuthPage from "@/pages/auth";
import StudentDashboard from "@/pages/student-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import Checkout from "@/pages/checkout";
import VerifyEmail from "@/pages/verify-email";

function Router() {
  const { user, isLoading, isAuthenticated, logout, setUser } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/auth">
        {!isAuthenticated ? (
          <AuthPage onAuthSuccess={setUser} />
        ) : user?.role === 'admin' ? (
          <AdminDashboard user={user!} onLogout={logout} />
        ) : (
          <StudentDashboard user={user!} onLogout={logout} />
        )}
      </Route>
      <Route path="/dashboard">
        {isAuthenticated ? (
          user?.role === 'admin' ? (
            <AdminDashboard user={user!} onLogout={logout} />
          ) : (
            <StudentDashboard user={user!} onLogout={logout} />
          )
        ) : (
          <AuthPage onAuthSuccess={setUser} />
        )}
      </Route>
      <Route path="/admin">
        {isAuthenticated && user?.role === 'admin' ? (
          <AdminDashboard user={user!} onLogout={logout} />
        ) : (
          <AuthPage onAuthSuccess={setUser} />
        )}
      </Route>
      <Route path="/" component={Home} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
