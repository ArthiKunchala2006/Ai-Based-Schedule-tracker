import { useLocation } from "wouter";
import { useGetPlans, getGetPlansQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, ChevronRight, BookOpen } from "lucide-react";

export default function Plans() {
  const [, setLocation] = useLocation();

  const { data: plans, isLoading } = useGetPlans({
    query: { queryKey: getGetPlansQueryKey() }
  });

  const moodColors: Record<string, string> = {
    happy: "bg-emerald-100 text-emerald-700",
    neutral: "bg-blue-100 text-blue-700",
    tired: "bg-amber-100 text-amber-700",
    stressed: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Plan History</h1>
          <p className="text-muted-foreground mt-1">All your past study sessions</p>
        </div>
        <Button onClick={() => setLocation("/plan/new")} className="gap-2 shadow-lg shadow-primary/20">
          <Plus className="h-4 w-4" /> New Plan
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : !plans?.length ? (
        <Card className="border-border/50">
          <CardContent className="py-16 text-center text-muted-foreground">
            <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="font-medium">No plans yet</p>
            <p className="text-sm mt-1">Start by generating your first study schedule</p>
            <Button className="mt-4 gap-2" onClick={() => setLocation("/plan/new")}>
              <Plus className="h-4 w-4" /> Create First Plan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className="border-border/50 cursor-pointer hover:border-primary/30 hover:shadow-sm transition-all"
              onClick={() => setLocation(`/plan/${plan.id}`)}
              data-testid={`plan-card-${plan.id}`}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="font-semibold text-sm">
                        {new Date(plan.date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                      </p>
                      <Badge className={`${moodColors[plan.mood]} text-xs`} variant="secondary">
                        {plan.mood}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {plan.selectedSubjects.map(s => (
                        <span key={s} className="px-2 py-0.5 bg-primary/8 text-primary text-xs rounded-full border border-primary/15 font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {plan.studyHours}h planned · {(plan.generatedSchedule as Array<{ type: string }>).filter(b => b.type === "study").length} sessions
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
