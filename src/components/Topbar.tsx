import React from 'react';
import { Eye } from 'lucide-react';

interface TopbarProps {
  currentView: string;
  projectStatus: 'draft' | 'ordered';
  onPreviewClick: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  currentView,
  projectStatus,
  onPreviewClick,
}) => {
  const getPageTitle = () => {
    switch (currentView) {
      case 'dashboard':
        return 'Project Dashboard';
      case 'invitation':
        return 'Invitation Design Canvas';
      case 'media':
        return 'Media Studio & Video Creator';
      case 'guests':
        return 'Guest Hub & RSVP Registry';
      case 'checkout':
        return 'Review Order & Place Print';
      case 'portal':
        return 'Live Guest Experience Simulator';
      default:
        return 'Project Dashboard';
    }
  };

  const isOrdered = projectStatus === 'ordered';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h1 id="page-title">{getPageTitle()}</h1>
      </div>
      <div className="topbar-right">
        <div className="project-badge">
          <span className={`badge-dot ${isOrdered ? 'dot-green' : 'dot-yellow'}`}></span>
          <span className="badge-text" id="project-status-text">
            {isOrdered ? 'Order Placed (Shipped to Printer)' : 'Drafting Invitation'}
          </span>
        </div>
        <button id="quick-preview-btn" className="btn btn-secondary" onClick={onPreviewClick}>
          <Eye size={16} />
          <span>Preview Card</span>
        </button>
      </div>
    </header>
  );
};
