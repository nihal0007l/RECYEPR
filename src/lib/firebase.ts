import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  updateProfile,
  sendPasswordResetEmail,
  User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  writeBatch
} from 'firebase/firestore';
import { UserProfile, DocumentItem, EprTarget, AuditLogEntry, RecyclerFacility, TeamMember, CpcbFilingItem, ProcessingBatch, CreditTransferItem, PortalType } from '../types';
import firebaseConfigJson from '../../firebase-applet-config.json';

const env = (import.meta as unknown as { env?: Record<string, string> }).env || {};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || firebaseConfigJson.apiKey,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || firebaseConfigJson.authDomain,
  projectId: env.VITE_FIREBASE_PROJECT_ID || firebaseConfigJson.projectId,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || firebaseConfigJson.storageBucket,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseConfigJson.messagingSenderId,
  appId: env.VITE_FIREBASE_APP_ID || firebaseConfigJson.appId,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || firebaseConfigJson.measurementId,
};

// Initialize Firebase App instance
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Cloud Firestore with custom Database ID
const databaseId = firebaseConfigJson.firestoreDatabaseId || '(default)';
export const db = getFirestore(app, databaseId);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const isMobileDevice = (): boolean => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
    window.innerWidth <= 768;
};

// ==========================================
// AUTHENTICATION HELPERS
// ==========================================

export async function registerWithFirebase(
  params: Omit<UserProfile, 'id'> & { password: string }
): Promise<UserProfile> {
  const { email, password, name, portalType, role, company, cpcbRegNo, gstNumber, plantLocation, state, scaleStationId, authorizedCapacityMT } = params;
  
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const fbUser = userCredential.user;

  await updateProfile(fbUser, {
    displayName: name,
  });

  const profile: UserProfile = {
    id: fbUser.uid,
    name,
    email,
    portalType,
    role,
    company,
    cpcbRegNo,
    gstNumber: gstNumber || '',
    plantLocation: plantLocation || '',
    state: state || 'Maharashtra',
    avatar: name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'CP',
    scaleStationId: scaleStationId || 'SCALE-BAY-01',
    authorizedCapacityMT: authorizedCapacityMT || (portalType === 'RECYCLER_OPERATOR' ? 25000 : 50000),
  };

  // Save profile to Firestore
  await setDoc(doc(db, 'users', fbUser.uid), {
    ...profile,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  return profile;
}

export async function getUserProfileFromFirestore(uid: string): Promise<UserProfile | null> {
  try {
    const userDocRef = doc(db, 'users', uid);
    const userDocSnap = await getDoc(userDocRef);
    if (userDocSnap.exists()) {
      return userDocSnap.data() as UserProfile;
    }
  } catch (err) {
    console.warn('Error fetching user profile from Firestore:', err);
  }
  return null;
}

export async function loginWithFirebase(email: string, password: string): Promise<UserProfile> {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const fbUser = userCredential.user;

  // Retrieve user profile from Firestore
  const existingProfile = await getUserProfileFromFirestore(fbUser.uid);
  if (existingProfile) {
    return existingProfile;
  }

  // Fallback if profile not found: auto-create standard profile
  const isRecycler = email.toLowerCase().includes('recycler') || email.toLowerCase().includes('plant');
  const fallbackProfile: UserProfile = {
    id: fbUser.uid,
    name: fbUser.displayName || email.split('@')[0],
    email: fbUser.email || email,
    portalType: isRecycler ? 'RECYCLER_OPERATOR' : 'EPR_GENERATOR',
    role: isRecycler ? 'Chief Plant Engineer & Weighbridge Officer' : 'Head of Regulatory Compliance (PIBO)',
    company: isRecycler ? `${fbUser.displayName || email.split('@')[0]} Eco Recycling Facility` : `${fbUser.displayName || email.split('@')[0]} Consumer Products & Packaging`,
    cpcbRegNo: isRecycler ? `CPCB/EPR-REC/${fbUser.uid.slice(0, 6).toUpperCase()}/2026` : `CPCB/EPR-PROD/${fbUser.uid.slice(0, 6).toUpperCase()}/2026`,
    gstNumber: '27AAECE8932K1Z8',
    plantLocation: 'Industrial Zone, Maharashtra',
    state: 'Maharashtra',
    avatar: (fbUser.displayName || email).slice(0, 2).toUpperCase(),
    scaleStationId: 'SCALE-BAY-01',
    authorizedCapacityMT: 25000,
  };

  await setDoc(doc(db, 'users', fbUser.uid), {
    ...fallbackProfile,
    createdAt: new Date().toISOString(),
  });

  return fallbackProfile;
}

export async function loginWithGoogleSSO(defaultPortalType: 'RECYCLER_OPERATOR' | 'EPR_GENERATOR' = 'RECYCLER_OPERATOR'): Promise<UserProfile | null> {
  // If unauthorized domain, immediately surface the error so the user is guided to add it or use fallback
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const fbUser = result.user;

    const existingProfile = await getUserProfileFromFirestore(fbUser.uid);
    if (existingProfile) {
      return existingProfile;
    }

    const name = fbUser.displayName || fbUser.email?.split('@')[0] || 'CPCB Compliance Officer';
    const newProfile: UserProfile = {
      id: fbUser.uid,
      name,
      email: fbUser.email || '',
      portalType: defaultPortalType,
      role: defaultPortalType === 'RECYCLER_OPERATOR' ? 'Chief Plant Engineer & Weighbridge Officer' : 'Head of Regulatory Compliance (PIBO)',
      company: defaultPortalType === 'RECYCLER_OPERATOR' ? `${name}'s Eco Recycling Facility` : `${name}'s Enterprise Brands Ltd`,
      cpcbRegNo: defaultPortalType === 'RECYCLER_OPERATOR' ? `CPCB/EPR-REC/${fbUser.uid.slice(0, 6).toUpperCase()}/2026` : `CPCB/EPR-PROD/${fbUser.uid.slice(0, 6).toUpperCase()}/2026`,
      gstNumber: '27AAECE8932K1Z8',
      plantLocation: 'Industrial Zone, Maharashtra',
      state: 'Maharashtra',
      avatar: (fbUser.displayName || fbUser.email || 'CP').slice(0, 2).toUpperCase(),
      scaleStationId: 'BAY-SCALE-01',
      authorizedCapacityMT: 25000,
    };

    await setDoc(doc(db, 'users', fbUser.uid), {
      ...newProfile,
      createdAt: new Date().toISOString(),
    });

    return newProfile;
  } catch (popupError: any) {
    // If it's an unauthorized domain, throw directly so the UI can provide domain whitelisting instructions
    if (
      popupError?.code === 'auth/unauthorized-domain' ||
      popupError?.message?.includes('unauthorized-domain') ||
      popupError?.message?.includes('authorized domain')
    ) {
      throw popupError;
    }

    const isPopupBlockError =
      popupError?.code === 'auth/popup-blocked' ||
      popupError?.code === 'auth/operation-not-supported-in-this-environment' ||
      (popupError?.code === 'auth/cancelled-popup-request' && isMobileDevice());

    if (isPopupBlockError) {
      console.log('Popup blocked on mobile, attempting signInWithRedirect...');
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('recyepr_preferred_portal', defaultPortalType);
      }
      try {
        await signInWithRedirect(auth, googleProvider);
        return null;
      } catch (redirectError) {
        throw redirectError;
      }
    }
    throw popupError;
  }
}

export async function checkRedirectLoginResult(): Promise<UserProfile | null> {
  try {
    const result = await getRedirectResult(auth);
    if (!result || !result.user) return null;

    const fbUser = result.user;
    const existingProfile = await getUserProfileFromFirestore(fbUser.uid);
    if (existingProfile) return existingProfile;

    const defaultPortalType: PortalType =
      (typeof window !== 'undefined' && (window.sessionStorage.getItem('recyepr_preferred_portal') as PortalType)) ||
      'RECYCLER_OPERATOR';

    const name = fbUser.displayName || fbUser.email?.split('@')[0] || 'CPCB Compliance Officer';
    const newProfile: UserProfile = {
      id: fbUser.uid,
      name,
      email: fbUser.email || '',
      portalType: defaultPortalType,
      role: defaultPortalType === 'RECYCLER_OPERATOR' ? 'Chief Plant Engineer & Weighbridge Officer' : 'Head of Regulatory Compliance (PIBO)',
      company: defaultPortalType === 'RECYCLER_OPERATOR' ? `${name}'s Eco Recycling Facility` : `${name}'s Enterprise Brands Ltd`,
      cpcbRegNo: defaultPortalType === 'RECYCLER_OPERATOR' ? `CPCB/EPR-REC/${fbUser.uid.slice(0, 6).toUpperCase()}/2026` : `CPCB/EPR-PROD/${fbUser.uid.slice(0, 6).toUpperCase()}/2026`,
      gstNumber: '27AAECE8932K1Z8',
      plantLocation: 'Industrial Zone, Maharashtra',
      state: 'Maharashtra',
      avatar: (fbUser.displayName || fbUser.email || 'CP').slice(0, 2).toUpperCase(),
      scaleStationId: 'BAY-SCALE-01',
      authorizedCapacityMT: 25000,
    };

    await setDoc(doc(db, 'users', fbUser.uid), {
      ...newProfile,
      createdAt: new Date().toISOString(),
    });

    return newProfile;
  } catch (err) {
    console.warn('Redirect login check note:', err);
    return null;
  }
}

export async function loginWithDemoSession(
  portalType: PortalType = 'RECYCLER_OPERATOR',
  customEmail?: string,
  customName?: string
): Promise<UserProfile> {
  const isRecycler = portalType === 'RECYCLER_OPERATOR';
  const email = customEmail || (isRecycler ? 'plant.engineer@ecocycle.in' : 'compliance.officer@tataconsumer.com');
  const name = customName || (isRecycler ? 'Rajesh Patil' : 'Ananya Roy');
  const demoUid = `demo_${portalType.toLowerCase()}_${(email.replace(/[^a-zA-Z0-9]/g, '')).slice(0, 10)}`;

  const profile: UserProfile = {
    id: demoUid,
    name,
    email,
    portalType,
    role: isRecycler ? 'Chief Plant Engineer & Weighbridge Officer' : 'Head of Regulatory Compliance (PIBO)',
    company: isRecycler ? 'EcoCycle Industrial Recyclers & Polymers Ltd' : 'Tata Consumer Products & Packaging Ltd',
    cpcbRegNo: isRecycler ? 'CPCB/EPR-REC/MH/2025/08492' : 'CPCB/EPR-PROD/2025/11904',
    gstNumber: isRecycler ? '27AAECE8932K1Z8' : '27AAACT2727Q1ZW',
    plantLocation: isRecycler ? 'Bhosari Industrial Estate, Pune, Maharashtra' : 'Mumbai Corporate Headquarters, Maharashtra',
    state: 'Maharashtra',
    avatar: name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
    scaleStationId: 'PUNE-SCALE-BAY-02',
    authorizedCapacityMT: isRecycler ? 25000 : 50000,
  };

  try {
    await setDoc(doc(db, 'users', demoUid), {
      ...profile,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (err) {
    console.warn('Demo session Firestore sync notice:', err);
  }

  return profile;
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function logoutFromFirebase(): Promise<void> {
  await signOut(auth);
}

// ==========================================
// FIRESTORE REAL-TIME DATA SYNC & STORAGE (PER-USER ISOLATED)
// ==========================================

export async function saveUserProfileToFirestore(profile: UserProfile): Promise<void> {
  const userDocRef = doc(db, 'users', profile.id);
  await setDoc(userDocRef, { ...profile, updatedAt: new Date().toISOString() }, { merge: true });
}

export async function saveDocumentToFirestore(docItem: DocumentItem, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid || docItem.userId;
  if (effectiveUserId) {
    const userDocRef = doc(db, 'users', effectiveUserId, 'documents', docItem.id);
    await setDoc(userDocRef, { ...docItem, userId: effectiveUserId, syncedAt: new Date().toISOString() }, { merge: true });
  }
  const rootRef = doc(db, 'documents', docItem.id);
  await setDoc(rootRef, { ...docItem, userId: effectiveUserId || docItem.userId, syncedAt: new Date().toISOString() }, { merge: true });
}

export async function saveTargetToFirestore(target: EprTarget, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid || target.userId;
  if (effectiveUserId) {
    const userTargetRef = doc(db, 'users', effectiveUserId, 'targets', target.id);
    await setDoc(userTargetRef, { ...target, userId: effectiveUserId, syncedAt: new Date().toISOString() }, { merge: true });
  }
  const targetRef = doc(db, 'targets', target.id);
  await setDoc(targetRef, { ...target, syncedAt: new Date().toISOString() }, { merge: true });
}

export async function deleteTargetFromFirestore(targetId: string, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid;
  if (effectiveUserId) {
    const userTargetRef = doc(db, 'users', effectiveUserId, 'targets', targetId);
    await deleteDoc(userTargetRef);
  }
  const targetRef = doc(db, 'targets', targetId);
  await deleteDoc(targetRef);
}

export async function saveBatchToFirestore(batch: ProcessingBatch, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid || batch.userId;
  if (effectiveUserId) {
    const userBatchRef = doc(db, 'users', effectiveUserId, 'batches', batch.id);
    await setDoc(userBatchRef, { ...batch, userId: effectiveUserId, syncedAt: new Date().toISOString() }, { merge: true });
  }
  const rootRef = doc(db, 'batches', batch.id);
  await setDoc(rootRef, { ...batch, userId: effectiveUserId || batch.userId, syncedAt: new Date().toISOString() }, { merge: true });
}

export async function deleteBatchFromFirestore(batchId: string, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid;
  if (effectiveUserId) {
    const userBatchRef = doc(db, 'users', effectiveUserId, 'batches', batchId);
    await deleteDoc(userBatchRef);
  }
  const rootRef = doc(db, 'batches', batchId);
  await deleteDoc(rootRef);
}

export function subscribeToBatches(onUpdate: (batches: ProcessingBatch[]) => void, userId?: string, onError?: (err: Error) => void) {
  const colRef = userId ? collection(db, 'users', userId, 'batches') : collection(db, 'batches');
  return onSnapshot(colRef, (snapshot) => {
    const items: ProcessingBatch[] = [];
    snapshot.forEach((d) => {
      items.push(d.data() as ProcessingBatch);
    });
    // Sort by date descending if possible
    items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    onUpdate(items);
  }, (err) => {
    console.warn('Firestore batches subscription error:', err);
    onError?.(err);
  });
}

export async function saveCreditTransferToFirestore(transfer: CreditTransferItem, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid || transfer.userId;
  if (effectiveUserId) {
    const userTransferRef = doc(db, 'users', effectiveUserId, 'credit_transfers', transfer.id);
    await setDoc(userTransferRef, { ...transfer, userId: effectiveUserId, syncedAt: new Date().toISOString() }, { merge: true });
  }
  const rootRef = doc(db, 'credit_transfers', transfer.id);
  await setDoc(rootRef, { ...transfer, userId: effectiveUserId || transfer.userId, syncedAt: new Date().toISOString() }, { merge: true });
}

export async function deleteCreditTransferFromFirestore(transferId: string, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid;
  if (effectiveUserId) {
    const userTransferRef = doc(db, 'users', effectiveUserId, 'credit_transfers', transferId);
    await deleteDoc(userTransferRef);
  }
  const rootRef = doc(db, 'credit_transfers', transferId);
  await deleteDoc(rootRef);
}

export function subscribeToCreditTransfers(onUpdate: (transfers: CreditTransferItem[]) => void, userId?: string, onError?: (err: Error) => void) {
  const colRef = userId ? collection(db, 'users', userId, 'credit_transfers') : collection(db, 'credit_transfers');
  return onSnapshot(colRef, (snapshot) => {
    const items: CreditTransferItem[] = [];
    snapshot.forEach((d) => {
      items.push(d.data() as CreditTransferItem);
    });
    items.sort((a, b) => (b.transferDate || '').localeCompare(a.transferDate || ''));
    onUpdate(items);
  }, (err) => {
    console.warn('Firestore credit transfers subscription error:', err);
    onError?.(err);
  });
}

export async function saveFilingToFirestore(filing: CpcbFilingItem, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid || filing.userId;
  if (effectiveUserId) {
    const userFilingRef = doc(db, 'users', effectiveUserId, 'filings', filing.id);
    await setDoc(userFilingRef, { ...filing, userId: effectiveUserId, syncedAt: new Date().toISOString() }, { merge: true });
  }
  const filingRef = doc(db, 'filings', filing.id);
  await setDoc(filingRef, { ...filing, syncedAt: new Date().toISOString() }, { merge: true });
}

export function subscribeToFilings(onUpdate: (filings: CpcbFilingItem[]) => void, userId?: string, onError?: (err: Error) => void) {
  const colRef = userId ? collection(db, 'users', userId, 'filings') : collection(db, 'filings');
  return onSnapshot(colRef, (snapshot) => {
    const items: CpcbFilingItem[] = [];
    snapshot.forEach((d) => {
      items.push(d.data() as CpcbFilingItem);
    });
    onUpdate(items);
  }, (err) => {
    console.warn('Firestore filings subscription error:', err);
    onError?.(err);
  });
}

export async function saveAuditLogToFirestore(log: AuditLogEntry, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid || log.userId;
  if (effectiveUserId) {
    const userLogRef = doc(db, 'users', effectiveUserId, 'audit_logs', log.id);
    await setDoc(userLogRef, { ...log, userId: effectiveUserId, syncedAt: new Date().toISOString() }, { merge: true });
  }
  const logRef = doc(db, 'audit_logs', log.id);
  await setDoc(logRef, { ...log, syncedAt: new Date().toISOString() }, { merge: true });
}

export async function saveTeamMemberToFirestore(member: TeamMember, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid || member.userId;
  if (effectiveUserId) {
    const userMemberRef = doc(db, 'users', effectiveUserId, 'team_members', member.id);
    await setDoc(userMemberRef, { ...member, userId: effectiveUserId, syncedAt: new Date().toISOString() }, { merge: true });
  }
  const memberRef = doc(db, 'team_members', member.id);
  await setDoc(memberRef, { ...member, syncedAt: new Date().toISOString() }, { merge: true });
}

export async function deleteTeamMemberFromFirestore(memberId: string, userId?: string): Promise<void> {
  const effectiveUserId = userId || auth.currentUser?.uid;
  if (effectiveUserId) {
    const userMemberRef = doc(db, 'users', effectiveUserId, 'team_members', memberId);
    await deleteDoc(userMemberRef);
  }
  const memberRef = doc(db, 'team_members', memberId);
  await deleteDoc(memberRef);
}

export function subscribeToTeamMembers(onUpdate: (members: TeamMember[]) => void, userId?: string, onError?: (err: Error) => void) {
  const colRef = userId ? collection(db, 'users', userId, 'team_members') : collection(db, 'team_members');
  return onSnapshot(colRef, (snapshot) => {
    const items: TeamMember[] = [];
    snapshot.forEach((d) => {
      items.push(d.data() as TeamMember);
    });
    onUpdate(items);
  }, (err) => {
    console.warn('Firestore team members subscription error:', err);
    onError?.(err);
  });
}

export function subscribeToDocuments(onUpdate: (docs: DocumentItem[]) => void, userId?: string, onError?: (err: Error) => void) {
  const colRef = userId ? collection(db, 'users', userId, 'documents') : collection(db, 'documents');
  return onSnapshot(colRef, (snapshot) => {
    const items: DocumentItem[] = [];
    snapshot.forEach((d) => {
      items.push(d.data() as DocumentItem);
    });
    onUpdate(items);
  }, (err) => {
    console.warn('Firestore documents subscription error:', err);
    onError?.(err);
  });
}

export function subscribeToTargets(onUpdate: (targets: EprTarget[]) => void, userId?: string, onError?: (err: Error) => void) {
  const colRef = userId ? collection(db, 'users', userId, 'targets') : collection(db, 'targets');
  return onSnapshot(colRef, (snapshot) => {
    const items: EprTarget[] = [];
    snapshot.forEach((d) => {
      items.push(d.data() as EprTarget);
    });
    onUpdate(items);
  }, (err) => {
    console.warn('Firestore targets subscription error:', err);
    onError?.(err);
  });
}

export function subscribeToAuditLogs(onUpdate: (logs: AuditLogEntry[]) => void, userId?: string, onError?: (err: Error) => void) {
  const colRef = userId ? collection(db, 'users', userId, 'audit_logs') : collection(db, 'audit_logs');
  return onSnapshot(colRef, (snapshot) => {
    const items: AuditLogEntry[] = [];
    snapshot.forEach((d) => {
      items.push(d.data() as AuditLogEntry);
    });
    onUpdate(items);
  }, (err) => {
    console.warn('Firestore audit logs subscription error:', err);
    onError?.(err);
  });
}

// Seed user-specific initial data if this user's account is freshly created
export async function seedUserInitialData(
  userId: string,
  initialTargets: EprTarget[],
  initialDocuments: DocumentItem[],
  initialAuditLogs: AuditLogEntry[]
) {
  try {
    const targetsSnap = await getDocs(collection(db, 'users', userId, 'targets'));
    const docsSnap = await getDocs(collection(db, 'users', userId, 'documents'));
    
    // Only seed if this user has never created targets or documents
    if (targetsSnap.empty && docsSnap.empty) {
      const batch = writeBatch(db);
      initialTargets.forEach((t) => {
        const ref = doc(db, 'users', userId, 'targets', t.id);
        batch.set(ref, { ...t, userId, syncedAt: new Date().toISOString() });
      });
      initialDocuments.forEach((d) => {
        const ref = doc(db, 'users', userId, 'documents', d.id);
        batch.set(ref, { ...d, userId, syncedAt: new Date().toISOString() });
      });
      initialAuditLogs.slice(0, 5).forEach((l) => {
        const ref = doc(db, 'users', userId, 'audit_logs', l.id);
        batch.set(ref, { ...l, userId, syncedAt: new Date().toISOString() });
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn('User-specific seeding notice:', err);
  }
}

// Bulk Seed initial mock data into Firestore if empty
export async function seedInitialFirestoreData(
  initialTargets: EprTarget[],
  initialDocuments: DocumentItem[],
  initialAuditLogs: AuditLogEntry[]
) {
  try {
    const batch = writeBatch(db);

    // Check if documents exist
    const docSnap = await getDocs(collection(db, 'documents'));
    if (docSnap.empty) {
      initialDocuments.forEach((d) => {
        const ref = doc(db, 'documents', d.id);
        batch.set(ref, { ...d, syncedAt: new Date().toISOString() });
      });
    }

    // Check targets
    const targetSnap = await getDocs(collection(db, 'targets'));
    if (targetSnap.empty) {
      initialTargets.forEach((t) => {
        const ref = doc(db, 'targets', t.id);
        batch.set(ref, { ...t, syncedAt: new Date().toISOString() });
      });
    }

    // Check logs
    const logSnap = await getDocs(collection(db, 'audit_logs'));
    if (logSnap.empty) {
      initialAuditLogs.slice(0, 10).forEach((l) => {
        const ref = doc(db, 'audit_logs', l.id);
        batch.set(ref, { ...l, syncedAt: new Date().toISOString() });
      });
    }

    await batch.commit();
    return true;
  } catch (err) {
    console.warn('Initial seeding skipped or already initialized:', err);
    return false;
  }
}
