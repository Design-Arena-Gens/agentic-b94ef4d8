'use client';

import { useState, useEffect } from 'react';
import { User, Budget, DEFAULT_CATEGORIES } from '@/types';
import { getUserBudgets, saveBudget, deleteBudget, getUserTransactions } from '@/lib/storage';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { FiPlus, FiTrash2, FiX, FiLock } from 'react-icons/fi';

interface BudgetingProps {
  user: User | null;
}

export default function Budgeting({ user }: BudgetingProps) {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState('');
  const currentMonth = format(new Date(), 'yyyy-MM');

  useEffect(() => {
    loadBudgets();
  }, [user]);

  const loadBudgets = () => {
    if (user) {
      const userBudgets = getUserBudgets(user.id, currentMonth);

      // Calculate spent amount for each budget
      const transactions = getUserTransactions(user.id);
      const monthStart = startOfMonth(new Date());
      const monthEnd = endOfMonth(new Date());

      const updatedBudgets = userBudgets.map(budget => {
        const spent = transactions
          .filter(t =>
            t.type === 'expense' &&
            t.category === budget.category &&
            new Date(t.date) >= monthStart &&
            new Date(t.date) <= monthEnd
          )
          .reduce((sum, t) => sum + t.amount, 0);

        return { ...budget, spent };
      });

      setBudgets(updatedBudgets);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const budget: Budget = {
      id: Date.now().toString(),
      userId: user.id,
      category,
      limit: parseFloat(limit),
      month: currentMonth,
      spent: 0,
      createdAt: new Date(),
    };

    saveBudget(budget);
    loadBudgets();
    resetForm();
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this budget?')) {
      deleteBudget(id);
      loadBudgets();
    }
  };

  const resetForm = () => {
    setCategory('');
    setLimit('');
  };

  const getProgressColor = (spent: number, limit: number) => {
    const percentage = (spent / limit) * 100;
    if (percentage >= 100) return 'bg-danger-500';
    if (percentage >= 80) return 'bg-orange-500';
    return 'bg-success-500';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: user?.currency || 'USD',
    }).format(amount);
  };

  const expenseCategories = DEFAULT_CATEGORIES.filter(c => c.type === 'expense');
  const availableCategories = expenseCategories.filter(
    cat => !budgets.some(b => b.category === cat.name)
  );

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);

  const isPremiumFeature = !user?.isPremium && budgets.length >= 3;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Budgeting</h1>
        <button
          onClick={() => {
            if (isPremiumFeature) {
              alert('Upgrade to Premium to add unlimited budgets!');
            } else {
              setShowModal(true);
            }
          }}
          className="flex items-center space-x-2 bg-primary-500 hover:bg-primary-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 transform active:scale-95 shadow-lg"
        >
          {isPremiumFeature && <FiLock />}
          <FiPlus className="text-xl" />
          <span>Add Budget</span>
        </button>
      </div>

      {/* Month Display */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Current Month</p>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          {format(new Date(), 'MMMM yyyy')}
        </h2>
      </div>

      {/* Overall Progress */}
      {budgets.length > 0 && (
        <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm opacity-90 mb-1">Total Budget</p>
              <p className="text-3xl font-bold">{formatCurrency(totalBudget)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90 mb-1">Total Spent</p>
              <p className="text-3xl font-bold">{formatCurrency(totalSpent)}</p>
            </div>
          </div>
          <div className="w-full bg-white bg-opacity-20 rounded-full h-3">
            <div
              className="bg-white rounded-full h-3 transition-all duration-500"
              style={{ width: `${Math.min((totalSpent / totalBudget) * 100, 100)}%` }}
            ></div>
          </div>
          <p className="text-sm text-center mt-2 opacity-90">
            {formatCurrency(totalBudget - totalSpent)} remaining
          </p>
        </div>
      )}

      {/* Premium Feature Notice */}
      {!user?.isPremium && (
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 text-3xl">🎁</div>
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-1">Upgrade to Premium</h3>
              <p className="text-sm opacity-90 mb-3">
                Free: 3 budgets | Premium: Unlimited budgets + custom categories
              </p>
              <button className="bg-white text-purple-600 px-4 py-2 rounded-xl font-semibold text-sm hover:bg-opacity-90 transition-all">
                Upgrade Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Budget List */}
      <div className="space-y-4">
        {budgets.map((budget) => {
          const categoryInfo = DEFAULT_CATEGORIES.find(c => c.name === budget.category);
          const percentage = Math.min((budget.spent / budget.limit) * 100, 100);
          const remaining = budget.limit - budget.spent;

          return (
            <div
              key={budget.id}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ backgroundColor: categoryInfo?.color + '20' }}
                  >
                    {categoryInfo?.icon || '📦'}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {budget.category}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatCurrency(budget.spent)} of {formatCurrency(budget.limit)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(budget.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  aria-label="Delete budget"
                >
                  <FiTrash2 className="text-xl" />
                </button>
              </div>

              <div className="relative">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
                  <div
                    className={`h-4 rounded-full transition-all duration-500 ${getProgressColor(budget.spent, budget.limit)}`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between mt-2 text-sm">
                  <span className={`font-semibold ${
                    remaining < 0 ? 'text-danger-500' : 'text-gray-600 dark:text-gray-400'
                  }`}>
                    {remaining >= 0 ? `${formatCurrency(remaining)} left` : `${formatCurrency(Math.abs(remaining))} over budget`}
                  </span>
                  <span className="font-semibold text-gray-600 dark:text-gray-400">
                    {percentage.toFixed(0)}%
                  </span>
                </div>
              </div>

              {percentage >= 80 && (
                <div className={`mt-3 p-3 rounded-xl text-sm ${
                  percentage >= 100
                    ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                    : 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400'
                }`}>
                  {percentage >= 100
                    ? '⚠️ Budget exceeded! Consider reviewing your spending.'
                    : '⚡ Warning: You\'re approaching your budget limit.'}
                </div>
              )}
            </div>
          );
        })}

        {budgets.length === 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center shadow-sm">
            <div className="text-6xl mb-4">🎯</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              No budgets set
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Create budgets to track your spending and reach your financial goals
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center space-x-2 bg-primary-500 hover:bg-primary-600 text-white px-6 py-3 rounded-xl font-semibold transition-all"
            >
              <FiPlus />
              <span>Create Your First Budget</span>
            </button>
          </div>
        )}
      </div>

      {/* Add Budget Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 max-w-md w-full animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Add Budget
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
              >
                <FiX className="text-2xl" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">Select category</option>
                  {availableCategories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
                {availableCategories.length === 0 && (
                  <p className="text-sm text-gray-500 mt-2">
                    All categories already have budgets
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Monthly Limit
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="0.00"
                />
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl">
                <p className="text-sm text-blue-600 dark:text-blue-400">
                  💡 Tip: Set realistic budgets based on your average spending in each category.
                </p>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={availableCategories.length === 0}
                  className="flex-1 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-semibold transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
