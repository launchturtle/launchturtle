'use client';
import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { Calendar, AlertTriangle, CheckCircle, Rocket, Plus, Clock } from 'lucide-react';

interface Summary {
  totalLaunches: number;
  upcomingLaunches: number;
  openRisks: number;
  totalChecklists: number;
  completedChecklists: number;
  daysUntilNext: number | null;
}

const Home: React.FC = () => {
  const { user } = useUser();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setError(null);
        const [launchesRes, risksRes, checklistsRes] = await Promise.all([
          fetch('/api/launches'),
          fetch('/api/risks'),
          fetch('/api/checklists')
        ]);

        if (!launchesRes.ok || !risksRes.ok || !checklistsRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const launchesData = await launchesRes.json();
        const risksData = await risksRes.json();
        const checklistsData = await checklistsRes.json();

        const launches = launchesData.data || [];
        const risks = risksData.data || [];
        const checklists = checklistsData.data || [];

        const today = new Date();
        const futureLaunches = launches.filter((l: any) => new Date(l.date) >= today);
        const nextLaunch = futureLaunches.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
        const daysUntilNext = nextLaunch ? Math.ceil((new Date(nextLaunch.date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : null;

        setSummary({
          totalLaunches: launches.length,
          upcomingLaunches: futureLaunches.length,
          openRisks: risks.filter((r: any) => r.status !== 'mitigated').length,
          totalChecklists: checklists.length,
          completedChecklists: checklists.filter((c: any) => c.completed).length,
          daysUntilNext
        });
      } catch (err) {
        console.error('Error fetching summary:', err);
        setError('Failed to load dashboard data. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center align-middle justify-center min-h-[calc(100vh-8rem)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center w-screen">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Unable to load dashboard</h2>
          <p className="text-gray-500 mb-4">{error || 'Unknown error occurred.'}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] p-6 space-y-8">
      {/* Hero */}
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Welcome back, {user?.firstName || 'Team'}</h1>
            <p className="text-xl opacity-90">Manage your launches with confidence</p>
          </div>
          <Rocket className="h-16 w-16 opacity-80 ml-4" />
        </div>
      </div>

      {/* Next Launch */}
      {summary.daysUntilNext !== null && (
        <div className="bg-gradient-to-r from-orange-400 to-red-500 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Next Launch</p>
              <p className="text-3xl font-bold">{summary.daysUntilNext} days</p>
            </div>
            <Clock className="h-12 w-12 opacity-80" />
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/countdown" className="group">
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-gray-100 group-hover:border-primary-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Launches</p>
                <p className="text-2xl font-bold text-gray-900">{summary.totalLaunches}</p>
                <p className="text-sm text-green-600">Upcoming: {summary.upcomingLaunches}</p>
              </div>
              <Calendar className="h-10 w-10 text-primary-500 group-hover:scale-110 transition-transform" />
            </div>
          </div>
        </Link>

        <Link href="/risks" className="group">
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-gray-100 group-hover:border-yellow-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Open Risks</p>
                <p className="text-2xl font-bold text-gray-900">{summary.openRisks}</p>
              </div>
              <AlertTriangle className="h-10 w-10 text-yellow-500 group-hover:scale-110 transition-transform" />
            </div>
          </div>
        </Link>

        <Link href="/checklists" className="group">
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-gray-100 group-hover:border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Checklists</p>
                <p className="text-2xl font-bold text-gray-900">{summary.totalChecklists}</p>
                <p className="text-sm text-green-600">Completed: {summary.completedChecklists}</p>
              </div>
              <CheckCircle className="h-10 w-10 text-green-500 group-hover:scale-110 transition-transform" />
            </div>
          </div>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="bg-secondary-50 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/countdown" className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow text-center">
            <Rocket className="h-8 w-8 text-primary-500 mx-auto mb-2" />
            <p className="font-medium text-gray-900">View Launches</p>
          </Link>
          <Link href="/risks" className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow text-center">
            <AlertTriangle className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
            <p className="font-medium text-gray-900">Manage Risks</p>
          </Link>
          <Link href="/checklists" className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow text-center">
            <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <p className="font-medium text-gray-900">Review Checklists</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;