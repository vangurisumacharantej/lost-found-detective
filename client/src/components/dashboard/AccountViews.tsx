import type { FC } from 'react';
import {
  Bell,
  CheckCircle2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { CURRENT_DEMO_USER } from '../../data/mockData';
import { INTEGRATION_STATUS } from '../../services/platformAdapters';
import type { UserPreferences } from '../../types/domain';

interface MyProfileViewProps {
  lostCount: number;
  foundCount: number;
  returnedCount: number;
  userDisplayName?: string;
  userEmail?: string;
  userInitials?: string;
  isFirebaseAuthenticated?: boolean;
  onSignOut?: () => void;
}

export const MyProfileView: FC<MyProfileViewProps> = ({
  lostCount,
  foundCount,
  returnedCount,
  userDisplayName = CURRENT_DEMO_USER.name,
  userEmail = CURRENT_DEMO_USER.email,
  userInitials = 'ML',
  isFirebaseAuthenticated = false,
  onSignOut,
}) => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Your community recovery identity and authentication status.
        </p>
      </div>

      <div className="rounded-3xl border border-white/80 bg-white/92 p-6 shadow-xs backdrop-blur-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4285F4] to-[#8B7FF5] text-lg font-bold text-white shadow-sm">
              {userInitials}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {userDisplayName}
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    isFirebaseAuthenticated
                      ? 'bg-[#34A853]/12 text-[#1E7E34]'
                      : 'bg-[#4285F4]/10 text-[#1A73E8]'
                  }`}
                >
                  {isFirebaseAuthenticated ? 'Signed In' : 'Demo Profile'}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {userEmail}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {CURRENT_DEMO_USER.campus}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFF] px-4 py-3">
              <p className="text-lg font-bold text-slate-900">{lostCount}</p>
              <p className="text-[11px] text-slate-500">Lost</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFF] px-4 py-3">
              <p className="text-lg font-bold text-slate-900">{foundCount}</p>
              <p className="text-[11px] text-slate-500">Found</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-[#ECFDF5]/60 px-4 py-3">
              <p className="text-lg font-bold text-[#1E7E34]">
                {returnedCount}
              </p>
              <p className="text-[11px] text-slate-600">Returned</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#4285F4]/20 bg-[#F5F9FF] p-4 text-xs text-slate-700 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 font-semibold text-slate-900">
              <User className="h-4 w-4 text-[#4285F4]" />
              Authentication Status
            </p>
            <p className="mt-1 leading-relaxed">
              {isFirebaseAuthenticated
                ? 'Signed in with Firebase Authentication. Sample items and reports remain stored in local demo state (Firestore persistence not yet connected).'
                : `Currently running in local demo mode (${INTEGRATION_STATUS.auth.modeLabel}).`}
            </p>
          </div>
          {isFirebaseAuthenticated && onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#C5221F] hover:bg-red-50 sm:self-center cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface SettingsViewProps {
  preferences: UserPreferences;
  isFirebaseAuthenticated?: boolean;
  onUpdatePreferences: (next: UserPreferences) => void;
}

export const SettingsView: FC<SettingsViewProps> = ({
  preferences,
  isFirebaseAuthenticated = false,
  onUpdatePreferences,
}) => {
  const togglePref = (key: keyof Omit<UserPreferences, 'defaultScope'>) => {
    onUpdatePreferences({
      ...preferences,
      [key]: !preferences[key],
    });
  };

  const integrationEntries = Object.entries(INTEGRATION_STATUS).map(
    ([key, service]) => {
      if (key === 'auth' && isFirebaseAuthenticated) {
        return {
          provider: service.provider,
          connected: true,
          modeLabel: 'Signed In Session',
        };
      }
      return service;
    }
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage reporting scope, location privacy defaults, and notification
          preferences.
        </p>
      </div>

      {/* Location & Privacy Defaults */}
      <div className="rounded-3xl border border-white/80 bg-white/92 p-6 shadow-xs backdrop-blur-sm space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <Lock className="h-4 w-4 text-[#4285F4]" />
          <h2 className="text-base font-semibold text-slate-900">
            Privacy &amp; Reporting Defaults
          </h2>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">
              Default report scope
            </p>
            <p className="text-xs text-slate-500">
              Pre-select Campus or Public when starting a new Lost or Found
              report.
            </p>
          </div>
          <div className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(['campus', 'public'] as const).map((scope) => (
              <button
                key={scope}
                type="button"
                onClick={() =>
                  onUpdatePreferences({ ...preferences, defaultScope: scope })
                }
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  preferences.defaultScope === scope
                    ? 'bg-white text-[#1A73E8] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {scope}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div>
            <p className="text-sm font-medium text-slate-900">
              Hide exact coordinates publicly by default
            </p>
            <p className="text-xs text-slate-500">
              Ordinary map viewers see an approximate area pin until ownership
              verification is approved.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.publicLocationPrivacy}
            onClick={() => togglePref('publicLocationPrivacy')}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              preferences.publicLocationPrivacy ? 'bg-[#4285F4]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                preferences.publicLocationPrivacy
                  ? 'translate-x-6'
                  : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="rounded-3xl border border-white/80 bg-white/92 p-6 shadow-xs backdrop-blur-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <Bell className="h-4 w-4 text-[#FBBC05]" />
          <h2 className="text-base font-semibold text-slate-900">
            Notification Preferences
          </h2>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-900">
              AI candidate match alerts
            </p>
            <p className="text-xs text-slate-500">
              Notify when a newly reported item matches your active report.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.matchNotifications}
            onClick={() => togglePref('matchNotifications')}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              preferences.matchNotifications ? 'bg-[#4285F4]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                preferences.matchNotifications
                  ? 'translate-x-6'
                  : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div>
            <p className="text-sm font-medium text-slate-900">
              Recovery verification updates
            </p>
            <p className="text-xs text-slate-500">
              Alert when an ownership verification clue or pickup status changes.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.recoveryNotifications}
            onClick={() => togglePref('recoveryNotifications')}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              preferences.recoveryNotifications
                ? 'bg-[#34A853]'
                : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                preferences.recoveryNotifications
                  ? 'translate-x-6'
                  : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Connected vs Mock Service Status */}
      <div className="rounded-3xl border border-white/80 bg-white/92 p-6 shadow-xs backdrop-blur-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <Sparkles className="h-4 w-4 text-[#4285F4]" />
          <h2 className="text-base font-semibold text-slate-900">
            Platform Integrations &amp; Backend Status
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {integrationEntries.map((service) => (
            <div
              key={service.provider}
              className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#FAFBFD] p-3.5"
            >
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  {service.provider}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {service.modeLabel}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  service.connected
                    ? 'bg-[#34A853]/12 text-[#1E7E34]'
                    : 'bg-slate-200/70 text-slate-600'
                }`}
              >
                {service.connected ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <ShieldCheck className="h-3 w-3" />
                )}
                {service.connected ? 'Active' : 'Mocked'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
