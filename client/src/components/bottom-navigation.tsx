import { useLocation } from "wouter";
import { Home, Map, History, BarChart3, Settings } from "lucide-react";

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home", testId: "nav-home" },
    { path: "/map", icon: Map, label: "Map", testId: "nav-map" },
    { path: "/sessions", icon: History, label: "Sessions", testId: "nav-sessions" },
    { path: "/analytics", icon: BarChart3, label: "Analytics", testId: "nav-analytics" },
    { path: "/settings", icon: Settings, label: "Settings", testId: "nav-settings" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 bottom-nav z-30">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-around items-center h-16">
          {navItems.map(({ path, icon: Icon, label, testId }) => {
            const isActive = location === path;
            return (
              <button
                key={path}
                onClick={() => setLocation(path)}
                className={`flex flex-col items-center space-y-1 transition-colors ${
                  isActive ? 'text-primary' : 'text-gray-400 hover:text-primary'
                }`}
                data-testid={testId}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
