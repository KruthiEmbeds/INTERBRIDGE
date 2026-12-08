import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CAREER_ROLES } from '../data/taxonomy';
import { SEED_COURSES } from '../data/courses';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  computeSkillGaps,
  generateRoadmapMilestones,
  recommendCourses,
} from '../utils/engines';
import type {
  AssessmentAttempt,
  CareerRole,
  CourseStatus,
  MilestoneStatus,
  RoadmapMilestone,
  StudentProfile,
  UserRole,
} from '../types';

interface AppContextValue {
  isDemoMode: boolean;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  profile: StudentProfile;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  activeRole: CareerRole;
  customRoles: CareerRole[];
  addCustomRole: (role: CareerRole) => void;
  attempts: AssessmentAttempt[];
  addAttempt: (attempt: AssessmentAttempt) => void;
  courseProgress: Record<string, { status: CourseStatus; progressPct: number }>;
  updateCourseProgress: (courseId: string, status: CourseStatus, progressPct: number) => void;
  milestoneOverrides: Record<string, MilestoneStatus>;
  toggleMilestoneStatus: (milestoneId: string, currentStatus: MilestoneStatus) => void;
  skillAnalysis: ReturnType<typeof computeSkillGaps>;
  recommendedCourses: ReturnType<typeof recommendCourses>;
  roadmapMilestones: RoadmapMilestone[];
  signOutDemo: () => void;
}

const DEFAULT_PROFILE: StudentProfile = {
  id: 'demo-student-ananya',
  fullName: 'Ananya Krishnamurthy',
  email: 'ananya.k@nitt.edu',
  college: 'National Institute of Technology, Tiruchirappalli',
  semester: 7,
  cgpa: '8.74 / 10',
  branchId: 'EEE',
  selectedDomainIds: ['eee-embedded', 'eee-iot'],
  primaryRoleId: 'role-embedded-eng',
  claimedSkills: ['Embedded C', 'STM32 & ARM', 'FreeRTOS', 'PCB Design'],
  tools: ['C / C++', 'Python', 'MATLAB / Simulink', 'KiCad · Git'],
  careerInterests: ['Embedded Systems', 'Edge AI & TinyML'],
  projects: [
    {
      id: 'proj-mppt',
      title: 'Solar MPPT Charge Controller on STM32F4',
      year: '2026',
      summary: 'Designed custom 2-layer PCB and PID firmware achieving 96.4% tracking efficiency.',
      techStack: ['Embedded C', 'STM32', 'PCB'],
      verified: true,
    },
  ],
  certifications: [
    {
      id: 'cert-arm',
      title: 'ARM Cortex-M Architecture & RTOS',
      issuer: 'Coursera / Arm Education',
      completedAt: 'Aug 2026',
      verified: true,
    },
  ],
  onboardingComplete: true,
};

const DEFAULT_ATTEMPTS: AssessmentAttempt[] = [
  {
    id: 'att-1',
    moduleId: 'mod-domain-tech',
    moduleTitle: 'Embedded C Technical',
    roleId: 'role-embedded-eng',
    scorePct: 88,
    correctCount: 4,
    totalQuestions: 5,
    durationUsedSec: 2700,
    completedAt: '2026-12-02T10:00:00Z',
    responses: {},
    competencyScores: {
      'comp-emb-c': 86,
      'comp-electronics': 82,
      'comp-rtos': 58,
      'comp-tinyml': 52,
      'comp-protocols': 68,
      'comp-hw-debug': 78,
    },
  },
  {
    id: 'att-2',
    moduleId: 'mod-quant',
    moduleTitle: 'Quantitative Aptitude',
    roleId: 'role-embedded-eng',
    scorePct: 84,
    correctCount: 3,
    totalQuestions: 4,
    durationUsedSec: 2400,
    completedAt: '2026-11-27T14:00:00Z',
    responses: {},
    competencyScores: {},
  },
  {
    id: 'att-3',
    moduleId: 'mod-verbal',
    moduleTitle: 'Verbal Ability',
    roleId: 'role-embedded-eng',
    scorePct: 89,
    correctCount: 3,
    totalQuestions: 3,
    durationUsedSec: 1500,
    completedAt: '2026-11-21T09:30:00Z',
    responses: {},
    competencyScores: {},
  },
];

const DEFAULT_COURSE_PROGRESS: Record<string, { status: CourseStatus; progressPct: number }> = {
  'course-freertos-stm32': { status: 'IN_PROGRESS', progressPct: 45 },
  'course-nptel-can': { status: 'IN_PROGRESS', progressPct: 20 },
  'course-arm-cortex': { status: 'COMPLETED', progressPct: 100 },
};

const STORAGE_KEY = 'interbridge_app_state_v1';

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userRole, setUserRole] = useState<UserRole>('STUDENT');
  const [profile, setProfile] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).profile ?? DEFAULT_PROFILE;
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROFILE;
  });

  const [attempts, setAttempts] = useState<AssessmentAttempt[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).attempts ?? DEFAULT_ATTEMPTS;
    } catch {
      // ignore
    }
    return DEFAULT_ATTEMPTS;
  });

  const [courseProgress, setCourseProgress] = useState<Record<string, { status: CourseStatus; progressPct: number }>>(
    () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) return JSON.parse(saved).courseProgress ?? DEFAULT_COURSE_PROGRESS;
      } catch {
        // ignore
      }
      return DEFAULT_COURSE_PROGRESS;
    }
  );

  const [milestoneOverrides, setMilestoneOverrides] = useState<Record<string, MilestoneStatus>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).milestoneOverrides ?? {};
    } catch {
      // ignore
    }
    return {};
  });

  const [customRoles, setCustomRoles] = useState<CareerRole[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.customRoles)) return parsed.customRoles;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile, attempts, courseProgress, milestoneOverrides, customRoles })
      );
    } catch {
      // ignore
    }
  }, [profile, attempts, courseProgress, milestoneOverrides, customRoles]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user?.email) {
        setProfile((prev) => ({
          ...prev,
          id: data.session!.user.id,
          email: data.session!.user.email!,
        }));
      }
    });
  }, []);

  const allRoles = useMemo(() => [...CAREER_ROLES, ...customRoles], [customRoles]);
  const activeRole = useMemo(
    () => allRoles.find((r) => r.id === profile.primaryRoleId) ?? allRoles[0],
    [allRoles, profile.primaryRoleId]
  );

  const skillAnalysis = useMemo(
    () => computeSkillGaps(profile, activeRole, attempts, courseProgress, SEED_COURSES),
    [profile, activeRole, attempts, courseProgress]
  );

  const recommendedCourses = useMemo(
    () => recommendCourses(skillAnalysis.gaps, SEED_COURSES, courseProgress),
    [skillAnalysis.gaps, courseProgress]
  );

  const roadmapMilestones = useMemo(() => {
    const base = generateRoadmapMilestones(activeRole, skillAnalysis.gaps, recommendedCourses);
    return base.map((m) => ({
      ...m,
      status: milestoneOverrides[m.id] ?? m.status,
    }));
  }, [activeRole, skillAnalysis.gaps, recommendedCourses, milestoneOverrides]);

  const updateProfile = (patch: Partial<StudentProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      if (patch.branchId && patch.branchId !== prev.branchId && !patch.primaryRoleId) {
        const currentRole = allRoles.find((r) => r.id === prev.primaryRoleId);
        if (!currentRole || currentRole.branchId !== patch.branchId) {
          const matchingRole = allRoles.find((r) => r.branchId === patch.branchId);
          if (matchingRole) {
            next.primaryRoleId = matchingRole.id;
          }
        }
      }
      return next;
    });
  };

  const addAttempt = (attempt: AssessmentAttempt) => {
    setAttempts((prev) => [attempt, ...prev]);
  };

  const updateCourseProgress = (courseId: string, status: CourseStatus, progressPct: number) => {
    setCourseProgress((prev) => ({
      ...prev,
      [courseId]: { status, progressPct },
    }));
  };

  const toggleMilestoneStatus = (milestoneId: string, currentStatus: MilestoneStatus) => {
    const next: MilestoneStatus =
      currentStatus === 'UPCOMING'
        ? 'IN_PROGRESS'
        : currentStatus === 'IN_PROGRESS'
          ? 'COMPLETED'
          : 'UPCOMING';
    setMilestoneOverrides((prev) => ({ ...prev, [milestoneId]: next }));
  };

  const addCustomRole = (role: CareerRole) => {
    setCustomRoles((prev) => [...prev, role]);
  };

  const signOutDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(DEFAULT_PROFILE);
    setAttempts(DEFAULT_ATTEMPTS);
    setCourseProgress(DEFAULT_COURSE_PROGRESS);
    setMilestoneOverrides({});
  };

  return (
    <AppContext.Provider
      value={{
        isDemoMode: !isSupabaseConfigured,
        userRole,
        setUserRole,
        profile,
        updateProfile,
        activeRole,
        customRoles,
        addCustomRole,
        attempts,
        addAttempt,
        courseProgress,
        updateCourseProgress,
        milestoneOverrides,
        toggleMilestoneStatus,
        skillAnalysis,
        recommendedCourses,
        roadmapMilestones,
        signOutDemo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
