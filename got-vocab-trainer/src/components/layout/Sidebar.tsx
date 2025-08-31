import React from 'react';
import { cn } from '@/lib/utils';

// Icon components for navigation
const StudyIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const BuildIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const CoverageIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

const ManageIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const AboutIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

export type TabType = 'study' | 'build' | 'coverage' | 'manage' | 'about';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  className?: string;
}

interface NavigationItem {
  id: TabType;
  label: string;
  icon: React.ComponentType;
  description: string;
}

const navigationItems: NavigationItem[] = [
  {
    id: 'study',
    label: 'STUDY',
    icon: StudyIcon,
    description: 'Learn vocabulary with flashcards'
  },
  {
    id: 'build',
    label: 'BUILD',
    icon: BuildIcon,
    description: 'Create decks from subtitles'
  },
  {
    id: 'coverage',
    label: 'COVERAGE',
    icon: CoverageIcon,
    description: 'Analyze text comprehension'
  },
  {
    id: 'manage',
    label: 'MANAGE',
    icon: ManageIcon,
    description: 'Settings and deck management'
  },
  {
    id: 'about',
    label: 'ABOUT',
    icon: AboutIcon,
    description: 'Guide and information'
  }
];

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, className }) => {
  return (
    <div className={cn(
      'fixed left-0 top-0 h-full w-64 bg-got-surface border-r border-got-border flex flex-col z-50',
      className
    )}>
      {/* Header */}
      <div className="p-6 border-b border-got-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-got-gold to-got-warning rounded-lg flex items-center justify-center glow-gold">
            <span className="text-got-bg font-cinzel font-bold text-lg">⚔️</span>
          </div>
          <div>
            <h1 className="text-xl font-cinzel font-bold text-got-gold text-shadow">
              GOT Vocab
            </h1>
            <p className="text-xs text-got-text-secondary">
              Trainer
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6">
        <div className="space-y-2 px-3">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  'w-full flex items-center space-x-4 px-4 py-3 rounded-lg transition-all duration-200 group',
                  'hover:bg-got-bg hover:scale-[1.02] hover:shadow-lg',
                  isActive
                    ? 'bg-got-gold text-got-bg shadow-lg glow-gold'
                    : 'text-got-text hover:text-got-gold'
                )}
                title={item.description}
              >
                <div className={cn(
                  'flex-shrink-0 transition-transform duration-200',
                  'group-hover:scale-110',
                  isActive ? 'text-got-bg' : 'text-got-text-secondary group-hover:text-got-gold'
                )}>
                  <Icon />
                </div>
                
                <div className="flex-1 text-left">
                  <div className={cn(
                    'font-cinzel font-semibold text-sm tracking-wider',
                    isActive ? 'text-got-bg' : 'text-got-text group-hover:text-got-gold'
                  )}>
                    {item.label}
                  </div>
                  <div className={cn(
                    'text-xs mt-0.5 transition-colors duration-200',
                    isActive 
                      ? 'text-got-bg/80' 
                      : 'text-got-text-secondary group-hover:text-got-gold/70'
                  )}>
                    {item.description}
                  </div>
                </div>

                {/* Active indicator */}
                {isActive && (
                  <div className="flex-shrink-0">
                    <div className="w-2 h-2 bg-got-bg rounded-full animate-pulse" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-got-border">
        <div className="text-center">
          <p className="text-xs text-got-text-secondary font-cinzel">
            "Valar Morghulis"
          </p>
          <p className="text-xs text-got-text-secondary mt-1">
            All men must learn
          </p>
        </div>
        
        <div className="mt-4 flex justify-center space-x-2">
          <div className="w-2 h-2 bg-got-gold rounded-full animate-pulse" />
          <div className="w-2 h-2 bg-got-warning rounded-full animate-pulse delay-75" />
          <div className="w-2 h-2 bg-got-success rounded-full animate-pulse delay-150" />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;