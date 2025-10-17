'use client';
import React from 'react';
import { FieldConfig } from '../../components/DetailsDrawer';
import { CheckCircle, XCircle, Clipboard } from 'lucide-react';
import SortButton from '../../components/SortButton';


interface Checklist {
  id: number;
  title: string;
  description: string;
  items: ChecklistItem[];
  createdBy: string;
  createdAt: Date;
  completed: boolean;
  completedAt?: Date;
  completedBy?: string;
  risks?: string[]; // Add risks as array of strings (titles)
}
export type { Checklist };

interface ChecklistItem {
  id: number;
  position: number;
  title: string;
  completed: boolean;
}
export type { ChecklistItem };

const checklistFields: FieldConfig[] = [
  { field: 'title', label: 'Title', type: 'text', key: 'title', required: true },
  { field: 'description', label: 'Description', type: 'textarea', key: 'description', required: true },
  {
    field: 'completed',
    label: 'Completed',
    type: 'text',
    key: 'completed',
    readonly: true,
  },
  { field: 'completedAt', label: 'Completed At', type: 'date', key: 'completedAt', readonly: true },
  { field: 'completedBy', label: 'Completed By', type: 'text', key: 'completedBy', readonly: true },
];

const defaultChecklists: Checklist[] = [
  {
    id: 1,
    title: 'Initial Checklist',
    description: 'This is the initial checklist for the project.',
    items: [
      { id: 1, position: 1, title: 'Define project scope', completed: false },
      { id: 2, position: 2, title: 'Identify stakeholders', completed: false },
      { id: 3, position: 3, title: 'Create project plan', completed: false },
    ],
    createdBy: 'admin',
    createdAt: new Date(),
    completed: false,
  },
  {
    id: 2,
    title: 'Deployment Checklist',
    description: 'Checklist for deployment tasks.',
    items: [
      { id: 1, position: 1, title: 'Prepare deployment environment', completed: false },
      { id: 2, position: 2, title: 'Run tests', completed: false },
      { id: 3, position: 3, title: 'Deploy to production', completed: false },
    ],
    createdBy: 'admin',
    createdAt: new Date(),
    completed: false,
  },
  {
    id: 3,
    title: 'Post-Launch Checklist',
    description: 'Checklist for post-launch activities.',
    items: [
      { id: 1, position: 1, title: 'Monitor system performance', completed: true },
      { id: 2, position: 2, title: 'Gather user feedback', completed: true },
      { id: 3, position: 3, title: 'Plan next steps', completed: true },
    ],
    createdBy: 'admin',
    createdAt: new Date(),
    completed: true,
    completedAt: new Date(),
    completedBy: 'Gob Bluth',
  },
];

export { defaultChecklists, checklistFields };

interface ChecklistTableProps {
  checklists: Checklist[];
  onChecklistClick?: (checklist: Checklist) => void;
  onDetailsClick?: (checklist: Checklist) => void;
  sortField: string | null;
  sortDirection: 'asc' | 'desc' | null;
  handleSort: (field: string) => void;
}

export const ChecklistTable: React.FC<ChecklistTableProps> = ({ 
  checklists, 
  onChecklistClick, 
  onDetailsClick,
  sortField,
  sortDirection,
  handleSort,
 }) => {
  return (
    <div className="w-[90vw] relative">
      <div className="flex justify-center items-center mb-3">
        <div className="text-sm text-gray-600">
          Showing {checklists.length} checklists
        </div>
      </div>
      <div className="bg-gradient-to-b from-secondary-200 to-secondary rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-700">Checklists</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-secondary-100">
                <th>Title</th>
                <th>
                  Completed
                  <SortButton
                    field="completed"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                  </th>
                <th>Description</th>
                <th>
                  Created By
                  <SortButton
                    field="created_by"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
                <th>
                  Created At
                  <SortButton
                    field="created_at"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
                <th>
                  Completed At
                  <SortButton
                    field="completed_at"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
                <th>Checklist</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {checklists.map((checklist) => (
                <tr
                  key={checklist.id}
                  onClick={() => onDetailsClick?.(checklist)}
                  className="cursor-pointer bg-white hover:bg-secondary-50"
                >
                  <td className="px-6 py-1 whitespace-nowrap text-sm font-medium text-gray-900">{checklist.title}</td>
                  <td className="px-6 py-1 whitespace-nowrap text-center">
                    {checklist.completed ? (
                      <CheckCircle className="text-green-600" size={16} />
                    ) : (
                      <XCircle className="text-red-600" size={16} />
                    )}
                  </td>
                  <td className="px-6 py-1 text-sm text-gray-500 max-w-xs">
                    <div className="truncate">{checklist.description}</div>
                  </td>
                  <td className="px-6 py-1 whitespace-nowrap">{checklist.createdBy}</td>
                  <td className="px-6 py-1 whitespace-nowrap">{new Date(checklist.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-1 whitespace-nowrap">
                    {checklist.completedAt ? new Date(checklist.completedAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-6 py-1 whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onChecklistClick?.(checklist);
                      }}
                      className="text-blue-600 hover:text-blue-800 cursor-context-menu text-sm align-middle flex items-center"
                    >
                      <Clipboard />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};