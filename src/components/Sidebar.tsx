import React from 'react';
import {
  Sparkles,
  LayoutDashboard,
  Palette,
  Video,
  Users,
  ShoppingCart,
  QrCode,
  Moon,
  Sun,
  Trash2,
  LogOut,
} from 'lucide-react';
import type { CoupleDetails } from '../types';
import { getSupabaseClient } from '../utils/supabaseClient';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: any) => void;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
  couple: CoupleDetails;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onViewChange,
  theme,
  onThemeToggle,
  couple,
}) => {
  const getAvatarLetter = () => {
    return couple.partner1 ? couple.partner1.charAt(0) : 'S';
  };

  const getPartnerNamesShort = () => {
    const p1 = couple.partner1 ? couple.partner1.split(' ')[0] : 'Sarah';
    const p2 = couple.partner2 ? couple.partner2.split(' ')[0] : 'James';
    return `${p1} & ${p2}`;
  };

  const formatDateStringShort = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const navItems = [
    { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { view: 'invitation', label: 'Invitation Canvas', icon: Palette },
    { view: 'media', label: 'Media Studio', icon: Video },
    { view: 'guests', label: 'Guest Hub', icon: Users },
    { view: 'checkout', label: 'Order & Print', icon: ShoppingCart },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Sparkles className="brand-icon" />
        <span>Everlasting</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.view}
              href={`#${item.view}`}
              className={`nav-item ${currentView === item.view ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onViewChange(item.view);
              }}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </a>
          );
        })}
        <a
          href="#portal"
          className={`nav-item guest-portal-link ${currentView === 'portal' ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            onViewChange('portal');
          }}
        >
          <QrCode size={18} />
          <span>Live Guest Portal</span>
        </a>
      </nav>
      <div className="sidebar-footer">
        <div style={{ display: 'flex', gap: '8px', width: '100%', marginBottom: '12px' }}>
          <button
            id="theme-toggle"
            className="btn btn-icon-only"
            style={{ flexGrow: 1 }}
            onClick={onThemeToggle}
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            className="btn btn-icon-only"
            style={{ flexGrow: 1, backgroundColor: 'rgba(178, 104, 104, 0.1)', color: '#b26868', border: '1px solid rgba(178, 104, 104, 0.2)' }}
            onClick={() => {
              if (confirm('Are you sure you want to reset all wedding data and clear the storage cache?')) {
                localStorage.clear();
                window.location.reload();
              }
            }}
            title="Reset All App Data"
          >
            <Trash2 size={18} />
          </button>
        </div>
        <div className="profile-info">
          <div className="avatar">{getAvatarLetter()}</div>
          <div className="profile-details" style={{ flexGrow: 1 }}>
            <span className="profile-name">{getPartnerNamesShort()}</span>
            <span className="profile-role">{formatDateStringShort(couple.date)}</span>
          </div>
          <button 
            className="btn btn-icon-only" 
            style={{ padding: '6px', backgroundColor: 'transparent', color: 'var(--text-muted)', border: 'none' }}
            title="Sign Out"
            onClick={async () => {
              const supabase = getSupabaseClient();
              if (supabase) {
                localStorage.removeItem('projectStatus');
                await supabase.auth.signOut();
              }
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};
