export type ThemeMode = 'dark' | 'light' | 'midnight' | 'graphite' | 'amoled' | 'corporate';

export type PortalType = 'EPR_GENERATOR' | 'RECYCLER_OPERATOR';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  portalType: PortalType;
  role: string;
  company: string;
  cpcbRegNo: string;
  gstNumber?: string;
  plantLocation?: string;
  state: string;
  avatar?: string;
  scaleStationId?: string;
  authorizedCapacityMT?: number;
}

export interface ProcessingBatch {
  id: string;
  userId?: string;
  batchNumber: string;
  materialType: string;
  category: string;
  inputWeightMT: number;
  outputWeightMT: number;
  yieldPercentage: number;
  processType: 'Shredding & Washing' | 'Extrusion & Pelletizing' | 'Pyrolysis' | 'Mechanical Sorting';
  scaleSlipRef: string;
  date: string;
  status: 'In Processing' | 'Completed & Certified' | 'Quality Check';
  generatedCreditsMT: number;
}

export interface CreditTransferItem {
  id: string;
  userId?: string;
  transferCertificateNo: string;
  generatorCompanyName: string;
  generatorCpcbNo: string;
  category: string;
  creditsTransferredMT: number;
  unitPriceRs: number;
  totalValueRs: number;
  transferDate: string;
  cpcbPortalRef: string;
  status: 'CPCB Approved' | 'Pending PIBO Acknowledgment' | 'Settled';
}

export type EprCategory = 'Plastic' | 'Battery' | 'E-Waste';

export type PlasticSubCategory = 'CAT-1 Rigid' | 'CAT-2 Flexible' | 'CAT-3 Multi-layered' | 'CAT-4 Compostable';
export type BatterySubCategory = 'Lithium-ion' | 'Lead-acid' | 'Nickel-cadmium' | 'Portable/Button';
export type EWasteSubCategory = 'IT & Telecom' | 'Consumer Electronics' | 'Large Appliances' | 'Solar PV Modules';

export interface ComplianceMetric {
  id: string;
  title: string;
  value: string | number;
  unit?: string;
  changePercent: number;
  isPositive: boolean;
  status: 'optimal' | 'warning' | 'critical';
  description: string;
}

export interface SlipLineItem {
  material: string;
  weightKg: number;
  rate?: number;
  amount?: number;
  category?: string;
}

export interface DocumentItem {
  id: string;
  userId?: string;
  fileName: string;
  fileType: 'Invoice' | 'Recycler Certificate' | 'Weight Slip' | 'Weighbridge Ticket' | 'CPCB Form II' | 'Audit Report' | 'Collection Slip' | 'Plastic Waste Collection Slip' | string;
  fileFormat: 'PDF' | 'Excel' | 'CSV' | 'Scan' | 'TXT';
  uploadDate: string;
  companyName: string;
  gstNumber: string;
  invoiceNumber: string;
  materialType: string;
  category: PlasticSubCategory | BatterySubCategory | EWasteSubCategory | string;
  weightTons: number;
  totalWeightKg?: number;
  totalAmount?: string | number;
  location?: string;
  lineItems?: SlipLineItem[];
  recyclerDetails: {
    name: string;
    cpcbRegNo: string;
    state: string;
  };
  certificateNo: string;
  verificationStatus: 'Verified' | 'Pending AI Audit' | 'Flagged Discrepancy';
  confidenceScore: number; // 0 to 100
  aiExtractedData?: Record<string, any>;
  weighbridgeTicketNo?: string;
  vehicleNumber?: string;
  grossWeightMT?: number;
  tareWeightMT?: number;
  netWeightMT?: number;
  hsnCode?: string;
  blockchainHash?: string;
  licenseValidity?: string;
  previewUrl?: string;
  rawText?: string;
  auditChecklist?: {
    weighbridgeReconciled: boolean;
    cpcbLicenseActive: boolean;
    gstinVerified: boolean;
    formatCompliance: boolean;
  };
}

export interface RecyclerFacility {
  id: string;
  name: string;
  cpcbRegistration: string;
  state: string;
  city: string;
  categoriesHandled: string[];
  annualCapacityTons: number;
  processedThisYearTons: number;
  rating: number;
  status: 'Active & Verified' | 'License Expiring Soon' | 'Under Audit Review';
  contactEmail: string;
  phone: string;
}

export interface EprTarget {
  id: string;
  userId?: string;
  category: EprCategory;
  subCategory: string;
  obligationYear: string;
  introducedPackagingTons?: number;
  statutoryPercentage?: number;
  targetTons: number;
  fulfilledTons: number;
  creditsPurchasedTons: number;
  shortfallTons: number;
  estimatedLiabilityUsd: number;
  status: 'On Track' | 'At Risk' | 'Non-Compliant';
}

export interface CpcbFilingItem {
  id: string;
  userId?: string;
  filingNumber: string;
  formType: 'Form II (Plastic Packaging Annual Return)' | 'Form IV (Hazardous/E-Waste Return)' | 'Form I (Battery Waste Annual Return)';
  obligationPeriod: string;
  companyName: string;
  cpcbRegistrationNo: string;
  totalTargetMT: number;
  totalFulfilledMT: number;
  totalCreditsPurchasedMT: number;
  fulfillmentPercent: number;
  complianceStatus: 'Compliant & Certified' | 'Filed with Deficit' | 'Under CPCB Review';
  filedBy: string;
  filedAt: string;
  acknowledgmentRef: string;
  qrVerificationHash: string;
  enclosuresCount: number;
  downloadUrl?: string;
}

export interface AiRecommendation {
  id: string;
  title: string;
  description: string;
  category: 'Compliance' | 'Cost Savings' | 'Risk Mitigation' | 'Packaging Optimization';
  impact: 'High' | 'Medium' | 'Low';
  actionLabel: string;
  estimatedSavingsUsd?: number;
  actionCommand?: string;
}

export interface AuditLogEntry {
  id: string;
  userId?: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  details: string;
  ipAddress: string;
  status: 'SUCCESS' | 'FLAGGED' | 'SYSTEM_AUTO';
}

export interface TeamMember {
  id: string;
  userId?: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Compliance Officer' | 'Sustainability Lead' | 'Recycler Partner' | 'Auditor';
  department: string;
  status: 'Active' | 'Pending MFA' | 'Inactive';
  lastActive: string;
  avatarUrl: string;
}

export interface EsgMetric {
  id: string;
  metricName: string;
  category: 'Scope 3 Avoided Emissions' | 'Circularity Index' | 'Virgin Plastic Substituted' | 'Toxic Waste Diverted';
  currentValue: number;
  unit: string;
  quarterlyTarget: number;
  yearToDateProgress: number;
}
