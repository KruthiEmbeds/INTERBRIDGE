export type UserRole = 'STUDENT' | 'COLLEGE_ADMIN' | 'INDUSTRY_RECRUITER';

export type BranchId = 'EEE' | 'CSE' | 'Aerospace' | 'Mechanical' | 'Civil';

export type EvidenceTier = 'Claimed' | 'Assessed' | 'Practically Demonstrated';

export type CourseStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export type MilestoneStatus = 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING';

export interface EngineeringBranch {
  id: BranchId;
  code: string;
  name: string;
  subtitle: string;
  icon: string;
}

export interface TechnicalDomain {
  id: string;
  branchId: BranchId;
  name: string;
  description: string;
  demandTag?: string;
}

export interface CompetencyBenchmark {
  competencyId: string;
  name: string;
  category: 'CORE' | 'TOOL' | 'PROTOCOL' | 'APTITUDE' | 'SOFT_SKILL';
  targetScore: number;
  importance: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  prerequisites: string[];
  industryRelevance: string;
}

export interface CareerRole {
  id: string;
  branchId: BranchId;
  domainIds: string[];
  title: string;
  subtitle: string;
  description: string;
  benchmarks: CompetencyBenchmark[];
  isCustom?: boolean;
  companyName?: string;
}

export interface StudentProject {
  id: string;
  title: string;
  year: string;
  summary: string;
  techStack: string[];
  verified: boolean;
  aiFeedback?: {
    overallScore: number;
    strengths: string[];
    improvements: string[];
    rubricNotes: string;
  };
}

export interface StudentCertification {
  id: string;
  title: string;
  issuer: string;
  completedAt: string;
  verified: boolean;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  college: string;
  semester: number;
  cgpa: string;
  branchId: BranchId;
  selectedDomainIds: string[];
  primaryRoleId: string;
  claimedSkills: string[];
  tools: string[];
  careerInterests: string[];
  projects: StudentProject[];
  certifications: StudentCertification[];
  onboardingComplete: boolean;
}

export type AssessmentCategory =
  | 'GENERAL_APTITUDE'
  | 'LOGICAL_REASONING'
  | 'QUANTITATIVE_APTITUDE'
  | 'DOMAIN_TECHNICAL'
  | 'PRACTICAL_SOLVING'
  | 'AI_MOCK'
  | 'HR_PREP'
  | 'VERBAL_ABILITY';

export interface AssessmentModule {
  id: string;
  title: string;
  category: AssessmentCategory;
  description: string;
  durationMin: number;
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced' | 'Role-Calibrated' | 'Standard';
  questionCount: number;
}

export interface Question {
  id: string;
  moduleId: string;
  domainId?: string;
  competencyId?: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced' | 'Standard';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AssessmentAttempt {
  id: string;
  moduleId: string;
  moduleTitle: string;
  roleId: string;
  scorePct: number;
  correctCount: number;
  totalQuestions: number;
  durationUsedSec: number;
  completedAt: string;
  responses: Record<string, number>;
  competencyScores: Record<string, number>;
}

export interface SkillGapItem {
  competencyId: string;
  name: string;
  currentScore: number;
  targetScore: number;
  gap: number;
  evidenceTier: EvidenceTier;
  importance: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  prerequisites: string[];
  industryRelevance: string;
  priorityRank: number;
}

export interface CourseItem {
  id: string;
  title: string;
  provider: string;
  level: 'Foundational' | 'Intermediate' | 'Advanced';
  durationHours: number;
  isFree: boolean;
  priceLabel: string;
  url: string;
  certificationInfo?: string;
  category: 'Foundation Courses' | 'Advanced Courses' | 'Practical Resources' | 'Certification Pathways';
  skillsCovered: string[];
  competencyIds: string[];
}

export interface RoadmapMilestone {
  id: string;
  phaseNumber: 1 | 2 | 3 | 4 | 5;
  phaseTitle: string;
  title: string;
  description: string;
  resourceName: string;
  prerequisites: string[];
  estimatedDuration: string;
  expectedOutcome: string;
  competencyId?: string;
  status: MilestoneStatus;
}

export interface InterviewTurn {
  id: string;
  speaker: 'AI' | 'STUDENT';
  topicTag?: string;
  content: string;
  timestamp: string;
}

export interface InterviewFeedback {
  overallScore: number;
  technicalAccuracy: number;
  clarityStructure: number;
  edgeCaseDepth: number;
  strengthNote: string;
  improvementNote: string;
}
