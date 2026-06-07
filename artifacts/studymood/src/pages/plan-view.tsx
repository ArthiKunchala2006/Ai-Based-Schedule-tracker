import { useLocation, useParams } from "wouter";
import { useGetPlan, getGetPlanQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Clock, BookOpen, Coffee, HelpCircle } from "lucide-react";

type ScheduleBlock = {
  startTime: string;
  endTime: string;
  subject: string;
  type: "study" | "break";
  duration: number;
};

export default function PlanView() {
  const [, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id || "0");

  const { data: plan, isLoading } = useGetPlan(id, {
    query: { enabled: !!id, queryKey: getGetPlanQueryKey(id) }
  });

  const moodColors: Record<string, string> = {
    happy: "bg-emerald-100 text-emerald-700",
    neutral: "bg-blue-100 text-blue-700",
    tired: "bg-amber-100 text-amber-700",
    stressed: "bg-red-100 text-red-700",
  };

  const subjectColors = [
    "bg-primary/8 text-primary border-primary/15",
    "bg-violet-50 text-violet-700 border-violet-200",
    "bg-blue-50 text-blue-700 border-blue-200",
    "bg-emerald-50 text-emerald-700 border-emerald-200",
    "bg-amber-50 text-amber-700 border-amber-200",
    "bg-rose-50 text-rose-700 border-rose-200",
  ];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <div className="space-y-2">
          {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p className="font-medium">Plan not found</p>
        <Button variant="outline" className="mt-4" onClick={() => setLocation("/plans")}>Back to Plans</Button>
      </div>
    );
  }

  const schedule = plan.generatedSchedule as ScheduleBlock[];
  const studyBlocks = schedule.filter(b => b.type === "study");
  const subjectMap = new Map<string, string>();
  plan.selectedSubjects.forEach((s, i) => subjectMap.set(s, subjectColors[i % subjectColors.length]));

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/plans")} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Plans
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Study Plan</h1>
        <p className="text-muted-foreground mt-1">
          {new Date(plan.date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </p>
      </div>

      {/* Summary */}
      <Card className="border-border/50">
        <CardContent className="p-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Mood</p>
              <Badge className={moodColors[plan.mood]} variant="secondary" data-testid="badge-mood">
                {plan.mood.charAt(0).toUpperCase() + plan.mood.slice(1)}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Study Hours</p>
              <p className="font-bold text-lg" data-testid="text-study-hours">{plan.studyHours}h</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Sessions</p>
              <p className="font-bold text-lg" data-testid="text-sessions">{studyBlocks.length}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Subjects</p>
              <p className="font-bold text-lg" data-testid="text-subjects-count">{plan.selectedSubjects.length}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
            {plan.selectedSubjects.map((s, i) => (
              <span key={s} className={`px-3 py-1 rounded-full text-xs font-semibold border ${subjectColors[i % subjectColors.length]}`} data-testid={`badge-subject-${s}`}>
                {s}
                {s === plan.difficultSubject && " (Hard)"}
                {s === plan.examSubject && " (Exam)"}
              </span>
            ))}
          </div>

          {plan.examSubject && (
            <div className="mt-3 p-3 rounded-lg bg-red-50 border border-red-100 text-sm text-red-700">
              <span className="font-semibold">Upcoming exam:</span> {plan.examSubject}
              {plan.examDate && ` on ${new Date(plan.examDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
            </div>
          )}

          {plan.difficultSubject && (
            <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-amber-700">
                <HelpCircle className="h-4 w-4 shrink-0" />
                <span>Need help with <strong>{plan.difficultSubject}</strong>?</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="shrink-0 border-amber-300 text-amber-700 hover:bg-amber-100 hover:border-amber-400 gap-1.5 text-xs"
                onClick={() => setLocation(`/doubts?subject=${encodeURIComponent(plan.difficultSubject!)}`)}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Find Resources
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Timetable */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Generated Timetable</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 p-4 pt-0">
          {schedule.map((block, i) => (
            <div
              key={i}
              className={`flex items-center gap-4 p-4 rounded-xl transition-colors ${
                block.type === "break"
                  ? "bg-muted/40 border border-border/30"
                  : `border ${subjectMap.get(block.subject) || subjectColors[0]}`
              }`}
              data-testid={`schedule-block-${i}`}
            >
              <div className="flex-shrink-0">
                {block.type === "break" ? (
                  <div className="bg-muted p-2 rounded-lg">
                    <Coffee className="h-4 w-4 text-muted-foreground" />
                  </div>
                ) : (
                  <div className="bg-white/70 p-2 rounded-lg shadow-sm">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm ${block.type === "break" ? "text-muted-foreground" : ""}`}>
                  {block.subject}
                </p>
                <p className="text-xs text-muted-foreground font-mono">{block.startTime} – {block.endTime}</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                <Clock className="h-3 w-3" />
                {block.duration}min
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
