import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { type Session, type Venue } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown, TrendingUp, Calendar, MapPin, DollarSign, Trophy } from "lucide-react";

export default function Analytics() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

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

  const { data: analytics } = useQuery<{
    totalSessions: number;
    totalSpent: number;
    totalWon: number;
    netProfit: number;
    netLoss?: number;
    bestWin?: number;
  }>({
    queryKey: ["/api/analytics"],
  });

  const { data: sessions = [] } = useQuery<Session[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: venues = [] } = useQuery<Venue[]>({
    queryKey: ["/api/venues"],
  });

  // Calculate weekly spending for chart
  const weeklySpending = sessions.reduce((acc, session) => {
    const sessionDate = new Date(session.date);
    const weekStart = new Date(sessionDate);
    weekStart.setDate(sessionDate.getDate() - sessionDate.getDay());
    const weekKey = weekStart.toISOString().split('T')[0];
    
    acc[weekKey] = (acc[weekKey] || 0) + parseFloat(session.amountSpent || "0");
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(weeklySpending)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7); // Last 7 weeks

  const maxSpending = Math.max(...chartData.map(([, amount]) => amount));

  // Most visited venues
  const venueVisits = sessions.reduce((acc, session) => {
    acc[session.venueId] = (acc[session.venueId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topVenues = Object.entries(venueVisits)
    .map(([venueId, visits]) => ({
      venue: venues.find(v => v.id === venueId),
      visits
    }))
    .filter(item => item.venue)
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 5);

  // Game statistics
  const gameStats = sessions.reduce((acc, session) => {
    if (!acc[session.gameType]) {
      acc[session.gameType] = {
        sessions: 0,
        totalSpent: 0,
        totalWon: 0,
        biggestWin: 0
      };
    }
    acc[session.gameType].sessions++;
    acc[session.gameType].totalSpent += parseFloat(session.amountSpent || "0");
    acc[session.gameType].totalWon += parseFloat(session.amountWon || "0");
    acc[session.gameType].biggestWin = Math.max(
      acc[session.gameType].biggestWin,
      parseFloat(session.amountWon || "0")
    );
    return acc;
  }, {} as Record<string, any>);

  const topGames = Object.entries(gameStats)
    .map(([game, stats]) => ({ game, ...stats }))
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 5);

  if (!analytics) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Analytics Dashboard</h1>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl font-semibold text-error" data-testid="text-total-spent">
                  ${analytics.totalSpent?.toFixed(2) || '0.00'}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <TrendingDown className="h-6 w-6 text-error" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Won</p>
                <p className="text-2xl font-semibold text-success" data-testid="text-total-won">
                  ${analytics.totalWon?.toFixed(2) || '0.00'}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Net Profit/Loss</p>
                <p className={`text-2xl font-semibold ${analytics.netProfit >= 0 ? 'text-success' : 'text-error'}`} data-testid="text-net-loss">
                  ${analytics.netProfit?.toFixed(2) || '0.00'}
                </p>
              </div>
              <div className="p-3 bg-gray-100 rounded-full">
                <DollarSign className="h-6 w-6 text-gray-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sessions</p>
                <p className="text-2xl font-semibold text-primary" data-testid="text-total-sessions">
                  {analytics.totalSessions || 0}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <Trophy className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Spending Trends Chart */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Weekly Spending Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-end justify-between space-x-2">
            {chartData.map(([week, amount], index) => (
              <div 
                key={week}
                className="flex-1 bg-primary rounded-t flex flex-col justify-end"
                style={{ height: `${(amount / maxSpending) * 100}%` }}
                title={`Week ${new Date(week).toLocaleDateString()}: $${amount.toFixed(2)}`}
                data-testid={`chart-bar-${index}`}
              >
                <div className="text-xs text-white p-1 text-center">
                  ${amount.toFixed(0)}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-sm text-gray-500 mt-4">
            <span>{chartData.length} weeks ago</span>
            <span>This week</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Venues */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Most Visited Venues
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topVenues.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No venue data available</p>
            ) : (
              <div className="space-y-4">
                {topVenues.map(({ venue, visits }, index) => (
                  <div key={venue?.id} className="flex items-center justify-between" data-testid={`venue-stat-${index}`}>
                    <div>
                      <p className="font-medium text-gray-900">{venue?.name}</p>
                      <p className="text-sm text-gray-500">{venue?.address}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary">{visits}</p>
                      <p className="text-xs text-gray-500">visits</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Game Statistics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Game Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topGames.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No game data available</p>
            ) : (
              <div className="space-y-4">
                {topGames.map((game, index) => {
                  const net = game.totalWon - game.totalSpent;
                  return (
                    <div key={game.game} className="border-b border-gray-200 pb-3 last:border-b-0" data-testid={`game-stat-${index}`}>
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-gray-900">{game.game}</p>
                        <span className={`text-sm font-medium ${net >= 0 ? 'text-success' : 'text-error'}`}>
                          {net >= 0 ? '+' : ''}${net.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>{game.sessions} sessions</span>
                        <span>Best win: ${game.biggestWin.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
