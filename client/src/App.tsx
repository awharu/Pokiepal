import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Sessions from "@/pages/sessions";
import Analytics from "@/pages/analytics";
import NotFound from "@/pages/not-found";
import BottomNavigation from "@/components/bottom-navigation";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/sessions" component={Sessions} />
      <Route path="/analytics" component={Analytics} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background-light font-roboto">
          <header className="bg-primary text-white shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center space-x-4">
                  <i className="fas fa-dice text-2xl"></i>
                  <h1 className="text-xl font-medium">Pokies Tracker NZ</h1>
                </div>
                <div className="flex items-center space-x-4">
                  <button 
                    className="p-2 rounded-full hover:bg-primary-dark transition-colors"
                    data-testid="button-search"
                  >
                    <i className="fas fa-search text-lg"></i>
                  </button>
                  <button 
                    className="p-2 rounded-full hover:bg-primary-dark transition-colors"
                    data-testid="button-profile"
                  >
                    <i className="fas fa-user-circle text-lg"></i>
                  </button>
                </div>
              </div>
            </div>
          </header>
          
          <main className="pb-20">
            <Router />
          </main>
          
          <BottomNavigation />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
