'use client';

import { useState, useEffect } from 'react';
import ShoppingList from '@/components/ShoppingList';

interface ShoppingListItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  checked: boolean;
  recipeId?: string;
  recipe?: {
    name: string;
  };
}

interface ShoppingListData {
  id: string;
  name: string;
  forWeekOf: string;
  items: ShoppingListItem[];
}

export default function ShoppingListPage() {
  const [shoppingLists, setShoppingLists] = useState<ShoppingListData[]>([]);
  const [activeList, setActiveList] = useState<ShoppingListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQuantity, setNewItemQuantity] = useState('1');
  const [newItemUnit, setNewItemUnit] = useState('unit');
  const [newItemCategory, setNewItemCategory] = useState('other');

  useEffect(() => {
    loadShoppingLists();
  }, []);

  const loadShoppingLists = async () => {
    try {
      const response = await fetch('/api/shopping-lists');
      const data = await response.json();
      setShoppingLists(data);
      if (data.length > 0) {
        setActiveList(data[0]);
      }
    } catch (error) {
      console.error('Failed to load shopping lists:', error);
    } finally {
      setLoading(false);
    }
  };

  const addItem = async () => {
    if (!newItemName.trim() || !activeList) return;

    try {
      const response = await fetch(`/api/shopping-lists/${activeList.id}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newItemName,
          quantity: parseFloat(newItemQuantity) || 1,
          unit: newItemUnit,
          category: newItemCategory,
        }),
      });

      if (response.ok) {
        await loadShoppingLists();
        setNewItemName('');
        setNewItemQuantity('1');
        setNewItemUnit('unit');
        setNewItemCategory('other');
      }
    } catch (error) {
      console.error('Failed to add item:', error);
    }
  };

  const toggleItem = async (itemId: string, checked: boolean) => {
    if (!activeList) return;

    try {
      await fetch(`/api/shopping-lists/${activeList.id}/items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checked }),
      });
      await loadShoppingLists();
    } catch (error) {
      console.error('Failed to toggle item:', error);
    }
  };

  const deleteItem = async (itemId: string) => {
    if (!activeList) return;

    try {
      await fetch(`/api/shopping-lists/${activeList.id}/items/${itemId}`, {
        method: 'DELETE',
      });
      await loadShoppingLists();
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  const createNewList = async () => {
    const weekOf = new Date().toISOString().split('T')[0];
    try {
      const response = await fetch('/api/shopping-lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Shopping List - ${new Date().toLocaleDateString()}`,
          forWeekOf: weekOf,
        }),
      });

      if (response.ok) {
        await loadShoppingLists();
      }
    } catch (error) {
      console.error('Failed to create list:', error);
    }
  };

  const categories = ['produce', 'protein', 'dairy', 'grains', 'pantry', 'frozen', 'other'];
  const units = ['unit', 'lb', 'oz', 'g', 'kg', 'cup', 'tbsp', 'tsp', 'bunch', 'head', 'clove'];

  const getItemsByCategory = (category: string) => {
    return activeList?.items.filter(item => item.category === category) || [];
  };

  const completedCount = activeList?.items.filter(item => item.checked).length || 0;
  const totalCount = activeList?.items.length || 0;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shopping List</h1>
          <p className="text-gray-600 mt-1">
            Organize your grocery shopping efficiently
          </p>
        </div>
        <button
          onClick={createNewList}
          className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
        >
          New List
        </button>
      </div>

      {/* List Selector */}
      {shoppingLists.length > 1 && (
        <div className="bg-white rounded-xl shadow-sm p-4">
          <select
            value={activeList?.id || ''}
            onChange={(e) => {
              const list = shoppingLists.find(l => l.id === e.target.value);
              setActiveList(list || null);
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
          >
            {shoppingLists.map(list => (
              <option key={list.id} value={list.id}>
                {list.name} - Week of {new Date(list.forWeekOf).toLocaleDateString()}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Progress */}
      {activeList && totalCount > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">Progress</h3>
            <span className="text-sm text-gray-600">
              {completedCount} of {totalCount} items
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-rose-600 h-3 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Add Item Form */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="font-semibold mb-4">Add Item</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="Item name"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addItem()}
            className="md:col-span-2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
          />
          <input
            type="number"
            placeholder="Qty"
            value={newItemQuantity}
            onChange={(e) => setNewItemQuantity(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
          />
          <select
            value={newItemUnit}
            onChange={(e) => setNewItemUnit(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
          >
            {units.map(unit => (
              <option key={unit} value={unit}>{unit}</option>
            ))}
          </select>
          <select
            value={newItemCategory}
            onChange={(e) => setNewItemCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={addItem}
          className="mt-4 w-full px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
        >
          Add to List
        </button>
      </div>

      {/* Shopping List by Category */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading shopping list...</p>
        </div>
      ) : !activeList ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm">
          <p className="text-gray-600">No shopping lists yet. Create one to get started!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {categories.map(category => {
            const items = getItemsByCategory(category);
            if (items.length === 0) return null;

            return (
              <div key={category} className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-lg mb-4 capitalize">{category}</h3>
                <div className="space-y-2">
                  {items.map(item => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={(e) => toggleItem(item.id, e.target.checked)}
                        className="w-5 h-5 text-rose-600 rounded focus:ring-rose-500"
                      />
                      <div className="flex-1">
                        <div className={`font-medium ${item.checked ? 'line-through text-gray-400' : ''}`}>
                          {item.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          {item.quantity} {item.unit}
                          {item.recipe && ` • for ${item.recipe.name}`}
                        </div>
                      </div>
                      <button
                        onClick={() => deleteItem(item.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
