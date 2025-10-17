'use client';
import React, { useState, useMemo, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { Checklist, ChecklistItem, ChecklistTable, defaultChecklists } from './components';
import DetailsDrawer, { FieldConfig, FilterConfig, SortConfig } from '../../components/DetailsDrawer';
import ChecklistDrawer from './ChecklistDrawer';
import { Plus } from 'lucide-react';

interface ChecklistDrawerData {
  id: number;
  title: string;
  description: string;
  createdBy: string;
  createdAt: string;
  completed: string;
  completedAt: string;
  completedBy: string;
  risks: string; // Add risks as comma-separated string for display
}

const checklistFields: FieldConfig[] = [
  { field: 'title', label: 'Title', type: 'text', key: 'title', required: true },
  { field: 'description', label: 'Description', type: 'textarea', key: 'description', required: true },
  { field: 'risks', label: 'Risks', type: 'text', key: 'risks', readonly: true }, // Add risks field
  { field: 'completed', label: 'Completed', type: 'text', key: 'completed', readonly: true },
  { field: 'completedAt', label: 'Completed At', type: 'date', key: 'completedAt', readonly: true },
  { field: 'completedBy', label: 'Completed By', type: 'text', key: 'completedBy', readonly: true },
];

const Checklists: React.FC = () => {
  const { user } = useUser();
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [originalChecklists, setOriginalChecklists] = useState<Checklist[]>([]);
  const [selectedChecklistForDetails, setSelectedChecklistForDetails] = useState<ChecklistDrawerData | null>(null);
  const [isDetailsDrawerOpen, setIsDetailsDrawerOpen] = useState(false);
  const [selectedChecklistIdForItems, setSelectedChecklistIdForItems] = useState<number | null>(null);
  const [isItemsDrawerOpen, setIsItemsDrawerOpen] = useState(false);
  const [isAddingChecklist, setIsAddingChecklist] = useState(false);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>(null);
  

  useEffect(() => {
    fetchChecklists();
  }, []);

  const fetchChecklists = async () => {
    try {
      const res = await fetch('/api/checklists');
      if (!res.ok) {
        throw new Error('Failed to fetch checklists');
      }
      const { data } = await res.json();
      const mapped = (data || []).map(dbToChecklist);
      setOriginalChecklists(mapped);
      setChecklists(mapped);
    } catch (error) {
      console.error('Error fetching checklists:', error);
    }
  };

  const dbToChecklist = (db: any): Checklist => ({
    id: db.id,
    title: db.title,
    description: db.description,
    items: db.checks
      ? db.checks.sort((a: any, b: any) => a.position - b.position).map((check: any) => ({
        id: check.id,
        position: check.position,
        title: check.instruction,
        completed: check.completed,
      }))
      : [],
    createdBy: db.created_by,
    createdAt: new Date(db.created_at),
    completed: db.checks && db.checks.length > 0 && db.checks.every((check: any) => check.completed) || false,
    completedAt: db.completed_at ? new Date(db.completed_at) : undefined,
    completedBy: db.completed_by,
    risks: db.risks || [], // Map risks from API
  });

  const transformChecklistForDrawer = (checklist: Checklist): ChecklistDrawerData => ({
    id: checklist.id,
    title: checklist.title,
    description: checklist.description,
    createdBy: checklist.createdBy,
    createdAt: checklist.createdAt.toISOString().split('T')[0],
    completed: checklist.completed ? 'Yes' : 'No',
    completedAt: checklist.completedAt ? checklist.completedAt.toISOString().split('T')[0] : '',
    completedBy: checklist.completedBy || '',
    risks: checklist.risks?.join(', ') || '', // Join for display
  });

  const transformChecklistFromDrawer = (drawerData: ChecklistDrawerData): Checklist => {
    const originalChecklist = checklists.find(c => c.id === drawerData.id);
    const items = originalChecklist?.items || [];
    return {
      id: drawerData.id,
      title: drawerData.title,
      description: drawerData.description,
      items,
      createdBy: drawerData.createdBy,
      createdAt: new Date(drawerData.createdAt),
      completed: items.length > 0 && items.every(i => i.completed) || false,
      completedAt: drawerData.completedAt ? new Date(drawerData.completedAt) : undefined,
      completedBy: drawerData.completedBy || undefined,
      risks: originalChecklist?.risks || [], // Preserve risks (not editable in drawer)
    };
  };

  const handleChecklistEdit = async (updatedChecklist: ChecklistDrawerData) => {
    const transformedChecklist = transformChecklistFromDrawer(updatedChecklist);
    setChecklists(checklists.map(c => (c.id === transformedChecklist.id ? transformedChecklist : c)));
    setSelectedChecklistForDetails(updatedChecklist);

    // API call
    try {
      await fetch('/api/checklists', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: updatedChecklist.id,
          title: updatedChecklist.title,
          description: updatedChecklist.description,
        }),
      });
    } catch (error) {
      console.error('Error updating checklist:', error);
      fetchChecklists(); // Sync if error
    }
  };

  const handleChecklistDelete = async (checklistToDelete: ChecklistDrawerData) => {
    setChecklists(checklists.filter(c => c.id !== checklistToDelete.id));
    setIsDetailsDrawerOpen(false);
    setSelectedChecklistForDetails(null);

    // API call
    try {
      await fetch('/api/checklists', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: checklistToDelete.id }),
      });
    } catch (error) {
      console.error('Error deleting checklist:', error);
      fetchChecklists();
    }
  };

  const handleAddChecklist = () => {
    const newChecklist: ChecklistDrawerData = {
      id: Math.max(...checklists.map(c => c.id), 0) + 1, // Temp ID
      title: '',
      description: '',
      createdBy: user?.primaryEmailAddress?.emailAddress || 'Unknown',
      createdAt: new Date().toISOString().split('T')[0],
      completed: 'No',
      completedAt: '',
      completedBy: '',
      risks: '',
    };
    setSelectedChecklistForDetails(newChecklist);
    setIsAddingChecklist(true);
    setIsDetailsDrawerOpen(true);
  };

  const handleAddChecklistSave = async (newChecklistData: ChecklistDrawerData) => {
    const tempId = newChecklistData.id;
    setIsAddingChecklist(false);

    // API call
    try {
      const res = await fetch('/api/checklists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newChecklistData.title,
          description: newChecklistData.description,
        }),
      });
      if (!res.ok) throw new Error('Failed to create');
      const { data } = await res.json();
      const newChecklist = dbToChecklist(data);
      setChecklists([...checklists.filter(c => c.id !== tempId), newChecklist]);
      setSelectedChecklistForDetails(transformChecklistForDrawer(newChecklist));
    } catch (error) {
      console.error('Error adding checklist:', error);
      fetchChecklists();
    }
  };

  const updateChecklistCompletionInfo = async (id: number, completedAt?: Date, completedBy?: string) => {
    try {
      await fetch('/api/checklists', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          completed_at: completedAt ? completedAt.toISOString() : null,
          completed_by: completedBy || null,
        }),
      });
    } catch (error) {
      console.error('Error updating checklist completion info:', error);
      fetchChecklists(); // Sync if error
    }
  };

  const handleItemAdd = async (newItem: ChecklistItem) => {
    if (selectedChecklistIdForItems) {
      try {
        const res = await fetch('/api/checks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            checklist: selectedChecklistIdForItems,
            instruction: newItem.title,
          }),
        });
        if (!res.ok) throw new Error('Failed to add item');
        const { data } = await res.json();
        const addedItem = {
          id: data.id,
          position: data.position,
          title: data.instruction,
          completed: data.completed,
        };
        setChecklists(checklists.map(c => c.id === selectedChecklistIdForItems ? { ...c, items: [...c.items, addedItem] } : c));
      } catch (error) {
        console.error('Error adding item:', error);
        fetchChecklists();
      }
    }
  };

  const handleItemEdit = async (updatedItem: ChecklistItem) => {
    if (selectedChecklistIdForItems) {
      setChecklists(checklists.map(c => {
        if (c.id === selectedChecklistIdForItems) {
          return { ...c, items: c.items.map(i => i.id === updatedItem.id ? updatedItem : i) };
        }
        return c;
      }));

      try {
        await fetch('/api/checks', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: updatedItem.id, instruction: updatedItem.title }),
        });
      } catch (error) {
        console.error('Error editing item:', error);
        fetchChecklists();
      }
    }
  };

  const handleItemDelete = async (item: ChecklistItem) => {
    if (selectedChecklistIdForItems) {
      setChecklists(checklists.map(c => {
        if (c.id === selectedChecklistIdForItems) {
          return { ...c, items: c.items.filter(i => i.id !== item.id) };
        }
        return c;
      }));

      try {
        await fetch('/api/checks', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: item.id }),
        });
      } catch (error) {
        console.error('Error deleting item:', error);
        fetchChecklists();
      }
    }
  };

  const handleItemMove = async (item: ChecklistItem, direction: 'up' | 'down') => {
    if (selectedChecklistIdForItems) {
      try {
        const currentChecklist = checklists.find(c => c.id === selectedChecklistIdForItems);
        if (!currentChecklist) return;
        const items = [...currentChecklist.items].sort((a, b) => a.position - b.position);
        const index = items.findIndex(i => i.id === item.id);
        let targetItem: ChecklistItem | undefined;
        if (direction === 'up' && index > 0) {
          targetItem = items[index - 1];
        } else if (direction === 'down' && index < items.length - 1) {
          targetItem = items[index + 1];
        }
        if (targetItem) {
          await Promise.all([
            fetch('/api/checks', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: item.id, position: targetItem.position }),
            }),
            fetch('/api/checks', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: targetItem.id, position: item.position }),
            }),
          ]);
          fetchChecklists(); // Refresh to get updated positions
        }
      } catch (error) {
        console.error('Error moving item:', error);
        fetchChecklists();
      }
    }
  };

  const handleItemComplete = async (updatedItem: ChecklistItem) => {
    if (selectedChecklistIdForItems) {
      let newCompleted: boolean;
      let completedAt: Date | undefined;
      let completedBy: string | undefined;

      setChecklists(prevChecklists => prevChecklists.map(c => {
        if (c.id === selectedChecklistIdForItems) {
          const newItems = c.items.map(i => i.id === updatedItem.id ? updatedItem : i);
          newCompleted = newItems.length > 0 && newItems.every(i => i.completed) || false;
          completedAt = c.completedAt;
          completedBy = c.completedBy;
          if (newCompleted && !c.completed) {
            completedAt = new Date();
            completedBy = user?.id || undefined;
          } else if (!newCompleted && c.completed) {
            completedAt = undefined;
            completedBy = undefined;
          }
          return { ...c, items: newItems, completed: newCompleted, completedAt, completedBy };
        }
        return c;
      }));

      try {
        // Update check item
        await fetch('/api/checks', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: updatedItem.id, completed: updatedItem.completed }),
        });

        // Update checklist completion info if status changed
        await updateChecklistCompletionInfo(selectedChecklistIdForItems, completedAt, completedBy);
      } catch (error) {
        console.error('Error completing item:', error);
        fetchChecklists();
      }
    }
  };

  const handleFilter = (filters: FilterConfig[]) => {
    const filteredChecklists = originalChecklists.filter((checklist) => {
      return filters.every((filter) => {
        const value = filter.field === 'completed'
          ? checklist.completed ? 'Yes' : 'No'
          : (checklist[filter.field as keyof Checklist] as string | number | boolean | Date);

        if (filter.operator === 'equals') return value === filter.value;
        if (filter.operator === 'contains') return typeof value === 'string' && value.toLowerCase().includes(String(filter.value).toLowerCase());
        if (filter.operator === 'greaterThan') return typeof value === 'number' && value > Number(filter.value);
        if (filter.operator === 'lessThan') return typeof value === 'number' && value < Number(filter.value);
        return true;
      });
    });
    setChecklists(filteredChecklists);
  };

const handleSort = (field: string) => {
  const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
  setSortField(field);
  setSortDirection(newDirection);

  const sortedChecklists = [...checklists].sort((a, b) => {
    let aValue = a[field as keyof Checklist] ?? '';
    let bValue = b[field as keyof Checklist] ?? '';
    if (field === 'createdAt' || field === 'completedAt') {
      aValue = aValue instanceof Date ? aValue.getTime() : 0;
      bValue = bValue instanceof Date ? bValue.getTime() : 0;
    } else if (field === 'completed') {
      aValue = aValue ? 1 : 0;
      bValue = bValue ? 1 : 0;
    }

    if (aValue === bValue) return 0;
    if (newDirection === 'asc') {
      return aValue < bValue ? -1 : 1;
    } else {
      return aValue > bValue ? -1 : 1;
    }
  });

  setChecklists(sortedChecklists);
};
  const availableFields: FieldConfig[] = useMemo(() => [
    { field: 'title', label: 'Title', type: 'text', key: 'title' },
    { field: 'description', label: 'Description', type: 'text', key: 'description' },
    { field: 'createdBy', label: 'Created By', type: 'text', key: 'createdBy' },
    { field: 'createdAt', label: 'Created At', type: 'date', key: 'createdAt' },
    { field: 'completed', label: 'Completed', type: 'text', key: 'completed' },
    { field: 'completedAt', label: 'Completed At', type: 'date', key: 'completedAt' },
    { field: 'completedBy', label: 'Completed By', type: 'text', key: 'completedBy' },
  ], []);

  return (
    <div className="w-[90vw] relative">
      <div className="col-span-6">
        <ChecklistTable
          checklists={checklists}
          onChecklistClick={(checklist) => {
            setSelectedChecklistIdForItems(checklist.id);
            setIsItemsDrawerOpen(true);
          }}
          onDetailsClick={(checklist) => {
            setSelectedChecklistForDetails(transformChecklistForDrawer(checklist));
            setIsDetailsDrawerOpen(true);
          }}
          sortField={sortField}
          sortDirection={sortDirection}
          handleSort={handleSort}
        />
      </div>

      {isItemsDrawerOpen && selectedChecklistIdForItems && (
        <ChecklistDrawer
          isOpen={isItemsDrawerOpen}
          checklist={checklists.find(c => c.id === selectedChecklistIdForItems)!}
          onClose={() => setIsItemsDrawerOpen(false)}
          onItemAdd={handleItemAdd}
          onItemEdit={handleItemEdit}
          onItemDelete={handleItemDelete}
          onItemMove={handleItemMove}
          onItemComplete={handleItemComplete}
        />
      )}

      {selectedChecklistForDetails && (
        <DetailsDrawer
          isOpen={isDetailsDrawerOpen}
          item={selectedChecklistForDetails}
          fields={checklistFields}
          onClose={() => {
            setIsDetailsDrawerOpen(false);
            setSelectedChecklistForDetails(null);
            setIsAddingChecklist(false);
          }}
          onEdit={isAddingChecklist ? handleAddChecklistSave : handleChecklistEdit}
          onDelete={handleChecklistDelete}
          title={isAddingChecklist ? 'Add New Checklist' : 'Checklist Details'}
          deleteConfirmMessage="Are you sure you want to delete this checklist? This action cannot be undone."
          isAdding={isAddingChecklist}
        />
      )}
      {/* Floating Action Button */}
        <div className="fixed bottom-6 right-6">
          <button
            onClick={handleAddChecklist}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2 shadow-lg"
          >
            <Plus size={20} />
            <span>New Checklist</span>
          </button>
        </div>
    </div>
  )
}; export default Checklists;