import React from "react";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

import LandingPage from "@/pages/landing";
import AuthPage from "@/pages/auth-page";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import DashboardHome from "@/pages/dashboard/home";
import MyBookings from "@/pages/dashboard/bookings";
import ProfilePage from "@/pages/dashboard/profile";
import Matches from "@/pages/dashboard/matches";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminFields from "@/pages/admin/fields";
import AdminBookings from "@/pages/admin/bookings";
import AdminPromotions from "@/pages/admin/promotions";
import ManagerDashboard from "./pages/admin/manager-dashboard";
import StaffCheckIn from "./pages/dashboard/staff-check-in";
import ActivitiesPage from "@/pages/dashboard/activities";
import NotFound from "@/pages/not-found";
import { DemoSplashScreen, DemoWelcomeModal, DemoControls } from "@/components/DemoUI";
import { AnimatePresence } from "framer-motion";

// Protected Route Wrapper
function ProtectedRoute({
  component: Component,
  roles = ["customer", "staff", "manager", "admin"]
}: {
  component: React.ComponentType<any>,
  roles?: string[]
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/auth" />;
  }

  if (!roles.includes(user.role)) {
    return <Redirect to={user.role === "admin" ? "/admin" : "/dashboard"} />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={LandingPage} />
      <Route path="/auth" component={AuthPage} />

      {/* Customer Routes */}
      <Route path="/dashboard" component={() => <ProtectedRoute component={DashboardHome} />} />
      <Route path="/dashboard/bookings" component={() => <ProtectedRoute component={MyBookings} />} />
      <Route path="/dashboard/matches" component={() => <ProtectedRoute component={Matches} />} />
      <Route path="/dashboard/profile" component={() => <ProtectedRoute component={ProfilePage} />} />
      <Route path="/dashboard/activities" component={() => <ProtectedRoute component={ActivitiesPage} />} />

      {/* Admin Routes */}
      <Route path="/admin" component={() => <ProtectedRoute component={AdminDashboard} roles={["admin"]} />} />
      <Route path="/admin/fields" component={() => <ProtectedRoute component={AdminFields} roles={["admin"]} />} />
      <Route path="/admin/bookings" component={() => <ProtectedRoute component={AdminBookings} roles={["admin"]} />} />
      <Route path="/admin/promotions" component={() => <ProtectedRoute component={AdminPromotions} roles={["admin"]} />} />

      {/* Manager Routes */}
      <Route path="/manager" component={() => <ProtectedRoute component={ManagerDashboard} roles={["manager", "admin"]} />} />
      <Route path="/manager/fields" component={() => <ProtectedRoute component={AdminFields} roles={["manager", "admin"]} />} />

      {/* Staff Routes */}
      <Route path="/staff" component={() => <ProtectedRoute component={StaffCheckIn} roles={["staff", "manager", "admin"]} />} />

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [showSplash, setShowSplash] = React.useState(true);

  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <AnimatePresence>
          {showSplash && (
            <DemoSplashScreen onComplete={() => setShowSplash(false)} />
          )}
        </AnimatePresence>

        {!showSplash && (
          <>
            <Router />
            <DemoWelcomeModal />
            <DemoControls />
            <Toaster />
          </>
        )}
      </ErrorBoundary>
    </QueryClientProvider>
  );
}

export default App;
