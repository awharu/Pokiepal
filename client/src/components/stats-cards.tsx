import { TrendingDown, Calendar, MapPin, Trophy } from "lucide-react";

interface StatsCardsProps {
  analytics?: {
    totalSessions: number;
    totalSpent: number;
    totalWon: number;
    netLoss: number;
    uniqueVenues: number;
    bestWin: number;
    monthlySpent: number;
  };
}

export default function StatsCards({ analytics }: StatsCardsProps) {
  if (!analytics) {
    return (
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg p-6 card-shadow animate-pulse">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </div>
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
            </div>
          </div>
        ))}
      </section>
    );
  }

  const stats = [
    {
      label: "This Month",
      value: `$${analytics.monthlySpent.toFixed(2)}`,
      icon: TrendingDown,
      bgColor: "bg-red-100",
      iconColor: "text-error",
      textColor: "text-error",
      testId: "text-monthly-spent"
    },
    {
      label: "Sessions",
      value: analytics.totalSessions.toString(),
      icon: Calendar,
      bgColor: "bg-blue-100",
      iconColor: "text-primary",
      textColor: "text-gray-900",
      testId: "text-session-count"
    },
    {
      label: "Venues Visited",
      value: analytics.uniqueVenues.toString(),
      icon: MapPin,
      bgColor: "bg-green-100",
      iconColor: "text-secondary",
      textColor: "text-gray-900",
      testId: "text-venue-count"
    },
    {
      label: "Best Win",
      value: `$${analytics.bestWin.toFixed(2)}`,
      icon: Trophy,
      bgColor: "bg-yellow-100",
      iconColor: "text-yellow-600",
      textColor: "text-success",
      testId: "text-best-win"
    }
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-white rounded-lg p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.label}</p>
              <p className={`text-2xl font-semibold ${stat.textColor}`} data-testid={stat.testId}>
                {stat.value}
              </p>
            </div>
            <div className={`p-3 ${stat.bgColor} rounded-full`}>
              <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
