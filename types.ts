
export interface Competency {
  title: string;
  description: string;
  icon: string;
}

export interface PosterData {
  companyName: string;
  positioning: string;
  slogan: string;
  sloganSub: string;
  profile: string;
  
  // Factory Dimensions Labels (Editable)
  mainProductsLabel: string;
  industryClientsLabel: string;
  equipmentLabel: string;
  scaleLabel: string;
  otherAdvantagesLabel: string;

  // Factory Dimensions Values
  mainProducts: string;
  industryClients: string;
  equipment: string;
  scale: string;
  otherAdvantages: string;
  
  imageUrls: string[]; 
  logoUrl?: string;
  logoScale: number; // 新增：Logo 缩放比例
  qrCodeUrl?: string; 
  competencies: Competency[];
  caseTitle: string;
  caseChallenge: string;
  caseAction: string;
  caseResult: string;
  footerTagline: string;
}

export enum ViewMode {
  EDITOR = 'EDITOR',
  PREVIEW = 'PREVIEW'
}
