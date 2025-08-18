import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { User, Bell, Shield, DollarSign, Trash2, LogOut, AlertTriangle, Save } from "lucide-react";

export default function SettingsPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  
  // Settings state
  const [settings, setSettings] = useState({
    spendingLimit: localStorage.getItem('spendingLimit') || '100',
    enableNotifications: localStorage.getItem('enableNotifications') === 'true',
    showWarnings: localStorage.getItem('showWarnings') !== 'false',
    autoLogout: localStorage.getItem('autoLogout') === 'true',
    darkMode: localStorage.getItem('darkMode') === 'true',
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const handleSaveSettings = () => {
    // Save settings to localStorage
    localStorage.setItem('spendingLimit', settings.spendingLimit);
    localStorage.setItem('enableNotifications', settings.enableNotifications.toString());
    localStorage.setItem('showWarnings', settings.showWarnings.toString());
    localStorage.setItem('autoLogout', settings.autoLogout.toString());
    localStorage.setItem('darkMode', settings.darkMode.toString());
    
    toast({
      title: "Settings saved",
      description: "Your preferences have been updated successfully.",
    });
  };

  const handleClearData = async () => {
    try {
      // Clear local storage
      localStorage.clear();
      sessionStorage.clear();
      
      toast({
        title: "Data cleared",
        description: "Your local data has been cleared. Refreshing...",
      });
      
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to clear data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Settings</h1>

      {/* User Profile */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            {(user as any)?.profileImageUrl && (
              <img 
                src={(user as any).profileImageUrl} 
                alt="Profile" 
                className="h-16 w-16 rounded-full object-cover"
              />
            )}
            <div>
              <p className="font-medium text-lg">
                {(user as any)?.firstName && (user as any)?.lastName 
                  ? `${(user as any).firstName} ${(user as any).lastName}`
                  : (user as any)?.email || 'User'}
              </p>
              {(user as any)?.email && (
                <p className="text-sm text-gray-600">{(user as any).email}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Member since {new Date((user as any)?.createdAt || Date.now()).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gambling Controls */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Gambling Controls
          </CardTitle>
          <CardDescription>
            Set limits and controls to help manage your gambling habits
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="spending-limit">Daily Spending Limit ($)</Label>
            <Input
              id="spending-limit"
              type="number"
              value={settings.spendingLimit}
              onChange={(e) => setSettings({ ...settings, spendingLimit: e.target.value })}
              placeholder="Enter daily limit"
              data-testid="input-spending-limit"
            />
            <p className="text-sm text-gray-500">
              You'll receive a warning when approaching this limit
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="show-warnings">Show Gambling Warnings</Label>
              <p className="text-sm text-gray-500">
                Display alerts when losses exceed safe thresholds
              </p>
            </div>
            <Switch
              id="show-warnings"
              checked={settings.showWarnings}
              onCheckedChange={(checked) => setSettings({ ...settings, showWarnings: checked })}
              data-testid="switch-show-warnings"
            />
          </div>

          <Separator />

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 mr-3" />
              <div>
                <h4 className="font-medium text-amber-900">Need Help?</h4>
                <p className="text-amber-700 text-sm mt-1">
                  If you're concerned about your gambling, call the free helpline:
                </p>
                <p className="font-semibold text-amber-900 mt-2">0800 654 655</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="notifications">Enable Notifications</Label>
              <p className="text-sm text-gray-500">
                Receive reminders about session tracking and limits
              </p>
            </div>
            <Switch
              id="notifications"
              checked={settings.enableNotifications}
              onCheckedChange={(checked) => setSettings({ ...settings, enableNotifications: checked })}
              data-testid="switch-notifications"
            />
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security & Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="auto-logout">Auto-logout after inactivity</Label>
              <p className="text-sm text-gray-500">
                Automatically sign out after 30 minutes of inactivity
              </p>
            </div>
            <Switch
              id="auto-logout"
              checked={settings.autoLogout}
              onCheckedChange={(checked) => setSettings({ ...settings, autoLogout: checked })}
              data-testid="switch-auto-logout"
            />
          </div>

          <Separator />

          <div className="space-y-3">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="w-full text-red-600 border-red-300 hover:bg-red-50">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Clear Local Data
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear Local Data?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will clear all locally stored preferences and cache. Your gambling sessions and account data will not be affected.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearData} className="bg-red-600 hover:bg-red-700">
                    Clear Data
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button 
          onClick={handleSaveSettings}
          className="bg-primary hover:bg-primary-dark flex-1"
          data-testid="button-save-settings"
        >
          <Save className="mr-2 h-4 w-4" />
          Save Settings
        </Button>
        
        <Button 
          onClick={handleLogout}
          variant="outline"
          className="flex-1"
          data-testid="button-logout"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}