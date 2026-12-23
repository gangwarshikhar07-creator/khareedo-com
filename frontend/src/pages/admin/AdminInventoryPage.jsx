import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Check, Package } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export function AdminInventoryPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [filterMode, setFilterMode] = useState('all');
  const [draftStocks, setDraftStocks] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products', { params: { limit: 200, includeInactive: true } });
      const list = data.products || [];
      setProducts(list);
      const map = {};
      list.forEach((p) => {
        map[p._id] = p.stock;
      });
      setDraftStocks(map);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  async function handleUpdateStock(productId) {
    setSavingId(productId);
    try {
      const { data } = await api.patch(`/admin/inventory/${productId}`, {
        stock: Number(draftStocks[productId]),
      });
      setProducts((prev) => prev.map((p) => (p._id === productId ? data.product : p)));
      showToast(data.message);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingId(null);
    }
  }

  const filtered = products.filter((p) => {
    if (filterMode === 'low') return p.stock > 0 && p.stock <= (p.lowStockThreshold || 8);
    if (filterMode === 'out') return p.stock === 0;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Inventory Control</h2>
          <p className="text-xs text-slate-500">Quickly adjust stock counts and resolve low-stock alerts</p>
        </div>

        <div className="flex gap-2">
          {[
            ['all', 'All Items'],
            ['low', 'Low Stock'],
            ['out', 'Out of Stock'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilterMode(key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                filterMode === key
                  ? 'bg-brand-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading inventory..." />
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            <Package className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            No items match this inventory filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">SKU</th>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Units Sold</th>
                  <th className="px-5 py-3">Alert Threshold</th>
                  <th className="px-5 py-3">Current Stock</th>
                  <th className="px-5 py-3 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => {
                  const isLow = item.stock <= (item.lowStockThreshold || 8);
                  return (
                    <tr key={item._id} className={isLow ? 'bg-amber-50/40' : ''}>
                      <td className="px-5 py-3 font-mono text-xs text-slate-500">{item.sku}</td>
                      <td className="px-5 py-3">
                        <p className="font-bold text-slate-900">{item.name}</p>
                        {isLow && (
                          <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                            <AlertTriangle className="h-3 w-3" />
                            {item.stock === 0 ? 'Out of stock' : 'Low stock alert'}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3 text-slate-600">{item.category?.name || '—'}</td>
                      <td className="px-5 py-3 text-slate-600">{item.soldCount || 0}</td>
                      <td className="px-5 py-3 text-slate-600">≤ {item.lowStockThreshold || 8}</td>
                      <td className="px-5 py-3">
                        <input
                          type="number"
                          min="0"
                          value={draftStocks[item._id] ?? item.stock}
                          onChange={(e) =>
                            setDraftStocks({ ...draftStocks, [item._id]: e.target.value })
                          }
                          className="input-field w-24 py-1.5 text-sm font-bold"
                        />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          disabled={savingId === item._id}
                          onClick={() => handleUpdateStock(item._id)}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {savingId === item._id ? 'Saving...' : 'Save'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
