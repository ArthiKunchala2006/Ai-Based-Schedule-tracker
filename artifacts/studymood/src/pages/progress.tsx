import { useGetProgress, getGetProgressQueryKey, useUpdateProgress } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Flame, Target, BookOpen, Clock, Plus, Minus } from "lucide-react";
import { useState } from "react";

export default function ProgressPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [hoursToLog, setHoursToLog] = useState(1);

  const { data: progress, isLoading } = useGetProgress({
    query: { queryKey: getGetProgressQueryKey() }
  });

  const updateMutation = useUpdateProgress({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetProgressQueryKey() });
        toast({ title: "Progress updated!" });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Failed to update progress" });
      },
    }
  });

  const handleLogHours = () => {
    updateMutation.mutate({ data: { studyHoursCompletedDelta: hoursToLog } });
  };

  const handleCompleteTask = () => {
    updateMutation.mutate({ data: { completedTasksDelta: 1 } });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const score = progress?.productivityScore ?? 0;

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Study Progress</h1>
        <p className="text-muted-foreground mt-1">Track your learning journey</p>
      </div>

      {/* Productivity score */}
      <Card className="border-border/50 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground">Productivity Score</p>
              <p className="text-4xl font-bold mt-1" data-testid="text-productivity-score">{score}</p>
            </div>
            <div className="text-right">
              <div className="text-5xl font-bold text-primary/20">{score < 30 ? "C" : score < 60 ? "B" : score < 80 ? "A" : "A+"}</div>
            </div>
          </div>
          <Progress value={score} className="h-2.5" />
          <p className="text-xs text-muted-foreground mt-2">
            {score < 30 ? "Keep going — every session counts" : score < 60 ? "Good progress! Stay consistent" : score < 80 ? "Great work! You're on a roll" : "Outstanding performance!"}
          </p>
        </CardContent>
      </Card>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="bg-orange-100 p-2 rounded-lg text-orange-600 w-fit mb-3">
              <Flame className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold" data-testid="text-streak">{progress?.studyStreak ?? 0}</p>
            <p className="text-sm text-muted-foreground">Day Streak</p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600 w-fit mb-3">
              <BookOpen className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold" data-testid="text-completed-tasks">{progress?.completedTasks ?? 0}</p>
            <p className="text-sm text-muted-foreground">Tasks Done</p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="bg-blue-100 p-2 rounded-lg text-blue-600 w-fit mb-3">
              <Clock className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold" data-testid="text-study-hours">{(progress?.studyHoursCompleted ?? 0).toFixed(1)}h</p>
            <p className="text-sm text-muted-foreground">Hours Studied</p>
          </CardContent>
        </Card>
      </div>

      {/* Log study hours */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Log Completed Hours</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setHoursToLog(Math.max(0.5, hoursToLog - 0.5))}
              data-testid="button-decrease-hours"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="text-2xl font-bold w-16 text-center" data-testid="text-hours-to-log">{hoursToLog}h</span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setHoursToLog(Math.min(12, hoursToLog + 0.5))}
              data-testid="button-increase-hours"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <Button
            onClick={handleLogHours}
            disabled={updateMutation.isPending}
            className="w-full"
            data-testid="button-log-hours"
          >
            Log {hoursToLog}h of Study
          </Button>
        </CardContent>
      </Card>

      {/* Complete a task */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Mark Task Complete</CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={handleCompleteTask}
            disabled={updateMutation.isPending}
            className="w-full gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            data-testid="button-complete-task"
          >
            <BookOpen className="h-4 w-4" />
            Mark 1 Task as Complete
          </Button>
          <p className="text-xs text-muted-foreground text-center mt-3">Each completed task boosts your productivity score</p>
        </CardContent>
      </Card>
    </div>
  );
}
