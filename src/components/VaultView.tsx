import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BorderWidth,
  DrapeStyle,
  MotifDensity,
  OrderStage,
  SareeConfig,
  ViewRoute,
} from '../data/catalog';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { formatInr } from '../utils/studioMath';
import { useAuth } from '../context/AuthContext';
import { SareeVisual } from './SareeVisual';

interface VaultViewProps {
  onLoadDesign: (config: SareeConfig) => void;
  onNavigate: (route: ViewRoute) => void;
}

interface SavedDesignDoc {
  designId: string;
  ownerId: string;
  name: string;
  fabricId: string;
  warpHex: string;
  weftHex: string;
  borderHex: string;
  palluHex: string;
  zariId: string;
  borderStyle: string;
  borderWidth: BorderWidth;
  motifId: string;
  motifDensity: MotifDensity;
  palluStyle: string;
  kuchuStyle: string;
  blouseStyle: string;
  drapeStyle: DrapeStyle;
  estimatedPrice: number;
  weavingDays: number;
  weightGrams: number;
  notes?: string;
}

interface SavedOrderDoc {
  orderId: string;
  designName: string;
  fabricName: string;
  weaverName: string;
  totalPrice: number;
  weavingDays: number;
  stage: OrderStage;
  status: 'active' | 'delivered' | 'cancelled';
  city: string;
}

export function VaultView({ onLoadDesign, onNavigate }: VaultViewProps) {
  const { user, authReady } = useAuth();
  const [designs, setDesigns] = useState<SavedDesignDoc[]>([]);
  const [orders, setOrders] = useState<SavedOrderDoc[]>([]);

  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) {
      setDesigns([]);
      setOrders([]);
      return;
    }

    const qDesigns = query(collection(db, 'designs'), where('ownerId', '==', uid), limit(30));
    const unsubDesigns = onSnapshot(
      qDesigns,
      (snap) => setDesigns(snap.docs.map((d) => d.data() as SavedDesignDoc)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'designs')
    );

    const qOrders = query(collection(db, 'orders'), where('customerId', '==', uid), limit(30));
    const unsubOrders = onSnapshot(
      qOrders,
      (snap) => setOrders(snap.docs.map((d) => d.data() as SavedOrderDoc)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    return () => {
      unsubDesigns();
      unsubOrders();
    };
  }, [authReady, uid]);

  const handleDeleteDesign = async (designId: string) => {
    try {
      await deleteDoc(doc(db, 'designs', designId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `designs/${designId}`);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'cancelled',
        notes: 'Cancelled by customer prior to vat dyeing.',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  if (!user) {
    return (
      <div className="max-w-[1000px] mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-4xl font-semibold text-[#0F1C22]">
          Private Design Vault
        </h1>
        <p className="mt-3 text-sm text-[#4B5D66] max-w-md mx-auto">
          Sign in to access your saved bespoke saree specifications, commission invoices, and private weaver notes.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="mt-6 px-6 py-3 bg-[#0D4A52] text-white text-sm font-medium hover:bg-[#09373D] cursor-pointer"
        >
          Sign In to Vault
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-14 space-y-14">
      <div className="pb-8 border-b border-[#DCE3E7] flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#0F1C22]">
            Your Design Vault
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5D66]">
            Owner-isolated bespoke drafts and active loom commissions for {user.displayName || user.email}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('studio')}
          className="px-5 py-2.5 text-xs font-medium bg-[#0D4A52] text-white hover:bg-[#09373D] cursor-pointer"
        >
          New Design
        </button>
      </div>

      {/* Saved Designs */}
      <section>
        <h2 className="text-sm font-semibold text-[#0F1C22] mb-5">
          Saved Saree Drafts ({designs.length})
        </h2>
        {designs.length === 0 ? (
          <div className="bg-white border border-[#DCE3E7] p-8 text-center text-sm text-[#4B5D66]">
            Your vault is empty. Create a custom weave in the Studio and click Save to Vault.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {designs.map((d) => {
              const cfg: SareeConfig = {
                name: d.name,
                fabricId: d.fabricId,
                warpHex: d.warpHex,
                weftHex: d.weftHex,
                borderHex: d.borderHex,
                palluHex: d.palluHex,
                zariId: d.zariId,
                borderStyle: d.borderStyle,
                borderWidth: d.borderWidth,
                motifId: d.motifId,
                motifDensity: d.motifDensity,
                palluStyle: d.palluStyle,
                kuchuStyle: d.kuchuStyle,
                blouseStyle: d.blouseStyle,
                drapeStyle: d.drapeStyle,
                notes: d.notes || '',
              };
              return (
                <article key={d.designId} className="bg-white border border-[#DCE3E7] flex flex-col">
                  <div className="aspect-[16/10] bg-[#0B1B21]">
                    <SareeVisual config={cfg} mode="swatch" zariSheen={false} className="w-full h-full" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-[#0F1C22]">{d.name}</h3>
                      <div className="text-xs text-[#6A7C85] mt-1 font-mono tabular-nums">
                        {formatInr(d.estimatedPrice)} · {d.weavingDays} days · {d.weightGrams}g
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#EDF1F3] flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadDesign(cfg);
                          onNavigate('studio');
                        }}
                        className="text-xs font-medium text-[#0D4A52] hover:underline cursor-pointer"
                      >
                        Open in Studio
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${d.name}`}
                        onClick={() => void handleDeleteDesign(d.designId)}
                        className="p-1.5 text-[#6A7C85] hover:text-[#7B2626] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Commission Orders */}
      <section className="pt-8 border-t border-[#DCE3E7]">
        <h2 className="text-sm font-semibold text-[#0F1C22] mb-5">
          Your Commissions ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <div className="bg-white border border-[#DCE3E7] p-8 text-center text-sm text-[#4B5D66]">
            No bespoke commissions placed yet.
          </div>
        ) : (
          <div className="overflow-x-auto bg-white border border-[#DCE3E7]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#DCE3E7] bg-[#F5F7F8] text-[#4B5D66]">
                  <th className="py-3 px-4 font-medium">Order ID</th>
                  <th className="py-3 px-4 font-medium">Design</th>
                  <th className="py-3 px-4 font-medium">Weaver</th>
                  <th className="py-3 px-4 font-medium">Stage</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord.orderId} className="border-b border-[#EDF1F3] last:border-b-0">
                    <td className="py-3 px-4 font-mono text-[#6A7C85]">{ord.orderId}</td>
                    <td className="py-3 px-4 font-medium text-[#0F1C22]">{ord.designName}</td>
                    <td className="py-3 px-4 text-[#4B5D66]">{ord.weaverName}</td>
                    <td className="py-3 px-4 capitalize text-[#0D4A52]">{ord.stage.replace('_', ' ')}</td>
                    <td className="py-3 px-4 capitalize text-[#4B5D66]">{ord.status}</td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">{formatInr(ord.totalPrice)}</td>
                    <td className="py-3 px-4 text-right">
                      {ord.status === 'active' && ord.stage === 'confirmed' ? (
                        <button
                          type="button"
                          onClick={() => void handleCancelOrder(ord.orderId)}
                          className="text-[#7B2626] hover:underline cursor-pointer"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-[#9EB0B8]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
