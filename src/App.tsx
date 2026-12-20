import React, { useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs, limit, query } from 'firebase/firestore';
import {
  DEFAULT_CONFIG,
  DEFAULT_WEAVERS,
  SareeConfig,
  ViewRoute,
  WeaverProfile,
} from './data/catalog';
import { db } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { TopNav } from './components/TopNav';
import { HomeView } from './components/HomeView';
import { StudioView } from './components/StudioView';
import { ArchivesView } from './components/ArchivesView';
import { ConnectView } from './components/ConnectView';
import { VaultView } from './components/VaultView';
import { FounderView } from './components/FounderView';
import { LoginView } from './components/LoginView';
import { Footer } from './components/Footer';

function getInitialRoute(): ViewRoute {
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'studio';
  const view = params.get('view') as ViewRoute | null;
  if (view && ['home', 'studio', 'archives', 'connect', 'vault', 'founder', 'login'].includes(view)) {
    return view;
  }
  return 'home';
}

function StudioApp() {
  const [route, setRoute] = useState<ViewRoute>(getInitialRoute);
  const [config, setConfig] = useState<SareeConfig>(DEFAULT_CONFIG);
  const [weavers, setWeavers] = useState<WeaverProfile[]>(DEFAULT_WEAVERS);
  const [announcement, setAnnouncement] = useState(
    'Direct Kanchipuram & Salem handloom commissions open for the 2026–2027 bridal season'
  );
  const [founderMessage, setFounderMessage] = useState(
    'Every saree leaves our studio directly from the weaver’s loom with verified Silk Mark purity.'
  );
  const [dispatchLeadWeeks, setDispatchLeadWeeks] = useState(4);
  const [acceptingCommissions, setAcceptingCommissions] = useState(true);

  useEffect(() => {
    const loadPublicData = async () => {
      try {
        const settingsSnap = await getDoc(doc(db, 'houseSettings', 'public'));
        if (settingsSnap.exists()) {
          const data = settingsSnap.data() as {
            announcement?: string;
            founderMessage?: string;
            dispatchLeadWeeks?: number;
            acceptingCommissions?: boolean;
          };
          if (typeof data.announcement === 'string') setAnnouncement(data.announcement);
          if (typeof data.founderMessage === 'string') setFounderMessage(data.founderMessage);
          if (typeof data.dispatchLeadWeeks === 'number') setDispatchLeadWeeks(data.dispatchLeadWeeks);
          if (typeof data.acceptingCommissions === 'boolean') {
            setAcceptingCommissions(data.acceptingCommissions);
          }
        }
      } catch {
        // Default public banner stays active before Founder initializes settings doc
      }

      try {
        const weaverSnap = await getDocs(query(collection(db, 'weavers'), limit(25)));
        if (!weaverSnap.empty) {
          setWeavers(weaverSnap.docs.map((d) => d.data() as WeaverProfile));
        }
      } catch {
        // Fallback to curated master weaver showcase until Founder syncs Firestore
      }
    };
    void loadPublicData();
  }, [route]);

  const navigate = (next: ViewRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7F8] text-[#0F1C22]">
      <TopNav activeRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        {route === 'home' && (
          <HomeView
            announcement={announcement}
            dispatchLeadWeeks={dispatchLeadWeeks}
            acceptingCommissions={acceptingCommissions}
            onNavigate={navigate}
            onLoadDesign={setConfig}
          />
        )}
        {route === 'studio' && (
          <StudioView
            config={config}
            weavers={weavers}
            onChangeConfig={setConfig}
            onNavigate={navigate}
          />
        )}
        {route === 'archives' && (
          <ArchivesView onLoadDesign={setConfig} onNavigate={navigate} />
        )}
        {route === 'connect' && (
          <ConnectView weavers={weavers} currentDesign={config} onNavigate={navigate} />
        )}
        {route === 'vault' && (
          <VaultView onLoadDesign={setConfig} onNavigate={navigate} />
        )}
        {route === 'founder' && (
          <FounderView
            weavers={weavers}
            announcement={announcement}
            founderMessage={founderMessage}
            dispatchLeadWeeks={dispatchLeadWeeks}
            acceptingCommissions={acceptingCommissions}
            onNavigate={navigate}
          />
        )}
        {route === 'login' && <LoginView onNavigate={navigate} />}
      </main>

      {route !== 'login' && <Footer onNavigate={navigate} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StudioApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
