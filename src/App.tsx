import { lazy, Suspense, useLayoutEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { hasExperience } from './experience/available';
import { EpisodeLoading } from './components/common/EpisodeStatus';
import NavigationHeader from './components/common/NavigationHeader';
import { Footer } from './components/common/Footer';
import LandingPage from './pages/LandingPage';
import ChaptersPage from './pages/ChaptersPage';
import ChapterDetail from './pages/ChapterDetail';
import { NotFoundPage } from './pages/NotFoundPage';

// Heavy routes (three.js episodes, d3 views) load on demand so the landing page stays light.
const TimelineExplorer = lazy(() => import('./pages/TimelineExplorer'));
const SimulationHub = lazy(() => import('./pages/SimulationHub'));
const Experience3D = lazy(() => import('./pages/Experience3D'));
const ComparisonMode = lazy(() => import('./pages/ComparisonMode'));
const DocumentationPage = lazy(() => import('./pages/DocumentationPage'));
const FAQPage = lazy(() => import('./pages/FAQPage'));
const SupportPage = lazy(() => import('./pages/SupportPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(() => import('./pages/TermsOfServicePage'));
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage'));

/** The old 2D simulation dashboard is superseded by the 3D episodes: send old links to the game. */
function SimulationRoute() {
  const { chapterId = '' } = useParams<{ chapterId: string }>();
  const { search } = useLocation();
  const campaign = new URLSearchParams(search).get('view') === 'campaign';
  return hasExperience(chapterId) && !campaign ? <Navigate to={`/experience/${chapterId}`} replace /> : <SimulationHub key={chapterId} />;
}

function RouteFallback() {
  const id = useLocation().pathname.match(/^\/experience\/([^/]+)/)?.[1];
  return id && hasExperience(id)
    ? <div className="fixed inset-0 z-[60] bg-slate-950"><EpisodeLoading id={id} stage={0}/></div>
    : <div className="grid min-h-[60vh] place-content-center bg-slate-950" aria-busy="true">
        <span className="size-9 rounded-full border-4 border-amber-100/25 border-t-amber-200 motion-safe:animate-spin"/>
      </div>;
}

function ScrollToPage() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <Router><Site/></Router>
  );
}

function Site() {
  const immersive = /^\/experience\/[^/]+\/?$/.test(useLocation().pathname);
  return <>
      <ScrollToPage />
      <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
        {!immersive && <NavigationHeader />}
        <main className="flex-grow">
          <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/chapters" element={<ChaptersPage />} />
            <Route path="/play" element={<Navigate to="/chapters" replace />} />
            <Route path="/chapters/:id" element={<ChapterDetail />} />
            <Route path="/simulation/:chapterId" element={<SimulationRoute />} />
            <Route path="/experience/:chapterId" element={<Experience3D />} />
            <Route path="/timeline/:chapterId/:timelineId" element={<TimelineExplorer />} />
            <Route path="/compare" element={<ComparisonMode />} />
            <Route path="/documentation" element={<DocumentationPage />} />
            <Route path="/docs" element={<Navigate to="/documentation" replace />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsOfServicePage />} />
            <Route path="/accessibility" element={<AccessibilityPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
        </main >
        {!immersive && <Footer />}
      </div >
    </>;
}

export default App;
