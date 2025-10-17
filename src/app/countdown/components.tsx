// app/launches/components.tsx
import React from 'react';
import { FieldConfig } from '../../components/DetailsDrawer';
import SortButton from '../../components/SortButton';

interface Risk {
  id: string;
  title: string;
  description?: string;
  severity: 'low' | 'medium' | 'high';
  launch_id: string;
}

interface Checklist {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  launch_id: string;
}

interface Launch {
  id: string;
  title: string;
  date: Date;
  description?: string;
  location?: string;
  risks: Risk[];
  checklists: Checklist[];
}

interface LaunchDrawerProps {
  isOpen: boolean;
  event: Launch | null;
  onClose: () => void;
  onSave: (event: Launch) => void;
  onDelete?: (eventId: string) => void;
} 

export type { Launch, LaunchDrawerProps, Risk, Checklist };

// LaunchTable Component
interface LaunchTableProps {
  events: Launch[];
  onLaunchClick?: (launch: Launch) => void;
  sortField: string | null;
  sortDirection: 'asc' | 'desc' | null;
  handleSort: (field: string) => void;
}

export const LaunchTable: React.FC<LaunchTableProps> = ({
  events,
  onLaunchClick,
  sortField,
  sortDirection,
  handleSort,
}) => {
  return (
    <div className="mt-8">
      <div className="flex justify-center items-center mb-3">
        <div className="text-sm text-gray-600">
          Showing {events.length} launches
        </div>
      </div>
      <div className="bg-gradient-to-b from-secondary-200 to-secondary rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-700">Upcoming Launches</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-secondary-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                  <SortButton
                    field="date"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                  <SortButton
                    field="location"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risks
                  <SortButton
                    field="risks"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Checklists
                  <SortButton
                    field="checklists"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {events.map((event) => {
                const completedChecklists = event.checklists.filter(c => c.completed).length;
                return (
                  <tr key={event.id} onClick={() => onLaunchClick?.(event)} className="hover:bg-secondary-50 cursor-pointer">
                    <td className="px-6 py-2">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{event.title}</div>
                        {event.description && (
                          <div className="text-sm text-gray-500">{event.description}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                      {event.date.toLocaleDateString()}
                    </td>
                    <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                      {event.location || 'N/A'}
                    </td>
                    <td className="px-6 py-2 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        {event.risks.length}
                      </span>
                    </td>
                    <td className="px-6 py-2 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {completedChecklists}/{event.checklists.length}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};