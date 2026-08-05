import React, { useEffect, useState } from 'react';
import { pharmacyService } from '../services/pharmacyService';
import { Modal } from '../components/common/Modal';
import { Toast } from '../components/common/Toast';
import { Pagination } from '../components/common/Pagination';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Badge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { 
  Pill, 
  Plus, 
  Search, 
  AlertTriangle, 
  Barcode, 
  Edit3, 
  Trash2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Pharmacy = () => {
  const { user } = useAuth();
  const isPharmacistOrAdmin = ['admin', 'pharmacist'].includes(user?.role?.toLowerCase());

  const [inventory, setInventory] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    item_code: '',
    name: '',
    category: 'Antibiotic',
    manufacturer: '',
    stock_quantity: '',
    unit_price: '',
    expiry_date: '2027-12-31',
    batch_number: '',
    dosage: '500mg',
    status: 'In Stock'
  });

  useEffect(() => {
    fetchInventory();
  }, [page, search, categoryFilter]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const data = await pharmacyService.getInventory({
        search,
        category: categoryFilter,
        page,
        limit
      });
      setInventory(data.items);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      setToast({ message: 'Failed to load pharmacy stock', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingItem(null);
    setFormData({
      item_code: `MED-${Math.floor(100 + Math.random() * 900)}`,
      name: '',
      category: 'Antibiotic',
      manufacturer: '',
      stock_quantity: '100',
      unit_price: '15.00',
      expiry_date: '2027-12-31',
      batch_number: `BATCH-${Math.floor(1000 + Math.random() * 9000)}`,
      dosage: '500mg',
      status: 'In Stock'
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      item_code: item.item_code,
      name: item.name,
      category: item.category,
      manufacturer: item.manufacturer,
      stock_quantity: item.stock_quantity.toString(),
      unit_price: item.unit_price.toString(),
      expiry_date: item.expiry_date,
      batch_number: item.batch_number,
      dosage: item.dosage || '500mg',
      status: item.status
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    setSubmitting(true);
    const payload = {
      ...formData,
      stock_quantity: parseInt(formData.stock_quantity, 10),
      unit_price: parseFloat(formData.unit_price)
    };

    try {
      if (editingItem) {
        await pharmacyService.updateItem(editingItem.id, payload);
        setToast({ message: 'Medicine item updated!', type: 'success' });
      } else {
        await pharmacyService.createItem(payload);
        setToast({ message: 'Medicine added to inventory!', type: 'success' });
      }
      setIsModalOpen(false);
      fetchInventory();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Failed to save inventory item.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setConfirmDelete({ open: true, id });
  };

  const doDelete = async () => {
    try {
      await pharmacyService.deleteItem(confirmDelete.id);
      setToast({ message: 'Item deleted from inventory', type: 'success' });
      fetchInventory();
    } catch (err) {
      setToast({ message: 'Failed to delete item', type: 'error' });
    } finally {
      setConfirmDelete({ open: false, id: null });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
      <ConfirmDialog
        isOpen={confirmDelete.open}
        onClose={() => setConfirmDelete({ open: false, id: null })}
        onConfirm={doDelete}
        title="Delete Inventory Item"
        message="Are you sure you want to permanently remove this medicine from the inventory?"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Pill className="w-6 h-6 text-amber-500" />
            <span>Pharmacy & Stock Inventory</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track medicine stock levels, expiry dates, unit prices, and batch numbers
          </p>
        </div>

        {isPharmacistOrAdmin && (
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Medicine</span>
          </button>
        )}
      </div>

      {/* Search & Category filter */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search medicine name, code, batch..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-amber-500 transition"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-amber-500 transition w-full md:w-auto"
        >
          <option value="">All Categories</option>
          <option value="Antibiotic">Antibiotic</option>
          <option value="Painkiller">Painkiller</option>
          <option value="Cardiac">Cardiac</option>
          <option value="Antidiabetic">Antidiabetic</option>
          <option value="Supplement">Supplement</option>
        </select>
      </div>

      {/* Inventory Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : inventory.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No medicine stock items available.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-500 font-semibold">
                  <th className="py-3.5 px-4">Code / Barcode</th>
                  <th className="py-3.5 px-4">Medicine Name</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Stock Qty</th>
                  <th className="py-3.5 px-4">Unit Price</th>
                  <th className="py-3.5 px-4">Batch / Expiry</th>
                  <th className="py-3.5 px-4">Status</th>
                  {isPharmacistOrAdmin && <th className="py-3.5 px-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                {inventory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-600 dark:text-amber-400">
                      <div className="flex items-center gap-1.5">
                        <Barcode className="w-4 h-4 text-slate-400" />
                        <span>{item.item_code}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 dark:text-white">{item.name}</p>
                      <span className="text-[10px] text-slate-400">{item.dosage} • {item.manufacturer}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">{item.category}</td>
                    <td className="py-3.5 px-4">
                      <span className={`font-extrabold ${item.stock_quantity <= 20 ? 'text-rose-500 font-mono' : 'text-slate-900 dark:text-white'}`}>
                        {item.stock_quantity} units
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold">₹{item.unit_price.toFixed(2)}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-mono text-[11px]">{item.batch_number}</p>
                      <span className="text-[10px] text-slate-400">Exp: {item.expiry_date}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={
                        item.status === 'In Stock' ? 'green' :
                        item.status === 'Low Stock' ? 'yellow' : 'red'
                      }>
                        {item.status}
                      </Badge>
                    </td>
                    {isPharmacistOrAdmin && (
                      <td className="py-3.5 px-4 text-right space-x-1">
                        <button
                          onClick={() => handleOpenEditModal(item)}
                          className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition"
                          title="Edit Stock"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={page}
          totalPages={pages}
          onPageChange={(p) => setPage(p)}
          totalItems={total}
          limit={limit}
        />
      </div>

      {/* Add / Edit Medicine Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Medicine Stock' : 'Add Medicine to Inventory'}
      >
        {formError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 text-rose-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Item Code</label>
              <input
                type="text"
                required
                value={formData.item_code}
                onChange={(e) => setFormData({ ...formData, item_code: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Medicine Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Amoxicillin 500mg"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              >
                {['Antibiotic', 'Painkiller', 'Cardiac', 'Antidiabetic', 'Supplement', 'Vaccine', 'Antiviral'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Manufacturer</label>
              <input
                type="text"
                required
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                placeholder="Pfizer / Novartis"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold mb-1">Stock Qty *</label>
              <input
                type="number"
                required
                min={0}
                value={formData.stock_quantity}
                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Unit Price (₹) *</label>
              <input
                type="number"
                required
                step="0.01"
                min={0}
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Dosage</label>
              <input
                type="text"
                value={formData.dosage}
                onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                placeholder="500mg"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Batch Number</label>
              <input
                type="text"
                required
                value={formData.batch_number}
                onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Expiry Date</label>
              <input
                type="date"
                required
                value={formData.expiry_date}
                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 font-semibold rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
            >
              {submitting ? 'Saving...' : editingItem ? 'Update Stock' : 'Add Item'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
