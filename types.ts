
export type CollectionMethod = 'offen' | 'teilverdeckt' | 'verdeckt';

export interface ResearchContextData {
  anlass: string;
  aktenzeichen: string;
  grund: string;
  verantwortlicher: string;
  method: CollectionMethod;
  timestamp: string;
  rechtsgut?: string;
  straftat?: string;
}

export interface AnalysisIssue {
    id: string;
    type: 'SPELLING' | 'PLAUSIBILITY';
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    field?: string;
    message: string;
    suggestion?: string;
}

export interface Person {
  id: string;
  firstName: string;
  lastName: string;
  birthName?: string;
  birthDate?: string;
  birthPlace?: string;
  birthCountry?: string;
  nationality?: string;
  job?: string;
  address?: string;
  contact?: string;
  role: 'Beschuldigter' | 'Zeuge' | 'Geschädigter' | 'Betroffener' | 'Tatverdächtiger' | 'Meldender';
  roleShort: 'B' | 'Z' | 'G' | 'TV' | 'M';
  roleColor: 'red' | 'green' | 'blue' | 'purple' | 'gray';
  status: string;
  orderNumber?: string;
  collectionMethod?: CollectionMethod;
  collectionLocked?: boolean;
  description?: string;
}

export interface Item {
  id: string;
  name: string; 
  category: 'Fahrzeug' | 'Urkunde' | 'Sonstiges' | 'Tatmittel' | 'Diebesgut';
  status: string;
  description?: string;
  location?: string;
  collectionMethod?: CollectionMethod;
  collectionLocked?: boolean;
  type?: string; 
  categoryShort?: string;
  categoryColor?: string;
  value?: string;
  vehicleType?: string; 
  brand?: string;
  model?: string;
  plate?: string;
  vin?: string;
  certType?: string; 
  issuingAuthority?: string;
  issueDate?: string;
  licenseClasses?: string;
  certNumber?: string;
  itemType?: string; 
  manufacturer?: string;
  serialNumber?: string;
}

export interface Location {
    id: string;
    name: string;
    captureMode: 'address' | 'network' | 'coordinate' | 'internet';
    state?: string;
    country?: string;
    description?: string;
    locationType?: string;
    street?: string;
    houseNumber?: string;
    zip?: string;
    city?: string;
    roadType?: 'BAB' | 'B' | 'L' | 'K' | 'Gemeindestraße';
    roadNumber?: string;
    direction?: string;
    station?: string;
    kilometer?: string;
    nodeLeft?: string;
    xCoord?: string; 
    yCoord?: string; 
    url?: string;
    ipAddress?: string;
    platform?: string;
}

export interface Institution {
  id: string;
  name: string;
  type: string;
  address?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  role: string;
  description?: string;
}

export type EventType = 'Straftat' | 'Ordnungswidrigkeit' | 'Verkehrsunfall' | 'Allgemeines Ereignis' | 'Maßnahme';

export interface Event {
  id: string;
  type: EventType;
  title: string;
  date: string;
  time: string;
  endDate?: string;
  endTime?: string;
  location?: string;
  description: string;
  legalBasis?: string;
  delictCode?: string;
  isLeadEvent?: boolean; 
  severity?: string; 
  accidentType?: string; 
  participants?: string[]; 
  objects?: string[]; 
}

export interface Evidence {
  id: string;
  number: string;
  name: string;
  description: string;
  storageLocation: string;
  securedAt: string;
  securedBy: string;
  status: 'Asserviert' | 'Ausgegeben' | 'Vernichtet' | 'Untersuchung';
  originItemId?: string;
}

export interface Trace {
  id: string;
  number: string;
  type: 'DNA' | 'Fingerabdruck' | 'Schuhspur' | 'Faser' | 'Sonstiges';
  description: string;
  securedAt: string;
  securedBy: string;
  evidenceId: string;
  result?: string;
}

export interface Seizure {
    id: string;
    az: string;
    date: string;
    time: string;
    location: string;
    legalBasis: string;
    reason: string;
    official: string;
    witness?: string;
    ownerId?: string; 
    status: 'Durchgeführt' | 'Abgebrochen' | 'Geplant';
    judicialStatus?: 'Nicht erforderlich' | 'Ausstehend' | 'Bestätigt' | 'Abgelehnt';
    description?: string;
}

export interface WantedMeasure {
    id: string;
    status: 'Aktiv' | 'Inaktiv' | 'Erledigt';
    personId?: string; 
    lastName: string;
    firstName: string;
    birthName?: string;
    dob: string;
    pob: string;
    nationality: string;
    gender: string;
    reason: string;
    authority: string;
    az: string;
    description: string;
    riskLevel: 'Mittel' | 'Hoch' | 'Kritisch';
    flags: string[]; 
    inpolId?: string;
    activatedAt?: string;
    deletedAt?: string;
    deletionReason?: string;
}

export interface DocumentReference {
    entityId: string;
    entityType: 'person' | 'item' | 'location' | 'event' | 'evidence' | 'institution';
    roleInDoc: string;
}

export type TemplateBlockType = 'TEXT' | 'INPUT';

export interface TemplateBlock {
    id: string;
    type: TemplateBlockType;
    content: string; 
    value?: string; 
}

export interface DocumentTemplate {
    id: string;
    name: string;
    description: string;
    type: 'FREE' | 'COSTS' | 'CUSTOM';
    blocks?: TemplateBlock[]; 
    icon?: string;
}

export interface Document {
    id: string;
    type: string; 
    title?: string; 
    number: string;
    status: 'Entwurf' | 'Fertiggestellt' | 'Versendet' | 'Signiert';
    createdAt: string;
    signedAt?: string; 
    signedBy?: string; 
    tattagFromDate?: string;
    tattagFromTime?: string;
    tattagToDate?: string;
    tattagToTime?: string;
    sachverhalt?: string; 
    data?: any; 
    references: DocumentReference[];
    templateId?: string; 
    blocks?: TemplateBlock[]; 
}

export interface CaseFileSection {
    id: string;
    type: 'COVER' | 'TOC' | 'ENTITY' | 'TEXT';
    title: string;
    content?: string;
    referenceId?: string; 
    referenceType?: 'person' | 'document' | 'event' | 'item';
    isVisible: boolean;
    order: number;
}

export interface CaseFile {
    id: string;
    name: string;
    type: 'Ermittlungsakte' | 'Handakte' | 'Schlussbericht';
    status: 'Entwurf' | 'Finalisiert';
    createdAt: string;
    sections: CaseFileSection[];
}

export interface Dispatch {
    id: string;
    type: 'Abgabe' | 'Vorlage' | 'Rücksendung' | 'Sonstiges' | 'Abgabe an Privat' | 'Abgabe an Behörden';
    recipient: string;
    deliveryMethod?: 'physical' | 'digital';
    recipientDetails?: string; 
    street?: string;
    houseNumber?: string;
    zip?: string;
    city?: string;
    electronicId?: string; 
    caseFileId?: string;
    physicalItemIds?: string[]; 
    status: 'Entwurf' | 'Signiert' | 'Versendet';
    createdAt: string;
    signedAt?: string;
    signedBy?: string;
    hash?: string;
    comments?: string;
    instructions?: string[];
}

export interface Connection {
  id: string;
  fromId: string;
  toId: string;
  type: string;
}

export interface AgentAccess {
  name: string;
  station: string;
  status: 'pending' | 'approved';
}

export interface StationAccess {
  station: string;
  objects: string[];
  duration: string;
  status: 'pending' | 'approved';
}

export interface AccessControlEntry {
  id: string;
  type: 'agent' | 'station';
  name: string;
}

export interface CaseHistoryEntry {
    id: string;
    timestamp: string; 
    type: 'CREATION' | 'UPDATE' | 'TRANSFER' | 'ACCESS' | 'INBOX' | 'OUTBOX' | 'TASK' | 'NOTE';
    title: string;
    description: string;
    user: string;
    icon?: string;
}

// Re-using FileEntry from templates logic for consistency
export interface CaseFileEntry {
    id: string;
    parentId: string | null;
    type: 'FILE' | 'FOLDER';
    title: string;
    description?: string;
    author?: string;
    date: string; 
    size?: string;
    fileExtension?: 'PDF' | 'DOCX' | 'XLSX' | 'PNG' | 'JPG' | 'TXT';
}

export interface Case {
  id: string;
  number: string;
  delict: string;
  delictCode?: string; 
  delictIcon: string;
  status: 'In Bearbeitung' | 'Abgeschlossen' | 'Offen';
  statusColor: 'yellow' | 'green' | 'gray';
  agent: string;
  station?: string;
  agentAccess?: AgentAccess[]; 
  stationAccess?: StationAccess[];
  isLocked?: boolean;
  accessListType?: 'whitelist' | 'blacklist';
  accessList?: AccessControlEntry[];
  lastUpdate: string;
  priority: 'Hoch' | 'Normal' | 'Sofort';
  priorityIcon?: string;
  location?: {
    street: string;
    houseNumber?: string;
    zip: string;
    city: string;
  };
  description?: string;
  eventDateFrom?: string;
  eventDateTo?: string;
  people?: Person[];
  items?: Item[];
  locations?: Location[];
  institutions?: Institution[];
  events?: Event[];
  evidence?: Evidence[];
  traces?: Trace[];
  documents?: Document[]; 
  seizures?: Seizure[];
  wantedMeasures?: WantedMeasure[];
  caseFiles?: CaseFile[]; 
  dispatches?: Dispatch[]; 
  connections?: Connection[];
  globalCollectionMethod?: CollectionMethod;
  history?: CaseHistoryEntry[]; 
  
  // Case Directories (File Explorer like feature)
  caseDirectories?: CaseFileEntry[];

  // PIAV System Metadata
  piavRelevant?: boolean;
  piavReason?: string;
  piavProcessed?: boolean;

  // Hierarchical Linking Metadata
  linkMode?: 'NONE' | 'IS_LEAD' | 'IS_SUBORDINATE';
  subordinateLinks?: { id: string, number: string, delict: string }[];
  leadLink?: { id: string, number: string, delict: string };
  subordinateContext?: string; // e.g. "Nebenanzeige BTM"
  inheritedEntityIds?: string[]; // IDs of inherited constants from lead case

  // Group Linking Metadata
  linkedGroupIds?: string[]; // Multiple groups supported

  // Group Linking Metadata (Legacy field for single-group support, handled during migration)
  linkedGroupId?: string;

  // External Export Metadata
  externalExportStatus?: 'IDLE' | 'SUCCESS';
  externalTargetFallId?: string;
  exportedEntityIds?: string[]; // Track which entities were sent to Nexus

  // External Export Metadata
}

export interface OpenCase {
    id: string;
    source: 'ELS' | 'OWI' | 'EXT' | 'JUSTIZ';
    sourceIcon: string;
    sourceLabel: string;
    sourceRef: string;
    receivedAt: string;
    delict: string;
    priority: 'Normal' | 'Hoch' | 'Sofort';
    locationString: string;
    origin: string;
    description: string;
    status: 'Importiert' | 'Neu' | 'Übermittelt' | 'Rückläufer';
    data: {
        people?: Person[];
        items?: Item[];
        locations?: Location[];
        events?: Event[];
    }
}

export type SubViewType = 
  'base' | 
  'person' | 'person-list' |
  'item' | 'item-list' |
  'location' | 'location-list' |
  'institution' | 'institution-list' |
  'event' | 'event-list' |
  'evidence' | 'evidence-list' |
  'trace' | 'trace-list' |
  'document' | 'document-list' |
  'seizure' | 'seizure-list' |
  'wanted-measure' | 'wanted-measure-list' |
  'caseFile' | 'caseFile-list' |
  'dispatch' | 'dispatch-list' |
  'measure-list' |
  'case-directory' | 'case-directory-list';

export interface CaseView {
  type: SubViewType;
  id?: string;
}

export type DirectoryType = 'towing' | 'evidence' | 'deig' | 'visitors' | 'vehicles' | 'keys' | 'stationLog';

export type ResearchScope = 'global' | 'local' | 'case' | 'ZEVIS' | 'INPOL' | 'EMA' | 'AZR' | 'SIS' | 'NWR' | 'RTK' | 'ASTA' | 'AWAS' | 'GEOPOLIS_V' | 'SAVED' | 'TASKS' | 'HISTORY' | 'WANTED_PORTAL';
export type GlobalSearchTab = 'smart' | 'manual';

export type ManualFormType = 'PERSON' | 'VEHICLE' | 'ITEM' | 'LOCATION' | 'INSTITUTION' | 'WEAPON' | 'DOCUMENT' | 'COMMUNICATION' | 'CYBER' | 'BANK';

export interface ManualFormEntry {
    id: string;
    type: ManualFormType;
    data: any;
}

export interface MapBuilding {
    id: string;
    x: number;
    y: number;
    h: number;
    width?: number; 
    depth?: number; 
    type: 'RESIDENTIAL' | 'COMMERCIAL' | 'INFRA' | 'POLICE' | 'SPECIAL';
    label: string;
    description: string;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface Tab {
  id: string;
  type: 'home' | 'case' | 'directory' | 'research' | 'research_result' | 'map' | 'building' | 'analysis' | 'training';
  title: string;
  data?: Case;
  directoryType?: DirectoryType;
  activeSubView?: CaseView;
  researchScope?: ResearchScope;
  globalSearchTab?: GlobalSearchTab;
  initialSearchCriteria?: ManualFormEntry[];
  hasLoaded?: boolean;
  buildingData?: MapBuilding;
  transferData?: any; 
}

export type ViewMode = 'overview' | 'case-detail' | 'directory';

export type DetailViewMode = 'mask' | 'document' | 'graph';

export type RequestType = 'DISPATCH' | 'STATION_SHARE' | 'AGENT_ACCESS';

export interface ApprovalRequest {
    id: string;
    type: RequestType;
    requesterName: string;
    requesterRank: string;
    timestamp: string;
    caseId: string;
    caseNumber: string;
    delict: string;
    targetName?: string;
    targetType?: string;
    description: string;
    priority: 'Normal' | 'Eilt' | 'Sofort';
}

export interface ReviewComment {
    id: string;
    viewContext: string;
    comment: string;
    user: string;
    timestamp: string;
}
