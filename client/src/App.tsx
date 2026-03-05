import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

// Pages
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import ForgotPassword from "@/pages/forgot-password";
import ChangePassword from "@/pages/change-password";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminSettings from "@/pages/admin/settings";
import AdminReport from "@/pages/admin/report";
import EmployeeDetail from "@/pages/admin/employee-detail";
import EmployeeDashboard from "@/pages/employee/dashboard";
import EmployeeSettings from "@/pages/employee/settings";
import EmployeeReport from "@/pages/employee/report";

// Protected Route Wrapper
function ProtectedRoute({ 
  component: Component, 
  allowedRole 
}: { 
  component: React.ComponentType, 
  allowedRole?: 'admin' | 'employee' 
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/" />;
  }

  if (user.requirePasswordChange) {
    return <Redirect to="/change-password" />;
  }

  if (allowedRole && user.role !== allowedRole) {
    // Redirect to their respective correct dashboard
    return <Redirect to={user.role === 'admin' ? '/admin' : '/employee'} />;
  }

  return <Component />;
}

// Custom route for login to redirect if already logged in
function AuthRoute() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="min-h-screen bg-background" />;
  
  if (user) {
    if (user.requirePasswordChange) return <Redirect to="/change-password" />;
    return <Redirect to={user.role === 'admin' ? '/admin' : '/employee'} />;
  }
  
  return <Login />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={AuthRoute} />
      <Route path="/change-password" component={ChangePassword} />
      <Route path="/forgot-password" component={ForgotPassword} />
      
      <Route path="/admin">
        {() => <ProtectedRoute component={AdminDashboard} allowedRole="admin" />}
      </Route>
      <Route path="/admin/settings">
        {() => <ProtectedRoute component={AdminSettings} allowedRole="admin" />}
      </Route>
      <Route path="/admin/report">
        {() => <ProtectedRoute component={AdminReport} allowedRole="admin" />}
      </Route>
      <Route path="/admin/employee/:id">
        {() => <ProtectedRoute component={EmployeeDetail} allowedRole="admin" />}
      </Route>
      
      <Route path="/employee">
        {() => <ProtectedRoute component={EmployeeDashboard} allowedRole="employee" />}
      </Route>
      <Route path="/employee/report">
        {() => <ProtectedRoute component={EmployeeReport} allowedRole="employee" />}
      </Route>
      <Route path="/employee/settings">
        {() => <ProtectedRoute component={EmployeeSettings} allowedRole="employee" />}
      </Route>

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
