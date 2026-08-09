import React, { useState, useEffect } from 'react';
import { NavTab, Trip, UserSettings, TravelNotification, AuthUser } from './types';
import {
  loadTripsFromStorage,
  saveTripsToStorage,
  loadSettingsFromStorage,
  saveSettingsToStorage,
  loadActiveTripIdFromStorage,
  saveActiveTripIdToStorage,
  loadNotificationsFromStorage,
  saveNotificationsToStorage,
  loadAuthUserFromStorage,
  saveAuthUserToStorage,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { AddTripModal } from './components/AddTripModal';
import { AuthModal } from './components/AuthModal';
import { HomeTimelineView } from './components/HomeTimelineView';
import { TripDetailsView } from './components/TripDetailsView';
import { TripCalendarView } from './components/TripCalendarView';
import { PackingAssistantView } from './components/PackingAssistantView';
import { AIConciergeView } from './components/AIConciergeView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => loadAuthUserFromStorage());
  const [trips, setTrips] = useState<Trip[]>(() => loadTripsFromStorage());
  const [userSettings, setUserSettings] = useState<UserSettings>(() => loadSettingsFromStorage());
  const [activeTripId, setActiveTripId] = useState<string>(() =>
    loadActiveTripIdFromStorage(trips[0]?.id || 'trip-1')
  );
  const [notifications, setNotifications] = useState<TravelNotification[]>(() =>
    loadNotificationsFromStorage()
  );
  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [isAddTripOpen, setIsAddTripOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // Sync theme to root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', userSettings.theme || 'paper');
  }, [userSettings.theme]);

  // Persist user auth session
  useEffect(() => {
    saveAuthUserToStorage(currentUser);
    if (currentUser) {
      setUserSettings((prev) => ({
        ...prev,
        profileName: currentUser.name,
        profileEmail: currentUser.email,
        avatarUrl: currentUser.avatarUrl,
      }));
    }
  }, [currentUser]);

  // Persist trips
  useEffect(() => {
    saveTripsToStorage(trips);
  }, [trips]);

  // Persist settings
  useEffect(() => {
    saveSettingsToStorage(userSettings);
  }, [userSettings]);

  // Persist active ID
  useEffect(() => {
    saveActiveTripIdToStorage(activeTripId);
  }, [activeTripId]);

  // Persist notifications
  useEffect(() => {
    saveNotificationsToStorage(notifications);
  }, [notifications]);

  // Active trip derived object
  const activeTrip = trips.find((t) => t.id === activeTripId) || trips[0] || null;

  // Handlers
  const handleAddTrip = (newTrip: Trip) => {
    setTrips((prev) => [newTrip, ...prev]);
    setActiveTripId(newTrip.id);
    const newNotif: TravelNotification = {
      id: `notif-${Date.now()}`,
      title: `Itinerary Logged: ${newTrip.flightNumber}`,
      message: `${newTrip.origin} to ${newTrip.destination} scheduled for ${newTrip.date}.`,
      time: 'Just now',
      type: 'info',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleUpdateTrip = (updatedTrip: Trip) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === updatedTrip.id ? updatedTrip : t))
    );
  };

  const handleDeleteTrip = (tripId: string) => {
    setTrips((prev) => prev.filter((t) => t.id !== tripId));
    if (activeTripId === tripId && trips.length > 1) {
      const remaining = trips.filter((t) => t.id !== tripId);
      setActiveTripId(remaining[0].id);
    }
  };

  const handleToggleChecklist = (tripId: string, itemId: string) => {
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        return {
          ...trip,
          checklist: trip.checklist.map((item) =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
          ),
        };
      })
    );
  };

  const handleAddChecklistItem = (tripId: string, text: string) => {
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        return {
          ...trip,
          checklist: [
            ...trip.checklist,
            { id: `c-${Date.now()}`, text, completed: false, category: 'essentials' },
          ],
        };
      })
    );
  };

  const handleUpdateSettings = (newSettings: UserSettings) => {
    setUserSettings(newSettings);
  };

  const handleNavigateToDetails = (trip: Trip) => {
    setActiveTripId(trip.id);
    setCurrentTab('details');
  };

  const handleMarkAllNotifsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleClearNotifs = () => {
    setNotifications([]);
  };

  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    const welcomeNotif: TravelNotification = {
      id: `notif-auth-${Date.now()}`,
      title: `Welcome, ${user.name}`,
      message: `Authenticated as ${user.membershipTier} (${user.frequentFlyerNo}).`,
      time: 'Just now',
      type: 'info',
      read: false,
    };
    setNotifications((prev) => [welcomeNotif, ...prev]);
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setIsAuthModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-[#F4F1EE] overflow-hidden">
      {/* Desktop Navigation Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        onOpenAddTrip={() => setIsAddTripOpen(true)}
        userSettings={userSettings}
        currentUser={currentUser}
        activeTrip={activeTrip}
        trips={trips}
        onSelectTrip={setActiveTripId}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Viewport Area */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto overflow-x-hidden relative">
        {/* Top Header */}
        <Header
          userSettings={userSettings}
          currentUser={currentUser}
          activeTrip={activeTrip}
          notifications={notifications}
          onOpenSettings={() => setCurrentTab('settings')}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onSignOut={handleSignOut}
          onMarkAllRead={handleMarkAllNotifsRead}
          onClearNotifications={handleClearNotifs}
        />

        {/* Tab Content Body */}
        <main className="flex-1 p-4 sm:p-6 md:p-10 max-w-7xl w-full mx-auto">
          {currentTab === 'home' && activeTrip && (
            <HomeTimelineView
              activeTrip={activeTrip}
              trips={trips}
              settings={userSettings}
              onSelectTrip={setActiveTripId}
              onUpdateTrip={handleUpdateTrip}
              onToggleChecklist={handleToggleChecklist}
              onAddChecklistItem={handleAddChecklistItem}
              onOpenAddTrip={() => setIsAddTripOpen(true)}
              onNavigateToDetails={handleNavigateToDetails}
            />
          )}

          {currentTab === 'details' && activeTrip && (
            <TripDetailsView
              trip={activeTrip}
              onUpdateTrip={handleUpdateTrip}
              onDeleteTrip={handleDeleteTrip}
            />
          )}

          {currentTab === 'calendar' && (
            <TripCalendarView
              trips={trips}
              settings={userSettings}
              onSelectTrip={setActiveTripId}
              onOpenAddTrip={() => setIsAddTripOpen(true)}
              onNavigateToDetails={handleNavigateToDetails}
            />
          )}

          {currentTab === 'packing' && activeTrip && (
            <PackingAssistantView
              activeTrip={activeTrip}
              settings={userSettings}
              onUpdateTrip={handleUpdateTrip}
            />
          )}

          {currentTab === 'concierge' && (
            <AIConciergeView
              activeTrip={activeTrip}
              settings={userSettings}
              onNavigateToTab={(tab) => setCurrentTab(tab as NavTab)}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              settings={userSettings}
              currentUser={currentUser}
              onUpdateSettings={handleUpdateSettings}
              onOpenAuth={() => setIsAuthModalOpen(true)}
              onSignOut={handleSignOut}
            />
          )}
        </main>

        {/* Mobile Navigation Bar */}
        <MobileNav currentTab={currentTab} onTabChange={setCurrentTab} />
      </div>

      {/* Add New Trip Modal Overlay */}
      <AddTripModal
        isOpen={isAddTripOpen}
        onClose={() => setIsAddTripOpen(false)}
        onAddTrip={handleAddTrip}
        geminiApiKey={userSettings.geminiApiKey}
      />

      {/* Authentication & Sign In / Sign Up Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        allowDismiss={currentUser !== null}
      />
    </div>
  );
}
