import { useLocation } from "wouter";
import { useGetDashboard, useGetProgressQueryKey } from "@workspace/api-client-react";
import { getGetDashboardQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Flame, Target, BookOpen, Clock, Plus, ChevronRight, Brain } from "lucide-react";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: dashboard, isLoading } = useGetDashboard({
    query: { queryKey: getGetDashboardQueryKey() }
  });

  const moodColors: Record<string, string> = {
    happy: "bg-emerald-100 text-emerald-700 border-emerald-200",
    neutral: "bg-blue-100 text-blue-700 border-blue-200",
    tired: "bg-amber-100 text-amber-700 border-amber-200",
    stressed: "bg-red-100 text-red-700 border-red-200",
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  const progress = dashboard?.progress;
  const todayPlan = dashboard?.todayPlan;

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight" data-testid="text-welcome">
            Welcome back, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground mt-1">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setLocation("/mood")}
            className="gap-2"
            data-testid="button-scan-mood"
          >
            <Brain className="h-4 w-4" />
            Scan Mood
          </Button>
          <Button
            onClick={() => setLocation("/plan/new")}
            className="gap-2 shadow-lg shadow-primary/20"
            data-testid="button-generate-schedule"
          >
            <Plus className="h-4 w-4" />
            New Schedule
          </Button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-border/50 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <Flame className="h-5 w-5" />
              </div>
            </div>
            <p className="text-2xl font-bold" data-testid="text-streak">{progress?.studyStreak ?? 0}</p>
            <p className="text-sm text-muted-foreground">Day Streak</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-gradient-to-br from-accent/5 to-accent/10">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-accent/10 p-2 rounded-lg text-accent">
                <Target className="h-5 w-5" />
              </div>
            </div>
            <p className="text-2xl font-bold" data-testid="text-productivity">{progress?.productivityScore ?? 0}</p>
            <p className="text-sm text-muted-foreground">Productivity Score</p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>
            <p className="text-2xl font-bold" data-testid="text-completed-tasks">{progress?.completedTasks ?? 0}</p>
            <p className="text-sm text-muted-foreground">Tasks Completed</p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <p className="text-2xl font-bold" data-testid="text-study-hours">{progress?.studyHoursCompleted?.toFixed(1) ?? "0.0"}</p>
            <p className="text-sm text-muted-foreground">Hours Studied</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's plan */}
      <Card className="border-border/50">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Today's Study Plan
          </CardTitle>
          {todayPlan && (
            <Button variant="ghost" size="sm" onClick={() => setLocation(`/plan/${todayPlan.id}`)} className="gap-1 text-primary">
              View Full <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {todayPlan ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 flex-wrap">
                <Badge variant="outline" className={moodColors[todayPlan.mood] || ""} data-testid="badge-mood">
                  {todayPlan.mood.charAt(0).toUpperCase() + todayPlan.mood.slice(1)} mood
                </Badge>
                <span className="text-sm text-muted-foreground">{todayPlan.studyHours}h planned</span>
                <span className="text-sm text-muted-foreground">{todayPlan.selectedSubjects.length} subjects</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {todayPlan.selectedSubjects.map((subject) => (
                  <span key={subject} className="px-3 py-1 bg-primary/8 text-primary text-sm rounded-full border border-primary/15 font-medium" data-testid={`badge-subject-${subject}`}>
                    {subject}
                  </span>
                ))}
              </div>
              <div className="space-y-2 mt-4">
                {(todayPlan.generatedSchedule as Array<{startTime: string; endTime: string; subject: string; type: string; duration: number}>).slice(0, 4).map((block, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-3 p-3 rounded-lg text-sm ${
                      block.type === "break"
                        ? "bg-muted/50 text-muted-foreground"
                        : "bg-primary/5 border border-primary/10"
                    }`}
                    data-testid={`schedule-block-${i}`}
                  >
                    <span className="font-mono text-xs w-32 shrink-0 text-muted-foreground">{block.startTime} – {block.endTime}</span>
                    <span className="font-medium">{block.subject}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{block.duration}min</span>
                  </div>
                ))}
                {todayPlan.generatedSchedule.length > 4 && (
                  <p className="text-xs text-muted-foreground text-center pt-1">+ {todayPlan.generatedSchedule.length - 4} more blocks</p>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              <Brain className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No study plan for today yet</p>
              <p className="text-sm mt-1">Generate a personalized schedule to get started</p>
              <Button className="mt-4 gap-2" onClick={() => setLocation("/plan/new")} data-testid="button-create-plan-empty">
                <Plus className="h-4 w-4" />
                Create Today's Plan
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent plans */}
      {(dashboard?.recentPlans?.length ?? 0) > 0 && (
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">Recent Plans</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setLocation("/plans")} className="text-primary gap-1">
              View all <ChevronRight className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {dashboard?.recentPlans.slice(0, 3).map((plan) => (
              <div
                key={plan.id}
                className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/30 cursor-pointer transition-colors"
                onClick={() => setLocation(`/plan/${plan.id}`)}
                data-testid={`recent-plan-${plan.id}`}
              >
                <div>
                  <p className="text-sm font-medium">{new Date(plan.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</p>
                  <p className="text-xs text-muted-foreground">{plan.selectedSubjects.join(", ")}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">{plan.mood}</Badge>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
