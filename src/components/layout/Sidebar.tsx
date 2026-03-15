import { LayoutDashboard, Trello, Timer, Brain, RotateCcw, Map, BarChart3, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'kanban', label: 'Quadro de Estudos', icon: Trello },
  { id: 'study', label: 'Sessão de Estudo', icon: Timer },
  { id: 'challenges', label: 'Desafios', icon: Brain },
  { id: 'reviews', label: 'Revisões', icon: RotateCcw },
  { id: 'mindmaps', label: 'Mapas Mentais', icon: Map },
  { id: 'stats', label: 'Estatísticas', icon: BarChart3 },
];

export default function Sidebar({ currentPage, onPageChange }: SidebarProps) {
  const { signOut } = useAuth();

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-blue-600">APP Mentor</h1>
        <p className="text-sm text-gray-600 mt-1">Sistema de Estudos</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
}
