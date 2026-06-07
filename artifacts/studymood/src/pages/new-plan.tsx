import { useState } from "react";
import { useLocation } from "wouter";
import { useCreatePlan, getGetPlansQueryKey, getGetDashboardQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ChevronRight, ChevronLeft, Plus, X, Smile, Meh, Battery, AlertCircle, Camera } from "lucide-react";

type Mood = "happy" | "neutral" | "tired" | "stressed";

const SUGGESTED_SUBJECTS = [
  "Mathematics", "Physics", "Chemistry", "Biology",
  "Data Structures", "Algorithms", "DBMS", "Operating Systems",
  "Computer Networks", "Software Engineering", "AI/ML",
  "Web Development", "Digital Electronics", "Engineering Mechanics",
];

const MOOD_OPTIONS: { value: Mood; label: string; icon: React.ElementType; description: string; color: string }[] = [
  { value: "happy", label: "Happy", icon: Smile, description: "Energized and focused", color: "border-emerald-300 bg-emerald-50 text-emerald-700" },
  { value: "neutral", label: "Neutral", icon: Meh, description: "Balanced and steady", color: "border-blue-300 bg-blue-50 text-blue-700" },
  { value: "tired", label: "Tired", icon: Battery, description: "Low energy, need breaks", color: "border-amber-300 bg-amber-50 text-amber-700" },
  { value: "stressed", label: "Stressed", icon: AlertCircle, description: "Anxious, need lighter load", color: "border-red-300 bg-red-50 text-red-700" },
];

export default function NewPlan() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(1);
  const [studyHours, setStudyHours] = useState(4);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [customSubject, setCustomSubject] = useState("");
  const [difficultSubject, setDifficultSubject] = useState<string>("");
  const [hasExam, setHasExam] = useState<boolean | null>(null);
  const [examSubject, setExamSubject] = useState("");
  const [examDate, setExamDate] = useState("");

  // Read detected mood from localStorage (set by MoodDetection page)
  const getDetectedMood = (): { mood: Mood; emotion: string; confidence: number } | null => {
    try {
      const stored = localStorage.getItem("studymood_detected_mood") as Mood | null;
      const emotionRaw = localStorage.getItem("studymood_detected_emotion");
      if (!stored || !["happy", "neutral", "tired", "stressed"].includes(stored)) return null;
      const emotionData = emotionRaw ? JSON.parse(emotionRaw) : null;
      // Expire after 30 minutes
      if (emotionData && Date.now() - emotionData.timestamp > 30 * 60 * 1000) {
        localStorage.removeItem("studymood_detected_mood");
        localStorage.removeItem("studymood_detected_emotion");
        return null;
      }
      return emotionData ? { mood: stored, emotion: emotionData.emotion, confidence: emotionData.confidence } : null;
    } catch {
      return null;
    }
  };

  const detectedMoodData = getDetectedMood();
  const [mood, setMood] = useState<Mood | null>(detectedMoodData?.mood ?? null);

  const createPlan = useCreatePlan({
    mutation: {
      onSuccess: (plan) => {
        queryClient.invalidateQueries({ queryKey: getGetPlansQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
        toast({ title: "Schedule generated!", description: "Your personalized study plan is ready." });
        setLocation(`/plan/${plan.id}`);
      },
      onError: () => {
        toast({ variant: "destructive", title: "Failed to generate schedule", description: "Please try again." });
      },
    }
  });

  const addSubject = (subject: string) => {
    if (subject && !selectedSubjects.includes(subject)) {
      setSelectedSubjects([...selectedSubjects, subject]);
    }
  };

  const removeSubject = (subject: string) => {
    setSelectedSubjects(selectedSubjects.filter(s => s !== subject));
    if (difficultSubject === subject) setDifficultSubject("");
    if (examSubject === subject) setExamSubject("");
  };

  const addCustomSubject = () => {
    const trimmed = customSubject.trim();
    if (trimmed) {
      addSubject(trimmed);
      setCustomSubject("");
    }
  };

  const handleSubmit = () => {
    if (!mood) return;
    createPlan.mutate({
      data: {
        studyHours,
        selectedSubjects,
        difficultSubject: difficultSubject || null,
        examSubject: hasExam ? examSubject || null : null,
        examDate: hasExam && examDate ? examDate : null,
        mood,
      }
    });
  };

  const canGoNext = () => {
    if (step === 1) return studyHours >= 1;
    if (step === 2) return selectedSubjects.length > 0;
    if (step === 3) return true;
    if (step === 4) return hasExam !== null && (hasExam === false || (examSubject.length > 0));
    if (step === 5) return mood !== null;
    return false;
  };

  const stepLabels = ["Hours", "Subjects", "Difficulty", "Exams", "Mood"];

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Generate Study Schedule</h1>
        <p className="text-muted-foreground mt-1">Answer a few questions to get your personalized plan</p>
      </div>

      {/* Progress steps */}
      <div className="flex items-center gap-1">
        {stepLabels.map((label, i) => (
          <div key={i} className="flex items-center gap-1 flex-1">
            <div className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
              step === i + 1 ? "bg-primary text-primary-foreground" :
              step > i + 1 ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
            }`}>
              <span className={`h-4 w-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step > i + 1 ? "bg-primary text-white" : step === i + 1 ? "bg-white/30" : "bg-muted-foreground/20"
              }`}>{i + 1}</span>
              <span className="hidden sm:inline">{label}</span>
            </div>
            {i < stepLabels.length - 1 && (
              <div className={`h-0.5 flex-1 rounded ${step > i + 1 ? "bg-primary/40" : "bg-border"}`} />
            )}
          </div>
        ))}
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">
            {step === 1 && "How many hours can you study today?"}
            {step === 2 && "Which subjects will you study?"}
            {step === 3 && "Which subject is most difficult for you?"}
            {step === 4 && "Do you have an upcoming exam?"}
            {step === 5 && "How are you feeling right now?"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">

          {/* Step 1: Hours */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <span className="text-5xl font-bold text-primary" data-testid="text-study-hours">{studyHours}</span>
                <span className="text-2xl text-muted-foreground ml-1">hours</span>
              </div>
              <Slider
                min={1} max={12} step={1}
                value={[studyHours]}
                onValueChange={([v]) => setStudyHours(v)}
                className="w-full"
                data-testid="slider-study-hours"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>1h (Short)</span>
                <span>6h (Half Day)</span>
                <span>12h (Full Day)</span>
              </div>
            </div>
          )}

          {/* Step 2: Subjects */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium mb-2 block">Suggested Subjects</Label>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_SUBJECTS.filter(s => !selectedSubjects.includes(s)).map(s => (
                    <button
                      key={s}
                      onClick={() => addSubject(s)}
                      className="px-3 py-1.5 text-sm rounded-full border border-border hover:border-primary/40 hover:bg-primary/5 transition-colors"
                      data-testid={`button-subject-${s}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="Add custom subject..."
                  value={customSubject}
                  onChange={e => setCustomSubject(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addCustomSubject()}
                  data-testid="input-custom-subject"
                />
                <Button variant="outline" onClick={addCustomSubject} data-testid="button-add-custom-subject">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {selectedSubjects.length > 0 && (
                <div>
                  <Label className="text-sm font-medium mb-2 block">Selected ({selectedSubjects.length})</Label>
                  <div className="flex flex-wrap gap-2">
                    {selectedSubjects.map(s => (
                      <span key={s} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium border border-primary/20" data-testid={`selected-subject-${s}`}>
                        {s}
                        <button onClick={() => removeSubject(s)} className="hover:text-red-500 transition-colors">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Difficult subject */}
          {step === 3 && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">We'll allocate extra focused time to the subject you find hardest.</p>
              <Select value={difficultSubject} onValueChange={setDifficultSubject}>
                <SelectTrigger data-testid="select-difficult-subject">
                  <SelectValue placeholder="Select most difficult subject (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {selectedSubjects.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="ghost" className="text-muted-foreground" onClick={() => { setDifficultSubject(""); }} size="sm">
                Skip — no difficult subject
              </Button>
            </div>
          )}

          {/* Step 4: Exam */}
          {step === 4 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Exam subjects get highest priority in your schedule.</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setHasExam(false)}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${hasExam === false ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/30"}`}
                  data-testid="button-no-exam"
                >
                  <span className="font-semibold">No exam</span>
                  <p className="text-xs text-muted-foreground mt-1">No upcoming exams</p>
                </button>
                <button
                  onClick={() => setHasExam(true)}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${hasExam === true ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/30"}`}
                  data-testid="button-has-exam"
                >
                  <span className="font-semibold">Yes, I have one</span>
                  <p className="text-xs text-muted-foreground mt-1">Within 7 days</p>
                </button>
              </div>

              {hasExam && (
                <div className="space-y-3 p-4 rounded-xl bg-red-50 border border-red-100">
                  <div>
                    <Label className="text-sm font-medium text-red-700 mb-1.5 block">Exam Subject</Label>
                    <Select value={examSubject} onValueChange={setExamSubject}>
                      <SelectTrigger data-testid="select-exam-subject">
                        <SelectValue placeholder="Which subject?" />
                      </SelectTrigger>
                      <SelectContent>
                        {selectedSubjects.map(s => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-red-700 mb-1.5 block">Exam Date</Label>
                    <Input
                      type="date"
                      value={examDate}
                      onChange={e => setExamDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      data-testid="input-exam-date"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 5: Mood */}
          {step === 5 && (
            <div className="space-y-4">
              {detectedMoodData ? (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
                  <Camera className="h-5 w-5 shrink-0 text-emerald-600" />
                  <div className="flex-1">
                    <p className="font-medium">Mood detected via camera</p>
                    <p className="text-xs text-emerald-600 mt-0.5">
                      Detected <span className="capitalize font-medium">{detectedMoodData.emotion}</span> with {Math.round(detectedMoodData.confidence * 100)}% confidence → <span className="capitalize font-medium">{detectedMoodData.mood}</span> study mode
                    </p>
                  </div>
                  <button
                    onClick={() => setLocation("/mood")}
                    className="text-xs underline underline-offset-2 shrink-0 hover:text-emerald-900"
                  >
                    Rescan
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-muted/40 border border-border/50 text-sm">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Camera className="h-5 w-5 shrink-0" />
                    <p>Let AI detect your mood from your camera</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setLocation("/mood")} className="gap-1.5 shrink-0">
                    <Camera className="h-3.5 w-3.5" />
                    Scan
                  </Button>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                {MOOD_OPTIONS.map(option => {
                  const Icon = option.icon;
                  const isSelected = mood === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => setMood(option.value)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${isSelected ? `border-2 ${option.color}` : "border-border hover:border-primary/30 bg-card"}`}
                      data-testid={`button-mood-${option.value}`}
                    >
                      <Icon className="h-6 w-6 mb-2" />
                      <p className="font-semibold text-sm">{option.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-2">
            <Button
              variant="outline"
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className="gap-2"
              data-testid="button-prev-step"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>

            {step < 5 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={!canGoNext()}
                className="gap-2"
                data-testid="button-next-step"
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!canGoNext() || createPlan.isPending}
                className="gap-2 shadow-lg shadow-primary/25"
                data-testid="button-generate-plan"
              >
                {createPlan.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Generating...</>
                ) : (
                  <>Generate Schedule <ChevronRight className="h-4 w-4" /></>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
