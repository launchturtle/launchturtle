import { FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';

interface SortButtonProps {
  field: string;
  sortField: string | null;
  sortDirection: 'asc' | 'desc' | null;
  handleSort: (field: string) => void;
}

const SortButton: React.FC<SortButtonProps> = ({
  field,
  sortField,
  sortDirection,
  handleSort,
}) => {
  const isActive = sortField === field;
  const Icon = isActive ? (sortDirection === 'asc' ? FaSortUp : FaSortDown) : FaSort;

  return (
    <button
      onClick={() => handleSort(field)}
      className="ml-2 text-gray-500 hover:text-gray-700 focus:outline-none"
      aria-label={`Sort by ${field}`}
    >
      <Icon className="inline" />
    </button>
  );
};

export default SortButton;