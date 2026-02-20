'use client';

import { useState } from 'react';
import { Check, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import type { ShoppingItemData, StoreSection } from '@/types';

interface ShoppingListProps {
  items: ShoppingItemData[];
  onToggleItem: (itemId: string, checked: boolean) => void;
  onDeleteItem?: (itemId: string) => void;
  onAddItem?: (item: Partial<ShoppingItemData>) => void;
}

const sectionConfig: Record<StoreSection, { label: string; emoji: string }> = {
  produce: { label: 'Produce', emoji: '🥬' },
  dairy: { label: 'Dairy', emoji: '🥛' },
  protein: { label: 'Protein', emoji: '🥩' },
  pantry: { label: 'Pantry', emoji: '🥫' },
  frozen: { label: 'Frozen', emoji: '🧊' },
  bakery: { label: 'Bakery', emoji: '🍞' },
  beverages: { label: 'Beverages', emoji: '🥤' },
  other: { label: 'Other', emoji: '📦' },
};

const sectionOrder: StoreSection[] = [
  'produce',
  'dairy',
  'protein',
  'bakery',
  'pantry',
  'frozen',
  'beverages',
  'other',
];

export default function ShoppingList({
  items,
  onToggleItem,
  onDeleteItem,
  onAddItem,
}: ShoppingListProps) {
  const [newItemName, setNewItemName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Group items by category
  const groupedItems = items.reduce((acc, item) => {
    const category = (item.category as StoreSection) || 'other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {} as Record<StoreSection, ShoppingItemData[]>);

  const checkedCount = items.filter((i) => i.checked).length;
  const totalCount = items.length;

  const handleAddItem = () => {
    if (newItemName.trim() && onAddItem) {
      onAddItem({
        name: newItemName.trim(),
        quantity: 1,
        unit: 'piece',
        category: 'other',
        checked: false,
      });
      setNewItemName('');
      setShowAddForm(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Shopping List</h2>
              <p className="text-sm text-gray-500">
                {checkedCount} of {totalCount} items
              </p>
            </div>
          </div>
          {onAddItem && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Add Item
            </button>
          )}
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all"
              style={{ width: `${totalCount ? (checkedCount / totalCount) * 100 : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Add item form */}
      {showAddForm && (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex gap-2">
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
              placeholder="Add an item..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              autoFocus
            />
            <button
              onClick={handleAddItem}
              className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
            >
              Add
            </button>
          </div>
        </div>
      )}

      {/* Items by section */}
      <div className="divide-y divide-gray-100">
        {sectionOrder.map((section) => {
          const sectionItems = groupedItems[section];
          if (!sectionItems || sectionItems.length === 0) return null;

          const config = sectionConfig[section];

          return (
            <div key={section} className="p-4">
              <h3 className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                <span>{config.emoji}</span>
                {config.label}
                <span className="text-gray-400">({sectionItems.length})</span>
              </h3>
              <ul className="space-y-2">
                {sectionItems.map((item) => (
                  <li
                    key={item.id}
                    className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                      item.checked ? 'bg-gray-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <button
                      onClick={() => onToggleItem(item.id, !item.checked)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        item.checked
                          ? 'bg-emerald-500 border-emerald-500'
                          : 'border-gray-300 hover:border-emerald-400'
                      }`}
                    >
                      {item.checked && <Check className="w-4 h-4 text-white" />}
                    </button>
                    <span
                      className={`flex-1 ${
                        item.checked ? 'text-gray-400 line-through' : 'text-gray-900'
                      }`}
                    >
                      {item.name}
                    </span>
                    <span className="text-sm text-gray-500">
                      {item.quantity} {item.unit}
                    </span>
                    {onDeleteItem && (
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {items.length === 0 && (
        <div className="p-8 text-center">
          <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Your shopping list is empty</p>
          <p className="text-sm text-gray-400 mt-1">
            Generate a list from your meal plan or add items manually
          </p>
        </div>
      )}
    </div>
  );
}
