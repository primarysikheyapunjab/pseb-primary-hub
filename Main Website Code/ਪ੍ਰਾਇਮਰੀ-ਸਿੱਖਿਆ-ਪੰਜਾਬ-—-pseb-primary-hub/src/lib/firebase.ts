import { initializeApp } from 'firebase/app';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  RecaptchaVerifier,
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  linkWithCredential,
  sendPasswordResetEmail,
  setPersistence,
  signInWithPhoneNumber,
  updatePassword,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  AdminAccessEntry,
  AdminAccessStatus,
  AdminAccessType,
  AdminRole,
  DEFAULT_VISIBILITY_CONFIG,
  VisibilityConfig,
  identifierToAccessDocId,
  isCoreSuperAdminEmail,
  normalizeAccessEntryIdentifier,
  sanitizeVisibilityConfig,
} from '../utils/adminAuth';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function applyAuthPersistence(rememberOnDevice: boolean): Promise<void> {
  await setPersistence(
    auth,
    rememberOnDevice ? browserLocalPersistence : browserSessionPersistence
  );
}

export function userHasPasswordProvider(user: User | null): boolean {
  if (!user) return false;
  return user.providerData.some((provider) => provider.providerId === 'password');
}

export async function saveAdminPasswordCredential(
  user: User,
  newPassword: string
): Promise<'linked' | 'updated'> {
  const hasPassword = userHasPasswordProvider(user);
  if (hasPassword) {
    await updatePassword(user, newPassword);
    await user.getIdToken(true);
    return 'updated';
  }
  if (!user.email) {
    throw new Error('auth/missing-email');
  }
  try {
    const credential = EmailAuthProvider.credential(user.email, newPassword);
    await linkWithCredential(user, credential);
    await user.getIdToken(true);
    return 'linked';
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
    if (code === 'auth/provider-already-linked') {
      await updatePassword(user, newPassword);
      await user.getIdToken(true);
      return 'updated';
    }
    throw err;
  }
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function startPhoneOtpSignIn(
  phoneE164: string,
  containerId: string,
  rememberOnDevice: boolean
): Promise<{ confirmation: ConfirmationResult; verifier: RecaptchaVerifier }> {
  await applyAuthPersistence(rememberOnDevice);
  const verifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
  });
  try {
    const confirmation = await signInWithPhoneNumber(auth, phoneE164, verifier);
    return { confirmation, verifier };
  } catch (err) {
    try {
      verifier.clear();
    } catch {
      // Ignore cleanup errors
    }
    throw err;
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

const VISIBILITY_DOC_PATH = 'site_config/visibility';
const ACCESS_COLLECTION = 'admin_access_list';

export async function loadVisibilityConfigFromFirestore(): Promise<VisibilityConfig | null> {
  try {
    const snap = await getDoc(doc(db, 'site_config', 'visibility'));
    if (!snap.exists()) return DEFAULT_VISIBILITY_CONFIG;
    return sanitizeVisibilityConfig(snap.data());
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.GET, VISIBILITY_DOC_PATH);
    }
    return null;
  }
}

export async function saveVisibilityConfigToFirestore(
  config: VisibilityConfig,
  uid: string
): Promise<void> {
  const clean = sanitizeVisibilityConfig(config);
  try {
    await setDoc(doc(db, 'site_config', 'visibility'), {
      videosMode: clean.videosMode,
      classroomToolsMode: clean.classroomToolsMode,
      socialLinksMode: clean.socialLinksMode,
      hiddenVideoIds: clean.hiddenVideoIds,
      hiddenSocialIds: clean.hiddenSocialIds,
      hiddenToolIds: clean.hiddenToolIds,
      showGoogleSignIn: clean.showGoogleSignIn,
      showEmailSignIn: clean.showEmailSignIn,
      showPhoneSignIn: clean.showPhoneSignIn,
      showHeroImage: clean.showHeroImage,
      heroTitle: clean.heroTitle,
      showTicker: clean.showTicker,
      tickerText: clean.tickerText,
      showChatbotBtn: clean.showChatbotBtn,
      showFeedbackBtn: clean.showFeedbackBtn,
      footerLinks: clean.footerLinks,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, VISIBILITY_DOC_PATH);
  }
}

async function readAccessDocWithRetry(
  user: User,
  entryId: string
): Promise<{ status?: unknown; role?: unknown } | null> {
  const docRef = doc(db, ACCESS_COLLECTION, entryId);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await user.getIdToken(attempt === 1);
      const snap = await getDocFromServer(docRef);
      if (!snap.exists()) return null;
      return snap.data() as { status?: unknown; role?: unknown };
    } catch {
      if (attempt === 1) {
        try {
          const cached = await getDoc(docRef);
          if (!cached.exists()) return null;
          return cached.data() as { status?: unknown; role?: unknown };
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

export async function resolveUserAdminAccess(user: User): Promise<{
  allowed: boolean;
  role: AdminRole | null;
}> {
  const hasTrustedEmail =
    user.emailVerified === true ||
    user.providerData.some((provider) => provider.providerId === 'google.com');

  const normalizedEmail = user.email
    ? normalizeAccessEntryIdentifier(user.email, 'email')
    : null;

  if (await isCoreSuperAdminEmail(normalizedEmail, hasTrustedEmail)) {
    return { allowed: true, role: 'super_admin' };
  }

  // Ensure auth JWT is synced before Firestore RBAC reads
  try {
    await user.getIdToken();
  } catch {
    // Proceed with best effort
  }

  // Check verified or Google-linked email entry in admin_access_list
  if (normalizedEmail && hasTrustedEmail) {
    const emailId = identifierToAccessDocId(normalizedEmail, 'email');
    const data = await readAccessDocWithRetry(user, emailId);
    if (data?.status === 'APPROVED') {
      return {
        allowed: true,
        role: data.role === 'super_admin' ? 'super_admin' : 'admin',
      };
    }
  }

  // Check phone number entry in admin_access_list
  const normalizedPhone = user.phoneNumber
    ? normalizeAccessEntryIdentifier(user.phoneNumber, 'phone')
    : null;
  if (normalizedPhone) {
    const phoneId = identifierToAccessDocId(normalizedPhone, 'phone');
    const data = await readAccessDocWithRetry(user, phoneId);
    if (data?.status === 'APPROVED') {
      return {
        allowed: true,
        role: data.role === 'super_admin' ? 'super_admin' : 'admin',
      };
    }
  }

  return { allowed: false, role: null };
}

export async function listAdminAccessEntries(): Promise<AdminAccessEntry[]> {
  try {
    const snap = await getDocs(query(collection(db, ACCESS_COLLECTION), limit(100)));
    const seen = new Set<string>();
    const entries: AdminAccessEntry[] = [];
    for (const d of snap.docs) {
      const data = d.data() as Record<string, unknown>;
      const type: AdminAccessType = data.type === 'phone' ? 'phone' : 'email';
      const rawIdentifier = typeof data.identifier === 'string' ? data.identifier : '';
      const normalized =
        normalizeAccessEntryIdentifier(rawIdentifier, type) || rawIdentifier.trim().toLowerCase();
      if (!normalized) continue;
      const canonicalId = identifierToAccessDocId(normalized, type);
      if (seen.has(canonicalId)) continue;
      seen.add(canonicalId);

      const rawCreated = data.createdAt as { toDate?: () => Date } | string | undefined;
      const createdAt =
        rawCreated && typeof rawCreated === 'object' && typeof rawCreated.toDate === 'function'
          ? rawCreated.toDate().toISOString()
          : typeof rawCreated === 'string'
            ? rawCreated
            : '';

      entries.push({
        id: d.id,
        identifier: normalized,
        type,
        role: data.role === 'super_admin' ? 'super_admin' : 'admin',
        status:
          data.status === 'APPROVED' || data.status === 'BLOCKED'
            ? data.status
            : 'PENDING',
        addedBy: typeof data.addedBy === 'string' ? data.addedBy : '',
        createdAt,
      });
    }
    return entries;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ACCESS_COLLECTION);
  }
}

export async function addAdminAccessEntry(params: {
  identifier: string;
  type: AdminAccessType;
  role: AdminRole;
  status: AdminAccessStatus;
  uid: string;
}): Promise<string> {
  const normalized = normalizeAccessEntryIdentifier(params.identifier, params.type);
  if (!normalized) {
    throw new Error('INVALID_IDENTIFIER');
  }
  const entryId = identifierToAccessDocId(normalized, params.type);
  const path = `${ACCESS_COLLECTION}/${entryId}`;
  try {
    const ref = doc(db, ACCESS_COLLECTION, entryId);
    const existingSnap = await getDocFromServer(ref);
    if (existingSnap.exists()) {
      throw new Error('ALREADY_EXISTS');
    }
    await setDoc(ref, {
      identifier: normalized,
      type: params.type,
      role: params.role,
      status: params.status,
      addedBy: params.uid,
      createdAt: serverTimestamp(),
    });
    return entryId;
  } catch (error) {
    if (error instanceof Error && error.message === 'ALREADY_EXISTS') {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertAdminAccessEntry(params: {
  identifier: string;
  type: AdminAccessType;
  role: AdminRole;
  status: AdminAccessStatus;
  uid: string;
}): Promise<string> {
  const normalized = normalizeAccessEntryIdentifier(params.identifier, params.type);
  if (!normalized) {
    throw new Error('INVALID_IDENTIFIER');
  }
  const entryId = identifierToAccessDocId(normalized, params.type);
  const path = `${ACCESS_COLLECTION}/${entryId}`;
  try {
    const ref = doc(db, ACCESS_COLLECTION, entryId);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        role: params.role,
        status: params.status,
        addedBy: params.uid,
      });
    } else {
      await setDoc(ref, {
        identifier: normalized,
        type: params.type,
        role: params.role,
        status: params.status,
        addedBy: params.uid,
        createdAt: serverTimestamp(),
      });
    }
    return entryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateAdminAccessStatus(
  entryId: string,
  status: AdminAccessStatus,
  role: AdminRole,
  uid: string
): Promise<void> {
  const path = `${ACCESS_COLLECTION}/${entryId}`;
  try {
    await updateDoc(doc(db, ACCESS_COLLECTION, entryId), {
      status,
      role,
      addedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminAccessEntry(entryId: string): Promise<void> {
  const path = `${ACCESS_COLLECTION}/${entryId}`;
  try {
    await deleteDoc(doc(db, ACCESS_COLLECTION, entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
