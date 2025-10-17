import React, { useState, useMemo } from 'react';
import { FaInfinity } from 'react-icons/fa';
import { Launch } from './components';

// Horizontal Timeline Chart Component with 3-size system and next launch block
export const TimelineChart: React.FC<{ events: Launch[] }> = ({ events }) => {
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    const start = new Date(today);
    start.setMonth(today.getMonth() - 2);
    return start.toISOString().split('T')[0];
  });

  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    const end = new Date(today);
    end.setMonth(today.getMonth() + 8);
    return end.toISOString().split('T')[0];
  });

  const { filteredLaunches, timelineData, daysUntilNextLaunch } = useMemo(() => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const filtered = events.filter(event => 
      event.date >= start && event.date <= end
    );

    // Generate months between start and end date
    const months: Date[] = [];
    const current = new Date(start.getFullYear(), start.getMonth(), 1);
    const endMonth = new Date(end.getFullYear(), end.getMonth(), 1);

    while (current <= endMonth) {
      months.push(new Date(current));
      current.setMonth(current.getMonth() + 1);
    }

    // Calculate days until next launch
    const today = new Date();
    const futureLaunches = events
      .filter(event => event.date >= today)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    const nextLaunch = futureLaunches[0];
    let daysUntilNext: number | null = null;
    if (nextLaunch) {
      const diffTime = nextLaunch.date.getTime() - today.getTime();
      daysUntilNext = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    return {
      filteredLaunches: filtered,
      timelineData: {
        start,
        end,
        months,
        totalDays: Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
      },
      daysUntilNextLaunch: daysUntilNext
    };
  }, [events, startDate, endDate]);

  const getPositionPercent = (date: Date) => {
    const { start, totalDays } = timelineData;
    const daysSinceStart = Math.ceil((date.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return (daysSinceStart / totalDays) * 100;
  };

  const getTodayPosition = () => {
    const today = new Date();
    if (today < timelineData.start || today > timelineData.end) return -1;
    return getPositionPercent(today);
  };

  const getDaysUntil = (date: Date) => {
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Get launch size based on total risks + checklists
  const getLaunchSize = (event: Launch) => {
    const totalItems = event.risks.length + event.checklists.length;
    if (totalItems >= 100) return { size: 'large', height: 90 };
    if (totalItems >= 10) return { size: 'medium', height: 60 };
    return { size: 'small', height: 30 };
  };

  const todayPosition = getTodayPosition();

  return (
    <div className="bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg shadow-lg p-6 mb-6">
      <div className="flex flex-col">
        {/* Header and Date Picker/Legend */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-700">Launch Timeline</h2>
          <div className="flex items-center space-x-4">
            {/* Date Range Picker */}
            <div className="flex items-center space-x-2 text-sm">
              <label className="text-gray-600">From:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-2 py-1 border border-gray-300 bg-secondary-50 rounded text-sm"
              />
              <label className="text-gray-600">To:</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2 py-1 border border-gray-300 bg-secondary-50 rounded text-sm"
              />
            </div>
          </div>
        </div>
        {/* Timeline and Next Launch Block */}
        <div className="flex items-end">
          {/* Next Launch Block */}
          <div className="w-60 h-60 bg-gradient-to-t from-orange-400 to-orange-500 text-white rounded-lg p-6 flex flex-col items-center justify-center shadow-md mr-4">
            <p className="text-8xl font-bold text-center">
              {daysUntilNextLaunch !== null ? `${daysUntilNextLaunch}` : <FaInfinity/>}
            </p>
            <h3 className="text-lg font-semibold mb-2 text-center">{daysUntilNextLaunch === 1 ? "Day" : "Days"} Until Next Launch</h3>
          </div>
          {/* Timeline Container */}
          <div className="flex-1 overflow-x-auto overflow-y-visible">
            <div className="relative w-full h-60 bg-gray-50 rounded-lg border">
              {/* Month Grid Lines and Labels */}
              {timelineData.months.map((month, index) => {
                const position = getPositionPercent(month);
                return (
                  <div key={index}>
                    <div
                      className="absolute top-0 bottom-8 w-px bg-gray-300"
                      style={{ left: `${position}%` }}
                    />
                    <div
                      className="absolute bottom-0 text-xs text-gray-600 transform -translate-x-1/2 py-1"
                      style={{ left: `${position}%` }}
                    >
                      {month.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}
                    </div>
                  </div>
                );
              })}
              {/* Today line */}
              {todayPosition >= 0 && (
                <div
                  className="absolute top-20 bottom-8 w-1 bg-orange-500 z-5"
                  style={{ left: `${todayPosition}%` }}
                >
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-orange-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    Today
                  </div>
                </div>
              )}
              {/* Base line */}
              <div className="absolute bottom-8 left-0 right-0 h-px bg-gray-400 z-10"></div>
              {/* Launches as vertical bars with 3 size system */}
              {filteredLaunches.map((event) => {
                const position = getPositionPercent(event.date);
                const daysUntil = getDaysUntil(event.date);
                const isOverdue = daysUntil < 0;
                const isUpcoming = daysUntil >= 0 && daysUntil <= 7;
                const { size, height } = getLaunchSize(event);
                const totalItems = event.risks.length + event.checklists.length;

                return (
                  <div
                    key={event.id}
                    className="absolute group opacity-100 hover:shadow-lg bg-secondary-300 z-15 hover:border-gray-500 cursor-pointer rounded-t-2xl"
                    style={{
                      left: `${position}%`,
                      transform: 'translateX(-50%)',
                      bottom: '32px'
                    }}
                  >
                    <div
                      className="flex flex-col justify-end"
                      style={{ width: '20px', height: `${height}px` }}
                    ></div>
                    {/* Tooltip on hover */}
                    <div className="absolute group-hover:z-55 bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-2 px-3 whitespace-nowrap">
                      <div className="font-semibold">{event.title}</div>
                      <div className="text-gray-300">{event.date.toLocaleDateString()}</div>
                      <div className="text-gray-300">
                        {isOverdue ? `${Math.abs(daysUntil)} days overdue` :
                          daysUntil === 0 ? 'Today' :
                          `${daysUntil} days remaining`}
                      </div>
                      <div className="flex space-x-3 mt-1">
                        <span className="text-red-400">🔺 {event.risks.length}</span>
                        <span className="text-blue-400">✓ {event.checklists.filter(c => c.completed).length}/{event.checklists.length}</span>
                      </div>
                      {event.location && (
                        <div className="text-gray-300">📍 {event.location}</div>
                      )}
                      <div className="absolute z-50 top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        {/* Summary */}
        <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
          <div>
            Showing {filteredLaunches.length} events from {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
          </div>
          <div className="flex space-x-4">
            <span>Total Risks: {filteredLaunches.reduce((sum, e) => sum + e.risks.length, 0)}</span>
            <span>Total Checklists: {filteredLaunches.reduce((sum, e) => sum + e.checklists.length, 0)}</span>
            <span>Completed: {filteredLaunches.reduce((sum, e) => sum + e.checklists.filter(c => c.completed).length, 0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};