import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { AuthPage } from './components/auth/AuthPage';
import { FourColorLoader } from './components/common/FourColorLoader';
import { PageTransition } from './components/common/MotionPrimitives';
import { NetworkStatusBanner } from './components/common/NetworkStatusBanner';
import { ToastBanner, type ToastMessage } from './components/common/ToastBanner';
import { MyProfileView, SettingsView } from './components/dashboard/AccountViews';
import { DashboardOverview } from './components/dashboard/DashboardOverview';
import { ItemsDirectoryView } from './components/dashboard/ItemsDirectoryView';
import { NotificationsView } from './components/dashboard/NotificationsView';
import { RecoveryRequestsView } from './components/dashboard/RecoveryRequestsView';
import { ItemDetailModal } from './components/items/ItemDetailModal';
import { LandingPage } from './components/landing/LandingPage';
import { TopNav } from './components/layout/TopNav';
import { WorkspaceShell } from './components/layout/WorkspaceShell';
import { ExploreMapView } from './components/map/ExploreMapView';
import { AIMatchCentre } from './components/matching/AIMatchCentre';
import { ReportItemForm } from './components/reporting/ReportItemForm';
import { useAuth } from './contexts/AuthContext';
import {
  CURRENT_DEMO_USER,
  INITIAL_ACTIVITY,
  INITIAL_ITEMS,
  INITIAL_MATCHES,
  INITIAL_NOTIFICATIONS,
  INITIAL_RECOVERY_REQUESTS,
} from './data/mockData';
import { useNetworkStatus } from './hooks/useNetworkStatus';
import {
  canViewExactLocation,
  deriveApproximateLocation,
} from './services/locationService';
import { generateLocalCandidateMatches } from './services/platformAdapters';
import type {
  ActivityEntry,
  AppNotification,
  AppView,
  DashboardTab,
  MatchCandidate,
  NewItemFormPayload,
  RecoveryRequest,
  RecoveryRequestStatus,
  ReportedItem,
  UserPreferences,
} from './types/domain';

interface PendingDestination {
  view: AppView;
  tab?: DashboardTab;
}

function isProtectedView(view: AppView): boolean {
  return (
    view === 'dashboard' ||
    view === 'report-lost' ||
    view === 'report-found'
  );
}

export function App() {
  const { user, loading: authLoading, logOut } = useAuth();

  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [pendingDestination, setPendingDestination] =
    useState<PendingDestination | null>(null);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');

  const [items, setItems] = useState<ReportedItem[]>(INITIAL_ITEMS);
  const [matches, setMatches] = useState<MatchCandidate[]>(INITIAL_MATCHES);
  const [recoveryRequests, setRecoveryRequests] = useState<RecoveryRequest[]>(
    INITIAL_RECOVERY_REQUESTS
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [activity, setActivity] = useState<ActivityEntry[]>(INITIAL_ACTIVITY);
  const [preferences, setPreferences] = useState<UserPreferences>({
    defaultScope: 'campus',
    publicLocationPrivacy: true,
    matchNotifications: true,
    recoveryNotifications: true,
  });

  const [selectedItem, setSelectedItem] = useState<ReportedItem | null>(null);
  const [focusMatchItemId, setFocusMatchItemId] = useState<string | null>(null);
  const [focusMatchId, setFocusMatchId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const network = useNetworkStatus();

  const showToast = useCallback(
    (title: string, tone: ToastMessage['tone'] = 'success') => {
      setToast({ id: `${Date.now()}`, title, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const userDisplayName =
    user?.displayName?.trim() ||
    user?.email?.split('@')[0] ||
    CURRENT_DEMO_USER.name;
  const userEmail = user?.email || CURRENT_DEMO_USER.email;
  const userFirstName = userDisplayName.split(/\s+/)[0] || userDisplayName;
  const userInitials = (() => {
    const parts = userDisplayName.split(/[\s@._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return userDisplayName.slice(0, 2).toUpperCase();
  })();

  const handleNavigateView = (view: AppView, tab?: DashboardTab) => {
    if (isProtectedView(view) && !user) {
      setPendingDestination({ view, tab });
      setCurrentView('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view === 'auth') {
      if (user) {
        setCurrentView('dashboard');
        setActiveTab('overview');
      } else {
        setPendingDestination(null);
        setCurrentView('auth');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setCurrentView(view);
    if (tab) {
      setActiveTab(tab);
    } else if (view === 'explore-map') {
      setActiveTab('explore-map');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSignIn = () => {
    if (user) {
      setCurrentView('dashboard');
      setActiveTab('overview');
    } else {
      setPendingDestination(null);
      setCurrentView('auth');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthenticated = () => {
    const target = pendingDestination ?? {
      view: 'dashboard' as AppView,
      tab: 'overview' as DashboardTab,
    };
    setPendingDestination(null);
    setCurrentView(target.view);
    if (target.tab) {
      setActiveTab(target.tab);
    } else if (target.view === 'dashboard') {
      setActiveTab('overview');
    }
    showToast('Signed in successfully.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      setPendingDestination(null);
      setSelectedItem(null);
      if (isProtectedView(currentView)) {
        setCurrentView('landing');
      }
      showToast('Signed out.', 'info');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      showToast('Could not sign out. Please try again.', 'info');
    }
  };

  const handleInspectItemMatches = (itemId: string) => {
    setFocusMatchItemId(itemId);
    setFocusMatchId(null);
    if (!user) {
      setPendingDestination({ view: 'dashboard', tab: 'matches' });
      setCurrentView('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setCurrentView('dashboard');
    setActiveTab('matches');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectSpecificMatch = (matchId: string) => {
    setFocusMatchId(matchId);
    setFocusMatchItemId(null);
    if (!user) {
      setPendingDestination({ view: 'dashboard', tab: 'matches' });
      setCurrentView('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setCurrentView('dashboard');
    setActiveTab('matches');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitReport = (payload: NewItemFormPayload): ReportedItem => {
    const newId = `${payload.type}-${Date.now()}`;
    const provisionalItem: ReportedItem = {
      id: newId,
      type: payload.type,
      title: payload.title,
      category: payload.category,
      description: payload.description,
      location: payload.location,
      locationName: payload.locationName,
      approximateLocation: deriveApproximateLocation(payload.locationName),
      latitude: payload.latitude,
      longitude: payload.longitude,
      locationVisibility: preferences.publicLocationPrivacy
        ? payload.locationVisibility
        : 'authorized_exact',
      locationAccuracy: payload.locationAccuracy,
      scope: payload.scope,
      date: payload.date,
      imageUrl: payload.imageUrl,
      status: 'active',
      ownerId: CURRENT_DEMO_USER.id,
      reporterName: userDisplayName,
      createdAt: 'Just now',
      privateClue: payload.privateClue || undefined,
      tags: payload.title.toLowerCase().split(/\s+/).slice(0, 4),
    };

    const generatedMatches = generateLocalCandidateMatches(
      provisionalItem,
      items
    );

    const finalItem: ReportedItem = {
      ...provisionalItem,
      status: generatedMatches.length > 0 ? 'matching' : 'active',
    };

    setItems((prev) => [finalItem, ...prev]);

    if (generatedMatches.length > 0 && preferences.matchNotifications) {
      setMatches((prev) => [...generatedMatches, ...prev]);
      const topMatch = generatedMatches[0];
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          type: 'match_found',
          title: `${generatedMatches.length} candidate match${
            generatedMatches.length > 1 ? 'es' : ''
          } for ${finalItem.title}`,
          message: `Top candidate ranked at ${topMatch.score}%. Open AI Match Centre to compare visually.`,
          timestamp: 'Just now',
          read: false,
          targetTab: 'matches',
          relatedId: topMatch.id,
        },
        ...prev,
      ]);
    } else if (generatedMatches.length > 0) {
      setMatches((prev) => [...generatedMatches, ...prev]);
    }

    setActivity((prev) => [
      {
        id: `act-${Date.now()}`,
        title: `Submitted ${payload.type} item report`,
        detail: `${finalItem.title} (${finalItem.scope})`,
        timestamp: 'Just now',
        accent: payload.type === 'lost' ? 'red' : 'green',
      },
      ...prev,
    ]);

    showToast(
      `${payload.type === 'lost' ? 'Lost' : 'Found'} report added to your workspace.`
    );
    return finalItem;
  };

  const handleMarkItemResolved = (itemId: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, status: 'resolved' } : item
      )
    );
    const target = items.find((i) => i.id === itemId);
    if (target) {
      setActivity((prev) => [
        {
          id: `act-${Date.now()}`,
          title: 'Item marked as returned',
          detail: target.title,
          timestamp: 'Just now',
          accent: 'green',
        },
        ...prev,
      ]);
    }
    showToast('Item marked as safely returned.');
  };

  const handleToggleSaveMatch = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? { ...m, status: m.status === 'saved' ? 'unreviewed' : 'saved' }
          : m
      )
    );
    showToast('Updated candidate bookmark.', 'info');
  };

  const handleDismissMatch = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, status: 'dismissed' } : m))
    );
    showToast('Candidate dismissed from this item.', 'info');
  };

  const handleSubmitClaim = (
    matchId: string,
    clueResponse: string,
    notes: string
  ) => {
    const match = matches.find((m) => m.id === matchId);
    if (!match) return;
    const source = items.find((i) => i.id === match.sourceItemId);
    const candidate = items.find((i) => i.id === match.candidateItemId);
    if (!source || !candidate) return;

    const newReq: RecoveryRequest = {
      id: `req-${Date.now()}`,
      matchId,
      lostItemId: source.type === 'lost' ? source.id : candidate.id,
      foundItemId: source.type === 'found' ? source.id : candidate.id,
      direction: source.type === 'lost' ? 'outgoing' : 'incoming',
      counterpartyName: candidate.reporterName,
      status: 'under_review',
      verificationPrompt:
        'Describe a hidden engraving, internal label, or unique ownership clue.',
      submittedClueResponse: clueResponse,
      meetupLocation: candidate.approximateLocation,
      updatedAt: 'Just now',
      notes:
        notes ||
        'Verification clue submitted through AI Match Centre. Awaiting counterparty confirmation.',
    };

    setRecoveryRequests((prev) => [newReq, ...prev]);
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId ? { ...m, status: 'claim_requested' } : m
      )
    );
    setItems((prev) =>
      prev.map((i) =>
        i.id === source.id ? { ...i, status: 'claim_pending' } : i
      )
    );
    if (preferences.recoveryNotifications) {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          type: 'recovery_update',
          title: `Verification request sent for ${source.title}`,
          message: `Your clue was shared privately with ${candidate.reporterName}.`,
          timestamp: 'Just now',
          read: false,
          targetTab: 'recovery',
          relatedId: newReq.id,
        },
        ...prev,
      ]);
    }
    setActivity((prev) => [
      {
        id: `act-${Date.now()}`,
        title: 'Verification request submitted',
        detail: `${source.title} (${match.score}% candidate)`,
        timestamp: 'Just now',
        accent: 'blue',
      },
      ...prev,
    ]);
    showToast('Verification request submitted! Track it in Recovery Requests.');
  };

  const handleUpdateRecoveryStatus = (
    requestId: string,
    nextStatus: RecoveryRequestStatus,
    meetupLocation?: string
  ) => {
    const targetReq = recoveryRequests.find((r) => r.id === requestId);
    setRecoveryRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        let nextNotes = req.notes;
        if (nextStatus === 'meetup_scheduled') {
          nextNotes = `Ownership clue confirmed. Pickup arranged at ${
            meetupLocation || req.meetupLocation || 'designated desk'
          }.`;
        } else if (nextStatus === 'returned') {
          nextNotes = 'Item safely verified and returned to its owner.';
        } else if (nextStatus === 'declined') {
          nextNotes =
            'Verification clue did not match hidden details. Candidate reopened.';
        } else if (nextStatus === 'approved') {
          nextNotes =
            'Reviewer approved claim. Exact pickup location is now authorized.';
        }
        return {
          ...req,
          status: nextStatus,
          meetupLocation: meetupLocation ?? req.meetupLocation,
          updatedAt: 'Just now',
          notes: nextNotes,
        };
      })
    );

    if (targetReq && nextStatus === 'returned') {
      setItems((prev) =>
        prev.map((item) =>
          item.id === targetReq.lostItemId || item.id === targetReq.foundItemId
            ? { ...item, status: 'resolved' }
            : item
        )
      );
      setMatches((prev) =>
        prev.map((m) =>
          m.id === targetReq.matchId ? { ...m, ownershipVerified: true } : m
        )
      );
    }

    setActivity((prev) => [
      {
        id: `act-${Date.now()}`,
        title: `Recovery request marked ${nextStatus.replace('_', ' ')}`,
        detail: `Claim ${requestId} updated`,
        timestamp: 'Just now',
        accent:
          nextStatus === 'returned'
            ? 'green'
            : nextStatus === 'declined'
            ? 'red'
            : 'blue',
      },
      ...prev,
    ]);

    showToast('Recovery request status updated.');
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const unreviewedMatches = matches.filter(
    (m) => m.status === 'unreviewed'
  ).length;
  const myLostCount = items.filter(
    (i) => i.ownerId === CURRENT_DEMO_USER.id && i.type === 'lost'
  ).length;
  const myFoundCount = items.filter(
    (i) => i.ownerId === CURRENT_DEMO_USER.id && i.type === 'found'
  ).length;
  const returnedCount =
    items.filter(
      (i) => i.ownerId === CURRENT_DEMO_USER.id && i.status === 'resolved'
    ).length + recoveryRequests.filter((r) => r.status === 'returned').length;
  const pendingRecovery = recoveryRequests.filter(
    (r) => r.status !== 'returned' && r.status !== 'declined'
  ).length;

  const getMatchCountForItem = (itemId: string) =>
    matches.filter(
      (m) =>
        (m.sourceItemId === itemId || m.candidateItemId === itemId) &&
        m.status !== 'dismissed'
    ).length;

  const renderWorkspaceContent = () => {
    if (currentView === 'report-lost') {
      return (
        <ReportItemForm
          key="report-lost"
          mode="lost"
          defaultScope={preferences.defaultScope}
          onSubmitReport={handleSubmitReport}
          onCancel={() => handleNavigateView('dashboard', 'my-lost')}
          onViewInDashboard={() => handleNavigateView('dashboard', 'my-lost')}
          onInspectMatches={handleInspectItemMatches}
        />
      );
    }

    if (currentView === 'report-found') {
      return (
        <ReportItemForm
          key="report-found"
          mode="found"
          defaultScope={preferences.defaultScope}
          onSubmitReport={handleSubmitReport}
          onCancel={() => handleNavigateView('dashboard', 'my-found')}
          onViewInDashboard={() => handleNavigateView('dashboard', 'my-found')}
          onInspectMatches={handleInspectItemMatches}
        />
      );
    }

    if (currentView === 'explore-map' || activeTab === 'explore-map') {
      return (
        <ExploreMapView
          items={items}
          matches={matches}
          recoveryRequests={recoveryRequests}
          currentUserId={CURRENT_DEMO_USER.id}
          externalSearchQuery={globalSearchQuery}
          onSelectItem={(item) => setSelectedItem(item)}
          onInspectMatches={handleInspectItemMatches}
        />
      );
    }

    switch (activeTab) {
      case 'overview':
        return (
          <DashboardOverview
            items={items}
            matches={matches}
            recoveryRequests={recoveryRequests}
            activity={activity}
            currentUserId={CURRENT_DEMO_USER.id}
            userFirstName={userFirstName}
            onNavigateView={handleNavigateView}
            onSwitchTab={(tab) => setActiveTab(tab)}
            onSelectItem={(item) => setSelectedItem(item)}
            onInspectMatch={handleInspectSpecificMatch}
          />
        );
      case 'my-lost':
        return (
          <ItemsDirectoryView
            reportType="lost"
            items={items}
            matches={matches}
            currentUserId={CURRENT_DEMO_USER.id}
            onSelectItem={(item) => setSelectedItem(item)}
            onInspectMatches={handleInspectItemMatches}
            onCreateNew={() => handleNavigateView('report-lost')}
          />
        );
      case 'my-found':
        return (
          <ItemsDirectoryView
            reportType="found"
            items={items}
            matches={matches}
            currentUserId={CURRENT_DEMO_USER.id}
            onSelectItem={(item) => setSelectedItem(item)}
            onInspectMatches={handleInspectItemMatches}
            onCreateNew={() => handleNavigateView('report-found')}
          />
        );
      case 'matches':
        return (
          <AIMatchCentre
            items={items}
            matches={matches}
            currentUserId={CURRENT_DEMO_USER.id}
            focusItemId={focusMatchItemId}
            focusMatchId={focusMatchId}
            onSelectFocusItem={(itemId) => {
              setFocusMatchItemId(itemId);
              setFocusMatchId(null);
            }}
            onSelectFocusMatch={(matchId) => {
              setFocusMatchId(matchId);
            }}
            onToggleSaveMatch={handleToggleSaveMatch}
            onDismissMatch={handleDismissMatch}
            onSubmitClaim={handleSubmitClaim}
          />
        );
      case 'notifications':
        return (
          <NotificationsView
            notifications={notifications}
            onMarkRead={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n))
              )
            }
            onMarkAllRead={() => {
              setNotifications((prev) =>
                prev.map((n) => ({ ...n, read: true }))
              );
              showToast('All notifications marked as read.', 'info');
            }}
            onDismissNotification={(id) =>
              setNotifications((prev) => prev.filter((n) => n.id !== id))
            }
            onOpenTarget={(tab, relatedId) => {
              if (tab === 'matches' && relatedId) {
                handleInspectSpecificMatch(relatedId);
              } else {
                setActiveTab(tab);
              }
            }}
          />
        );
      case 'recovery':
        return (
          <RecoveryRequestsView
            requests={recoveryRequests}
            items={items}
            onUpdateStatus={handleUpdateRecoveryStatus}
          />
        );
      case 'profile':
        return (
          <MyProfileView
            lostCount={myLostCount}
            foundCount={myFoundCount}
            returnedCount={returnedCount}
            userDisplayName={userDisplayName}
            userEmail={userEmail}
            userInitials={userInitials}
            isFirebaseAuthenticated={Boolean(user)}
            onSignOut={() => void handleSignOut()}
          />
        );
      case 'settings':
        return (
          <SettingsView
            preferences={preferences}
            isFirebaseAuthenticated={Boolean(user)}
            onUpdatePreferences={(next) => {
              setPreferences(next);
              showToast('Preferences updated.', 'info');
            }}
          />
        );
    }
  };

  const renderMainScreen = () => {
    // Wait for Firebase session check before showing protected content or auth screen
    if (authLoading && (isProtectedView(currentView) || currentView === 'auth')) {
      return (
        <div
          key="auth-loading"
          className="flex min-h-screen items-center justify-center p-6"
        >
          <div className="w-full max-w-md">
            <FourColorLoader
              variant="full-page"
              message="Preparing your workspace..."
              subtext="Verifying your authentication session."
            />
          </div>
        </div>
      );
    }

    // Protected route guard: redirect unauthenticated access to AuthPage
    if (!user && (currentView === 'auth' || isProtectedView(currentView))) {
      return (
        <PageTransition key="auth-screen">
          <AuthPage
            onNavigateView={(view) => handleNavigateView(view)}
            onAuthenticated={handleAuthenticated}
          />
        </PageTransition>
      );
    }

    if (currentView === 'landing') {
      return (
        <PageTransition key="landing-shell">
          <TopNav
            currentView={currentView}
            activeTab={activeTab}
            unreadNotifications={unreadNotifications}
            unreviewedMatches={unreviewedMatches}
            user={user}
            authLoading={authLoading}
            onNavigateView={handleNavigateView}
            onSignIn={handleOpenSignIn}
            onSignOut={() => void handleSignOut()}
          />
          <LandingPage onNavigateView={handleNavigateView} />
        </PageTransition>
      );
    }

    // Public Explore Map when signed out (without protected WorkspaceShell)
    if (currentView === 'explore-map' && !user) {
      return (
        <PageTransition key="public-explore-map">
          <TopNav
            currentView={currentView}
            activeTab={activeTab}
            unreadNotifications={unreadNotifications}
            unreviewedMatches={unreviewedMatches}
            user={user}
            authLoading={authLoading}
            onNavigateView={handleNavigateView}
            onSignIn={handleOpenSignIn}
            onSignOut={() => void handleSignOut()}
          />
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <ExploreMapView
              items={items}
              matches={matches}
              recoveryRequests={recoveryRequests}
              currentUserId="__public_guest__"
              externalSearchQuery={globalSearchQuery}
              onSelectItem={(item) => setSelectedItem(item)}
              onInspectMatches={handleInspectItemMatches}
            />
          </main>
        </PageTransition>
      );
    }

    // Authenticated workspace (Dashboard, Explore Map, Report Lost, Report Found)
    return (
      <WorkspaceShell
        key="workspace-shell"
        currentView={currentView}
        activeTab={activeTab}
        searchQuery={globalSearchQuery}
        userDisplayName={userDisplayName}
        userEmail={userEmail}
        userInitials={userInitials}
        onSearchChange={(val) => setGlobalSearchQuery(val)}
        onSearchSubmit={() => {
          setCurrentView('explore-map');
          setActiveTab('explore-map');
        }}
        onNavigateView={handleNavigateView}
        onSignOut={() => void handleSignOut()}
        counts={{
          lost: myLostCount,
          found: myFoundCount,
          matches: matches.filter((m) => m.status !== 'dismissed').length,
          unreadNotifications,
          pendingRecovery,
        }}
      >
        {renderWorkspaceContent()}
      </WorkspaceShell>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-app-gradient text-slate-900">
        <NetworkStatusBanner
          isOnline={network.isOnline}
          showReconnected={network.showReconnected}
          onDismissReconnected={network.dismissReconnected}
        />

        <AnimatePresence mode="wait">{renderMainScreen()}</AnimatePresence>

        <ItemDetailModal
          key={selectedItem?.id ?? 'closed'}
          item={selectedItem}
          isOwnedByUser={
            Boolean(user) && selectedItem?.ownerId === CURRENT_DEMO_USER.id
          }
          canViewExactLocation={
            selectedItem && user
              ? canViewExactLocation(
                  selectedItem,
                  CURRENT_DEMO_USER.id,
                  recoveryRequests
                )
              : false
          }
          matchCount={selectedItem ? getMatchCountForItem(selectedItem.id) : 0}
          onClose={() => setSelectedItem(null)}
          onMarkResolved={handleMarkItemResolved}
          onInspectMatches={handleInspectItemMatches}
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}

export default App;
