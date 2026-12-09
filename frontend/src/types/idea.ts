export type IdeaStatus = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
export type IdeaVisibility = 'PRIVATE' | 'MENTORS_ONLY' | 'PUBLIC';
export type StartupStage = 'IDEA' | 'RESEARCH' | 'VALIDATION' | 'PROTOTYPE' | 'MVP';

export interface Category {
  id: string;
  name: string;
}

export interface StartupIdea {
  id: string;
  title: string;
  shortDescription: string;
  problemStatement: string;
  proposedSolution: string;
  targetAudience: string;
  industry: string;
  category: Category;
  currentStage: StartupStage;
  status: IdeaStatus;
  visibility: IdeaVisibility;
  studentName: string;
  studentId: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  empty: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface IdeaAnalysis {
  id: string;
  ideaId: string;
  marketDemandScore: number;
  innovationScore: number;
  feasibilityScore: number;
  riskLevel: RiskLevel;
  strengths: string[];
  weaknesses: string[];
  targetMarketAnalysis?: string;
  competitorInsights: string[];
  differentiationSuggestions?: string[];
  recommendations: string[];
  summary: string;

  // Comprehensive Startup Evaluation Dimensions
  problemValidation?: string;
  technicalFeasibilityAnalysis?: string;
  operationalFeasibilityAnalysis?: string;
  businessModelInsights?: string[];
  mvpScopeRecommendations?: string[];
  risksAndAssumptions?: string[];

  // Mentor Matching Foundations
  requiredSkills?: string[];
  capabilityGaps?: string[];

  // Source Transparency & Heuristic Reliability
  evaluationSource?: string;
  scoreDisclaimer?: string;

  createdAt: string;
  updatedAt?: string;
}

