import { DayLog, Settings } from '@/types';

const LOGS_KEY = 'grindboard_logs';
const SETTINGS_KEY = 'grindboard_settings';

export function getLogs(): Record<string, DayLog> {
  if (typeof window === 'undefined') return {};
  const data = localStorage.getItem(LOGS_KEY);
  return data ? JSON.parse(data) : {};
}

export function saveLog(log: DayLog) {
  const logs = getLogs();
  logs[log.date] = log;
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export function getSettings(): Settings {
  if (typeof window === 'undefined') return { rotationStartDate: new Date().toISOString().split('T')[0] };
  const data = localStorage.getItem(SETTINGS_KEY);
  return data ? JSON.parse(data) : { rotationStartDate: new Date().toISOString().split('T')[0] };
}

export function saveSettings(settings: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
