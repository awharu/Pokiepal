import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dices, Coins, TrendingDown, MapPin, Calendar, BarChart3 } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <Dices className="h-16 w-16 text-red-500" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            Pokies Tracker NZ
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Take control of your gambling habits. Track sessions, analyze spending patterns, 
            and make informed decisions about your pokies play.
          </p>
          <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white" asChild>
            <a href="/api/login">Sign In to Get Started</a>
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="p-6 bg-gray-800 border-gray-700">
            <div className="flex items-center mb-4">
              <Calendar className="h-8 w-8 text-blue-400 mr-3" />
              <h3 className="text-xl font-semibold text-white">Session Tracking</h3>
            </div>
            <p className="text-gray-300">
              Record every gambling session with detailed information about venue, time, and amounts.
            </p>
          </Card>

          <Card className="p-6 bg-gray-800 border-gray-700">
            <div className="flex items-center mb-4">
              <BarChart3 className="h-8 w-8 text-green-400 mr-3" />
              <h3 className="text-xl font-semibold text-white">Analytics Dashboard</h3>
            </div>
            <p className="text-gray-300">
              View comprehensive statistics about your gambling patterns and spending trends.
            </p>
          </Card>

          <Card className="p-6 bg-gray-800 border-gray-700">
            <div className="flex items-center mb-4">
              <MapPin className="h-8 w-8 text-purple-400 mr-3" />
              <h3 className="text-xl font-semibold text-white">Venue Database</h3>
            </div>
            <p className="text-gray-300">
              Access information about pokies venues across New Zealand with machine counts and ratings.
            </p>
          </Card>
        </div>

        {/* Privacy Section */}
        <Card className="p-8 bg-gray-800 border-gray-700 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            Your Data, Your Privacy
          </h2>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Each user has their own private data. Your gambling sessions and statistics 
            are only visible to you. We take your privacy seriously.
          </p>
          <div className="flex justify-center space-x-8">
            <div className="text-center">
              <Coins className="h-10 w-10 text-yellow-400 mx-auto mb-2" />
              <p className="text-white font-semibold">Track Spending</p>
            </div>
            <div className="text-center">
              <TrendingDown className="h-10 w-10 text-red-400 mx-auto mb-2" />
              <p className="text-white font-semibold">Monitor Losses</p>
            </div>
            <div className="text-center">
              <BarChart3 className="h-10 w-10 text-blue-400 mx-auto mb-2" />
              <p className="text-white font-semibold">View Trends</p>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center mt-16 text-gray-400">
          <p className="mb-2">
            If you need help with problem gambling, please contact:
          </p>
          <p className="text-white font-semibold">
            Gambling Helpline: 0800 654 655
          </p>
        </div>
      </div>
    </div>
  );
}