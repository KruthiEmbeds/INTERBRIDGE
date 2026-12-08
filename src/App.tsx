import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';

const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const StudentOnboarding = lazy(() => import('./pages/StudentOnboarding').then((m) => ({ default: m.StudentOnboarding })));
const CareerDomainExplorer = lazy(() => import('./pages/CareerDomainExplorer').then((m) => ({ default: m.CareerDomainExplorer })));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard').then((m) => ({ default: m.StudentDashboard })));
const AssessmentCentre = lazy(() => import('./pages/AssessmentCentre').then((m) => ({ default: m.AssessmentCentre })));
const SkillGapAnalysis = lazy(() => import('./pages/SkillGapAnalysis').then((m) => ({ default: m.SkillGapAnalysis })));
const CourseRecommendations = lazy(() => import('./pages/CourseRecommendations').then((m) => ({ default: m.CourseRecommendations })));
const PersonalCareerRoadmap = lazy(() => import('./pages/PersonalCareerRoadmap').then((m) => ({ default: m.PersonalCareerRoadmap })));
const AIMockInterview = lazy(() => import('./pages/AIMockInterview').then((m) => ({ default: m.AIMockInterview })));
const CollegePortal = lazy(() => import('./pages/CollegePortal').then((m) => ({ default: m.CollegePortal })));
const IndustryPortal = lazy(() => import('./pages/IndustryPortal').then((m) => ({ default: m.IndustryPortal })));

const RouteFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-light-surface text-light-on-surface-variant font-body text-body-md">
    Loading INTERBRIDGE...
  </div>
);

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/onboarding" element={<StudentOnboarding />} />
            <Route path="/domain-explorer" element={<CareerDomainExplorer />} />
            <Route path="/dashboard" element={<StudentDashboard />} />
            <Route path="/assessments" element={<AssessmentCentre />} />
            <Route path="/skill-gap" element={<SkillGapAnalysis />} />
            <Route path="/courses" element={<CourseRecommendations />} />
            <Route path="/roadmap" element={<PersonalCareerRoadmap />} />
            <Route path="/mock-interview" element={<AIMockInterview />} />
            <Route path="/college" element={<CollegePortal />} />
            <Route path="/industry" element={<IndustryPortal />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
