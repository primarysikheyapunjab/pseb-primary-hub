import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { DICT } from '../config/i18n';
import {
  addAdminAccessEntry,
  deleteAdminAccessEntry,
  listAdminAccessEntries,
  updateAdminAccessStatus,
} from '../lib/firebase';
import type { Lang } from '../types/app';
import {
  AdminAccessEntry,
  AdminAccessStatus,
  AdminAccessType,
  AdminRole,
  VisibilityConfig,
  identifierToAccessDocId,
  normalizeAccessEntryIdentifier,
  setLoginMethodVisibility,
} from '../utils/adminAuth';

const PERMANENT_CORE_SUPER_ADMINS: readonly AdminAccessEntry[] = [
  {
    id: 'email_gurminderjassal_gmail_com',
    identifier: 'gurminderjassal@gmail.com',
    type: 'email',
    role: 'super_admin',
    status: 'APPROVED',
    addedBy: 'core',
    createdAt: '',
  },
  {
    id: 'email_gps7b_ldh2_gmail_com',
    identifier: 'gps7b.ldh2@gmail.com',
    type: 'email',
    role: 'super_admin',
    status: 'APPROVED',
    addedBy: 'core',
    createdAt: '',
  },
];

const CORE_SUPER_ADMIN_ID_SET = new Set(PERMANENT_CORE_SUPER_ADMINS.map((e) => e.id));

interface AdminSecurityPanelProps {
  lang: Lang;
  adminUid: string;
  isSuperAdmin: boolean;
  hasPasswordProvider: boolean;
  visibilityConfig: VisibilityConfig;
  visibilitySaveState: 'idle' | 'saving' | 'saved' | 'error';
  onUpdateVisibilityConfig: (next: VisibilityConfig) => void;
  onSavePassword: (newPassword: string) => Promise<{
    ok: boolean;
    mode?: 'linked' | 'updated';
    errorCode?: string;
  }>;
}

export function AdminSecurityPanel({
  lang,
  adminUid,
  isSuperAdmin,
  hasPasswordProvider,
  visibilityConfig,
  visibilitySaveState,
  onUpdateVisibilityConfig,
  onSavePassword,
}: AdminSecurityPanelProps) {
  const t = DICT[lang];
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [safetyLockNotice, setSafetyLockNotice] = useState<string | null>(null);

  // Super-Admin Team Management State
  const [teamEntries, setTeamEntries] = useState<AdminAccessEntry[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamFeedback, setTeamFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [entryType, setEntryType] = useState<AdminAccessType>('email');
  const [identifierInput, setIdentifierInput] = useState('');
  const [entryRole, setEntryRole] = useState<AdminRole>('admin');
  const [entryStatus, setEntryStatus] = useState<AdminAccessStatus>('APPROVED');
  const [savingMember, setSavingMember] = useState(false);

  const loadTeam = useCallback(async () => {
    if (!isSuperAdmin) return;
    setTeamLoading(true);
    try {
      const items = await listAdminAccessEntries();
      const filtered: AdminAccessEntry[] = [];
      for (const item of items) {
        const canonicalId = identifierToAccessDocId(item.identifier, item.type);
        if (CORE_SUPER_ADMIN_ID_SET.has(item.id) || CORE_SUPER_ADMIN_ID_SET.has(canonicalId)) {
          continue;
        }
        filtered.push(item);
      }
      filtered.sort((a, b) => a.identifier.localeCompare(b.identifier));
      setTeamEntries(filtered);
    } catch {
      setTeamFeedback({ ok: false, text: t.admin.security.memberError });
    } finally {
      setTeamLoading(false);
    }
  }, [isSuperAdmin, t.admin.security.memberError]);

  useEffect(() => {
    if (isSuperAdmin) {
      void loadTeam();
    }
  }, [isSuperAdmin, loadTeam]);

  const handleSubmitPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordFeedback(null);
    if (newPassword.length < 8) {
      setPasswordFeedback({ ok: false, text: t.admin.security.passwordTooShort });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ ok: false, text: t.admin.security.passwordMismatch });
      return;
    }
    setSavingPassword(true);
    const res = await onSavePassword(newPassword);
    setSavingPassword(false);
    if (res.ok) {
      setNewPassword('');
      setConfirmPassword('');
      setShowNewPassword(false);
      setPasswordFeedback({
        ok: true,
        text:
          res.mode === 'linked'
            ? t.admin.security.passwordLinkedSuccess
            : t.admin.security.passwordUpdatedSuccess,
      });
    } else if (res.errorCode === 'auth/requires-recent-login') {
      setPasswordFeedback({ ok: false, text: t.admin.security.reauthRequired });
    } else if (res.errorCode === 'auth/operation-not-allowed') {
      setPasswordFeedback({ ok: false, text: t.admin.security.providerDisabled });
    } else {
      setPasswordFeedback({ ok: false, text: t.admin.security.passwordError });
    }
  };

  const handleToggleLoginMethod = (
    method: 'google' | 'email' | 'phone',
    enabled: boolean
  ) => {
    if (!isSuperAdmin) return;
    setSafetyLockNotice(null);
    const { next, blockedBySafetyLock } = setLoginMethodVisibility(
      visibilityConfig,
      method,
      enabled
    );
    if (blockedBySafetyLock) {
      setSafetyLockNotice(t.admin.security.safetyLockBlocked);
      return;
    }
    onUpdateVisibilityConfig(next);
  };

  const handleAddMember = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    setTeamFeedback(null);
    const normalized = normalizeAccessEntryIdentifier(identifierInput, entryType);
    if (!normalized) {
      setTeamFeedback({ ok: false, text: t.admin.security.invalidIdentifier });
      return;
    }
    const candidateId = identifierToAccessDocId(normalized, entryType);
    const existsInCore = CORE_SUPER_ADMIN_ID_SET.has(candidateId);
    const existsInList = teamEntries.some(
      (item) =>
        item.id === candidateId ||
        identifierToAccessDocId(item.identifier, item.type) === candidateId
    );
    if (existsInCore || existsInList) {
      setTeamFeedback({ ok: false, text: t.admin.security.duplicateMemberError });
      return;
    }
    setSavingMember(true);
    try {
      await addAdminAccessEntry({
        identifier: normalized,
        type: entryType,
        role: entryRole,
        status: entryStatus,
        uid: adminUid,
      });
      setIdentifierInput('');
      setTeamFeedback({ ok: true, text: t.admin.security.memberAddedSuccess });
      await loadTeam();
    } catch (err) {
      if (err instanceof Error && err.message === 'ALREADY_EXISTS') {
        setTeamFeedback({ ok: false, text: t.admin.security.duplicateMemberError });
      } else {
        setTeamFeedback({ ok: false, text: t.admin.security.memberError });
      }
    } finally {
      setSavingMember(false);
    }
  };

  const handleStatusChange = async (
    entry: AdminAccessEntry,
    nextStatus: AdminAccessStatus
  ) => {
    if (!isSuperAdmin || CORE_SUPER_ADMIN_ID_SET.has(entry.id)) return;
    setTeamFeedback(null);
    try {
      await updateAdminAccessStatus(entry.id, nextStatus, entry.role, adminUid);
      setTeamFeedback({ ok: true, text: t.admin.security.memberSaved });
      await loadTeam();
    } catch {
      setTeamFeedback({ ok: false, text: t.admin.security.memberError });
    }
  };

  const handleRemoveEntry = async (entry: AdminAccessEntry) => {
    if (!isSuperAdmin || CORE_SUPER_ADMIN_ID_SET.has(entry.id)) return;
    setTeamFeedback(null);
    try {
      await deleteAdminAccessEntry(entry.id);
      setTeamFeedback({ ok: true, text: t.admin.security.memberRemoved });
      await loadTeam();
    } catch {
      setTeamFeedback({ ok: false, text: t.admin.security.memberError });
    }
  };

  const statusColor = (status: AdminAccessStatus) =>
    status === 'APPROVED'
      ? { bg: 'var(--success-soft)', fg: 'var(--success)' }
      : status === 'BLOCKED'
        ? { bg: 'var(--danger-soft)', fg: 'var(--danger)' }
        : { bg: 'var(--warning-soft)', fg: 'var(--warning)' };

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--text)' }}>
          {t.admin.security.heading}
        </h2>
        <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
          {t.admin.security.subtitle}
        </p>
      </div>

      {/* Super-Admin Team Management (admin_access_list) */}
      {isSuperAdmin ? (
        <div className="theme-surface p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <div className="flex items-start gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold" style={{ color: 'var(--text)' }}>
                  {t.admin.security.teamHeading}
                </h3>
                <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                  {t.admin.security.teamSub}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadTeam()}
              disabled={teamLoading}
              className="theme-btn-secondary self-start sm:self-auto min-h-[40px] px-3.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${teamLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{t.admin.security.refreshTeam}</span>
            </button>
          </div>

          <div
            className="p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2"
            style={{
              backgroundColor: 'var(--surface-muted)',
              color: 'var(--text-muted)',
              border: '1px solid var(--border)',
            }}
          >
            <ShieldCheck
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--accent)' }}
              aria-hidden="true"
            />
            <span>{t.admin.security.coreProtectedNote}</span>
          </div>

          {teamFeedback && (
            <div
              role="status"
              className="p-3.5 rounded-xl text-xs sm:text-sm font-semibold"
              style={{
                backgroundColor: teamFeedback.ok
                  ? 'var(--success-soft)'
                  : 'var(--danger-soft)',
                color: teamFeedback.ok ? 'var(--success)' : 'var(--danger)',
                border: '1px solid var(--border)',
              }}
            >
              {teamFeedback.text}
            </div>
          )}

          {/* Add Admin Form */}
          <form
            onSubmit={(e) => void handleAddMember(e)}
            autoComplete="off"
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-3 space-y-1.5">
              <span className="block text-xs font-bold" style={{ color: 'var(--text-subtle)' }}>
                Type
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl theme-surface-muted">
                <button
                  type="button"
                  onClick={() => {
                    setEntryType('email');
                    setIdentifierInput('');
                  }}
                  className={`min-h-[38px] text-xs font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1 ${
                    entryType === 'email' ? 'theme-btn-primary' : ''
                  }`}
                  style={entryType === 'email' ? undefined : { color: 'var(--text-muted)' }}
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Email</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEntryType('phone');
                    setIdentifierInput('');
                  }}
                  className={`min-h-[38px] text-xs font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1 ${
                    entryType === 'phone' ? 'theme-btn-primary' : ''
                  }`}
                  style={entryType === 'phone' ? undefined : { color: 'var(--text-muted)' }}
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>+91</span>
                </button>
              </div>
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <label
                htmlFor="team-identifier-input"
                className="block text-xs font-bold"
                style={{ color: 'var(--text-subtle)' }}
              >
                {entryType === 'email'
                  ? t.admin.security.typeEmail
                  : t.admin.security.typePhone}
              </label>
              <input
                id="team-identifier-input"
                type={entryType === 'email' ? 'email' : 'tel'}
                autoComplete="off"
                value={identifierInput}
                onChange={(e) => setIdentifierInput(e.target.value)}
                placeholder={
                  entryType === 'email'
                    ? t.admin.security.emailInputPlaceholder
                    : t.admin.security.phoneInputPlaceholder
                }
                className="w-full min-h-[46px] px-3.5 text-sm theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{ color: 'var(--text)' }}
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label
                htmlFor="team-role-select"
                className="block text-xs font-bold"
                style={{ color: 'var(--text-subtle)' }}
              >
                Role
              </label>
              <select
                id="team-role-select"
                value={entryRole}
                onChange={(e) => setEntryRole(e.target.value as AdminRole)}
                className="w-full min-h-[46px] px-3 text-xs font-bold theme-surface-muted outline-none"
                style={{ color: 'var(--text)' }}
              >
                <option value="admin">{t.admin.security.roleAdmin}</option>
                <option value="super_admin">{t.admin.security.roleSuperAdmin}</option>
              </select>
            </div>

            <div className="md:col-span-1 space-y-1.5">
              <label
                htmlFor="team-status-select"
                className="block text-xs font-bold"
                style={{ color: 'var(--text-subtle)' }}
              >
                Status
              </label>
              <select
                id="team-status-select"
                value={entryStatus}
                onChange={(e) => setEntryStatus(e.target.value as AdminAccessStatus)}
                className="w-full min-h-[46px] px-2 text-[11px] font-bold theme-surface-muted outline-none"
                style={{ color: 'var(--text)' }}
              >
                <option value="APPROVED">OK</option>
                <option value="PENDING">WAIT</option>
                <option value="BLOCKED">BLK</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={savingMember}
                className="theme-btn-primary w-full min-h-[46px] px-4 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {savingMember
                    ? t.admin.security.savingMember
                    : t.admin.security.addMemberBtn}
                </span>
              </button>
            </div>
          </form>

          {/* Team List (always shows both permanent locked core super-admins first) */}
          <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] overflow-hidden">
            {PERMANENT_CORE_SUPER_ADMINS.map((coreEntry) => (
              <div
                key={coreEntry.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{ backgroundColor: 'var(--surface-muted)' }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }}
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-sm font-bold truncate"
                      style={{ color: 'var(--text)', fontFamily: 'var(--font-mono)' }}
                    >
                      {coreEntry.identifier}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span
                        className="text-[11px] font-extrabold px-2 py-0.5 rounded-md"
                        style={{
                          backgroundColor: 'var(--success-soft)',
                          color: 'var(--success)',
                        }}
                      >
                        {t.admin.security.statusApproved}
                      </span>
                      <span
                        className="text-[11px] font-extrabold px-2 py-0.5 rounded-md"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent)',
                        }}
                      >
                        {t.admin.security.permanentSuperAdminBadge}
                      </span>
                    </div>
                  </div>
                </div>
                <span
                  className="text-[11px] font-bold shrink-0 inline-flex items-center gap-1"
                  style={{ color: 'var(--text-subtle)' }}
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>LOCKED</span>
                </span>
              </div>
            ))}

            {teamEntries.length === 0 ? (
              <div
                className="p-5 text-center text-xs sm:text-sm"
                style={{
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text-subtle)',
                }}
              >
                {t.admin.security.emptyTeam}
              </div>
            ) : (
              teamEntries.map((entry) => {
                const badge = statusColor(entry.status);
                return (
                  <div
                    key={entry.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    style={{ backgroundColor: 'var(--surface)' }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--surface-muted)',
                          color: 'var(--accent)',
                        }}
                      >
                        {entry.type === 'phone' ? (
                          <Phone className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Mail className="w-4 h-4" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p
                          className="text-sm font-bold truncate"
                          style={{ color: 'var(--text)', fontFamily: 'var(--font-mono)' }}
                        >
                          {entry.identifier}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span
                            className="text-[11px] font-extrabold px-2 py-0.5 rounded-md"
                            style={{ backgroundColor: badge.bg, color: badge.fg }}
                          >
                            {entry.status === 'APPROVED'
                              ? t.admin.security.statusApproved
                              : entry.status === 'BLOCKED'
                                ? t.admin.security.statusBlocked
                                : t.admin.security.statusPending}
                          </span>
                          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-subtle)' }}>
                            {entry.role === 'super_admin'
                              ? t.admin.security.roleSuperAdmin
                              : t.admin.security.roleAdmin}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {entry.status !== 'APPROVED' && (
                        <button
                          type="button"
                          onClick={() => void handleStatusChange(entry, 'APPROVED')}
                          className="min-h-[36px] px-3 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                          style={{
                            backgroundColor: 'var(--success-soft)',
                            color: 'var(--success)',
                          }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.admin.security.approveBtn}</span>
                        </button>
                      )}
                      {entry.status !== 'BLOCKED' && (
                        <button
                          type="button"
                          onClick={() => void handleStatusChange(entry, 'BLOCKED')}
                          className="min-h-[36px] px-3 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                          style={{
                            backgroundColor: 'var(--warning-soft)',
                            color: 'var(--warning)',
                          }}
                        >
                          <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.admin.security.blockBtn}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleRemoveEntry(entry)}
                        aria-label={`${t.admin.security.removeBtn} ${entry.identifier}`}
                        className="min-h-[36px] px-3 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--danger-soft)',
                          color: 'var(--danger)',
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.admin.security.removeBtn}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div
          className="theme-surface p-4 text-xs sm:text-sm font-semibold flex items-center gap-2.5"
          style={{ color: 'var(--text-muted)' }}
        >
          <ShieldCheck
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--accent)' }}
            aria-hidden="true"
          />
          <span>{t.admin.security.superAdminOnlyNote}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Password Setup / Update Card (Firebase Auth) */}
        <div className="theme-surface p-5 sm:p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <KeyRound className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold" style={{ color: 'var(--text)' }}>
                {t.admin.security.passwordCardTitle}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {hasPasswordProvider
                  ? t.admin.security.passwordLinkedDesc
                  : t.admin.security.passwordNotLinkedDesc}
              </p>
            </div>
          </div>

          {passwordFeedback && (
            <div
              role="status"
              className="p-3.5 rounded-xl text-xs sm:text-sm font-semibold"
              style={{
                backgroundColor: passwordFeedback.ok
                  ? 'var(--success-soft)'
                  : 'var(--danger-soft)',
                color: passwordFeedback.ok ? 'var(--success)' : 'var(--danger)',
                border: '1px solid var(--border)',
              }}
            >
              {passwordFeedback.text}
            </div>
          )}

          <form
            onSubmit={(e) => void handleSubmitPassword(e)}
            autoComplete="off"
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="admin-new-password"
                className="block text-xs font-bold"
                style={{ color: 'var(--text-subtle)' }}
              >
                {t.admin.security.newPasswordLabel}
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-subtle)' }}
                  aria-hidden="true"
                />
                <input
                  id="admin-new-password"
                  name="admin_new_password"
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (passwordFeedback) setPasswordFeedback(null);
                  }}
                  placeholder={t.admin.security.newPasswordPlaceholder}
                  disabled={savingPassword}
                  className="w-full min-h-[46px] pl-10 pr-12 text-sm theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  style={{ color: 'var(--text)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={
                    showNewPassword
                      ? t.admin.auth.hidePassword
                      : t.admin.auth.showPassword
                  }
                  className="w-10 h-10 absolute right-1 top-1/2 -translate-y-1/2 rounded-xl flex items-center justify-center cursor-pointer hover:bg-[var(--surface-hover)]"
                  style={{ color: 'var(--text-subtle)' }}
                >
                  {showNewPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-confirm-password"
                className="block text-xs font-bold"
                style={{ color: 'var(--text-subtle)' }}
              >
                {t.admin.security.confirmPasswordLabel}
              </label>
              <input
                id="admin-confirm-password"
                name="admin_confirm_password"
                type={showNewPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (passwordFeedback) setPasswordFeedback(null);
                }}
                placeholder={t.admin.security.confirmPasswordPlaceholder}
                disabled={savingPassword}
                className="w-full min-h-[46px] px-4 text-sm theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{ color: 'var(--text)' }}
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="theme-btn-primary w-full min-h-[48px] px-5 text-sm font-extrabold cursor-pointer disabled:opacity-60"
            >
              {savingPassword
                ? t.admin.security.savingPassword
                : hasPasswordProvider
                  ? t.admin.security.updatePasswordBtn
                  : t.admin.security.savePasswordBtn}
            </button>
          </form>
        </div>

        {/* Login Screen Methods Toggle Card (Super-Admin only with safety lock) */}
        <div className="theme-surface p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold" style={{ color: 'var(--text)' }}>
                {t.admin.security.loginMethodsTitle}
              </h3>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                {t.admin.security.loginMethodsSub}
              </p>
            </div>
            {visibilitySaveState !== 'idle' && (
              <span
                role="status"
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0"
                style={{
                  backgroundColor:
                    visibilitySaveState === 'error'
                      ? 'var(--danger-soft)'
                      : visibilitySaveState === 'saved'
                        ? 'var(--success-soft)'
                        : 'var(--accent-soft)',
                  color:
                    visibilitySaveState === 'error'
                      ? 'var(--danger)'
                      : visibilitySaveState === 'saved'
                        ? 'var(--success)'
                        : 'var(--accent)',
                }}
              >
                {visibilitySaveState === 'saving'
                  ? t.admin.visibility.savingCloud
                  : visibilitySaveState === 'saved'
                    ? t.admin.visibility.savedCloud
                    : t.admin.visibility.saveFailed}
              </span>
            )}
          </div>

          {safetyLockNotice && (
            <div
              role="alert"
              className="p-3 rounded-xl text-xs font-bold"
              style={{
                backgroundColor: 'var(--warning-soft)',
                color: 'var(--warning)',
                border: '1px solid var(--border)',
              }}
            >
              {safetyLockNotice}
            </div>
          )}

          {!hasPasswordProvider && isSuperAdmin && (
            <div
              className="p-3 rounded-xl text-xs font-semibold"
              style={{
                backgroundColor: 'var(--warning-soft)',
                color: 'var(--warning)',
                border: '1px solid var(--border)',
              }}
            >
              {t.admin.security.noPasswordWarn}
            </div>
          )}

          <div className="space-y-3">
            {(
              [
                {
                  key: 'google' as const,
                  label: t.admin.security.showGoogleToggleLabel,
                  on: visibilityConfig.showGoogleSignIn,
                },
                {
                  key: 'phone' as const,
                  label: t.admin.security.showPhoneToggleLabel,
                  on: visibilityConfig.showPhoneSignIn,
                },
                {
                  key: 'email' as const,
                  label: t.admin.security.showEmailToggleLabel,
                  on: visibilityConfig.showEmailSignIn,
                },
              ]
            ).map(({ key, label, on }) => (
              <div
                key={key}
                className="p-4 rounded-xl flex items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--surface-muted)',
                  border: '1px solid var(--border)',
                }}
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-bold" style={{ color: 'var(--text)' }}>
                    {label}
                  </p>
                  <p
                    className="text-xs font-bold"
                    style={{
                      color: on ? 'var(--success)' : 'var(--warning)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {on ? 'ON' : 'OFF'}
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={!isSuperAdmin}
                  onClick={() => handleToggleLoginMethod(key, !on)}
                  className={`min-h-[42px] min-w-[84px] px-3 text-xs font-extrabold theme-control cursor-pointer shrink-0 disabled:opacity-50 ${
                    on ? 'theme-btn-primary' : 'theme-btn-secondary'
                  }`}
                >
                  {on ? 'ON' : 'OFF'}
                </button>
              </div>
            ))}
          </div>

          <div
            className="pt-3 border-t border-[var(--border)] flex items-center gap-2 text-xs font-medium"
            style={{ color: 'var(--text-subtle)' }}
          >
            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.admin.security.safetyLockNote}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
