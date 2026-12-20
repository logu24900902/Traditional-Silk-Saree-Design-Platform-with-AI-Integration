import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ORDER_STAGES,
  OrderStage,
  SareeConfig,
  ViewRoute,
  WeaverProfile,
} from '../data/catalog';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { formatInr, getStageIndex, makeSafeDocId } from '../utils/studioMath';
import { useAuth } from '../context/AuthContext';

interface ConnectViewProps {
  weavers: WeaverProfile[];
  currentDesign: SareeConfig;
  onNavigate: (route: ViewRoute) => void;
}

interface ThreadDoc {
  threadId: string;
  customerId: string;
  customerName: string;
  weaverId: string;
  weaverName: string;
  designRefName?: string;
  lastMessage: string;
}

interface MessageDoc {
  messageId: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'weaver' | 'founder';
  body: string;
}

interface OrderDoc {
  orderId: string;
  designName: string;
  weaverName: string;
  fabricName: string;
  totalPrice: number;
  weavingDays: number;
  stage: OrderStage;
  status: 'active' | 'delivered' | 'cancelled';
  city: string;
}

export function ConnectView({ weavers, currentDesign, onNavigate }: ConnectViewProps) {
  const { user, authReady, isFounder } = useAuth();
  const [selectedWeaver, setSelectedWeaver] = useState<WeaverProfile | null>(weavers[0] ?? null);
  const [threads, setThreads] = useState<ThreadDoc[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageDoc[]>([]);
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [draftMsg, setDraftMsg] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const uid = user?.uid;

  useEffect(() => {
    if (!selectedWeaver && weavers.length > 0) {
      setSelectedWeaver(weavers[0]);
    }
  }, [weavers, selectedWeaver]);

  // Subscribe to user's consultation threads (or all for Founder)
  useEffect(() => {
    if (!authReady || !uid) {
      setThreads([]);
      setOrders([]);
      return;
    }

    const threadsQuery = isFounder
      ? query(collection(db, 'threads'), limit(30))
      : query(collection(db, 'threads'), where('customerId', '==', uid), limit(30));

    const unsubThreads = onSnapshot(
      threadsQuery,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as ThreadDoc);
        setThreads(list);
        if (!activeThreadId && list.length > 0) {
          setActiveThreadId(list[0].threadId);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'threads')
    );

    const ordersQuery = isFounder
      ? query(collection(db, 'orders'), limit(25))
      : query(collection(db, 'orders'), where('customerId', '==', uid), limit(25));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        setOrders(snap.docs.map((d) => d.data() as OrderDoc));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    return () => {
      unsubThreads();
      unsubOrders();
    };
  }, [authReady, uid, isFounder, activeThreadId]);

  // Subscribe to active thread messages
  useEffect(() => {
    if (!authReady || !uid || !activeThreadId) {
      setMessages([]);
      return;
    }
    const q = query(
      collection(db, 'threads', activeThreadId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(50)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(snap.docs.map((d) => d.data() as MessageDoc));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `threads/${activeThreadId}/messages`)
    );
    return unsub;
  }, [authReady, uid, activeThreadId]);

  const handleStartOrSelectThread = (weaver: WeaverProfile) => {
    setSelectedWeaver(weaver);
    const existing = threads.find((t) => t.weaverId === weaver.weaverId && t.customerId === uid);
    setActiveThreadId(existing ? existing.threadId : null);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    if (!user) {
      setSendError('Sign in to start a live consultation with a master weaver.');
      return;
    }
    const body = draftMsg.trim();
    if (!body) return;
    if (!selectedWeaver) return;

    setIsSending(true);
    try {
      let tid = activeThreadId;
      if (!tid) {
        tid = makeSafeDocId('thr');
        await setDoc(doc(db, 'threads', tid), {
          threadId: tid,
          customerId: user.uid,
          customerName: (user.displayName || user.email?.split('@')[0] || 'Customer').slice(0, 80),
          weaverId: selectedWeaver.weaverId,
          weaverName: selectedWeaver.name.slice(0, 80),
          designRefName: currentDesign.name.slice(0, 100),
          lastMessage: body.slice(0, 400),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setActiveThreadId(tid);
      } else {
        await updateDoc(doc(db, 'threads', tid), {
          lastMessage: body.slice(0, 400),
          updatedAt: serverTimestamp(),
        });
      }

      const mid = makeSafeDocId('msg');
      await setDoc(doc(db, 'threads', tid, 'messages', mid), {
        messageId: mid,
        senderId: user.uid,
        senderName: (user.displayName || user.email?.split('@')[0] || 'Customer').slice(0, 80),
        senderRole: isFounder ? 'founder' : 'customer',
        body: body.slice(0, 800),
        createdAt: serverTimestamp(),
      });
      setDraftMsg('');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'threads');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-14 space-y-16">
      {/* Header */}
      <div className="pb-8 border-b border-[#DCE3E7]">
        <h1 className="font-display text-4xl font-semibold text-[#0F1C22]">
          Connect with Verified Weavers
        </h1>
        <p className="mt-2 text-sm text-[#4B5D66] max-w-[60ch]">
          Discuss yarn dye shade matches, zari weights, and border spacing directly with master handloom studios, then track your order through all five weaving milestones.
        </p>
      </div>

      {/* Weaver Directory + Live Chat Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-xs font-medium text-[#6A7C85] mb-3">
            Verified Handloom Studios ({weavers.length})
          </h2>
          {weavers.map((weaver) => {
            const isSelected = selectedWeaver?.weaverId === weaver.weaverId;
            return (
              <button
                key={weaver.weaverId}
                type="button"
                onClick={() => handleStartOrSelectThread(weaver)}
                className={`w-full text-left p-5 border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#0D4A52] bg-[#F2F7F7]'
                    : 'border-[#DCE3E7] bg-white hover:border-[#9EB0B8]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#0F1C22] flex items-center gap-1.5">
                      {weaver.name}
                      {weaver.verified && <ShieldCheck className="w-4 h-4 text-[#0D4A52]" />}
                    </div>
                    <div className="text-xs text-[#6A7C85] mt-0.5">{weaver.cluster}</div>
                  </div>
                  <span className="font-mono text-[11px] text-[#0D4A52] tabular-nums shrink-0">
                    {weaver.yearsExperience} yrs
                  </span>
                </div>
                <p className="text-xs text-[#4B5D66] mt-2 leading-relaxed">{weaver.bio}</p>
                <div className="mt-3 text-[11px] text-[#6A7C85]">
                  {weaver.specialty} · {weaver.loomCount} looms · {weaver.completedSarees} woven
                </div>
              </button>
            );
          })}
        </div>

        {/* Consultation Chat Panel */}
        <div className="lg:col-span-7 bg-white border border-[#DCE3E7] flex flex-col min-h-[500px]">
          <div className="p-5 border-b border-[#DCE3E7] flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-[#0F1C22] flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#0D4A52]" />
                {selectedWeaver ? selectedWeaver.name : 'Select a Weaver'}
              </div>
              <div className="text-xs text-[#6A7C85] mt-0.5">
                Design reference: {currentDesign.name}
              </div>
            </div>
            {threads.length > 1 && (
              <select
                aria-label="Switch conversation thread"
                value={activeThreadId || ''}
                onChange={(e) => setActiveThreadId(e.target.value || null)}
                className="text-xs border border-[#C2CCD2] px-2.5 py-1.5 bg-white"
              >
                {threads.map((t) => (
                  <option key={t.threadId} value={t.threadId}>
                    {isFounder ? `${t.customerName} ↔ ${t.weaverName}` : t.weaverName}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px] bg-[#F5F7F8]">
            {!user ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-14">
                <p className="text-sm text-[#4B5D66] max-w-sm">
                  Sign in with your customer or weaver account to message {selectedWeaver?.name || 'a verified master weaver'}.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="mt-4 px-5 py-2.5 text-xs font-medium bg-[#0D4A52] text-white hover:bg-[#09373D] cursor-pointer"
                >
                  Sign In to Chat
                </button>
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center py-14">
                <p className="text-xs text-[#6A7C85] max-w-xs">
                  No messages yet. Ask about shade dye matching, pure zari gram weight, or delivery dates for your design.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const mine = msg.senderId === user.uid;
                return (
                  <div key={msg.messageId} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[80%] px-4 py-2.5 text-xs leading-relaxed border ${
                        mine
                          ? 'bg-[#0D4A52] text-white border-[#0D4A52]'
                          : 'bg-white text-[#0F1C22] border-[#DCE3E7]'
                      }`}
                    >
                      <div className={`text-[10px] mb-1 ${mine ? 'text-white/70' : 'text-[#6A7C85]'}`}>
                        {msg.senderName} · {msg.senderRole}
                      </div>
                      <p>{msg.body}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={(e) => void handleSendMessage(e)} className="p-4 border-t border-[#DCE3E7] bg-white">
            {sendError && (
              <div role="alert" className="mb-2 text-xs text-[#7B2626]">
                {sendError}
              </div>
            )}
            <div className="flex items-center gap-2.5">
              <label htmlFor="chat-input" className="sr-only">
                Message master weaver
              </label>
              <input
                id="chat-input"
                type="text"
                maxLength={800}
                value={draftMsg}
                onChange={(e) => setDraftMsg(e.target.value)}
                disabled={!user || isSending}
                placeholder={user ? 'Write a message about dye colors, borders, or delivery...' : 'Sign in to send a message'}
                className="flex-1 px-3.5 py-2.5 text-sm border border-[#C2CCD2] focus:border-[#0D4A52] focus:outline-none disabled:bg-[#F5F7F8]"
              />
              <button
                type="submit"
                disabled={!user || isSending || !draftMsg.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0D4A52] text-white text-xs font-medium hover:bg-[#09373D] disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Send
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Step 5: Live Weaving-to-Doorstep Order Tracker */}
      <section className="pt-8 border-t border-[#DCE3E7]">
        <h2 className="font-display text-3xl font-semibold text-[#0F1C22]">
          Weaving to Doorstep Tracker
        </h2>
        <p className="mt-1.5 text-sm text-[#4B5D66]">
          Track active bespoke commissions from vat dyeing and loom weaving through Silk Mark QC and insured delivery.
        </p>

        {!user ? (
          <div className="mt-6 bg-white border border-[#DCE3E7] p-8 text-center">
            <p className="text-sm text-[#4B5D66]">
              Sign in to view your live weaving milestones and commission receipts.
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-6 bg-white border border-[#DCE3E7] p-8 text-center">
            <p className="text-sm text-[#4B5D66]">
              No active loom commissions yet. Customize a saree in the Studio and select Commission Loom to start tracking.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="mt-4 px-5 py-2.5 text-xs font-medium bg-[#0D4A52] text-white hover:bg-[#09373D] cursor-pointer"
            >
              Open Design Studio
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {orders.map((order) => {
              const idx = getStageIndex(order.stage);
              return (
                <div key={order.orderId} className="bg-white border border-[#DCE3E7] p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EDF1F3]">
                    <div>
                      <div className="text-xs font-mono text-[#6A7C85]">
                        {order.orderId} · {order.weaverName} · {order.city}
                      </div>
                      <h3 className="text-lg font-semibold text-[#0F1C22] mt-1 font-sans">
                        {order.designName}
                      </h3>
                      <div className="text-xs text-[#4B5D66] mt-0.5">{order.fabricName}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-base font-medium text-[#0F1C22] tabular-nums">
                        {formatInr(order.totalPrice)}
                      </div>
                      <div className="text-xs text-[#0D4A52] mt-0.5 capitalize">
                        Status: {order.status}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-5 gap-4">
                    {ORDER_STAGES.map((st, sIdx) => {
                      const done = sIdx <= idx && order.status !== 'cancelled';
                      return (
                        <div key={st.id} className="flex sm:flex-col items-start gap-2.5">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center border text-xs font-mono shrink-0 ${
                              done
                                ? 'bg-[#0D4A52] border-[#B8863B] text-white'
                                : 'bg-[#F5F7F8] border-[#C2CCD2] text-[#6A7C85]'
                            }`}
                          >
                            {done ? <CheckCircle2 className="w-4 h-4" /> : sIdx + 1}
                          </div>
                          <div>
                            <div className={`text-xs font-semibold ${done ? 'text-[#0F1C22]' : 'text-[#6A7C85]'}`}>
                              {st.label}
                            </div>
                            <div className="text-[11px] text-[#6A7C85] mt-0.5">{st.detail}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
