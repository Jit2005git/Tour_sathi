import { Trip, UserSettings, TravelNotification } from '../types';
import { INITIAL_TRIPS, INITIAL_USER_SETTINGS, INITIAL_NOTIFICATIONS } from '../data/mockData';

const TRIPS_STORAGE_KEY = 'travel_day_companion_trips_v2';
const SETTINGS_STORAGE_KEY = 'travel_day_companion_settings_v2';
const ACTIVE_TRIP_KEY = 'travel_day_companion_active_id_v2';
const NOTIFICATIONS_KEY = 'travel_day_companion_notifications_v2';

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
  } catch (e) {}
};
