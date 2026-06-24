import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import { AppLayout } from "@/components/layout";
import NotFound from "@/pages/not-found";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import Dashboard from "@/pages/dashboard";
import NewPlan from "@/pages/new-plan";
import PlanView from "@/pages/plan-view";
import Plans from "@/pages/plans";
import ProgressPage from "@/pages/progress";
import Profile from "@/pages/profile";
import MoodDetection from "@/pages/mood-detection";
import DoubtAssistance from "@/pages/doubt-assistance";
import MySubjects from "@/pages/my-subjects";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: unknown) => {
        const status = (error as { status?: number })?.status;
        if (status === 401 || status === 403 || status === 404) return false;
        return failureCount < 2;
      },
    },
  },
});

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <Redirect to="/login" />;
  return <Component />;
}

function PublicOnlyRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (user) return <Redirect to="/dashboard" />;
  return <Component />;
}

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={() => <Redirect to="/dashboard" />} />
        <Route path="/login" component={() => <PublicOnlyRoute component={Login} />} />
        <Route path="/register" component={() => <PublicOnlyRoute component={Register} />} />
        <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} />} />
        <Route path="/plan/new" component={() => <ProtectedRoute component={NewPlan} />} />
        <Route path="/plan/:id" component={() => <ProtectedRoute component={PlanView} />} />
        <Route path="/plans" component={() => <ProtectedRoute component={Plans} />} />
        <Route path="/progress" component={() => <ProtectedRoute component={ProgressPage} />} />
        <Route path="/profile" component={() => <ProtectedRoute component={Profile} />} />
        <Route path="/mood" component={() => <ProtectedRoute component={MoodDetection} />} />
        <Route path="/doubts" component={() => <ProtectedRoute component={DoubtAssistance} />} />
        <Route path="/subjects" component={() => <ProtectedRoute component={MySubjects} />} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
