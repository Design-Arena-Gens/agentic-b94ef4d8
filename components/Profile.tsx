'use client';

import { useState, useEffect } from 'react';
import { User } from '@/types';
import { saveUser, setCurrentUser } from '@/lib/storage';
import { logoutUser } from '@/lib/auth';
import { FiMoon, FiSun, FiBell, FiLogOut, FiCreditCard, FiDollarSign } from 'react-icons/fi';

interface ProfileProps {
  user: User | null;
  onUserUpdate: (user: User) => void;
}

export default function Profile({ user, onUserUpdate }: ProfileProps) {
  const [darkMode, setDarkMode] = useState(user?.darkMode || false);
  const [notifications, setNotifications] = useState(user?.notifications ?? true);
  const [currency, setCurrency] = useState(user?.currency || 'USD');

  useEffect(() => {
    if (user) {
      setDarkMode(user.darkMode);
      setNotifications(user.notifications);
      setCurrency(user.currency);
    }
  }, [user]);

  const handleDarkModeToggle = () => {
    if (!user) return;

    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);

    const updatedUser = { ...user, darkMode: newDarkMode };
    saveUser(updatedUser);
    onUserUpdate(updatedUser);

    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleNotificationsToggle = () => {
    if (!user) return;

    const newNotifications = !notifications;
    setNotifications(newNotifications);

    const updatedUser = { ...user, notifications: newNotifications };
    saveUser(updatedUser);
    onUserUpdate(updatedUser);
  };

  const handleCurrencyChange = (newCurrency: string) => {
    if (!user) return;

    setCurrency(newCurrency);

    const updatedUser = { ...user, currency: newCurrency };
    saveUser(updatedUser);
    onUserUpdate(updatedUser);
  };

  const handleUpgradeToPremium = () => {
    if (!user) return;

    const premiumExpiry = new Date();
    premiumExpiry.setMonth(premiumExpiry.getMonth() + 1);

    const updatedUser = {
      ...user,
      isPremium: true,
      premiumExpiry,
    };

    saveUser(updatedUser);
    onUserUpdate(updatedUser);

    alert('🎉 Successfully upgraded to Premium! Enjoy all features.');
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to log out?')) {
      logoutUser();
      window.location.reload();
    }
  };

  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR'];

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-500 rounded-full mb-4">
          <span className="text-4xl">👤</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
          {user.email}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Member since {new Date(user.createdAt).toLocaleDateString()}
        </p>
      </div>

      {/* Subscription Status */}
      <div className={`rounded-2xl p-6 shadow-lg ${
        user.isPremium
          ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
          : 'bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 text-gray-900 dark:text-white'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold mb-1">
              {user.isPremium ? 'Premium Member' : 'Free Plan'}
            </h2>
            <p className="text-sm opacity-90">
              {user.isPremium
                ? `Active until ${user.premiumExpiry ? new Date(user.premiumExpiry).toLocaleDateString() : 'N/A'}`
                : 'Upgrade to unlock all features'}
            </p>
          </div>
          <FiCreditCard className="text-4xl" />
        </div>

        {!user.isPremium && (
          <button
            onClick={handleUpgradeToPremium}
            className="w-full bg-white text-gray-900 py-3 px-4 rounded-xl font-semibold hover:bg-opacity-90 transition-all transform active:scale-95"
          >
            Upgrade to Premium - $9.99/month
          </button>
        )}
      </div>

      {/* Premium Features */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Premium Features
        </h2>
        <div className="space-y-3">
          {[
            { feature: 'Automated bank imports', status: user.isPremium },
            { feature: 'Unlimited budgets', status: user.isPremium },
            { feature: 'Custom categories', status: user.isPremium },
            { feature: 'PDF export reports', status: user.isPremium },
            { feature: 'Weekly analytics emails', status: user.isPremium },
            { feature: 'Priority support', status: user.isPremium },
          ].map((item, index) => (
            <div key={index} className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {item.feature}
              </span>
              <span className={`text-sm font-semibold ${
                item.status ? 'text-success-500' : 'text-gray-400'
              }`}>
                {item.status ? '✓ Active' : '✗ Locked'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Settings
        </h2>

        <div className="space-y-4">
          {/* Dark Mode */}
          <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              {darkMode ? <FiMoon className="text-xl" /> : <FiSun className="text-xl" />}
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Toggle dark theme
                </p>
              </div>
            </div>
            <button
              onClick={handleDarkModeToggle}
              className={`relative w-14 h-8 rounded-full transition-colors ${
                darkMode ? 'bg-primary-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                  darkMode ? 'transform translate-x-6' : ''
                }`}
              ></div>
            </button>
          </div>

          {/* Notifications */}
          <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <FiBell className="text-xl" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Notifications</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {user.isPremium ? 'Email alerts & updates' : 'Upgrade for email alerts'}
                </p>
              </div>
            </div>
            <button
              onClick={handleNotificationsToggle}
              disabled={!user.isPremium}
              className={`relative w-14 h-8 rounded-full transition-colors ${
                notifications && user.isPremium ? 'bg-primary-500' : 'bg-gray-300'
              } ${!user.isPremium ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div
                className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                  notifications && user.isPremium ? 'transform translate-x-6' : ''
                }`}
              ></div>
            </button>
          </div>

          {/* Currency */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center space-x-3">
              <FiDollarSign className="text-xl" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Currency</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Display currency
                </p>
              </div>
            </div>
            <select
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              {currencies.map((curr) => (
                <option key={curr} value={curr}>
                  {curr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Reports (Premium) */}
      {user.isPremium && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Reports & Analytics
          </h2>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-all">
              <span className="font-medium text-gray-900 dark:text-white">
                Export Monthly Report (PDF)
              </span>
              <span className="text-primary-500">→</span>
            </button>
            <button className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-all">
              <span className="font-medium text-gray-900 dark:text-white">
                Configure Email Reports
              </span>
              <span className="text-primary-500">→</span>
            </button>
          </div>
        </div>
      )}

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center space-x-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 py-4 rounded-2xl font-semibold hover:bg-red-100 dark:hover:bg-red-900/30 transition-all"
      >
        <FiLogOut className="text-xl" />
        <span>Log Out</span>
      </button>

      {/* App Info */}
      <div className="text-center text-sm text-gray-500 dark:text-gray-400 pt-4">
        <p>Financial Tracker v1.0.0</p>
        <p className="mt-1">© 2025 All rights reserved</p>
      </div>
    </div>
  );
}
