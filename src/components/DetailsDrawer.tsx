import React, { useState, useEffect, useRef } from 'react';
import { X, Edit2, Trash2, Save, CircleX, CheckCircle, XCircle } from 'lucide-react';



// Extracted styles for repeated elements
const styles = {
  input: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
  button: {
    primary: "flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors",
    secondary: "flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors",
    danger: "flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors",
    ghost: "p-2 hover:bg-gray-100 rounded-full transition-colors"
  },
  field: {
    label: "block text-sm font-medium text-gray-700",
    display: "px-3 py-2 bg-gray-50 rounded-md min-h-[42px] flex items-center"
  }
};

export interface FieldConfig {
  key: string
  field: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'select' | 'textarea' | 'date';
  required?: boolean;
  options?: string[];
  readonly?: boolean;
}

export interface FilterConfig {
  field: string;
  value: string | number | boolean;
  operator: 'equals' | 'contains' | 'greaterThan' | 'lessThan';
}

export interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
}

interface DetailsDrawerProps<T> {
  isOpen: boolean;
  item: T | null;
  fields: FieldConfig[];
  onClose: () => void;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  title?: string;
  deleteConfirmMessage?: string;
  isAdding?: boolean;
}

// Main details drawer component
function DetailsDrawer<T extends Record<string, any>>({
  isOpen,
  item,
  fields,
  onClose,
  onEdit,
  onDelete,
  title = 'Details',
  deleteConfirmMessage = 'Are you sure you want to delete this item?',
  isAdding = false,
}: DetailsDrawerProps<T>) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedItem, setEditedItem] = useState<T | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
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

  // Set editing state and initialize edited item when drawer opens
  useEffect(() => {
    if (isOpen) {
      setIsEditing(isAdding); // Set to edit mode if adding a new risk
      setEditedItem(item ? { ...item } : null);
      setShowDeleteConfirm(false);
    } else {
      setIsEditing(false);
      setEditedItem(null);
      setShowDeleteConfirm(false);
    }
  }, [isOpen, isAdding, item]);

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

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editedItem) {
      onEdit(editedItem);
      if (!isAdding) {
        setIsEditing(false); // Exit edit mode only for updates, not adds
      }
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedItem(null);
    if (isAdding) {
      onClose(); // Close drawer if canceling an add operation
    }
  };

  const handleDelete = () => {
    if (item) {
      onDelete(item);
      setShowDeleteConfirm(false);
      onClose();
    }
  };

  const handleFieldChange = (key: string, value: any) => {
    if (editedItem) {
      setEditedItem({ ...editedItem, [key]: value });
    }
  };

  const renderField = (field: FieldConfig) => {
    const value = isEditing ? editedItem?.[field.key] : item?.[field.key];
    const isReadonly = field.readonly || false;

    if (isEditing && !isReadonly) {
      switch (field.type) {
        case 'textarea':
          return (
            <textarea
              value={value || ''}
              onChange={(e) => handleFieldChange(field.key, e.target.value)}
              className={styles.input}
              rows={3}
              required={field.required}
            />
          );
        case 'select':
          return (
            <select
              value={value || ''}
              onChange={(e) => handleFieldChange(field.key, e.target.value)}
              className={styles.input}
              required={field.required}
            >
              <option value="">Select...</option>
              {field.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          );
        default:
          return (
            <input
              type={field.type}
              value={value || ''}
              onChange={(e) => handleFieldChange(field.key, e.target.value)}
              className={styles.input}
              required={field.required}
            />
          );
      }
    }

    // Display mode
    return (
      <div className={styles.field.display}>
        {field.type === 'textarea' ? (
          <div className="whitespace-pre-wrap">{value || 'N/A'}</div>
        ) : (
          <span>{value || 'N/A'}</span>
        )}
      </div>
    );
  };

  // Don't render anything if not mounted
  if (!shouldMount) return null;

  return (
    <>
      {/* Backdrop */}
      {/* <div 
        className={`fixed inset-0 bg-black z-40 transition-opacity duration-300 ${
          isVisible ? 'opacity-10' : 'opacity-0'
        }`}
        onClick={onClose}
      /> */}
      
      {/* Drawer */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 mx-auto w-full md:w-4/5 max-w-6xl bg-white rounded-t-xl shadow-2xl h-5/6 flex flex-col transition-transform duration-300 ease-out ${
          isVisible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-secondary-200 to-primary-200 rounded-t-xl p-4 border-b border-gray-200 shrink-0">
          <h2 className="text-xl font-semibold text-gray-600">{title}</h2>
          <button
            onClick={onClose}
            className={styles.button.ghost}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          {item ? (
            <div className="space-y-4">
              {fields.map((field) => (
                <div key={field.key} className="space-y-2">
                  <label className={styles.field.label}>
                    {field.label}
                    {field.required && isEditing && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  {renderField(field)}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-grayเนื้อ
              text-gray-500">
                No item selected
              </div>
          )}
        </div>

        {/* Footer - Always visible */}
        {item && (
          <div className="flex items-center justify-between p-4 border-t border-gray-200 bg-gray-50 shrink-0">
            {isEditing ? (
              <div className="flex space-x-3">
                <button
                  onClick={handleSave}
                  className={styles.button.primary}
                >
                  <Save size={16} />
                  <span>Save</span>
                </button>
                <button
                  onClick={handleCancel}
                  className={styles.button.secondary}
                >
                  <CircleX size={16} />
                  <span>Cancel</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleEdit}
                className={styles.button.primary}
              >
                <Edit2 size={16} />
                <span>Edit</span>
              </button>
            )}

            {!isEditing && (
              showDeleteConfirm ? (
                <div className="flex space-x-1">
                  <button onClick={handleDelete} className="p-1 hover:bg-gray-200 rounded text-green-600">
                    <CheckCircle size={16} />
                  </button>
                  <button onClick={() => setShowDeleteConfirm(false)} className="p-1 hover:bg-gray-200 rounded text-red-600">
                    <XCircle size={16} />
                  </button>
                </div>
              ) : (
                <button onClick={() => setShowDeleteConfirm(true)} className={styles.button.danger}>
                  <Trash2 size={16} />
                  <span>Delete</span>
                </button>
              )
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default DetailsDrawer;