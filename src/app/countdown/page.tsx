// app/launches/page.tsx
'use client';
import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, X, AlertTriangle, Check, Search, CheckCircle, XCircle } from 'lucide-react';
import { Launch, LaunchDrawerProps, Risk, Checklist } from './components';
import { TimelineChart } from './Timeline';
import { LaunchTable } from './components';

// Launch Drawer Component with Risk/Checklist Association
const LaunchDrawer: React.FC<LaunchDrawerProps> = ({
  isOpen,
  event,
  onClose,
  onSave,
  onDelete
}) => {
  const [formData, setFormData] = useState<Partial<Launch>>({
    title: '',
    date: new Date(),
    description: '',
    location: '',
    risks: [],
    checklists: []
  });
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'risks' | 'checklists'>('details');

  // Available risks and checklists from database
  const [availableRisks, setAvailableRisks] = useState<Risk[]>([]);
  const [availableChecklists, setAvailableChecklists] = useState<Checklist[]>([]);

  // Search states
  const [riskSearch, setRiskSearch] = useState('');
  const [checklistSearch, setChecklistSearch] = useState('');
  const [showRiskDropdown, setShowRiskDropdown] = useState(false);
  const [showChecklistDropdown, setShowChecklistDropdown] = useState(false);

  React.useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        date: event.date,
        description: event.description || '',
        location: event.location || '',
        risks: event.risks || [],
        checklists: event.checklists || []
      });
    } else {
      setFormData({
        title: '',
        date: new Date(),
        description: '',
        location: '',
        risks: [],
        checklists: []
      });
    }
    setConfirmingDelete(false);
    setActiveTab('details');
  }, [event, isOpen]);

  // Fetch available risks and checklists when drawer opens
  useEffect(() => {
    if (isOpen) {
      fetchAvailableData();
    }
  }, [isOpen]);

  const fetchAvailableData = async () => {
    try {
      // Fetch available risks
      const risksRes = await fetch('/api/risks');
      if (risksRes.ok) {
        const { data: risksData } = await risksRes.json();
        setAvailableRisks(risksData || []);
      }

      // Fetch available checklists
      const checklistsRes = await fetch('/api/checklists');
      if (checklistsRes.ok) {
        const { data: checklistsData } = await checklistsRes.json();
        setAvailableChecklists(checklistsData || []);
      }
    } catch (error) {
      console.error('Error fetching available data:', error);
    }
  };

  const handleSave = () => {
    if (!formData.title || !formData.date) return;

    const eventToSave: Launch = {
      id: event?.id || Date.now().toString(),
      title: formData.title,
      date: formData.date,
      description: formData.description,
      location: formData.location,
      risks: formData.risks || [],
      checklists: formData.checklists || []
    };

    onSave(eventToSave);
    onClose();
  };

  const handleDelete = () => {
    if (event && onDelete) {
      onDelete(event.id);
      onClose();
    }
  };

  // Filter risks based on search and exclude already added ones
  const filteredRisks = availableRisks.filter(risk => {
    const matchesSearch = risk.title.toLowerCase().includes(riskSearch.toLowerCase()) ||
      (risk.description || '').toLowerCase().includes(riskSearch.toLowerCase());
    const notAlreadyAdded = !(formData.risks || []).some(r => r.id === risk.id);
    return matchesSearch && notAlreadyAdded;
  });

  // Filter checklists based on search and exclude already added ones
  const filteredChecklists = availableChecklists.filter(checklist => {
    const matchesSearch = checklist.title.toLowerCase().includes(checklistSearch.toLowerCase()) ||
      (checklist.description || '').toLowerCase().includes(checklistSearch.toLowerCase());
    const notAlreadyAdded = !(formData.checklists || []).some(c => c.id === checklist.id);
    return matchesSearch && notAlreadyAdded;
  });

  const addRisk = (risk: Risk) => {
    setFormData(prev => ({
      ...prev,
      risks: [...(prev.risks || []), { ...risk, launch_id: event?.id || 'new' }]
    }));
    setRiskSearch('');
    setShowRiskDropdown(false);
  };

  const removeRisk = (riskId: string) => {
    setFormData(prev => ({
      ...prev,
      risks: (prev.risks || []).filter(r => r.id !== riskId)
    }));
  };

  const addChecklist = (checklist: Checklist) => {
    setFormData(prev => ({
      ...prev,
      checklists: [...(prev.checklists || []), { ...checklist, launch_id: event?.id || 'new' }]
    }));
    setChecklistSearch('');
    setShowChecklistDropdown(false);
  };

  const removeChecklist = (checklistId: string) => {
    setFormData(prev => ({
      ...prev,
      checklists: (prev.checklists || []).filter(c => c.id !== checklistId)
    }));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'low': return 'bg-yellow-100 text-yellow-800';
      case 'medium': return 'bg-orange-100 text-orange-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 z-45 w-full md:w-4/5 bg-white rounded-t-3xl shadow-2xl h-5/6 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-secondary-200 to-primary-200  rounded-t-xl border-b border-gray-200 shrink-0">
        <h2 className="text-xl font-semibold">
          {event ? 'Edit Launch' : 'New Launch'}
        </h2>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
          <X size={20} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 shrink-0">
        <button
          onClick={() => setActiveTab('details')}
          className={`px-4 py-2 font-medium ${activeTab === 'details' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
        >
          Details
        </button>
        <button
          onClick={() => setActiveTab('risks')}
          className={`px-4 py-2 font-medium flex items-center space-x-1 ${activeTab === 'risks' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
        >
          <AlertTriangle size={16} />
          <span>Risks ({(formData.risks || []).length})</span>
        </button>
        <button
          onClick={() => setActiveTab('checklists')}
          className={`px-4 py-2 font-medium flex items-center space-x-1 ${activeTab === 'checklists' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
        >
          <Check size={16} />
          <span>Checklists ({(formData.checklists || []).length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'details' && (
          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Launch title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={formData.date ? formData.date.toISOString().split('T')[0] : ''}
                onChange={(e) => setFormData({ ...formData, date: new Date(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input
                type="text"
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Launch location"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Launch description"
              />
            </div>
          </div>
        )}

        {activeTab === 'risks' && (
          <div className="p-4 space-y-4">
            <div className="relative">
              <input
                type="text"
                value={riskSearch}
                onChange={(e) => setRiskSearch(e.target.value)}
                onFocus={() => setShowRiskDropdown(true)}
                placeholder="Search risks..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              {showRiskDropdown && filteredRisks.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto z-10">
                  {filteredRisks.map((risk) => (
                    <div
                      key={risk.id}
                      onClick={() => addRisk(risk)}
                      className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium">{risk.title}</div>
                      {risk.description && <div className="text-sm text-gray-500">{risk.description}</div>}
                      <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium mt-1 ${getSeverityColor(risk.severity)}`}>
                        {risk.severity}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {(formData.risks || []).map((risk) => (
                <div key={risk.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div className="flex-1">
                    <div className="font-medium">{risk.title}</div>
                    {risk.description && <div className="text-sm text-gray-500">{risk.description}</div>}
                    <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium mt-1 ${getSeverityColor(risk.severity)}`}>
                      {risk.severity}
                    </div>
                  </div>
                  <button
                    onClick={() => removeRisk(risk.id)}
                    className="ml-4 p-2 text-red-500 hover:text-red-700"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
            {filteredRisks.length === 0 && riskSearch && (
              <p className="text-gray-500 text-sm text-center py-4">No risks found</p>
            )}
          </div>
        )}

        {activeTab === 'checklists' && (
          <div className="p-4 space-y-4">
            <div className="relative">
              <input
                type="text"
                value={checklistSearch}
                onChange={(e) => setChecklistSearch(e.target.value)}
                onFocus={() => setShowChecklistDropdown(true)}
                placeholder="Search checklists..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              {showChecklistDropdown && filteredChecklists.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto z-10">
                  {filteredChecklists.map((checklist) => (
                    <div
                      key={checklist.id}
                      onClick={() => addChecklist(checklist)}
                      className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium">{checklist.title}</div>
                      {checklist.description && <div className="text-sm text-gray-500">{checklist.description}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {(formData.checklists || []).map((checklist) => (
                <div key={checklist.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div className="flex-1">
                    <div className="font-medium">{checklist.title}</div>
                    {checklist.description && <div className="text-sm text-gray-500">{checklist.description}</div>}
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-sm text-green-600">{checklist.completed ? '✓ Completed' : '○ Pending'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeChecklist(checklist.id)}
                    className="ml-4 p-2 text-red-500 hover:text-red-700"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
            {filteredChecklists.length === 0 && checklistSearch && (
              <p className="text-gray-500 text-sm text-center py-4">No checklists found</p>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex justify-end p-4 border-t border-gray-200 bg-gray-50 space-x-2">
        {event && (
          <button
            onClick={() => setConfirmingDelete(true)}
            className="px-4 py-2 text-red-600 border border-red-300 rounded-md hover:bg-red-50"
          >
            Delete Launch
          </button>
        )}
        {confirmingDelete && (
          <button
            onClick={handleDelete}
            className="px-4 py-2 text-red-600 border border-red-300 rounded-md hover:bg-red-50 ml-2"
          >
            Confirm Delete
          </button>
        )}
        <button
          onClick={handleSave}
          disabled={!formData.title || !formData.date}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {event ? 'Update Launch' : 'Create Launch'}
        </button>
      </div>
    </div>
  );
};

// Main Component
const LaunchesPage: React.FC = () => {
  const [events, setLaunches] = useState<Launch[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingLaunch, setEditingLaunch] = useState<Launch | null>(null);
  const [sortField, setSortField] = useState<string | null>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    fetchLaunches();
  }, []);

  const fetchLaunches = async () => {
    try {
      const res = await fetch('/api/launches');
      if (!res.ok) {
        throw new Error('Failed to fetch launches');
      }
      const { data } = await res.json();
      const mapped = (data || []).map(dbToLaunch);
      setSortField('date');
      setSortDirection('desc');
      const sorted = sortLaunches(mapped, 'date', 'desc');
      setLaunches(sorted);
    } catch (error) {
      console.error('Error fetching launches:', error);
    }
  };

  const dbToLaunch = (db: any): Launch => ({
    id: db.id.toString(),
    title: db.title,
    date: new Date(db.date),
    description: db.description || '',
    location: db.location || '',
    risks: db.risks || [],
    checklists: db.checklists || []
  });

  const sortLaunches = (launches: Launch[], field: string, direction: 'asc' | 'desc') => {
    return [...launches].sort((a, b) => {
      let aValue: any = '';
      let bValue: any = '';

      switch (field) {
        case 'date':
          aValue = a.date.getTime();
          bValue = b.date.getTime();
          break;
        case 'location':
          aValue = (a.location || '').toLowerCase();
          bValue = (b.location || '').toLowerCase();
          break;
        case 'risks':
          aValue = a.risks.length;
          bValue = b.risks.length;
          break;
        case 'checklists':
          aValue = a.checklists.length;
          bValue = b.checklists.length;
          break;
        default:
          return 0;
      }

      if (aValue === bValue) return 0;
      if (direction === 'asc') {
        return aValue < bValue ? -1 : 1;
      } else {
        return aValue > bValue ? -1 : 1;
      }
    });
  };

  const handleSort = (field: string) => {
    const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortField(field);
    setSortDirection(newDirection);
    const sorted = sortLaunches(events, field, newDirection);
    setLaunches(sorted);
  };

  const handleLaunchSave = async (event: Launch) => {
    const tempId = event.id;
    setLaunches(prev => {
      const existingIndex = prev.findIndex(e => e.id === event.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = event;
        return sortLaunches(updated, sortField || 'date', sortDirection);
      } else {
        return sortLaunches([...prev, event], sortField || 'date', sortDirection);
      }
    });

    try {
      const body = {
        title: event.title,
        date: event.date.toISOString().split('T')[0],
        description: event.description || null,
        location: event.location || null,
        risks: event.risks.map(r => r.id), // Send risk IDs
        checklists: event.checklists.map(c => c.id), // Send checklist IDs only
      };

      let res;
      if (editingLaunch) {
        res = await fetch('/api/launches', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...body, id: event.id }),
        });
      } else {
        res = await fetch('/api/launches', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
      }
      if (!res.ok) throw new Error('Failed to save launch');
      const { data } = await res.json();
      const updatedLaunch = { ...dbToLaunch(data), risks: event.risks, checklists: event.checklists };
      setLaunches(prev => {
        const updated = prev.map(l => (l.id === tempId ? updatedLaunch : l));
        return sortLaunches(updated, sortField || 'date', sortDirection);
      });
    } catch (error) {
      console.error('Error saving launch:', error);
      fetchLaunches();
    }
  };

  const handleLaunchDelete = async (eventId: string) => {
    setLaunches(prev => sortLaunches(prev.filter(e => e.id !== eventId), sortField || 'date', sortDirection));

    try {
      const res = await fetch('/api/launches', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: eventId }),
      });
      if (!res.ok) throw new Error('Failed to delete launch');
    } catch (error) {
      console.error('Error deleting launch:', error);
      fetchLaunches();
    }
  };

  const handleLaunchEdit = (event: Launch) => {
    setEditingLaunch(event);
    setDrawerOpen(true);
  };

  const handleNewLaunch = () => {
    setEditingLaunch(null);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingLaunch(null);
  };

  return (
    <div className="min-h-screen w-[90vw] relative rounded-sm p-6">
      <div className="mx-auto">
        {/* Timeline Chart */}
        <TimelineChart events={events} />

        {/* Launches Table */}
        <LaunchTable
          events={events}
          onLaunchClick={handleLaunchEdit}
          sortField={sortField}
          sortDirection={sortDirection}
          handleSort={handleSort}
        />

        {/* Drawer */}
        <LaunchDrawer
          isOpen={drawerOpen}
          event={editingLaunch}
          onClose={handleCloseDrawer}
          onSave={handleLaunchSave}
          onDelete={handleLaunchDelete}
        />

        {/* Floating Action Button */}
        <div className="fixed bottom-6 right-6">
          <button
            onClick={handleNewLaunch}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2 shadow-lg"
          >
            <Plus size={20} />
            <span>New Launch</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LaunchesPage;