import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { Shell } from '@/components/layout/Shell';

// Pages
import RoadmapPage from '@/pages/roadmap';
import CoursesPage from '@/pages/courses';
import SyllabusPage from '@/pages/syllabus';
import ProfilePage from '@/pages/profile';
import SupportPage from '@/pages/support';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function Router() {
  return (
    <Shell>
      <Switch>
        <Route path="/" component={RoadmapPage} />
        <Route path="/courses" component={CoursesPage} />
        <Route path="/syllabus" component={SyllabusPage} />
        <Route path="/profile" component={ProfilePage} />
        <Route path="/support" component={SupportPage} />
        <Route component={NotFound} />
      </Switch>
    </Shell>
  );
}

export default function App() {
  const baseUrl = (import.meta.env.BASE_URL || "").replace(/\/$/, "");

  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={baseUrl}>
        <Router />
      </WouterRouter>
    </QueryClientProvider>
  );
}