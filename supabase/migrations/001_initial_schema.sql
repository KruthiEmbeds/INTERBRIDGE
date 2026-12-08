-- INTERBRIDGE Supabase PostgreSQL Schema & Row-Level Security
-- Run in Supabase SQL Editor or via `supabase db push`

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users & Profiles
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('STUDENT', 'COLLEGE_ADMIN', 'INDUSTRY_RECRUITER', 'PLATFORM_ADMIN')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.colleges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  domain TEXT UNIQUE,
  city TEXT,
  verified BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.branches (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.technical_domains (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  demand_tag TEXT
);

CREATE TABLE IF NOT EXISTS public.career_roles (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  description TEXT NOT NULL,
  is_industry_custom BOOLEAN NOT NULL DEFAULT FALSE,
  created_by_company TEXT
);

CREATE TABLE IF NOT EXISTS public.competencies (
  id TEXT PRIMARY KEY,
  domain_id TEXT REFERENCES public.technical_domains(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('CORE', 'TOOL', 'PROTOCOL', 'APTITUDE', 'SOFT_SKILL')),
  prerequisites TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS public.role_competency_benchmarks (
  role_id TEXT NOT NULL REFERENCES public.career_roles(id) ON DELETE CASCADE,
  competency_id TEXT NOT NULL REFERENCES public.competencies(id) ON DELETE CASCADE,
  target_score INTEGER NOT NULL CHECK (target_score BETWEEN 0 AND 100),
  importance TEXT NOT NULL CHECK (importance IN ('CRITICAL', 'HIGH', 'MEDIUM')),
  industry_relevance TEXT NOT NULL,
  PRIMARY KEY (role_id, competency_id)
);

CREATE TABLE IF NOT EXISTS public.student_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  college_name TEXT NOT NULL,
  branch_id TEXT REFERENCES public.branches(id),
  semester INTEGER NOT NULL DEFAULT 7,
  cgpa TEXT NOT NULL DEFAULT '8.0 / 10',
  selected_domain_ids TEXT[] NOT NULL DEFAULT '{}',
  primary_role_id TEXT REFERENCES public.career_roles(id),
  claimed_skills TEXT[] NOT NULL DEFAULT '{}',
  tools TEXT[] NOT NULL DEFAULT '{}',
  career_interests TEXT[] NOT NULL DEFAULT '{}',
  readiness_score INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Projects & Evidence
CREATE TABLE IF NOT EXISTS public.student_projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  year TEXT NOT NULL,
  summary TEXT NOT NULL,
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  ai_feedback JSONB,
  verified_status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (verified_status IN ('SUBMITTED', 'VERIFIED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Assessments & Questions
CREATE TABLE IF NOT EXISTS public.assessment_modules (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  duration_min INTEGER NOT NULL,
  difficulty TEXT NOT NULL,
  total_questions INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS public.questions (
  id TEXT PRIMARY KEY,
  module_id TEXT NOT NULL REFERENCES public.assessment_modules(id) ON DELETE CASCADE,
  domain_id TEXT REFERENCES public.technical_domains(id) ON DELETE SET NULL,
  competency_id TEXT REFERENCES public.competencies(id) ON DELETE SET NULL,
  question_type TEXT NOT NULL DEFAULT 'MCQ' CHECK (question_type IN ('MCQ', 'SCENARIO')),
  difficulty TEXT NOT NULL DEFAULT 'Intermediate',
  prompt TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INTEGER NOT NULL,
  explanation TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.assessment_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL REFERENCES public.assessment_modules(id),
  role_id TEXT REFERENCES public.career_roles(id),
  score_pct INTEGER NOT NULL CHECK (score_pct BETWEEN 0 AND 100),
  duration_used_sec INTEGER NOT NULL DEFAULT 0,
  responses JSONB NOT NULL DEFAULT '{}',
  competency_scores JSONB NOT NULL DEFAULT '{}',
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Courses & Progress
CREATE TABLE IF NOT EXISTS public.courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  provider TEXT NOT NULL,
  level TEXT NOT NULL,
  duration_hours NUMERIC(4,1) NOT NULL,
  is_free BOOLEAN NOT NULL DEFAULT TRUE,
  price_label TEXT NOT NULL,
  url TEXT NOT NULL,
  certification_info TEXT,
  category TEXT NOT NULL,
  skills_covered TEXT[] NOT NULL DEFAULT '{}',
  competency_ids TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS public.student_course_progress (
  student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'NOT_STARTED' CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')),
  progress_pct INTEGER NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_id, course_id)
);

-- 5. Career Roadmaps & Milestones
CREATE TABLE IF NOT EXISTS public.career_roadmaps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role_id TEXT NOT NULL REFERENCES public.career_roles(id),
  estimated_weeks INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.roadmap_milestones (
  id TEXT PRIMARY KEY,
  roadmap_id UUID NOT NULL REFERENCES public.career_roadmaps(id) ON DELETE CASCADE,
  phase_number INTEGER NOT NULL CHECK (phase_number BETWEEN 1 AND 5),
  phase_title TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  resource_name TEXT NOT NULL,
  prerequisites TEXT[] NOT NULL DEFAULT '{}',
  estimated_duration TEXT NOT NULL,
  expected_outcome TEXT NOT NULL,
  competency_id TEXT REFERENCES public.competencies(id),
  status TEXT NOT NULL DEFAULT 'UPCOMING' CHECK (status IN ('COMPLETED', 'IN_PROGRESS', 'UPCOMING'))
);

-- 6. Industry Challenges (Demo Portal)
CREATE TABLE IF NOT EXISTS public.industry_challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name TEXT NOT NULL,
  title TEXT NOT NULL,
  role_id TEXT REFERENCES public.career_roles(id),
  required_skills TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL,
  is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_course_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmap_milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own record" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Students manage own profile" ON public.student_profiles
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Students manage own projects" ON public.student_projects
  FOR ALL USING (auth.uid() = student_id);

CREATE POLICY "Students manage own assessment results" ON public.assessment_results
  FOR ALL USING (auth.uid() = student_id);

CREATE POLICY "Students manage own course progress" ON public.student_course_progress
  FOR ALL USING (auth.uid() = student_id);

CREATE POLICY "Students manage own roadmaps" ON public.career_roadmaps
  FOR ALL USING (auth.uid() = student_id);

CREATE POLICY "Students manage own milestones" ON public.roadmap_milestones
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.career_roadmaps r
      WHERE r.id = roadmap_id AND r.student_id = auth.uid()
    )
  );
