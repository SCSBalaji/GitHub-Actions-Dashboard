'use client';

import { useEffect, useState } from 'react';

interface GitHubStats {
  successRate: number;
  averageDuration: number;
  failedBuilds: number;
  testPassRate: number;
  totalBuilds: number;
  recentBuilds: Array<{
    id: number;
    name: string;
    status: string;
    conclusion: string | null;
    created_at: string;
    duration: number;
  }>;
}

export default function Home() {
  const [stats, setStats] = useState<GitHubStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/github-stats');
      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }
      const data = await response.json();
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  const getStatusColor = (conclusion: string | null) => {
    switch (conclusion) {
      case 'success':
        return 'bg-green-500';
      case 'failure':
        return 'bg-red-500';
      case 'cancelled':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-white text-2xl">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="bg-red-500/10 border border-red-500 rounded-lg p-6 max-w-md">
          <h2 className="text-red-500 text-xl font-bold mb-2">Error</h2>
          <p className="text-white">{error}</p>
          <p className="text-gray-400 text-sm mt-4">
            Make sure you have set the GITHUB_TOKEN environment variable.
          </p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">GitHub Actions Dashboard</h1>
          <p className="text-gray-400">scsbalaji/leetcode-solutions</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Build Success Rate */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-400 text-sm font-medium">Build Success Rate</h3>
              <div className="text-2xl">📊</div>
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.successRate}%</div>
            <div className="text-xs text-gray-500">Last {stats.totalBuilds} builds</div>
          </div>

          {/* Average Build Duration */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-400 text-sm font-medium">Avg Build Duration</h3>
              <div className="text-2xl">⏱️</div>
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {formatDuration(stats.averageDuration)}
            </div>
            <div className="text-xs text-gray-500">Average time</div>
          </div>

          {/* Failed Builds */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-400 text-sm font-medium">Failed Builds</h3>
              <div className="text-2xl">❌</div>
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.failedBuilds}</div>
            <div className="text-xs text-gray-500">Total failures</div>
          </div>

          {/* Test Pass Rate */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-400 text-sm font-medium">Test Pass Rate</h3>
              <div className="text-2xl">✅</div>
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.testPassRate}%</div>
            <div className="text-xs text-gray-500">Test workflows</div>
          </div>
        </div>

        {/* Recent Builds */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg border border-gray-700 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Recent Builds</h2>
          <div className="space-y-3">
            {stats.recentBuilds.map((build) => (
              <div
                key={build.id}
                className="bg-gray-900/50 rounded-lg p-4 flex items-center justify-between hover:bg-gray-900/70 transition-colors"
              >
                <div className="flex items-center space-x-4 flex-1">
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(build.conclusion)}`} />
                  <div className="flex-1">
                    <div className="text-white font-medium">{build.name || 'Workflow'}</div>
                    <div className="text-gray-400 text-sm">
                      {new Date(build.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-gray-400 text-sm">{formatDuration(build.duration)}</div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    build.conclusion === 'success' 
                      ? 'bg-green-500/20 text-green-400' 
                      : build.conclusion === 'failure'
                      ? 'bg-red-500/20 text-red-400'
                      : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {build.conclusion || build.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
