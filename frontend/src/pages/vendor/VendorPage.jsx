import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';
import { ROUTES } from '../../constants/routes.js';

const initialForm = {
  businessName: '',
  businessType: 'farmer',
  communityId: '',
  description: '',
  email: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  productCategories: '',
  registrationNumber: '',
};

const businessTypes = [
  { value: 'farmer', label: 'Farmer' },
  { value: 'retailer', label: 'Retailer' },
  { value: 'wholesaler', label: 'Wholesaler' },
  { value: 'local_business', label: 'Local business' },
];

export default function VendorPage() {
  const [businesses, setBusinesses] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  async function loadBusinesses() {
    setLoading(true);
    try {
      const [businessResponse, membershipResponse] = await Promise.all([
        api.get('/businesses/mine'),
        api.get('/memberships/mine'),
      ]);
      setBusinesses(businessResponse.data.data.businesses);
      setMemberships(membershipResponse.data.data.memberships);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load your business profiles.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBusinesses();
  }, []);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function profilePayload() {
    return {
      ...form,
      communityId: form.communityId,
      productCategories: form.productCategories
        .split(',')
        .map((category) => category.trim())
        .filter(Boolean),
      postalCode: form.postalCode || undefined,
      registrationNumber: form.registrationNumber || undefined,
    };
  }

  async function submitApplication(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        const { communityId, ...profile } = profilePayload();
        await api.patch(`/businesses/${editingId}`, profile);
        toast.success('Business profile updated.');
      } else {
        await api.post('/businesses', profilePayload());
        toast.success('Business application submitted.');
      }
      setEditingId(null);
      setForm(initialForm);
      await loadBusinesses();
    } catch (error) {
      const details = error.response?.data?.details;
      const detailMessage = Array.isArray(details)
        ? details.map(({ path, message }) => `${path.join('.')}: ${message}`).join('; ')
        : '';
      toast.error(detailMessage || error.response?.data?.message || 'Unable to submit business application.');
    } finally {
      setSubmitting(false);
    }
  }

  function editBusiness(business) {
    setEditingId(business.id);
    setForm({
      businessName: business.businessName,
      businessType: business.businessType,
      communityId: business.communityId || '',
      description: business.description || '',
      email: business.contact.email,
      phone: business.contact.phone,
      street: business.address.street,
      city: business.address.city,
      state: business.address.state,
      postalCode: business.address.postalCode || '',
      country: business.address.country,
      productCategories: business.productCategories.join(', '),
      registrationNumber: business.registrationNumber || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(initialForm);
  }

  const activeMemberships = memberships.filter(
    (membership) => membership.status === 'active' && membership.community.isActive,
  );

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#557845]">For local businesses</p>
      <h1 className="mt-3 text-3xl font-semibold text-[#17251d]">Business registration</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#69776e]">
        Join a community before applying. Applications are pending review; submitting does not grant vendor access.
      </p>
      <Link to={ROUTES.stores} className="mt-5 inline-flex rounded-full border border-[#dfe4d8] bg-white px-5 py-3 text-sm font-semibold text-[#33433a]">Manage my stores</Link>

      <form onSubmit={submitApplication} className="mt-8 grid gap-4 rounded-[24px] border border-[#e3e7dc] bg-white p-5 sm:grid-cols-2 sm:p-7">
        <label className="text-sm font-semibold text-[#33433a]">
          Business name
          <input name="businessName" value={form.businessName} onChange={updateField} required minLength={2} maxLength={120} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          Business type
          <select name="businessType" value={form.businessType} onChange={updateField} className="mt-2 w-full rounded-xl border border-[#dfe4d8] bg-white px-4 py-3">
            {businessTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          Community
          <select
            name="communityId"
            value={form.communityId}
            onChange={updateField}
            required
            disabled={Boolean(editingId)}
            className="mt-2 w-full rounded-xl border border-[#dfe4d8] bg-white px-4 py-3 disabled:bg-[#f1f3ec]"
          >
            <option value="">Select an approved community</option>
            {activeMemberships.map((membership) => (
              <option key={membership.community.id} value={membership.community.id}>{membership.community.name}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          Business email
          <input name="email" type="email" value={form.email} onChange={updateField} required maxLength={254} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          Contact phone
          <input name="phone" type="tel" value={form.phone} onChange={updateField} required minLength={7} maxLength={30} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a] sm:col-span-2">
          Business description
          <textarea name="description" value={form.description} onChange={updateField} maxLength={1500} rows={3} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a] sm:col-span-2">
          Street address
          <input name="street" value={form.street} onChange={updateField} required minLength={2} maxLength={200} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          City
          <input name="city" value={form.city} onChange={updateField} required minLength={2} maxLength={100} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          State / region
          <input name="state" value={form.state} onChange={updateField} required minLength={2} maxLength={100} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          Postal code (optional)
          <input name="postalCode" value={form.postalCode} onChange={updateField} maxLength={20} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          Country
          <input name="country" value={form.country} onChange={updateField} required minLength={2} maxLength={100} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a] sm:col-span-2">
          Product or service categories
          <input name="productCategories" value={form.productCategories} onChange={updateField} required placeholder="Separate categories with commas" className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a] sm:col-span-2">
          Business registration number (optional)
          <input name="registrationNumber" value={form.registrationNumber} onChange={updateField} maxLength={100} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button disabled={submitting || (!editingId && activeMemberships.length === 0)} type="submit" className="rounded-full bg-[#17251d] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">
            {submitting ? 'Saving...' : editingId ? 'Update profile' : 'Submit application'}
          </button>
          {editingId && <button type="button" onClick={cancelEdit} className="rounded-full border border-[#dfe4d8] px-6 py-3 text-sm font-semibold text-[#33433a]">Cancel</button>}
        </div>
        {!editingId && activeMemberships.length === 0 && (
          <p className="text-sm text-[#69776e] sm:col-span-2">
            You need an approved membership in an active community first. <Link className="font-semibold text-[#557845] underline" to={ROUTES.customer}>Browse communities</Link>
          </p>
        )}
      </form>

      <div className="mt-10">
        <h2 className="text-xl font-semibold text-[#17251d]">Your applications</h2>
        <div className="mt-4 grid gap-4">
          {loading && <p className="text-sm text-[#69776e]">Loading your applications...</p>}
          {!loading && businesses.length === 0 && <p className="text-sm text-[#69776e]">No business applications submitted yet.</p>}
          {businesses.map((business) => (
            <article key={business.id} className="flex flex-col gap-4 rounded-[20px] border border-[#e3e7dc] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-[#17251d]">{business.businessName}</h3>
                <p className="mt-1 text-sm text-[#69776e]">
                  {businessTypes.find((type) => type.value === business.businessType)?.label || business.businessType}
                  {' · '}{business.address.city}, {business.address.state}
                </p>
                {business.community?.name && <p className="mt-1 text-xs text-[#69776e]">Community: {business.community.name}</p>}
                <p className="mt-2 text-xs font-semibold capitalize text-[#8a6c34]">Application status: {business.applicationStatus}</p>
              </div>
              {['pending', 'rejected'].includes(business.applicationStatus) && (
                <button type="button" onClick={() => editBusiness(business)} className="rounded-full border border-[#dfe4d8] px-4 py-2 text-sm font-semibold text-[#33433a]">
                  {business.applicationStatus === 'rejected' ? 'Edit & resubmit' : 'Edit profile'}
                </button>
              )}
              {business.applicationStatus === 'rejected' && business.rejectionReason && (
                <p className="text-sm text-[#8a4d39]">Review feedback: {business.rejectionReason}</p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
