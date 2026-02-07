'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Goal } from '@/types/plan';

export default function Dashboard() {
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchGoal();
  }, []);

  const fetchGoal = async () => {
    try {
      const response = await fetch('/api/plan');
      
      if (!response.ok) {
        throw new Error('Failed to fetch goal');
      }

      const data = await response.json();
      
      if (!data.goal) {
        // No goal exists, redirect to home
        router.push('/');
        return;
      }

      setGoal(data.goal);
    } catch (error) {
      console.error('Error fetching goal:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateDay = async () => {
    if (!goal) return;

    setReviewing(true);
    setMessage('');

    try {
      const response = await fetch('/api/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ goalId: goal.id }),
      });

      if (!response.ok) {
        throw new Error('Failed to review progress');
      }

      const data = await response.json();
      
      // Update local state
      setGoal(data.goal);
      setMessage(data.message);
    } catch (error) {
      console.error('Error reviewing progress:', error);
      alert('Failed to simulate next day. Please try again.');
    } finally {
      setReviewing(false);
    }
  };

  const handleNewGoal = () => {
    router.push('/');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <svg 
            className="animate-spin h-12 w-12 text-purple-600 mx-auto mb-4" 
            viewBox="0 0 24 24"
          >
            <circle 
              className="opacity-25" 
              cx="12" 
              cy="12" 
              r="10" 
              stroke="currentColor" 
              strokeWidth="4"
              fill="none"
            />
            <path 
              className="opacity-75" 
              fill="currentColor" 
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <p className="text-gray-600">Loading your plan...</p>
        </div>
      </div>
    );
  }

  if (!goal) {
    return null;
  }

  const progressPercentage = Math.round((goal.progress / 30) * 100);
  const currentDay = goal.days.find(d => d.day === goal.progress + 1);

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              {goal.title}
            </h1>
            <p className="text-gray-600 text-lg">
              {goal.summary}
            </p>
          </div>
          <button
            onClick={handleNewGoal}
            className="ml-4 text-sm text-purple-600 hover:text-purple-800 font-medium"
          >
            New Goal
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">
              Progress: Day {goal.progress} of 30
            </span>
            <span className="text-sm font-bold text-purple-600">
              {progressPercentage}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-purple-600 to-indigo-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 font-medium">{message}</p>
          </div>
        )}

        {/* Action Button */}
        <div className="mt-6">
          <button
            onClick={handleSimulateDay}
            disabled={reviewing || goal.progress >= 30}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold py-4 px-6 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {reviewing ? (
              <span className="flex items-center justify-center">
                <svg 
                  className="animate-spin h-5 w-5 mr-3" 
                  viewBox="0 0 24 24"
                >
                  <circle 
                    className="opacity-25" 
                    cx="12" 
                    cy="12" 
                    r="10" 
                    stroke="currentColor" 
                    strokeWidth="4"
                    fill="none"
                  />
                  <path 
                    className="opacity-75" 
                    fill="currentColor" 
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Reviewing Progress...
              </span>
            ) : goal.progress >= 30 ? (
              'Goal Completed! 🎉'
            ) : (
              'Simulate Next Day'
            )}
          </button>
        </div>
      </div>

      {/* Today's Task */}
      {currentDay && goal.progress < 30 && (
        <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl shadow-xl p-6 md:p-8 mb-6 text-white">
          <div className="flex items-center mb-4">
            <div className="bg-white bg-opacity-20 rounded-full px-4 py-2 text-sm font-bold">
              Day {currentDay.day}
            </div>
            <span className="ml-3 text-sm opacity-90">TODAY'S TASK</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            {currentDay.task}
          </h2>
          <p className="text-purple-100 text-lg">
            {currentDay.reason}
          </p>
        </div>
      )}

      {/* 30-Day Timeline */}
      <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          30-Day Timeline
        </h2>
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
          {goal.days.map((day) => {
            const isCompleted = day.day <= goal.progress;
            const isCurrent = day.day === goal.progress + 1;

            return (
              <div
                key={day.day}
                className={`p-4 rounded-lg border-2 transition-all ${
                  isCurrent
                    ? 'border-purple-500 bg-purple-50'
                    : isCompleted
                    ? 'border-green-200 bg-green-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-start">
                  <div
                    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold mr-4 ${
                      isCurrent
                        ? 'bg-purple-600 text-white'
                        : isCompleted
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-300 text-gray-600'
                    }`}
                  >
                    {isCompleted ? '✓' : day.day}
                  </div>
                  <div className="flex-1">
                    <h3
                      className={`font-semibold mb-1 ${
                        isCurrent
                          ? 'text-purple-900'
                          : isCompleted
                          ? 'text-green-900'
                          : 'text-gray-700'
                      }`}
                    >
                      Day {day.day}: {day.task}
                    </h3>
                    <p
                      className={`text-sm ${
                        isCurrent
                          ? 'text-purple-700'
                          : isCompleted
                          ? 'text-green-700'
                          : 'text-gray-600'
                      }`}
                    >
                      {day.reason}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
