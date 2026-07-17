
import { Tab } from './types';
import { caseOK } from './data/cases/ok';
import { caseBTM } from './data/cases/btm';
import { caseFraud } from './data/cases/fraud';
import { caseTraffic } from './data/cases/traffic';
import { caseAssault } from './data/cases/assault';

// New Cases
import { caseExtBurglary } from './data/cases/ext_burglary';
import { caseExtCyber } from './data/cases/ext_cyber';
import { caseExtHomicide } from './data/cases/ext_homicide';
import { caseExtTrafficMajor } from './data/cases/ext_traffic_major';
import { caseExtMissing } from './data/cases/ext_missing';
import { caseExtArson } from './data/cases/ext_arson';
import { caseExtRobbery } from './data/cases/ext_robbery';
import { caseExtFraudSeries } from './data/cases/ext_fraud_series';
import { caseExtAssaultGroup } from './data/cases/ext_assault_group';
import { caseExtEnv } from './data/cases/ext_env';

// Open Cases (Import)
import { impELS } from './data/cases/opencases/imp_els';
import { impOWI } from './data/cases/opencases/imp_owi';
import { impEXT } from './data/cases/opencases/imp_ext';
import { impTraffic } from './data/cases/opencases/imp_traffic';
import { impJustiz } from './data/cases/opencases/imp_justiz';
import { impHearing } from './data/cases/opencases/imp_hearing';
import { impLab } from './data/cases/opencases/imp_lab';

export const INITIAL_CASES = [
    // My Cases (PHK Müller)
    caseOK,
    caseBTM,
    caseFraud,
    caseTraffic,
    caseAssault,
    
    // Other Cases
    caseExtBurglary,
    caseExtCyber,
    caseExtHomicide,
    caseExtTrafficMajor,
    caseExtMissing,
    caseExtArson,
    caseExtRobbery,
    caseExtFraudSeries,
    caseExtAssaultGroup,
    caseExtEnv
];

export const INITIAL_OPEN_CASES = [
    impLab,     // Newest first
    impHearing, // Newest first
    impELS,
    impOWI,
    impEXT,
    impTraffic,
    impJustiz
];

export const INITIAL_TABS: Tab[] = [
  { id: 'home', type: 'home', title: 'Home' }
];
