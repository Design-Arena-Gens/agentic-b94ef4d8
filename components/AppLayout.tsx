'use client';

import { useState, useEffect } from 'react';
import { FiHome, FiList, FiPieChart, FiUser } from 'react-icons/fi';
import Dashboard from './Dashboard';
import Transactions from './Transactions';
import Budgeting from './Budgeting';
import Profile from './Profile';
import { getCurrentUser } from '@/lib/storage';
import { User } from '@/types';

type Tab = 'dashboard' | 'transactions' | 'budgeting' | 'profile';

export default function AppLayout() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);

    if (currentUser?.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const tabs = [
    { id: 'dashboard' as Tab, icon: FiHome, label: 'Dashboard' },
    { id: 'transactions' as Tab, icon: FiList, label: 'Transactions' },
    { id: 'budgeting' as Tab, icon: FiPieChart, label: 'Budgeting' },
    { id: 'profile' as Tab, icon: FiUser, label: 'Profile' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard user={user} />;
      case 'transactions':
        return <Transactions user={user} />;
      case 'budgeting':
        return <Budgeting user={user} />;
      case 'profile':
        return <Profile user={user} onUserUpdate={setUser} />;
      default:
        return <Dashboard user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
                <span className="text-xl">💰</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Financial Tracker
                </h1>
                {user?.isPremium && (
                  <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">
                    Premium
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 animate-fade-in">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center py-3 px-4 transition-all duration-200 transform active:scale-95 ${
                    isActive
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                  aria-label={tab.label}
                >
                  <Icon
                    className={`text-2xl mb-1 transition-transform ${
                      isActive ? 'scale-110' : ''
                    }`}
                  />
                  <span className={`text-xs font-medium ${isActive ? 'font-semibold' : ''}`}>
                    {tab.label}
                  </span>
                  {isActive && (
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-primary-600 dark:bg-primary-400 rounded-t-full"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
