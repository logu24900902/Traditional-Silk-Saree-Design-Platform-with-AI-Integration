import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  DEFAULT_WEAVERS,
  FOUNDER_NAME,
  ORDER_STAGES,
  OrderStage,
  PRIMARY_FOUNDER_EMAIL,
  ViewRoute,
  WeaverProfile,
} from '../data/catalog';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { formatInr, getNextOrderStage, makeSafeDocId } from '../utils/studioMath';
import { validateFounderAdminInvite } from '../utils/authPolicy';
import { useAuth } from '../context/AuthContext';

interface FounderViewProps {
  weavers: WeaverProfile[];
  announcement: string;
  founderMessage: string;
  dispatchLeadWeeks: number;
  acceptingCommissions: boolean;
  onNavigate: (route: ViewRoute) => void;
}

interface AdminRecordDoc {
  uid: string;
  email: string;
  name: string;
  role: 'founder' | 'co_admin';
  grantedBy: string;
}

interface FounderOrderDoc {
  orderId: string;
  customerName: string;
  city: string;
  designName: string;
  weaverName: string;
  totalPrice: number;
  stage: OrderStage;
  status: 'active' | 'delivered' | 'cancelled';
}

export function FounderView({
  weavers,
  announcement,
  founderMessage,
  dispatchLeadWeeks,
  acceptingCommissions,
  onNavigate,
}: FounderViewProps) {
  const { user, authReady, isFounder, isPrimaryFounder, logout } = useAuth();

  // Only fetched when authorized Founder is signed in!
  const [orders, setOrders] = useState<FounderOrderDoc[]>([]);
  const [admins, setAdmins] = useState<AdminRecordDoc[]>([]);

  // House settings draft
  const [draftAnnouncement, setDraftAnnouncement] = useState(announcement);
  const [draftMessage, setDraftMessage] = useState(founderMessage);
  const [draftWeeks, setDraftWeeks] = useState(dispatchLeadWeeks);
  const [draftAccepting, setDraftAccepting] = useState(acceptingCommissions);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Add weaver draft
  const [wName, setWName] = useState('');
  const [wCluster, setWCluster] = useState('Kanchipuram, Tamil Nadu');
  const [wSpecialty, setWSpecialty] = useState('');
  const [wBio, setWBio] = useState('');
  const [wYears, setWYears] = useState(15);
  const [wLooms, setWLooms] = useState(3);

  // Authorize co-admin draft (Primary Founder only)
  const [aUid, setAUid] = useState('');
  const [aEmail, setAEmail] = useState('');
  const [aName, setAName] = useState('');

  useEffect(() => {
    setDraftAnnouncement(announcement);
    setDraftMessage(founderMessage);
    setDraftWeeks(dispatchLeadWeeks);
    setDraftAccepting(acceptingCommissions);
  }, [announcement, founderMessage, dispatchLeadWeeks, acceptingCommissions]);

  useEffect(() => {
    if (!authReady || !user || !isFounder) {
      setOrders([]);
      setAdmins([]);
      return;
    }

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), limit(50)),
      (snap) => setOrders(snap.docs.map((d) => d.data() as FounderOrderDoc)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const unsubAdmins = onSnapshot(
      query(collection(db, 'admins'), limit(25)),
      (snap) => setAdmins(snap.docs.map((d) => d.data() as AdminRecordDoc)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
    );

    return () => {
      unsubOrders();
      unsubAdmins();
    };
  }, [authReady, user, isFounder]);

  // ------------------------------------------------------------------
  // STRICT AUTHORIZATION LOCK SCREEN
  // ------------------------------------------------------------------
  if (!authReady) {
    return (
      <div className="max-w-lg mx-auto px-6 py-28 text-center text-sm text-[#4B5D66]">
        Verifying studio authorization...
      </div>
    );
  }

  if (!user || !isFounder) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F5F7F8] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-[#DCE3E7] p-8 md:p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-[#0B1B21] border-2 border-[#B8863B] flex items-center justify-center mx-auto mb-6">
            {user ? (
              <ShieldAlert className="w-7 h-7 text-[#D4AB6A]" />
            ) : (
              <Lock className="w-7 h-7 text-[#D4AB6A]" />
            )}
          </div>

          <h1 className="font-display text-3xl font-semibold text-[#0F1C22]">
            {user ? 'Access Restricted' : 'Authorized Founder Portal'}
          </h1>
          <p className="mt-3 text-sm text-[#4B5D66] leading-relaxed">
            {user ? (
              <>
                Your signed-in account (<span className="font-mono text-[#0F1C22]">{user.email}</span>) is not authorized to access or manage Founder controls for <strong className="text-[#0F1C22]">{FOUNDER_NAME}</strong>. Database security rules independently deny unauthorized requests.
              </>
            ) : (
              <>
                The Founder governance console is strictly restricted to verified Founder <span className="font-mono text-[#0F1C22]">{PRIMARY_FOUNDER_EMAIL}</span> or an authorized co-admin account approved by the Founder.
              </>
            )}
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            {!user ? (
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="w-full sm:w-auto px-6 py-3 bg-[#0D4A52] text-white text-sm font-medium hover:bg-[#09373D] cursor-pointer"
              >
                Sign In to Verify Identity
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full sm:w-auto px-6 py-3 border border-[#C2CCD2] text-[#0F1C22] text-sm font-medium hover:border-[#0D4A52] cursor-pointer"
              >
                Switch Account
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full sm:w-auto px-6 py-3 text-sm font-medium text-[#4B5D66] hover:text-[#0F1C22] cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // AUTHORIZED FOUNDER HANDLERS
  // ------------------------------------------------------------------
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusNotice(null);
    setErrorNotice(null);
    try {
      await setDoc(doc(db, 'houseSettings', 'public'), {
        announcement: draftAnnouncement.trim().slice(0, 240),
        founderMessage: draftMessage.trim().slice(0, 500),
        dispatchLeadWeeks: Math.min(52, Math.max(1, Number(draftWeeks) || 3)),
        acceptingCommissions: draftAccepting,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      setStatusNotice('Studio settings updated and published.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'houseSettings/public');
    }
  };

  const handleSeedDefaultWeavers = async () => {
    setStatusNotice(null);
    setErrorNotice(null);
    try {
      for (const w of DEFAULT_WEAVERS) {
        await setDoc(doc(db, 'weavers', w.weaverId), {
          ...w,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setStatusNotice('Seeded default verified master weavers into Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'weavers');
    }
  };

  const handleAddWeaver = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusNotice(null);
    setErrorNotice(null);
    if (wName.trim().length < 2 || wSpecialty.trim().length < 2 || wBio.trim().length < 5) {
      setErrorNotice('Please complete name, specialty, and bio for the weaver studio.');
      return;
    }
    const weaverId = makeSafeDocId('wvr');
    try {
      await setDoc(doc(db, 'weavers', weaverId), {
        weaverId,
        name: wName.trim().slice(0, 80),
        cluster: wCluster.trim().slice(0, 80),
        specialty: wSpecialty.trim().slice(0, 120),
        yearsExperience: Math.max(0, Math.min(80, Number(wYears) || 1)),
        loomCount: Math.max(1, Math.min(500, Number(wLooms) || 1)),
        completedSarees: 0,
        verified: true,
        bio: wBio.trim().slice(0, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setWName('');
      setWSpecialty('');
      setWBio('');
      setStatusNotice('Verified master weaver added.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `weavers/${weaverId}`);
    }
  };

  const handleToggleWeaverVerified = async (weaver: WeaverProfile) => {
    try {
      await updateDoc(doc(db, 'weavers', weaver.weaverId), {
        verified: !weaver.verified,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `weavers/${weaver.weaverId}`);
    }
  };

  const handleAdvanceOrder = async (order: FounderOrderDoc) => {
    const nextStage = getNextOrderStage(order.stage);
    if (!nextStage) return;
    try {
      await updateDoc(doc(db, 'orders', order.orderId), {
        stage: nextStage,
        status: nextStage === 'delivered' ? 'delivered' : 'active',
        updatedAt: serverTimestamp(),
      });
      setStatusNotice(`Order ${order.orderId} moved to ${nextStage.replace('_', ' ')}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.orderId}`);
    }
  };

  const handleGrantAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);
    setStatusNotice(null);
    const errText = validateFounderAdminInvite({ uid: aUid, email: aEmail, name: aName });
    if (errText) {
      setErrorNotice(errText);
      return;
    }
    const cleanUid = aUid.trim();
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        email: aEmail.trim().toLowerCase(),
        name: aName.trim().slice(0, 80),
        role: 'co_admin',
        grantedBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setAUid('');
      setAEmail('');
      setAName('');
      setStatusNotice('Authorized co-admin access granted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `admins/${cleanUid}`);
    }
  };

  const handleRevokeAdmin = async (adminUid: string) => {
    try {
      await deleteDoc(doc(db, 'admins', adminUid));
      setStatusNotice('Co-admin authorization revoked.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `admins/${adminUid}`);
    }
  };

  const activeOrderCount = orders.filter((o) => o.status === 'active').length;
  const totalOrderValue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-14 space-y-12">
      {/* Founder Header */}
      <div className="pb-8 border-b border-[#DCE3E7] flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="text-xs font-mono text-[#0D4A52] flex items-center gap-1.5 mb-2">
            <ShieldCheck className="w-4 h-4" />
            Verified {isPrimaryFounder ? 'Primary Founder' : 'Authorized Co-Admin'} · {user.email}
          </div>
          <h1 className="font-display text-4xl font-semibold text-[#0F1C22]">
            Founder Governance Console
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5D66]">
            Executive oversight for Sree Pavithra Silks · Directed by {FOUNDER_NAME}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleSeedDefaultWeavers()}
          className="px-4 py-2 text-xs font-medium border border-[#C2CCD2] bg-white hover:border-[#0D4A52] cursor-pointer"
        >
          Sync Starter Weavers
        </button>
      </div>

      {statusNotice && (
        <div role="status" className="p-3.5 bg-[#EEF5F5] border border-[#B6D1D4] text-xs text-[#0D4A52] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {statusNotice}
        </div>
      )}
      {errorNotice && (
        <div role="alert" className="p-3.5 bg-[#FBF2F2] border border-[#E5C2C2] text-xs text-[#7B2626]">
          {errorNotice}
        </div>
      )}

      {/* Executive Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-[#DCE3E7] p-6">
          <div className="text-xs text-[#6A7C85]">Active Commissions</div>
          <div className="font-mono text-3xl font-medium text-[#0F1C22] tabular-nums mt-2">
            {activeOrderCount}
          </div>
        </div>
        <div className="bg-white border border-[#DCE3E7] p-6">
          <div className="text-xs text-[#6A7C85]">Commission Book Value</div>
          <div className="font-mono text-3xl font-medium text-[#0F1C22] tabular-nums mt-2">
            {formatInr(totalOrderValue)}
          </div>
        </div>
        <div className="bg-white border border-[#DCE3E7] p-6">
          <div className="text-xs text-[#6A7C85]">Verified Loom Studios</div>
          <div className="font-mono text-3xl font-medium text-[#0F1C22] tabular-nums mt-2">
            {weavers.filter((w) => w.verified).length}
          </div>
        </div>
      </div>

      {/* Studio Announcement & Settings */}
      <section className="bg-white border border-[#DCE3E7] p-7">
        <h2 className="font-display text-2xl font-semibold text-[#0F1C22] mb-4">
          Studio Settings &amp; Public Banner
        </h2>
        <form onSubmit={(e) => void handleSaveSettings(e)} className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label htmlFor="f-announcement" className="block text-xs font-medium text-[#0F1C22] mb-1">
              Top Announcement Strip
            </label>
            <input
              id="f-announcement"
              type="text"
              maxLength={240}
              value={draftAnnouncement}
              onChange={(e) => setDraftAnnouncement(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#C2CCD2] focus:border-[#0D4A52] focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="f-message" className="block text-xs font-medium text-[#0F1C22] mb-1">
              Founder Atelier Note
            </label>
            <textarea
              id="f-message"
              rows={2}
              maxLength={500}
              value={draftMessage}
              onChange={(e) => setDraftMessage(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#C2CCD2] focus:border-[#0D4A52] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="f-weeks" className="block text-xs font-medium text-[#0F1C22] mb-1">
              Standard Dispatch Lead (Weeks)
            </label>
            <input
              id="f-weeks"
              type="number"
              min={1}
              max={52}
              value={draftWeeks}
              onChange={(e) => setDraftWeeks(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-[#C2CCD2] font-mono"
            />
          </div>
          <div className="flex items-end">
            <label className="inline-flex items-center gap-2.5 text-sm text-[#0F1C22] cursor-pointer pb-2">
              <input
                type="checkbox"
                checked={draftAccepting}
                onChange={(e) => setDraftAccepting(e.target.checked)}
                className="w-4 h-4 accent-[#0D4A52]"
              />
              Accepting new bespoke commissions
            </label>
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#0D4A52] text-white text-xs font-medium hover:bg-[#09373D] cursor-pointer"
            >
              Publish Settings
            </button>
          </div>
        </form>
      </section>

      {/* Commission Pipeline */}
      <section className="bg-white border border-[#DCE3E7] p-7">
        <h2 className="font-display text-2xl font-semibold text-[#0F1C22] mb-4">
          Live Commission Pipeline
        </h2>
        {orders.length === 0 ? (
          <p className="text-sm text-[#4B5D66]">No commissions in queue yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#DCE3E7] text-[#6A7C85]">
                  <th className="py-2.5 pr-4 font-medium">Order</th>
                  <th className="py-2.5 pr-4 font-medium">Customer</th>
                  <th className="py-2.5 pr-4 font-medium">Design &amp; Weaver</th>
                  <th className="py-2.5 pr-4 font-medium">Stage</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Amount</th>
                  <th className="py-2.5 text-right font-medium">Control</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => {
                  const next = getNextOrderStage(ord.stage);
                  const nextLabel = next ? ORDER_STAGES.find((s) => s.id === next)?.label : null;
                  return (
                    <tr key={ord.orderId} className="border-b border-[#EDF1F3] last:border-b-0">
                      <td className="py-3 pr-4 font-mono text-[#6A7C85]">{ord.orderId}</td>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-[#0F1C22]">{ord.customerName}</div>
                        <div className="text-[#6A7C85]">{ord.city}</div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="text-[#0F1C22]">{ord.designName}</div>
                        <div className="text-[#6A7C85]">{ord.weaverName}</div>
                      </td>
                      <td className="py-3 pr-4 capitalize text-[#0D4A52] font-medium">
                        {ord.stage.replace('_', ' ')} ({ord.status})
                      </td>
                      <td className="py-3 pr-4 font-mono text-right tabular-nums">{formatInr(ord.totalPrice)}</td>
                      <td className="py-3 text-right">
                        {ord.status === 'active' && nextLabel ? (
                          <button
                            type="button"
                            onClick={() => void handleAdvanceOrder(ord)}
                            className="px-3 py-1.5 bg-[#0D4A52] text-white text-[11px] hover:bg-[#09373D] whitespace-nowrap cursor-pointer"
                          >
                            Move to {nextLabel}
                          </button>
                        ) : (
                          <span className="text-[#6A7C85]">Complete</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Master Weaver Management */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-[#DCE3E7] p-7">
          <h2 className="font-display text-2xl font-semibold text-[#0F1C22] mb-4">
            Master Weaver Verification
          </h2>
          <div className="divide-y divide-[#EDF1F3]">
            {weavers.map((w) => (
              <div key={w.weaverId} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[#0F1C22]">{w.name}</div>
                  <div className="text-xs text-[#6A7C85]">
                    {w.cluster} · {w.specialty}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleToggleWeaverVerified(w)}
                  className={`px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                    w.verified
                      ? 'border-[#0D4A52] text-[#0D4A52] bg-[#F2F7F7]'
                      : 'border-[#C2CCD2] text-[#4B5D66]'
                  }`}
                >
                  {w.verified ? 'Verified' : 'Verify Studio'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={(e) => void handleAddWeaver(e)} className="lg:col-span-5 bg-white border border-[#DCE3E7] p-7 space-y-3.5">
          <h3 className="font-display text-xl font-semibold text-[#0F1C22] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#0D4A52]" />
            Add Verified Weaver
          </h3>
          <input
            type="text"
            required
            placeholder="Master weaver full name"
            value={wName}
            onChange={(e) => setWName(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-[#C2CCD2]"
          />
          <input
            type="text"
            required
            placeholder="Cluster (e.g. Salem, Tamil Nadu)"
            value={wCluster}
            onChange={(e) => setWCluster(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-[#C2CCD2]"
          />
          <input
            type="text"
            required
            placeholder="Specialty weave"
            value={wSpecialty}
            onChange={(e) => setWSpecialty(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-[#C2CCD2]"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min={0}
              max={80}
              value={wYears}
              onChange={(e) => setWYears(Number(e.target.value))}
              aria-label="Years experience"
              className="px-3 py-2 text-xs border border-[#C2CCD2] font-mono"
            />
            <input
              type="number"
              min={1}
              max={500}
              value={wLooms}
              onChange={(e) => setWLooms(Number(e.target.value))}
              aria-label="Loom count"
              className="px-3 py-2 text-xs border border-[#C2CCD2] font-mono"
            />
          </div>
          <textarea
            rows={2}
            required
            placeholder="Short studio craftsmanship bio"
            value={wBio}
            onChange={(e) => setWBio(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-[#C2CCD2]"
          />
          <button
            type="submit"
            className="w-full py-2.5 bg-[#0D4A52] text-white text-xs font-medium hover:bg-[#09373D] cursor-pointer"
          >
            Add Weaver Studio
          </button>
        </form>
      </section>

      {/* Primary Founder ONLY: Delegated Authorization Registry */}
      {isPrimaryFounder && (
        <section className="bg-white border border-[#B8863B]/50 p-7 space-y-5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0F1C22] flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#B8863B]" />
              Authorized Co-Admin Access Control
            </h2>
            <p className="text-xs text-[#4B5D66] mt-1">
              Only Primary Founder ({PRIMARY_FOUNDER_EMAIL}) can grant or revoke access to the Founder Console.
            </p>
          </div>

          <form onSubmit={(e) => void handleGrantAdmin(e)} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Firebase User UID"
              value={aUid}
              onChange={(e) => setAUid(e.target.value)}
              className="px-3 py-2 text-xs border border-[#C2CCD2] font-mono"
            />
            <input
              type="email"
              placeholder="Verified email address"
              value={aEmail}
              onChange={(e) => setAEmail(e.target.value)}
              className="px-3 py-2 text-xs border border-[#C2CCD2]"
            />
            <input
              type="text"
              placeholder="Full name"
              value={aName}
              onChange={(e) => setAName(e.target.value)}
              className="px-3 py-2 text-xs border border-[#C2CCD2]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#0B1B21] text-white text-xs font-medium hover:bg-[#122A33] cursor-pointer"
            >
              Authorize Account
            </button>
          </form>

          {admins.length > 0 && (
            <div className="divide-y divide-[#EDF1F3] border-t border-[#EDF1F3]">
              {admins.map((adm) => (
                <div key={adm.uid} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <span className="font-medium text-[#0F1C22]">{adm.name}</span>
                    <span className="mx-2 text-[#C2CCD2]">·</span>
                    <span className="font-mono text-[#4B5D66]">{adm.email}</span>
                    <span className="mx-2 text-[#C2CCD2]">·</span>
                    <span className="font-mono text-[#6A7C85]">{adm.uid}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Revoke ${adm.name}`}
                    onClick={() => void handleRevokeAdmin(adm.uid)}
                    className="p-1.5 text-[#7B2626] hover:bg-[#FBF2F2] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
