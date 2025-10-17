'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Risk, RiskTable, riskFields } from './components';
import DetailsDrawer from '../../components/DetailsDrawer';
import { Plus } from 'lucide-react';

type RiskDrawerData = Risk;

const Risks: React.FC = () => {
  const [risks, setRisks] = useState<Risk[]>([]);
  const [selectedRiskForDetails, setSelectedRiskForDetails] = useState<RiskDrawerData | null>(null);
  const [isDetailsDrawerOpen, setIsDetailsDrawerOpen] = useState(false);
  const [isAddingRisk, setIsAddingRisk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>(null);

  useEffect(() => {
    fetchRisks();
  }, []);

  const fetchRisks = async () => {
    try {
      const res = await fetch('/api/risks');
      if (!res.ok) {
        throw new Error('Failed to fetch risks');
      }
      const { data } = await res.json();
      setRisks(data || []);
      setError(null);
    } catch (error) {
      console.error('Error fetching risks:', error);
      setError('Failed to load risks. Please try again.');
    }
  };

  const handleRiskEdit = async (updatedRisk: RiskDrawerData) => {
    try {
      const res = await fetch('/api/risks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedRisk),
      });
      if (!res.ok) {
        throw new Error('Failed to update risk');
      }
      const { data } = await res.json();
      setRisks(risks.map(r => (r.id === data.id ? data : r)));
      setSelectedRiskForDetails(data);
      setError(null);
    } catch (error) {
      console.error('Error updating risk:', error);
      setError('Failed to update risk. Please try again.');
    }
  };

  const handleRiskDelete = async (riskToDelete: RiskDrawerData) => {
    try {
      const res = await fetch('/api/risks', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: riskToDelete.id }),
      });
      if (!res.ok) {
        throw new Error('Failed to delete risk');
      }
      setRisks(risks.filter(r => r.id !== riskToDelete.id));
      setIsDetailsDrawerOpen(false);
      setSelectedRiskForDetails(null);
      setError(null);
    } catch (error) {
      console.error('Error deleting risk:', error);
      setError('Failed to delete risk. Please try again.');
    }
  };

  const handleAddRisk = () => {
    const newRisk: RiskDrawerData = {
      id: Math.max(...risks.map(r => r.id), 0) + 1,
      created_at: new Date().toISOString(),
      created_by: 'Current User',
      title: '',
      description: null,
      severity: 'Low',
      likelihood: 'Low',
      status: 'identified',
      launch: null,
      justification: null,
    };
    setSelectedRiskForDetails(newRisk);
    setIsAddingRisk(true);
    setIsDetailsDrawerOpen(true);
    setError(null);
  };

  const handleAddRiskSave = async (newRisk: RiskDrawerData) => {
    try {
      const { id, ...riskData } = newRisk;
      const res = await fetch('/api/risks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(riskData),
      });
      if (!res.ok) {
        console.error('Failed to add risk:', res);
        throw new Error(res.statusText);
      }
      const { data } = await res.json();
      setRisks([...risks, data]);
      setIsAddingRisk(false);
      setSelectedRiskForDetails(data);
      setError(null);
    } catch (error) {
      console.error('Error adding risk:', error);
      setError('Failed to add risk. Please try again.');
    }
  };

const handleSort = (field: string) => {
  const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
  setSortField(field);
  setSortDirection(newDirection);

  // Define custom order for severity and likelihood
  const orderMap: { [key: string]: number } = {
    Low: 1,
    Medium: 2,
    High: 3,
  };

  const sortedRisks = [...risks].sort((a, b) => {
    let aValue = a[field as keyof Risk] ?? '';
    let bValue = b[field as keyof Risk] ?? '';
    // Handle severity and likelihood sorting
    if (field === 'severity' || field === 'likelihood') {
      aValue = orderMap[String(aValue)] || 0;
      bValue = orderMap[String(bValue)] || 0;
    } else if (field === 'created_at') {
      // Handle date sorting
      aValue = new Date(aValue as string).getTime();
      bValue = new Date(bValue as string).getTime();
    } else if (field === 'launch') {
      // Handle null values for launch
      aValue = aValue === null ? -Infinity : aValue;
      bValue = bValue === null ? -Infinity : bValue;
    }

    if (aValue === bValue) return 0;
    if (newDirection === 'asc') {
      return aValue < bValue ? -1 : 1;
    } else {
      return aValue > bValue ? -1 : 1;
    }
  });

  setRisks(sortedRisks);
};

  return (
    <div className="w-[90vw] relative">
      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}
      <div className="col-span-6">
        <RiskTable
          risks={risks}
          onDetailsClick={(risk) => {
            setSelectedRiskForDetails(risk);
            setIsDetailsDrawerOpen(true);
            setIsAddingRisk(false);
            setError(null);
          }}
          sortField={sortField}
          sortDirection={sortDirection}
          handleSort={handleSort}
        />
      </div>

      {selectedRiskForDetails && (
        <DetailsDrawer
          isOpen={isDetailsDrawerOpen}
          item={selectedRiskForDetails}
          fields={riskFields}
          onClose={() => {
            setIsDetailsDrawerOpen(false);
            setSelectedRiskForDetails(null);
            setIsAddingRisk(false);
            setError(null);
          }}
          onEdit={isAddingRisk ? handleAddRiskSave : handleRiskEdit}
          onDelete={handleRiskDelete}
          title={isAddingRisk ? 'Add New Risk' : 'Risk Details'}
          deleteConfirmMessage="Are you sure you want to delete this risk? This action cannot be undone."
          isAdding={isAddingRisk}
        />
      )}
            {/* Floating Action Button */}
        <div className="fixed bottom-6 right-6">
          <button
            onClick={handleAddRisk}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2 shadow-lg"
          >
            <Plus size={20} />
            <span>New Risk</span>
          </button>
        </div>
    </div>
  );
};

export default Risks;