import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Home from "@/pages/home";
import Sessions from "@/pages/sessions";
import Analytics from "@/pages/analytics";
import MapPage from "@/pages/map";
import SettingsPage from "@/pages/settings";
import Landing from "@/pages/Landing";
import NotFound from "@/pages/not-found";
import BottomNavigation from "@/components/bottom-navigation";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/map" component={MapPage} />
          <Route path="/sessions" component={Sessions} />
          <Route path="/analytics" component={Analytics} />
          <Route path="/settings" component={SettingsPage} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  return (
    <div className="min-h-screen bg-background-light font-roboto">
      <header className="bg-primary text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <i className="fas fa-dice text-2xl"></i>
              <h1 className="text-xl font-medium">Pokies Tracker NZ</h1>
            </div>
            <div className="flex items-center space-x-4">
              {user && (
                <span className="text-sm">
                  {(user as any)?.firstName || (user as any)?.email || 'User'}
                </span>
              )}
              <a 
                href="/api/logout"
                className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded-md text-sm font-medium transition-colors"
                data-testid="button-logout"
              >
                Sign Out
              </a>
            </div>
          </div>
        </div>
      </header>
      
      <main className="pb-20">
        {children}
      </main>
      
      <BottomNavigation />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthContent />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function AuthContent() {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading || !isAuthenticated) {
    return <Router />;
  }
  
  return (
    <AuthenticatedLayout>
      <Router />
    </AuthenticatedLayout>
  );
}

export default App;
