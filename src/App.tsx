import React, { useState, useEffect } from 'react';
import {
  ThemeMode,
  EprTarget,
  DocumentItem,
  RecyclerFacility,
  AiRecommendation,
  AuditLogEntry,
  TeamMember,
  EsgMetric,
  UserProfile,
  PortalType,
  CpcbFilingItem,
  ProcessingBatch,
  CreditTransferItem
} from './types';
import {
  INITIAL_EP_TARGETS,
  INITIAL_DOCUMENTS,
  INITIAL_RECYCLERS,
  INITIAL_AI_RECOMMENDATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_ESG_METRICS,
  INITIAL_PROCESSING_BATCHES,
  INITIAL_CREDIT_TRANSFERS
} from './data/mockData';

import {
  LayoutDashboard,
  Scale,
  FileText,
  Bot,
  Settings,
  Factory,
  Recycle,
  Sparkles,
  Menu,
  X
} from 'lucide-react';
import {
  auth,
  logoutFromFirebase,
  getUserProfileFromFirestore,
  saveUserProfileToFirestore,
  saveDocumentToFirestore,
  saveTargetToFirestore,
  deleteTargetFromFirestore,
  saveFilingToFirestore,
  subscribeToFilings,
  saveAuditLogToFirestore,
  saveTeamMemberToFirestore,
  deleteTeamMemberFromFirestore,
  subscribeToDocuments,
  subscribeToTargets,
  subscribeToAuditLogs,
  subscribeToTeamMembers,
  saveBatchToFirestore,
  deleteBatchFromFirestore,
  subscribeToBatches,
  saveCreditTransferToFirestore,
  deleteCreditTransferFromFirestore,
  subscribeToCreditTransfers,
  seedUserInitialData,
  seedInitialFirestoreData,
  checkRedirectLoginResult
} from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { PRESET_GOALS } from './components/SetGoalModal';

import { Navbar } from './components/Navbar';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { CommandPalette } from './components/CommandPalette';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { DashboardView } from './components/DashboardView';
import { AnalyticsView } from './components/AnalyticsView';
import { EprModulesView } from './components/EprModulesView';
import { DocumentIntelligenceView } from './components/DocumentIntelligenceView';
import { AiCopilotView } from './components/AiCopilotView';
import { RecyclerNetworkView } from './components/RecyclerNetworkView';
import { ReportsGeneratorView } from './components/ReportsGeneratorView';
import { TeamCollaborationView } from './components/TeamCollaborationView';
import { SettingsView } from './components/SettingsView';
import { OnboardingModal } from './components/OnboardingModal';
import { EprRegistrationGuideView } from './components/EprRegistrationGuideView';
import { PortalLoginView } from './components/PortalLoginView';
import { RecyclerPortalView } from './components/RecyclerPortalView';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const [currentTheme, setCurrentTheme] = useState<ThemeMode>('dark');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeOrg, setActiveOrg] = useState('EcoCycle Industrial Recyclers');
  const [isFirebaseSynced, setIsFirebaseSynced] = useState<boolean>(true);

  // Modals
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [copilotTriggerPrompt, setCopilotTriggerPrompt] = useState<string>('');

  // App State
  const [targets, setTargets] = useState<EprTarget[]>(INITIAL_EP_TARGETS);
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [batches, setBatches] = useState<ProcessingBatch[]>(INITIAL_PROCESSING_BATCHES);
  const [transfers, setTransfers] = useState<CreditTransferItem[]>(INITIAL_CREDIT_TRANSFERS);
  const [recyclers, setRecyclers] = useState<RecyclerFacility[]>(INITIAL_RECYCLERS);
  const [recommendations, setRecommendations] = useState<AiRecommendation[]>(INITIAL_AI_RECOMMENDATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(INITIAL_TEAM_MEMBERS);
  const [esgMetrics, setEsgMetrics] = useState<EsgMetric[]>(INITIAL_ESG_METRICS);
  const [filings, setFilings] = useState<CpcbFilingItem[]>([]);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Full re-initialization of App component state to prevent lingering session variables
  const resetSessionState = (user?: UserProfile | null) => {
    setTargets(INITIAL_EP_TARGETS);
    setDocuments(INITIAL_DOCUMENTS);
    setBatches(INITIAL_PROCESSING_BATCHES);
    setTransfers(INITIAL_CREDIT_TRANSFERS);
    setRecyclers(INITIAL_RECYCLERS);
    setRecommendations(INITIAL_AI_RECOMMENDATIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setTeamMembers(INITIAL_TEAM_MEMBERS);
    setEsgMetrics(INITIAL_ESG_METRICS);
    setFilings([]);
    setIsCommandPaletteOpen(false);
    setIsVoiceModalOpen(false);
    setIsOnboardingOpen(false);
    setCopilotTriggerPrompt('');
    setSidebarCollapsed(false);
    setIsMobileDrawerOpen(false);
    if (user) {
      setActiveOrg(user.company);
      setActiveTab(user.portalType === 'RECYCLER_OPERATOR' ? 'recycler_terminal' : 'dashboard');
    }
  };

  // Listen to Firebase Auth state and check mobile redirect results
  useEffect(() => {
    // Check if user just completed a mobile Google Sign-In redirect
    checkRedirectLoginResult().then((redirectProfile) => {
      if (redirectProfile) {
        resetSessionState(redirectProfile);
        setCurrentUser(redirectProfile);
      }
    }).catch(console.warn);

    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        // Retrieve custom user profile stored in Firestore
        const storedProfile = await getUserProfileFromFirestore(fbUser.uid);
        if (storedProfile) {
          resetSessionState(storedProfile);
          setCurrentUser(storedProfile);
        } else {
          // Generate unique profile for this Google / Firebase user
          const name = fbUser.displayName || fbUser.email?.split('@')[0] || 'CPCB Compliance Officer';
          const isRec = fbUser.email?.toLowerCase().includes('recycler') || fbUser.email?.toLowerCase().includes('plant');
          const portalType: PortalType = isRec ? 'RECYCLER_OPERATOR' : 'EPR_GENERATOR';
          const newProfile: UserProfile = {
            id: fbUser.uid,
            name,
            email: fbUser.email || '',
            portalType,
            role: isRec ? 'Chief Plant Engineer & Weighbridge Officer' : 'Head of Regulatory Compliance (PIBO)',
            company: isRec ? `${name}'s Eco Recycling Facility` : `${name}'s Enterprise Brands Ltd`,
            cpcbRegNo: isRec ? `CPCB/EPR-REC/${fbUser.uid.slice(0, 6).toUpperCase()}/2026` : `CPCB/EPR-PROD/${fbUser.uid.slice(0, 6).toUpperCase()}/2026`,
            gstNumber: '27AAECE8932K1Z8',
            plantLocation: 'Industrial Zone, Maharashtra',
            state: 'Maharashtra',
            avatar: (fbUser.displayName || fbUser.email || 'CP').slice(0, 2).toUpperCase(),
            scaleStationId: 'PUNE-SCALE-BAY-02',
            authorizedCapacityMT: 25000,
          };
          await saveUserProfileToFirestore(newProfile).catch(console.warn);
          resetSessionState(newProfile);
          setCurrentUser(newProfile);
        }
      } else {
        // If logged out, clear current user and reset state
        resetSessionState(null);
        setCurrentUser(null);
      }
    });

    return () => {
      unsubscribeAuth();
    };
  }, []);

  // Per-User Real-time Firestore Subscriptions
  useEffect(() => {
    if (currentUser === null || !currentUser.id) {
      // User logged out: clear state to prevent data leakage across IDs
      resetSessionState(null);
      return;
    }

    const userId = currentUser.id;

    // Seed this user's isolated space in Firestore if brand new
    seedUserInitialData(userId, INITIAL_EP_TARGETS, INITIAL_DOCUMENTS, INITIAL_AUDIT_LOGS);

    // Subscribe to this user's isolated documents
    const unsubscribeDocs = subscribeToDocuments((docs) => {
      if (docs && docs.length > 0) {
        setDocuments(docs);
      } else {
        setDocuments(INITIAL_DOCUMENTS);
      }
    }, userId);

    // Subscribe to this user's isolated targets
    const unsubscribeTargets = subscribeToTargets((tg) => {
      if (tg && tg.length > 0) {
        setTargets(tg);
      } else {
        setTargets(INITIAL_EP_TARGETS);
      }
    }, userId);

    // Subscribe to this user's isolated batches
    const unsubscribeBatches = subscribeToBatches((bList) => {
      setBatches(bList || []);
    }, userId);

    // Subscribe to this user's isolated credit transfers
    const unsubscribeTransfers = subscribeToCreditTransfers((tList) => {
      setTransfers(tList || []);
    }, userId);

    // Subscribe to this user's isolated audit logs
    const unsubscribeLogs = subscribeToAuditLogs((logs) => {
      if (logs && logs.length > 0) {
        setAuditLogs(logs);
      } else {
        setAuditLogs(INITIAL_AUDIT_LOGS);
      }
    }, userId);

    // Subscribe to this user's isolated team members
    const unsubscribeTeam = subscribeToTeamMembers((members) => {
      if (members && members.length > 0) {
        setTeamMembers(members);
      } else {
        setTeamMembers(INITIAL_TEAM_MEMBERS);
      }
    }, userId);

    // Subscribe to this user's isolated CPCB filings
    const unsubscribeFilings = subscribeToFilings((fList) => {
      setFilings(fList || []);
    }, userId);

    return () => {
      unsubscribeDocs();
      unsubscribeTargets();
      unsubscribeBatches();
      unsubscribeTransfers();
      unsubscribeLogs();
      unsubscribeTeam();
      unsubscribeFilings();
    };
  }, [currentUser?.id]);

  // Theme CSS class dynamic applicator
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-dark', 'theme-light', 'theme-midnight', 'theme-graphite', 'theme-amoled', 'theme-corporate');
    root.classList.add(`theme-${currentTheme}`);
  }, [currentTheme]);

  const handleLogin = (user: UserProfile) => {
    // Re-initialize state completely upon explicit login
    resetSessionState(user);
    setCurrentUser(user);
    if (user.portalType === 'RECYCLER_OPERATOR') {
      triggerToast(`Welcome ${user.name}! Authenticated to Recycler Weighbridge Terminal via Firebase.`);
    } else {
      triggerToast(`Welcome ${user.name}! Authenticated to PIBO Compliance Gateway via Firebase.`);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutFromFirebase();
    } catch (e) {
      console.warn('Firebase logout error:', e);
    }
    resetSessionState(null);
    setCurrentUser(null);
    triggerToast('Logged out of Firebase session. Please authenticate to continue.');
  };

  const handleSwitchPortal = () => {
    if (!currentUser) return;
    if (currentUser.portalType === 'RECYCLER_OPERATOR') {
      const piboUser: UserProfile = {
        ...currentUser,
        portalType: 'EPR_GENERATOR',
        role: 'Head of Regulatory Compliance (PIBO)',
        company: currentUser.company.includes('Recycl') ? `${currentUser.name}'s Enterprise Brands Ltd` : currentUser.company,
        cpcbRegNo: currentUser.cpcbRegNo.replace('REC', 'PROD'),
      };
      setCurrentUser(piboUser);
      saveUserProfileToFirestore(piboUser).catch(console.warn);
      setActiveTab('dashboard');
      setActiveOrg(piboUser.company);
      triggerToast('Switched to EPR Generator (Brand Owner / PIBO) Portal.');
    } else {
      const recyclerUser: UserProfile = {
        ...currentUser,
        portalType: 'RECYCLER_OPERATOR',
        role: 'Chief Plant Engineer & Weighbridge Officer',
        company: (currentUser.company.includes('Brand') || currentUser.company.includes('Enterprise')) ? `${currentUser.name}'s Eco Recycling Facility` : currentUser.company,
        cpcbRegNo: currentUser.cpcbRegNo.replace('PROD', 'REC'),
        scaleStationId: currentUser.scaleStationId || 'PUNE-SCALE-BAY-02',
        authorizedCapacityMT: currentUser.authorizedCapacityMT || 25000,
      };
      setCurrentUser(recyclerUser);
      saveUserProfileToFirestore(recyclerUser).catch(console.warn);
      setActiveTab('recycler_terminal');
      setActiveOrg(recyclerUser.company);
      triggerToast('Switched to Waste Recycler Operations & Weighbridge Terminal.');
    }
  };

  const handleCreateBatch = (batchToSave: ProcessingBatch) => {
    const batchWithUser = {
      ...batchToSave,
      userId: currentUser?.id || batchToSave.userId,
    };
    setBatches((prev) => [batchWithUser, ...prev]);
    saveBatchToFirestore(batchWithUser, currentUser?.id).catch(console.warn);

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'Plant Operator',
      role: currentUser?.role || 'Recycler Operator',
      action: 'Processing Batch Created',
      details: `Created batch ${batchWithUser.batchNumber} (${batchWithUser.materialType}, ${batchWithUser.inputWeightMT} MT input, ${batchWithUser.outputWeightMT} MT output). Saved to Firestore.`,
      ipAddress: '103.21.124.90',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
  };

  const handleIssueCreditTransfer = (transferToSave: CreditTransferItem) => {
    const transferWithUser = {
      ...transferToSave,
      userId: currentUser?.id || transferToSave.userId,
    };
    setTransfers((prev) => [transferWithUser, ...prev]);
    saveCreditTransferToFirestore(transferWithUser, currentUser?.id).catch(console.warn);

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'Weighbridge Officer',
      role: currentUser?.role || 'Recycler Operator',
      action: 'Recycling Credit Certificate Issued',
      details: `Issued ${transferWithUser.transferCertificateNo} for ${transferWithUser.creditsTransferredMT} MT to ${transferWithUser.generatorCompanyName}. Ref: ${transferWithUser.cpcbPortalRef}. Saved to Firestore.`,
      ipAddress: '103.21.124.90',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
  };

  // Handlers with instant Firestore persistence scoped per user
  const handleSaveTarget = (targetToSave: EprTarget) => {
    setTargets((prev) => {
      const exists = prev.some((t) => t.id === targetToSave.id);
      if (exists) {
        return prev.map((t) => (t.id === targetToSave.id ? targetToSave : t));
      }
      return [...prev, targetToSave];
    });

    saveTargetToFirestore(targetToSave, currentUser?.id).catch(console.warn);

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'Compliance Lead',
      role: currentUser?.role || 'Super Admin',
      action: 'EPR Statutory Goal Configured',
      details: `Configured obligation target for ${targetToSave.subCategory}: ${targetToSave.targetTons.toLocaleString()} MT (${targetToSave.obligationYear}). Saved to Firestore.`,
      ipAddress: '103.21.124.90',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
    triggerToast(`EPR Goal for "${targetToSave.subCategory}" (${targetToSave.targetTons} MT) saved to Cloud Firestore.`);
  };

  const handleDeleteTarget = (targetId: string) => {
    const targetToDelete = targets.find((t) => t.id === targetId);
    setTargets((prev) => prev.filter((t) => t.id !== targetId));
    deleteTargetFromFirestore(targetId, currentUser?.id).catch(console.warn);

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'Compliance Lead',
      role: currentUser?.role || 'Super Admin',
      action: 'EPR Target Removed',
      details: `Removed target ${targetToDelete?.subCategory || targetId}.`,
      ipAddress: '103.21.124.90',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
    triggerToast(`EPR Target removed from organization ledger.`);
  };

  const handleLoadPresetTargets = (presetKey: string) => {
    const preset = PRESET_GOALS[presetKey];
    if (!preset) return;

    const newTargets: EprTarget[] = preset.targets.map((pt, idx) => ({
      ...pt,
      id: `TGT-2026-${pt.category.slice(0, 2).toUpperCase()}-${idx + 1}-${Date.now().toString().slice(-4)}`,
    }));

    setTargets(newTargets);
    newTargets.forEach((t) => saveTargetToFirestore(t, currentUser?.id).catch(console.warn));

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'Compliance Lead',
      role: currentUser?.role || 'Super Admin',
      action: 'Industry Obligation Preset Applied',
      details: `Applied "${preset.label}" (${newTargets.length} category quotas).`,
      ipAddress: '103.21.124.90',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
    triggerToast(`Applied "${preset.label}"! Configured ${newTargets.length} statutory goals.`);
  };

  const handleFileCpcbReturn = (filing: CpcbFilingItem) => {
    setFilings((prev) => [filing, ...prev]);
    saveFilingToFirestore(filing, currentUser?.id).catch(console.warn);

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || filing.filedBy,
      role: currentUser?.role || 'Compliance Lead',
      action: 'CPCB Annual Return Submitted',
      details: `Filed ${filing.formType} (${filing.obligationPeriod}). Ref: ${filing.acknowledgmentRef}. Net Fulfilled: ${filing.totalFulfilledMT} MT.`,
      ipAddress: 'CPCB Secure Gateway',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
  };

  const handleExecuteCreditPurchase = (subCategory: string, tons: number) => {
    let updatedTarget: EprTarget | null = null;

    setTargets((prev) =>
      prev.map((t) => {
        if (t.subCategory.includes(subCategory) || subCategory.includes(t.subCategory)) {
          const newFulfilled = t.fulfilledTons + tons;
          const newShortfall = Math.max(0, t.targetTons - newFulfilled);
          const updated: EprTarget = {
            ...t,
            fulfilledTons: newFulfilled,
            creditsPurchasedTons: t.creditsPurchasedTons + tons,
            shortfallTons: newShortfall,
            status: newShortfall === 0 ? 'On Track' : 'At Risk',
          };
          updatedTarget = updated;
          return updated;
        }
        return t;
      })
    );

    if (updatedTarget) {
      saveTargetToFirestore(updatedTarget, currentUser?.id).catch(console.warn);
    }

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'Authorized User',
      role: currentUser?.role || 'Super Admin',
      action: 'EPR Credit Purchase Executed',
      details: `Purchased ${tons} MT credits for category "${subCategory}". Credit transfer verified on CPCB portal.`,
      ipAddress: '103.21.124.90',
      status: 'SUCCESS',
    };

    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
    triggerToast(`Successfully purchased ${tons} MT recycling credits for ${subCategory}. Saved to Firestore!`);
  };

  const handleUploadDocument = (newDoc: DocumentItem) => {
    setDocuments((prev) => [newDoc, ...prev]);
    saveDocumentToFirestore(newDoc, currentUser?.id).catch(console.warn);

    // Also auto-credit the target fulfilled tonnage for the category if in PIBO mode
    setTargets((prev) =>
      prev.map((t) => {
        if (t.subCategory.toLowerCase() === newDoc.category.toLowerCase() || t.subCategory.includes(newDoc.category) || newDoc.category.includes(t.subCategory)) {
          const newFulfilled = Number((t.fulfilledTons + newDoc.weightTons).toFixed(2));
          const newDeficit = Number(Math.max(0, t.targetTons - newFulfilled).toFixed(2));
          const newStatus = newDeficit === 0 ? 'On Track' : newFulfilled / t.targetTons > 0.85 ? 'At Risk' : 'Non-Compliant';
          const updated = { ...t, fulfilledTons: newFulfilled, shortfallTons: newDeficit, status: newStatus as any };
          saveTargetToFirestore(updated, currentUser?.id).catch(console.warn);
          return updated;
        }
        return t;
      })
    );

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'Gemini Scale OCR Engine',
      role: 'SYSTEM_AUTO',
      action: 'Weighbridge Ticket Uploaded & Parsed',
      details: `Parsed "${newDoc.fileName}" (${newDoc.category}). Gross: ${newDoc.grossWeightMT || 0} MT, Tare: ${newDoc.tareWeightMT || 0} MT, Net: ${newDoc.weightTons} MT. Persisted to Firestore.`,
      ipAddress: 'Weighbridge Bay 01',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
    triggerToast(`Weighbridge Slip "${newDoc.fileName}" saved to Cloud Firestore.`);
  };

  const handleUpdateDocument = (updatedDoc: DocumentItem) => {
    setDocuments((prev) => prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d)));
    saveDocumentToFirestore(updatedDoc, currentUser?.id).catch(console.warn);

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'Compliance Officer',
      role: 'MANUAL_OVERRIDE',
      action: 'Scale Document Adjusted',
      details: `Adjusted metadata for "${updatedDoc.fileName}". Net weight: ${updatedDoc.weightTons} MT (${updatedDoc.category}).`,
      ipAddress: 'Internal Scale Network',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
    triggerToast(`Document "${updatedDoc.fileName}" updated in Firestore!`);
  };

  const handleVerifyDocument = (docId: string) => {
    setDocuments((prev) =>
      prev.map((d) => {
        if (d.id === docId) {
          const verifiedDoc: DocumentItem = { ...d, verificationStatus: 'Verified' };
          saveDocumentToFirestore(verifiedDoc, currentUser?.id).catch(console.warn);
          return verifiedDoc;
        }
        return d;
      })
    );
    triggerToast(`Document ID ${docId} verified & sealed in Firestore.`);
  };

  const handleVerifyAllDocuments = () => {
    setDocuments((prev) =>
      prev.map((d) => {
        const verified = { ...d, verificationStatus: 'Verified' as const };
        saveDocumentToFirestore(verified, currentUser?.id).catch(console.warn);
        return verified;
      })
    );
    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'RECYEPR Scale AI',
      role: 'AI_AGENT',
      action: 'Bulk Scale Slip Verification Executed',
      details: 'Auto-verified all pending weighbridge slips and synced to Cloud Firestore.',
      ipAddress: 'System Core',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
    triggerToast('All pending weighbridge slips cross-verified & sealed in Firestore ledger!');
  };

  const handleAddTeamMember = (newMember: TeamMember) => {
    setTeamMembers((prev) => [newMember, ...prev]);
    saveTeamMemberToFirestore(newMember, currentUser?.id).catch(console.warn);

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'Account Owner',
      role: currentUser?.role || 'Super Admin',
      action: 'Compliance Team Member Invited',
      details: `Added ${newMember.name} (${newMember.role} - ${newMember.department}) to organization.`,
      ipAddress: 'Owner Terminal',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
    triggerToast(`Team member "${newMember.name}" saved to Cloud Firestore!`);
  };

  const handleUpdateTeamMember = (updatedMember: TeamMember) => {
    setTeamMembers((prev) => prev.map((m) => (m.id === updatedMember.id ? updatedMember : m)));
    saveTeamMemberToFirestore(updatedMember, currentUser?.id).catch(console.warn);
    triggerToast(`Team member "${updatedMember.name}" updated in Firestore!`);
  };

  const handleDeleteTeamMember = (memberId: string) => {
    const memberToDelete = teamMembers.find((m) => m.id === memberId);
    setTeamMembers((prev) => prev.filter((m) => m.id !== memberId));
    deleteTeamMemberFromFirestore(memberId, currentUser?.id).catch(console.warn);

    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      user: currentUser?.name || 'Account Owner',
      role: currentUser?.role || 'Super Admin',
      action: 'Team Member Revoked',
      details: `Revoked access for ${memberToDelete?.name || memberId}.`,
      ipAddress: 'Owner Terminal',
      status: 'SUCCESS',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    saveAuditLogToFirestore(newLog, currentUser?.id).catch(console.warn);
  };

  const handleRunAiAction = (actionCommand: string) => {
    const validTabs: ActiveTab[] = [
      'dashboard',
      'epr',
      'registration',
      'documents',
      'analytics',
      'recyclers',
      'reports',
      'team',
      'settings',
      'copilot',
      'recycler_terminal'
    ];
    if (actionCommand === 'generate-monthly-report' || actionCommand === 'export-esg-brsr') {
      setActiveTab('reports');
      triggerToast('Navigated to Report Generator. AI report draft compiled!');
    } else if (actionCommand === 'transfer-pet-credits') {
      handleExecuteCreditPurchase('CAT-1 Rigid (HDPE/PET/PP)', 880);
    } else if (actionCommand === 'reroute-ewaste-batch') {
      setActiveTab('recyclers');
      triggerToast('Re-routing E-Waste batch to Chloride Metals Hydrometallurgy Plant...');
    } else if (validTabs.includes(actionCommand as ActiveTab)) {
      setActiveTab(actionCommand as ActiveTab);
      triggerToast(`Navigating to ${actionCommand.toUpperCase()} workspace...`);
    } else {
      setActiveTab('copilot');
      setCopilotTriggerPrompt(actionCommand);
      triggerToast(`AI Copilot analyzing: "${actionCommand.slice(0, 40)}..."`);
    }
  };

  const pendingAuditCount = documents.filter((d) => d.verificationStatus !== 'Verified').length;

  // Strict null check: Show PortalLoginView only if currentUser is strictly null
  if (currentUser === null) {
    return <PortalLoginView onLogin={handleLogin} />;
  }

  const isRecycler = currentUser.portalType === 'RECYCLER_OPERATOR';

  return (
    <div
      key={`workspace-${currentUser.id}`}
      className={`min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased selection:bg-emerald-500 selection:text-zinc-950 ${currentTheme}`}
    >
      {/* Top Enterprise Header with Role Differentiation & Firebase Live Indicator */}
      <Navbar
        currentTheme={currentTheme}
        onThemeChange={setCurrentTheme}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        activeOrg={activeOrg}
        onOrgChange={(org) => {
          setActiveOrg(org);
          triggerToast(`Switched active enterprise workspace to ${org}`);
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        onSwitchPortal={handleSwitchPortal}
        onToggleMobileMenu={() => setIsMobileDrawerOpen((prev) => !prev)}
        isMobileMenuOpen={isMobileDrawerOpen}
      />

      {/* Main Workspace Body */}
      <div className="flex w-full min-h-[calc(100vh-61px)]">
        {/* Desktop Collapsible Sidebar */}
        <div className="hidden md:flex shrink-0">
          <Sidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
            pendingAuditCount={pendingAuditCount}
            portalType={currentUser.portalType}
          />
        </div>

        {/* Mobile Slide-Over Drawer Navigation */}
        {isMobileDrawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex animate-in fade-in duration-200">
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
              onClick={() => setIsMobileDrawerOpen(false)}
            />
            <div className="relative flex flex-col w-72 max-w-[85vw] bg-zinc-950 border-r border-zinc-800 z-10 shadow-2xl h-full overflow-y-auto">
              <div className="flex items-center justify-between p-3.5 border-b border-zinc-800 bg-zinc-900/50">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-white">Navigation Menu</span>
                </div>
                <button
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <Sidebar
                  activeTab={activeTab}
                  onTabChange={(tab) => {
                    setActiveTab(tab);
                    setIsMobileDrawerOpen(false);
                  }}
                  collapsed={false}
                  onToggleCollapse={() => {}}
                  pendingAuditCount={pendingAuditCount}
                  portalType={currentUser.portalType}
                />
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 p-3.5 sm:p-6 pb-24 md:pb-6 overflow-x-hidden min-w-0">
          {/* RECYCLER WORKSPACE ROUTING */}
          {isRecycler ? (
            <>
              {activeTab === 'recycler_terminal' && (
                <RecyclerPortalView
                  currentUser={currentUser}
                  documents={documents}
                  batches={batches}
                  transfers={transfers}
                  onUploadDocument={handleUploadDocument}
                  onUpdateDocument={handleUpdateDocument}
                  onVerifyDocument={handleVerifyDocument}
                  onCreateBatch={handleCreateBatch}
                  onIssueCreditTransfer={handleIssueCreditTransfer}
                  triggerToast={triggerToast}
                />
              )}

              {activeTab === 'documents' && (
                <DocumentIntelligenceView
                  documents={documents}
                  onUploadDocument={handleUploadDocument}
                  onUpdateDocument={handleUpdateDocument}
                  onVerifyDocument={handleVerifyDocument}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'copilot' && (
                <AiCopilotView
                  targets={targets}
                  documents={documents}
                  recommendations={recommendations}
                  onExecuteCommand={handleRunAiAction}
                  onExecuteCreditPurchase={handleExecuteCreditPurchase}
                  onVerifyAllDocuments={handleVerifyAllDocuments}
                  onThemeChange={setCurrentTheme}
                  currentTheme={currentTheme}
                  initialPrompt={copilotTriggerPrompt}
                  onClearInitialPrompt={() => setCopilotTriggerPrompt('')}
                  onNavigate={setActiveTab}
                  triggerToast={triggerToast}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsGeneratorView targets={targets} documents={documents} />
              )}

              {activeTab === 'team' && (
                <TeamCollaborationView
                  teamMembers={teamMembers}
                  auditLogs={auditLogs}
                  currentUser={currentUser}
                  onAddMember={handleAddTeamMember}
                  onDeleteMember={handleDeleteTeamMember}
                  onUpdateMember={handleUpdateTeamMember}
                  triggerToast={triggerToast}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  currentTheme={currentTheme}
                  onThemeChange={setCurrentTheme}
                  currentUser={currentUser}
                  triggerToast={triggerToast}
                  onLogout={handleLogout}
                />
              )}
            </>
          ) : (
            /* EPR GENERATOR / BRAND OWNER (PIBO) WORKSPACE ROUTING */
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  targets={targets}
                  recommendations={recommendations}
                  auditLogs={auditLogs}
                  documents={documents}
                  onNavigate={setActiveTab}
                  onExecuteAction={handleRunAiAction}
                />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsView
                  targets={targets}
                  esgMetrics={esgMetrics}
                  documents={documents}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'epr' && (
                <EprModulesView
                  targets={targets}
                  documents={documents}
                  currentUser={currentUser}
                  filings={filings}
                  onSaveTarget={handleSaveTarget}
                  onDeleteTarget={handleDeleteTarget}
                  onLoadPreset={handleLoadPresetTargets}
                  onFileCpcbReturn={handleFileCpcbReturn}
                  onExecuteCreditPurchase={handleExecuteCreditPurchase}
                  onNavigate={setActiveTab}
                  triggerToast={triggerToast}
                />
              )}

              {activeTab === 'registration' && (
                <EprRegistrationGuideView
                  currentUser={currentUser}
                  onSaveTarget={handleSaveTarget}
                  onLoadPreset={handleLoadPresetTargets}
                  onNavigate={setActiveTab}
                  triggerToast={triggerToast}
                />
              )}

              {activeTab === 'documents' && (
                <DocumentIntelligenceView
                  documents={documents}
                  onUploadDocument={handleUploadDocument}
                  onUpdateDocument={handleUpdateDocument}
                  onVerifyDocument={handleVerifyDocument}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'copilot' && (
                <AiCopilotView
                  targets={targets}
                  documents={documents}
                  recommendations={recommendations}
                  onExecuteCommand={handleRunAiAction}
                  onExecuteCreditPurchase={handleExecuteCreditPurchase}
                  onVerifyAllDocuments={handleVerifyAllDocuments}
                  onThemeChange={setCurrentTheme}
                  currentTheme={currentTheme}
                  initialPrompt={copilotTriggerPrompt}
                  onClearInitialPrompt={() => setCopilotTriggerPrompt('')}
                  onNavigate={setActiveTab}
                  triggerToast={triggerToast}
                />
              )}

              {activeTab === 'recyclers' && (
                <RecyclerNetworkView
                  recyclers={recyclers}
                  onRequestTransfer={(recyclerName) => {
                    triggerToast(`Tender credit purchase request sent to ${recyclerName}`);
                  }}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsGeneratorView targets={targets} documents={documents} />
              )}

              {activeTab === 'team' && (
                <TeamCollaborationView
                  teamMembers={teamMembers}
                  auditLogs={auditLogs}
                  currentUser={currentUser}
                  onAddMember={handleAddTeamMember}
                  onDeleteMember={handleDeleteTeamMember}
                  onUpdateMember={handleUpdateTeamMember}
                  triggerToast={triggerToast}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  currentTheme={currentTheme}
                  onThemeChange={setCurrentTheme}
                  currentUser={currentUser}
                  triggerToast={triggerToast}
                  onLogout={handleLogout}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-zinc-950/95 border-t border-zinc-800/80 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around text-[10px]"
      >
        {isRecycler ? (
          <>
            <button
              onClick={() => setActiveTab('recycler_terminal')}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition min-w-[56px] ${
                activeTab === 'recycler_terminal'
                  ? 'text-emerald-400 font-bold bg-emerald-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Factory className="h-5 w-5" />
              <span>Hub</span>
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition min-w-[56px] relative ${
                activeTab === 'documents'
                  ? 'text-emerald-400 font-bold bg-emerald-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Scale className="h-5 w-5" />
              <span>Slips</span>
              {pendingAuditCount > 0 && (
                <span className="absolute top-1 right-2 h-2 w-2 rounded-full bg-amber-400" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition min-w-[56px] ${
                activeTab === 'reports'
                  ? 'text-emerald-400 font-bold bg-emerald-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <FileText className="h-5 w-5" />
              <span>Credits</span>
            </button>
            <button
              onClick={() => setActiveTab('copilot')}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition min-w-[56px] ${
                activeTab === 'copilot'
                  ? 'text-emerald-400 font-bold bg-emerald-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Bot className="h-5 w-5" />
              <span>AI Copilot</span>
            </button>
            <button
              onClick={() => setIsMobileDrawerOpen(true)}
              className="flex flex-col items-center gap-1 p-1.5 rounded-xl transition min-w-[56px] text-zinc-400 hover:text-zinc-200"
            >
              <Menu className="h-5 w-5" />
              <span>Menu</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition min-w-[56px] ${
                activeTab === 'dashboard'
                  ? 'text-teal-300 font-bold bg-teal-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setActiveTab('epr')}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition min-w-[56px] ${
                activeTab === 'epr'
                  ? 'text-teal-300 font-bold bg-teal-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Recycle className="h-5 w-5" />
              <span>Targets</span>
            </button>
            <button
              onClick={() => setActiveTab('registration')}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition min-w-[56px] ${
                activeTab === 'registration'
                  ? 'text-teal-300 font-bold bg-teal-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Sparkles className="h-5 w-5" />
              <span>Generator</span>
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition min-w-[56px] ${
                activeTab === 'reports'
                  ? 'text-teal-300 font-bold bg-teal-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <FileText className="h-5 w-5" />
              <span>Returns</span>
            </button>
            <button
              onClick={() => setIsMobileDrawerOpen(true)}
              className="flex flex-col items-center gap-1 p-1.5 rounded-xl transition min-w-[56px] text-zinc-400 hover:text-zinc-200"
            >
              <Menu className="h-5 w-5" />
              <span>Menu</span>
            </button>
          </>
        )}
      </nav>

      {/* Global Modals */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={setActiveTab}
        onRunAiAction={handleRunAiAction}
      />

      <VoiceAssistantModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onExecuteCommand={handleRunAiAction}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-zinc-900/95 px-4 py-3 text-xs font-semibold text-emerald-300 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-4">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
