// app/checklists/ChecklistDrawer.tsx
'use client';
import React, { useState, useEffect } from 'react';
import { X, Edit2, Trash2, ArrowUp, ArrowDown, Plus, CheckCircle, XCircle } from 'lucide-react';
import { Checklist, ChecklistItem } from './components';

interface ChecklistDrawerProps {
  isOpen: boolean;
  checklist: Checklist;
  onClose: () => void;
  onItemAdd: (item: ChecklistItem) => void;
  onItemEdit: (item: ChecklistItem) => void;
  onItemDelete: (item: ChecklistItem) => void;
  onItemMove: (item: ChecklistItem, direction: 'up' | 'down') => void;
  onItemComplete: (item: ChecklistItem) => void;
  title?: string;
}

const ChecklistDrawer: React.FC<ChecklistDrawerProps> = ({
  isOpen,
  checklist,
  onClose,
  onItemAdd,
  onItemEdit,
  onItemDelete,
  onItemMove,
  onItemComplete,
  title = 'Checklist Items',
}) => {
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [confirmingDeleteItemId, setConfirmingDeleteItemId] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [shouldMount, setShouldMount] = useState(false);
  

  // Handle mount/unmount with proper animation timing
  useEffect(() => {
    if (isOpen) {
      setShouldMount(true);
      // Small delay to ensure DOM is ready before starting animation
      const timer = setTimeout(() => setIsVisible(true), 10);
      return () => clearTimeout(timer);
    } else if (shouldMount) {
      // Only start closing animation if component is currently mounted
      setIsVisible(false);
      // Wait for animation to complete before unmounting
      const timer = setTimeout(() => setShouldMount(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldMount]);

  // Handle escape key to close drawer
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  const handleAddItem = () => {
    if (newItemTitle.trim()) {
      const newPosition = Math.max(...checklist.items.map(i => i.position), 0) + 1;
      const newItem: ChecklistItem = {
        id: Math.max(...checklist.items.map(i => i.id), 0) + 1,
        position: newPosition,
        title: newItemTitle.trim(),
        completed: false,
      };
      onItemAdd(newItem);
      setNewItemTitle('');
    }
  };

  const handleEditStart = (itemId: number) => {
    setEditingItemId(itemId);
  };

  const handleEditSave = (item: ChecklistItem, newTitle: string) => {
    if (newTitle.trim()) {
      onItemEdit({ ...item, title: newTitle.trim() });
      setEditingItemId(null);
    }
  };

  const handleDelete = (item: ChecklistItem) => {
    onItemDelete(item);
    setConfirmingDeleteItemId(null);
  };

  const handleMove = (item: ChecklistItem, direction: 'up' | 'down') => {
    onItemMove(item, direction);
  };

  const handleComplete = (item: ChecklistItem) => {
    onItemComplete({ ...item, completed: !item.completed });
  };

  const sortedItems = [...checklist.items].sort((a, b) => a.position - b.position);

  return (
    <div className={`fixed bottom-0 left-1/2 transform -translate-x-1/2 z-50 w-full md:w-[80%] bg-gray-100 rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out h-9/10 flex flex-col ${isVisible ? 'translate-y-0' : 'translate-y-full'}`}>
      {/* Header - Fixed */}
      <div className="flex items-center justify-between bg-gradient-to-r from-primary-200 to-secondary-200 rounded-t-3xl p-4 border-b border-gray-200 shrink-0">
        <h2 className="text-xl font-semibold text-gray-800">{checklist.title} - {title}</h2>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
          <X size={20} />
        </button>
      </div>

      {/* Description - Part of scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6">
          <p className="text-gray-600">{checklist.description}</p>
        </div>

        {/* Items - Scrollable */}
        <div className="p-6 space-y-3">
          {sortedItems.map((item, index) => (
            <div key={item.id} className="flex items-center space-x-3 p-3 bg-white border border-gray-100 rounded-md shadow-sm hover:bg-gray-50 transition-colors">
              <span className="text-gray-500 w-6 font-medium">{index + 1}.</span>
              <input
                type="checkbox"
                checked={item.completed}
                onChange={() => handleComplete(item)}
                className="form-checkbox h-5 w-5 text-blue-600 rounded"
              />
              {editingItemId === item.id ? (
                <input
                  type="text"
                  defaultValue={item.title}
                  onBlur={(e) => handleEditSave(item, e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleEditSave(item, e.currentTarget.value)}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded-md"
                  autoFocus
                />
              ) : (
                <span className={`flex-1 ${item.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>{item.title}</span>
              )}
              <button onClick={() => handleEditStart(item.id)} className="p-1 hover:bg-gray-100 rounded text-gray-600 hover:text-gray-800">
                <Edit2 size={16} />
              </button>
              {confirmingDeleteItemId === item.id ? (
                <div className="flex space-x-1">
                  <button onClick={() => handleDelete(item)} className="p-1 hover:bg-gray-100 rounded text-green-600 hover:text-green-800">
                    <CheckCircle size={16} />
                  </button>
                  <button onClick={() => setConfirmingDeleteItemId(null)} className="p-1 hover:bg-gray-100 rounded text-red-600 hover:text-red-800">
                    <XCircle size={16} />
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirmingDeleteItemId(item.id)} className="p-1 hover:bg-gray-100 rounded text-gray-600 hover:text-gray-800">
                  <Trash2 size={16} />
                </button>
              )}
              <button onClick={() => handleMove(item, 'up')} disabled={item.position === sortedItems[0].position} className="p-1 hover:bg-gray-100 rounded text-gray-600 hover:text-gray-800 disabled:opacity-50">
                <ArrowUp size={16} />
              </button>
              <button onClick={() => handleMove(item, 'down')} disabled={item.position === sortedItems[sortedItems.length - 1].position} className="p-1 hover:bg-gray-100 rounded text-gray-600 hover:text-gray-800 disabled:opacity-50">
                <ArrowDown size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Footer - Fixed */}
      <div className="p-4 border-t border-gray-200 shrink-0 bg-white">
        <div className="flex space-x-2">
          <input
            type="text"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            placeholder="New item title"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
          <button onClick={handleAddItem} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-1">
            <Plus size={16} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChecklistDrawer;