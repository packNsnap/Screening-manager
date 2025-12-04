import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Screenings from "@/pages/screenings";
import Analytics from "@/pages/analytics";
import VerifierAnalytics from "@/pages/verifier-analytics";
import Products from "@/pages/products";
import Verifiers from "@/pages/verifiers";
import BulkUpload from "@/pages/upload";
import AdminUsers from "@/pages/admin-users";
import ApiKeys from "@/pages/api-keys";
import Login from "@/pages/login";
import { AppProvider } from "@/lib/store";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/screenings" component={Screenings} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/verifier-analytics" component={VerifierAnalytics} />
      <Route path="/products" component={Products} />
      <Route path="/verifiers" component={Verifiers} />
      <Route path="/upload" component={BulkUpload} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/api-keys" component={ApiKeys} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
