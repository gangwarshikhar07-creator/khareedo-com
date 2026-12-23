import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, MapPin, Package, Pencil, Plus, Trash2, User, CheckCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EMPTY_ADDRESS = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  landmark: '',
  city: '',
  state: '',
  postalCode: '',
  isDefault: false,
};

export function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();

  // Profile form
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  // Address form
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', { name, phone });
      updateUserState(data.user);
      showToast('Profile updated!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await api.put('/auth/change-password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      showToast('Password updated successfully!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingPassword(false);
    }
  }

  function openNewAddress() {
    setEditingAddressId(null);
    setAddressForm({ ...EMPTY_ADDRESS, fullName: user?.name || '', phone: user?.phone || '' });
    setShowAddressForm(true);
  }

  function openEditAddress(addr) {
    setEditingAddressId(addr._id);
    setAddressForm({
      label: addr.label,
      fullName: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      landmark: addr.landmark || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      isDefault: addr.isDefault,
    });
    setShowAddressForm(true);
  }

  async function handleSaveAddress(e) {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const { data } = editingAddressId
        ? await api.put(`/users/addresses/${editingAddressId}`, addressForm)
        : await api.post('/users/addresses', addressForm);
      updateUserState(data.user);
      setShowAddressForm(false);
      setEditingAddressId(null);
      showToast(editingAddressId ? 'Address updated!' : 'Address added!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingAddress(false);
    }
  }

  async function handleDeleteAddress(addressId) {
    if (!window.confirm('Delete this saved address?')) return;
    try {
      const { data } = await api.delete(`/users/addresses/${addressId}`);
      updateUserState(data.user);
      showToast('Address removed.');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  async function handleSetDefault(addressId) {
    try {
      const { data } = await api.patch(`/users/addresses/${addressId}/default`);
      updateUserState(data.user);
      showToast('Default shipping address updated.');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  return (
    <div className="container-page py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            My Account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your personal details, security, and saved shipping addresses
          </p>
        </div>
        <Link to="/orders" className="btn-secondary">
          <Package className="h-4 w-4" />
          View Order History
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Personal Info */}
        <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <User className="h-5 w-5 text-brand-600" /> Profile Information
          </h2>
          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Email Address</label>
              <input disabled value={user?.email || ''} className="input-field bg-slate-100 text-slate-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Phone Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="input-field"
              />
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary">
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* Change password */}
        <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Lock className="h-5 w-5 text-brand-600" /> Change Password
          </h2>
          <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Current Password</label>
              <input
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                placeholder="At least 6 characters"
                className="input-field"
              />
            </div>
            <button type="submit" disabled={savingPassword} className="btn-secondary">
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>

      {/* Address Book */}
      <section className="card-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <MapPin className="h-5 w-5 text-brand-600" /> Saved Shipping Addresses
          </h2>
          <button type="button" onClick={openNewAddress} className="btn-primary text-xs">
            <Plus className="h-4 w-4" />
            Add Address
          </button>
        </div>

        {showAddressForm && (
          <form onSubmit={handleSaveAddress} className="mt-5 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Full Name *</label>
              <input
                required
                value={addressForm.fullName}
                onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Phone *</label>
              <input
                required
                value={addressForm.phone}
                onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-600">Street Address *</label>
              <input
                required
                value={addressForm.street}
                onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Landmark</label>
              <input
                value={addressForm.landmark}
                onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Label</label>
              <select
                value={addressForm.label}
                onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                className="input-field"
              >
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">City *</label>
              <input
                required
                value={addressForm.city}
                onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">State *</label>
                <input
                  required
                  value={addressForm.state}
                  onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">PIN Code *</label>
                <input
                  required
                  value={addressForm.postalCode}
                  onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={addressForm.isDefault}
                onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-brand-600"
              />
              Set as default shipping address
            </label>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddressForm(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={savingAddress} className="btn-primary">
                {savingAddress ? 'Saving...' : editingAddressId ? 'Update Address' : 'Save Address'}
              </button>
            </div>
          </form>
        )}

        {user?.addresses?.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No saved addresses yet. Add one for faster checkout.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {user?.addresses?.map((addr) => (
              <div
                key={addr._id}
                className={`rounded-2xl border p-4 ${
                  addr.isDefault ? 'border-brand-300 bg-brand-50/40' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Default
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditAddress(addr)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                      aria-label="Edit address"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-900">{addr.fullName}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {addr.street}
                  {addr.landmark ? `, ${addr.landmark}` : ''}
                  <br />
                  {addr.city}, {addr.state} — {addr.postalCode}
                  <br />
                  Phone: {addr.phone}
                </p>
                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(addr._id)}
                    className="mt-3 text-xs font-bold text-brand-600 hover:underline"
                  >
                    Set as default
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
