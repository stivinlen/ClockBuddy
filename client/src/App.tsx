import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useIsMobile } from "@/hooks/use-mobile";
import MobilePage from "@/pages/mobile";
import AdminPage from "@/pages/admin";
import NotFound from "@/pages/not-found";

function Router() {
  
  const isMobile = useIsMobile();

  
  return (
    <Switch>
      <Route path="/" component={isMobile ? MobilePage : AdminPage} />
      <Route path="/mobile" component={MobilePage} />
      <Route path="/admin" component={AdminPage} />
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
