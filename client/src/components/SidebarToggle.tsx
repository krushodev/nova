import { PanelRightClose, PanelRightOpen } from 'lucide-react';

interface SidebarToggleProps {
  isSidebarOpen: boolean;
  onToggle: () => void;
}

export const SidebarToggle = ({ isSidebarOpen, onToggle }: SidebarToggleProps) => {
  return (
    <button onClick={onToggle} className="p-2.5 hover:bg-muted/50 rounded-xl text-muted-foreground hover:text-foreground transition-all duration-200" title="Toggle Sidebar (Ctrl + B)">
      {isSidebarOpen ? <PanelRightClose className="w-5 h-5" /> : <PanelRightOpen className="w-5 h-5" />}
    </button>
  );
};
