'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaClock, FaExclamationTriangle, FaListAlt, FaHome} from 'react-icons/fa';

const navItems = [
  { path: '/', icon: <FaHome />, label: 'Home' },
  { path: '/countdown', icon: <FaClock />, label: 'Countdown' },
  { path: '/risks', icon: <FaExclamationTriangle />, label: 'Risks' },
  { path: '/checklists', icon: <FaListAlt />, label: 'Checklists' },
];

// Define the props type to include children
interface NavigationProps {
  children: React.ReactNode;
}

const Navigation: React.FC<NavigationProps> = ({ children }) => {
  const pathname = usePathname();

  return (
    <div className="absolute left-0 align-middle items-center h-full w-full flex">
      <div className="fixed self-center w-14 hover:w-fit transition-all duration-200 z-10">
        <nav className="overflow-hidden bg-primary text-white rounded-r-md shadow-sm">
          <ul className="space-y-2 p-2">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  href={item.path}
                  className={`inline-flex p-2 rounded ${
                    pathname === item.path
                      ? 'bg-secondary text-white'
                      : 'bg-primary text-white'
                  }`}
                >
                  <span className="inline-flex text-2xl shrink-0">{item.icon}</span>
                  <span className="inline-flex ml-4 whitespace-nowrap">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {/* Render the children (main content) */}
      {children}
    </div>
  );
};

export default Navigation;