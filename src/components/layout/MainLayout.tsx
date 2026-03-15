import { ReactNode } from 'react';
import Sidebar from './Sidebar';

interface MainLayoutProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  children: ReactNode;
}

export default function MainLayout({ currentPage, onPageChange, children }: MainLayoutProps) {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar currentPage={currentPage} onPageChange={onPageChange} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
