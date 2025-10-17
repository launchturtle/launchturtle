import React from 'react';
import { FieldConfig } from '../../components/DetailsDrawer';
import SortButton from '../../components/SortButton';

interface Risk {
  id: number;
  created_at: string;
  created_by: string;
  title: string;
  description: string | null;
  severity: string;
  likelihood: string;
  status: string;
  launch: number | null;
  justification: string | null;
}

interface RiskTableProps {
  risks: Risk[];
  onDetailsClick?: (risk: Risk) => void;
  sortField: string | null;
  sortDirection: 'asc' | 'desc' | null;
  handleSort: (field: string) => void;
}

export type { Risk };

const riskFields: FieldConfig[] = [
  { field: 'title', label: 'Title', type: 'text', key: 'title', required: true },
  { field: 'description', label: 'Description', type: 'textarea', key: 'description' },
  { field: 'severity', label: 'Severity', type: 'text', key: 'severity' },
  { field: 'likelihood', label: 'Likelihood', type: 'text', key: 'likelihood' },
  { field: 'status', label: 'Status', type: 'text', key: 'status' },
  { field: 'launch', label: 'Launch ID', type: 'text', key: 'launch' },
  { field: 'justification', label: 'Justification', type: 'textarea', key: 'justification' },
  { field: 'created_at', label: 'Created At', type: 'date', key: 'created_at', readonly: true },
  { field: 'created_by', label: 'Created By', type: 'text', key: 'created_by', readonly: true },
];

export const RiskTable: React.FC<RiskTableProps> = ({
  risks,
  onDetailsClick,
  sortField,
  sortDirection,
  handleSort,
}) => {
  return (
    <div className="w-[90vw] relative">
      <div className="flex justify-center items-center mb-3">
        <div className="text-sm text-gray-600">
          Showing {risks.length} risks
        </div>
      </div>
      <div className="bg-gradient-to-b from-secondary-200 to-secondary rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-700">Risks</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-secondary-100">
                <th>
                  ID
                </th>
                <th>
                  Title
                </th>
                <th>
                  Description
                </th>
                <th>
                  Severity
                  <SortButton
                    field="severity"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
                <th>
                  Likelihood
                  <SortButton
                    field="likelihood"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
                <th>
                  Status
                  <SortButton
                    field="status"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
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
                  Launch
                  <SortButton
                    field="launch"
                    sortField={sortField}
                    sortDirection={sortDirection}
                    handleSort={handleSort}
                  />
                </th>
                <th>
                  Justification
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {risks.map((risk) => (
                <tr
                  key={risk.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDetailsClick?.(risk);
                  }}
                  className="cursor-pointer bg-white hover:bg-secondary-50"
                >
                  <td className="px-6 py-1 whitespace-nowrap">{risk.id}</td>
                  <td className="px-6 py-1 whitespace-nowrap text-sm font-medium text-gray-900">{risk.title}</td>
                  <td className="px-6 py-1 text-sm text-gray-500 max-w-xs">
                    <div className="truncate">{risk.description || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-1 whitespace-nowrap">{risk.severity}</td>
                  <td className="px-6 py-1 whitespace-nowrap">{risk.likelihood}</td>
                  <td className="px-6 py-1 whitespace-nowrap">{risk.status}</td>
                  <td className="px-6 py-1 whitespace-nowrap">{risk.created_by}</td>
                  <td className="px-6 py-1 whitespace-nowrap">{new Date(risk.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-1 whitespace-nowrap">{risk.launch || 'N/A'}</td>
                  <td className="px-6 py-1 text-sm text-gray-500 max-w-xs">
                    <div className="truncate">{risk.justification || 'N/A'}</div>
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

export { riskFields };