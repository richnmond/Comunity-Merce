import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const membershipRoles = [
  { value: 'customer', label: 'Customer' },
  { value: 'business_owner', label: 'Business owner' },
  { value: 'vendor_staff', label: 'Vendor staff' },
  { value: 'delivery_agent', label: 'Delivery agent' },
];

function getErrorMessage(error, fallback) {
  const { message, details } = error.response?.data || {};
  if (Array.isArray(details) && details.length > 0) {
    const fields = details.map(({ path, message: detail }) => `${path.join('.') || 'request'}: ${detail}`);
    return fields.join('; ');
  }
  return message || fallback;
}

export default function AdminPage() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState('');
  const [membershipRequests, setMembershipRequests] = useState([]);
  const [membershipLoading, setMembershipLoading] = useState(false);
  const [membershipRolesById, setMembershipRolesById] = useState({});
  const [membershipStatus, setMembershipStatus] = useState('pending');
  const [businessApplications, setBusinessApplications] = useState([]);
  const [businessStatus, setBusinessStatus] = useState('pending');
  const [businessReviewLoading, setBusinessReviewLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    city: '',
    state: '',
  });

  async function loadCommunities() {
    setLoading(true);
    try {
      const response = await api.get('/communities');
      const loadedCommunities = response.data.data.communities;
      setCommunities(loadedCommunities);
      if (loadedCommunities.length > 0) {
        setSelectedCommunityId((current) => current || loadedCommunities[0].id);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to load communities.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCommunities();
  }, []);

  async function loadBusinessApplications(status = businessStatus) {
    setBusinessReviewLoading(true);
    try {
      const response = await api.get('/businesses/review', { params: { status } });
      setBusinessApplications(response.data.data.applications);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to load business applications.'));
    } finally {
      setBusinessReviewLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'super_admin' || user?.role === 'community_admin') {
      loadBusinessApplications();
    }
  }, [user?.role, businessStatus]);

  useEffect(() => {
    if (!selectedCommunityId) {
      setMembershipRequests([]);
      return;
    }

    let active = true;
    setMembershipLoading(true);
    api.get(`/memberships/community/${selectedCommunityId}`, { params: { status: membershipStatus } })
      .then((response) => {
        if (active) setMembershipRequests(response.data.data.memberships);
      })
      .catch((error) => {
        if (active) toast.error(getErrorMessage(error, 'Unable to load membership requests.'));
      })
      .finally(() => {
        if (active) setMembershipLoading(false);
      });

    return () => { active = false; };
  }, [selectedCommunityId, membershipStatus]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function createCommunity(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/communities', {
        ...form,
        slug: form.slug || undefined,
        city: form.city || undefined,
        state: form.state || undefined,
      });
      setForm({ name: '', slug: '', description: '', city: '', state: '' });
      toast.success('Community created.');
      await loadCommunities();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to create community.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStatus(community) {
    if (!window.confirm(`${community.isActive ? 'Deactivate' : 'Reactivate'} ${community.name}?`)) return;
    try {
      await api.patch(`/communities/${community.id}/status`, { isActive: !community.isActive });
      toast.success(community.isActive ? 'Community deactivated.' : 'Community activated.');
      await loadCommunities();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to update community.'));
    }
  }

  async function editCommunity(community) {
    const name = window.prompt('Community name', community.name);
    if (!name || name === community.name) return;

    try {
      await api.patch(`/communities/${community.id}`, { name });
      toast.success('Community updated.');
      await loadCommunities();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to edit community.'));
    }
  }

  async function assignAdministrator(community) {
    const userId = window.prompt('User ID to assign as Community Administrator');
    if (!userId) return;
    if (!window.confirm('Assign this account as a Community Administrator?')) return;

    try {
      await api.post(`/communities/${community.id}/administrators`, { userId });
      toast.success('Administrator assigned.');
      await loadCommunities();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to assign administrator.'));
    }
  }

  async function reviewMembership(membership, status) {
    let rejectionReason;
    if (status === 'rejected') {
      rejectionReason = window.prompt('Reason for rejecting this request');
      if (!rejectionReason?.trim()) {
        if (rejectionReason !== null) toast.error('A rejection reason is required.');
        return;
      }
    }
    if (!window.confirm(`${status === 'active' ? 'Approve' : 'Reject'} this membership request?`)) return;
    try {
      await api.patch(`/memberships/${membership.id}/decision`, {
        status,
        ...(status === 'active' ? { role: membershipRolesById[membership.id] || 'customer' } : { rejectionReason }),
      });
      toast.success(status === 'active' ? 'Membership approved.' : 'Membership request rejected.');
      setMembershipRequests((requests) => requests.filter((request) => request.id !== membership.id));
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to review membership request.'));
    }
  }

  async function reviewBusiness(application, status) {
    let rejectionReason;
    if (status === 'rejected') {
      rejectionReason = window.prompt('Reason for rejecting this business application');
      if (!rejectionReason?.trim()) {
        if (rejectionReason !== null) toast.error('A rejection reason is required.');
        return;
      }
    }
    if (!window.confirm(`${status === 'approved' ? 'Approve' : 'Reject'} ${application.businessName}?`)) return;

    try {
      await api.patch(`/businesses/${application.id}/review`, {
        status,
        ...(status === 'rejected' ? { rejectionReason } : {}),
      });
      toast.success(status === 'approved' ? 'Business application approved.' : 'Business application rejected.');
      setBusinessApplications((applications) => applications.filter((item) => item.id !== application.id));
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to review business application.'));
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#557845]">Admin workspace</p>
      <h1 className="mt-3 text-3xl font-semibold text-[#17251d]">Community management</h1>
      <nav className="mt-5 flex flex-wrap gap-2" aria-label="Administration navigation">
        {user?.role === 'super_admin' && <><Link to="/admin" className="rounded-full border border-[#dfe4d8] bg-white px-4 py-2 text-sm font-semibold">Dashboard</Link><Link to="/admin/users" className="rounded-full border border-[#dfe4d8] bg-white px-4 py-2 text-sm font-semibold">Users</Link><Link to="/admin/stores" className="rounded-full border border-[#dfe4d8] bg-white px-4 py-2 text-sm font-semibold">Stores</Link><Link to="/admin/audit-logs" className="rounded-full border border-[#dfe4d8] bg-white px-4 py-2 text-sm font-semibold">Audit logs</Link></>}
        {user?.role === 'community_admin' && <Link to="/community-admin" className="rounded-full border border-[#dfe4d8] bg-white px-4 py-2 text-sm font-semibold">Community dashboard</Link>}
        <Link to="/account" className="rounded-full border border-[#dfe4d8] bg-white px-4 py-2 text-sm font-semibold">Account settings</Link>
      </nav>

      {user?.role === 'super_admin' && <form onSubmit={createCommunity} className="mt-8 grid gap-4 rounded-[24px] border border-[#e3e7dc] bg-white p-5 sm:grid-cols-2 sm:p-7">
        <label className="text-sm font-semibold text-[#33433a]">
          Community name
          <input name="name" value={form.name} onChange={updateField} required minLength={2} maxLength={100} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          Slug
          <input name="slug" value={form.slug} onChange={updateField} maxLength={120} placeholder="Generated from name" className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a] sm:col-span-2">
          Description
          <textarea name="description" value={form.description} onChange={updateField} maxLength={1000} rows={3} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          City
          <input name="city" value={form.city} onChange={updateField} maxLength={100} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <label className="text-sm font-semibold text-[#33433a]">
          State
          <input name="state" value={form.state} onChange={updateField} maxLength={100} className="mt-2 w-full rounded-xl border border-[#dfe4d8] px-4 py-3" />
        </label>
        <button disabled={submitting} type="submit" className="sm:col-span-2 w-fit rounded-full bg-[#17251d] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {submitting ? 'Creating...' : 'Create community'}
        </button>
      </form>}

      <div id="communities" className="mt-8 grid gap-4">
        {loading && <p className="text-sm text-[#69776e]">Loading communities...</p>}
        {!loading && communities.length === 0 && <p className="text-sm text-[#69776e]">No communities found.</p>}
        {communities.map((community) => (
          <article key={community.id} className="flex flex-col gap-4 rounded-[20px] border border-[#e3e7dc] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="font-semibold text-[#17251d]">{community.name}</h2>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${community.isActive ? 'bg-[#e8f0df] text-[#557845]' : 'bg-[#f1eee8] text-[#7a7468]'}`}>
                  {community.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#69776e]">/{community.slug}</p>
              {community.location?.city && <p className="mt-1 text-xs text-[#69776e]">{community.location.city}{community.location.state ? `, ${community.location.state}` : ''}</p>}
              <p className="mt-2 text-xs text-[#69776e]">{community.administrators.length} administrator(s)</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => editCommunity(community)} className="rounded-full border border-[#dfe4d8] px-4 py-2 text-sm font-semibold text-[#33433a]">
                Edit
              </button>
              {user?.role === 'super_admin' && <button type="button" onClick={() => assignAdministrator(community)} className="rounded-full border border-[#dfe4d8] px-4 py-2 text-sm font-semibold text-[#33433a]">
                Assign admin
              </button>}
              <button type="button" onClick={() => toggleStatus(community)} className="rounded-full border border-[#dfe4d8] px-4 py-2 text-sm font-semibold text-[#33433a]">
                {community.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </article>
        ))}
      </div>

      <section id="memberships" className="mt-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#557845]">Memberships</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#17251d]">Community members and requests</h2>
        <label className="mt-5 block max-w-lg text-sm font-semibold text-[#33433a]">
          Community
          <select
            value={selectedCommunityId}
            onChange={(event) => setSelectedCommunityId(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#dfe4d8] bg-white px-4 py-3"
          >
            <option value="">Select a community</option>
            {communities.map((community) => <option key={community.id} value={community.id}>{community.name}</option>)}
          </select>
        </label>
        <label className="mt-3 block max-w-lg text-sm font-semibold text-[#33433a]">Membership filter<select value={membershipStatus} onChange={(event) => setMembershipStatus(event.target.value)} className="mt-2 w-full rounded-xl border border-[#dfe4d8] bg-white px-4 py-3"><option value="pending">Pending requests</option><option value="active">Active members</option><option value="rejected">Rejected requests</option><option value="left">Former members</option></select></label>
        <div className="mt-4 grid gap-3">
          {membershipLoading && <p className="text-sm text-[#69776e]">Loading join requests...</p>}
          {!membershipLoading && selectedCommunityId && membershipRequests.length === 0 && (
            <p className="text-sm text-[#69776e]">No {membershipStatus} records for this community.</p>
          )}
          {membershipRequests.map((membership) => (
            <article key={membership.id} className="flex flex-col gap-4 rounded-[20px] border border-[#e3e7dc] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-[#17251d]">{membership.user.firstName} {membership.user.lastName}</h3>
                <p className="mt-1 text-sm text-[#69776e]">{membership.user.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {membership.status !== 'pending' && <span className="rounded-full bg-[#f1f3ec] px-3 py-2 text-xs capitalize">{membership.status} · {membership.role?.replaceAll('_', ' ')}</span>}
                {membership.status === 'pending' && <>
                <select
                  aria-label={`Role for ${membership.user.email}`}
                  value={membershipRolesById[membership.id] || 'customer'}
                  onChange={(event) => setMembershipRolesById((roles) => ({ ...roles, [membership.id]: event.target.value }))}
                  className="rounded-full border border-[#dfe4d8] bg-white px-3 py-2 text-sm"
                >
                  {membershipRoles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
                </select>
                <button type="button" onClick={() => reviewMembership(membership, 'active')} className="rounded-full bg-[#17251d] px-4 py-2 text-sm font-semibold text-white">
                  Approve
                </button>
                <button type="button" onClick={() => reviewMembership(membership, 'rejected')} className="rounded-full border border-[#dfe4d8] px-4 py-2 text-sm font-semibold text-[#69776e]">
                  Reject
                </button>
                </>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="vendors" className="mt-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#557845]">Vendor verification</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold text-[#17251d]">Business applications</h2><select aria-label="Business application status" value={businessStatus} onChange={(event) => setBusinessStatus(event.target.value)} className="rounded-xl border border-[#dfe4d8] bg-white px-4 py-2 text-sm"><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></div>
        <div className="mt-4 grid gap-3">
          {businessReviewLoading && <p className="text-sm text-[#69776e]">Loading business applications...</p>}
          {!businessReviewLoading && businessApplications.length === 0 && (
            <p className="text-sm text-[#69776e]">No pending business applications.</p>
          )}
          {businessApplications.map((application) => (
            <article key={application.id} className="rounded-[20px] border border-[#e3e7dc] bg-white p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-semibold text-[#17251d]">{application.businessName}</h3>
                  <p className="mt-1 text-sm capitalize text-[#69776e]">{application.businessType.replaceAll('_', ' ')}</p>
                  <p className="mt-1 text-sm text-[#69776e]">
                    Owner: {application.owner?.firstName} {application.owner?.lastName} · {application.owner?.email}
                  </p>
                  {application.community?.name && <p className="mt-1 text-sm text-[#69776e]">Community: {application.community.name}</p>}
                  <p className="mt-2 text-sm text-[#69776e]">{application.description || 'No description supplied.'}</p>
                  <p className="mt-2 text-xs text-[#69776e]">
                    {application.address?.street}, {application.address?.city}, {application.address?.state}, {application.address?.country}
                  </p>
                  <p className="mt-1 text-xs text-[#69776e]">Categories: {application.productCategories?.join(', ')}</p>
                  {application.registrationNumber && <p className="mt-1 text-xs text-[#69776e]">Registration: {application.registrationNumber}</p>}
                </div>
                {application.applicationStatus === 'pending' && <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => reviewBusiness(application, 'approved')} className="rounded-full bg-[#17251d] px-4 py-2 text-sm font-semibold text-white">
                    Approve
                  </button>
                  <button type="button" onClick={() => reviewBusiness(application, 'rejected')} className="rounded-full border border-[#dfe4d8] px-4 py-2 text-sm font-semibold text-[#69776e]">
                    Reject
                  </button>
                </div>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
