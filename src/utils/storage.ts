import { Trip, UserSettings, TravelNotification, AuthUser } from '../types';
import { INITIAL_TRIPS, INITIAL_USER_SETTINGS, INITIAL_NOTIFICATIONS } from '../data/mockData';

const TRIPS_STORAGE_KEY = 'travel_day_companion_trips_v2';
const SETTINGS_STORAGE_KEY = 'travel_day_companion_settings_v2';
const ACTIVE_TRIP_KEY = 'travel_day_companion_active_id_v2';
const NOTIFICATIONS_KEY = 'travel_day_companion_notifications_v2';
const AUTH_USER_KEY = 'travel_day_companion_auth_user_v2';
const REGISTERED_USERS_KEY = 'travel_day_companion_users_db_v2';

export const DEFAULT_AUTH_USER: AuthUser = {
  id: 'user-1',
  name: 'Alex Johnson',
  email: 'alex.johnson@traveler.io',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  membershipTier: 'Premier Platinum Voyager',
  homeAirport: 'SFO',
  frequentFlyerNo: 'UA-94820194',
  createdAt: '2024-01-15',
};

export const loadAuthUserFromStorage = (): AuthUser | null => {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {}
  return DEFAULT_AUTH_USER;
};

export const saveAuthUserToStorage = (user: AuthUser | null) => {
  try {
    if (user) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
    }
  } catch (e) {}
};

export const loadRegisteredUsersFromStorage = (): AuthUser[] => {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {}
  return [
    DEFAULT_AUTH_USER,
    {
      id: 'user-2',
      name: 'Sophia Chen',
      email: 'sophia.chen@voyager.com',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
      membershipTier: 'First Class Ambassador',
      homeAirport: 'JFK',
      frequentFlyerNo: 'BA-7731920',
      createdAt: '2024-03-10',
    },
  ];
};

export const saveRegisteredUsersToStorage = (users: AuthUser[]) => {
  try {
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
  } catch (e) {}
};

export const loadTripsFromStorage = (): Trip[] => {
  try {
    const raw = localStorage.getItem(TRIPS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load trips from storage, fallback to initial data', e);
  }
  return INITIAL_TRIPS;
};

export const saveTripsToStorage = (trips: Trip[]) => {
  try {
    localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(trips));
  } catch (e) {
    console.warn('Failed to save trips to storage', e);
  }
};

export const loadSettingsFromStorage = (): UserSettings => {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      return { ...INITIAL_USER_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.warn('Failed to load settings from storage', e);
  }
  return INITIAL_USER_SETTINGS;
};

export const saveSettingsToStorage = (settings: UserSettings) => {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save settings to storage', e);
  }
};

export const loadActiveTripIdFromStorage = (fallbackId: string): string => {
  try {
    const raw = localStorage.getItem(ACTIVE_TRIP_KEY);
    if (raw) return raw;
  } catch (e) {}
  return fallbackId;
};

export const saveActiveTripIdToStorage = (id: string) => {
  try {
    localStorage.setItem(ACTIVE_TRIP_KEY, id);
  } catch (e) {}
};

export const loadNotificationsFromStorage = (): TravelNotification[] => {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return INITIAL_NOTIFICATIONS;
};

export const saveNotificationsToStorage = (notifs: TravelNotification[]) => {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifs));
  } catch (e) {}
};

export const resetAllStorageData = () => {
  try {
    localStorage.removeItem(TRIPS_STORAGE_KEY);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    localStorage.removeItem(ACTIVE_TRIP_KEY);
    localStorage.removeItem(NOTIFICATIONS_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(REGISTERED_USERS_KEY);
  } catch (e) {}
};
