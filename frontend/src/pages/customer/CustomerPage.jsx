import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';
import { ROUTES } from '../../constants/routes.js';

export default function CustomerPage() {
  const [communities, setCommunities] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requestingId, setRequestingId] = useState(null);

  async function loadCommunityData() {
    setLoading(true);
    try {
      const [communityResponse, membershipResponse] = await Promise.all([
        api.get('/communities'),
        api.get('/memberships/mine'),
      ]);
      setCommunities(communityResponse.data.data.communities);
      setMemberships(membershipResponse.data.data.memberships);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load communities.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCommunityData();
  }, []);

  async function requestToJoin(communityId) {
    setRequestingId(communityId);
    try {
      await api.post('/memberships', { communityId });
      toast.success('Membership request submitted.');
      await loadCommunityData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to request membership.');
    } finally {
      setRequestingId(null);
    }
  }

  async function leaveCommunity(communityId) {
    try {
      await api.delete(`/memberships/community/${communityId}`);
      toast.success('Community membership updated.');
      await loadCommunityData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to leave community.');
    }
  }

  const membershipByCommunity = new Map(
    memberships.map((membership) => [membership.community.id, membership]),
  );

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#557845]">Community membership</p>
      <h1 className="mt-3 text-3xl font-semibold text-[#17251d]">Find your community</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#69776e]">
        Request to join a community. You’ll get access to its member features after an administrator approves your request.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {loading && <p className="text-sm text-[#69776e]">Loading communities...</p>}
        {!loading && communities.length === 0 && <p className="text-sm text-[#69776e]">No active communities are available yet.</p>}
        {communities.map((community) => {
          const membership = membershipByCommunity.get(community.id);
          return (
            <article key={community.id} className="rounded-[22px] border border-[#e3e7dc] bg-white p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-[#17251d]">{community.name}</h2>
              <p className="mt-1 text-xs text-[#69776e]">
                {[community.location?.city, community.location?.state].filter(Boolean).join(', ') || 'Location not specified'}
              </p>
              {community.description && <p className="mt-3 text-sm leading-6 text-[#69776e]">{community.description}</p>}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {!membership || ['rejected', 'left'].includes(membership.status) ? (
                  <button
                    disabled={requestingId === community.id}
                    type="button"
                    onClick={() => requestToJoin(community.id)}
                    className="rounded-full bg-[#17251d] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {requestingId === community.id ? 'Requesting...' : membership?.status === 'rejected' ? 'Request to join again' : 'Request to join'}
                  </button>
                ) : (
                  <>
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${membership.status === 'active' ? 'bg-[#e8f0df] text-[#557845]' : 'bg-[#f5eddb] text-[#94723b]'}`}>
                      {membership.status === 'active' ? `Member · ${membership.role.replaceAll('_', ' ')}` : 'Request pending'}
                    </span>
                    <button type="button" onClick={() => leaveCommunity(community.id)} className="text-xs font-semibold text-[#69776e] underline">
                      {membership.status === 'pending' ? 'Cancel request' : 'Leave community'}
                    </button>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <div className="mt-10 rounded-[22px] bg-[#17251d] p-6 text-white sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Run a local business?</h2>
          <p className="mt-1 text-sm text-white/70">Join a community before submitting your business application.</p>
        </div>
        <Link to={ROUTES.vendor} className="mt-4 inline-flex rounded-full bg-[#d6f36a] px-5 py-2.5 text-sm font-semibold text-[#17251d] sm:mt-0">
          Business application
        </Link>
      </div>
    </section>
  );
}
