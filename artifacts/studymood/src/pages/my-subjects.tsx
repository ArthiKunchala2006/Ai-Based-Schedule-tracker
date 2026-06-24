import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Clock, Youtube, BookOpen, Coffee, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { getYouTubeLinks, generateSubjectSchedule, type TimeBlock, type VideoLink } from "@/lib/subjectYouTube";
import { useToast } from "@/hooks/use-toast";

type UserSubject = {
  id: string;
  name: string;
  preferredTime: string;
  addedAt: number;
};

const STORAGE_KEY = "studymood_user_subjects";

function loadSubjects(): UserSubject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSubjects(subjects: UserSubject[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
}

function SubjectCard({ subject, onDelete }: { subject: UserSubject; onDelete: () => void }) {
  const [showSchedule, setShowSchedule] = useState(false);
  const [showVideos, setShowVideos] = useState(false);

  const schedule: TimeBlock[] = generateSubjectSchedule(subject.preferredTime);
  const videos: VideoLink[] = getYouTubeLinks(subject.name);
  const studyBlocks = schedule.filter(b => b.type === "study");
  const totalMins = schedule.reduce((acc, b) => acc + b.duration, 0);

  return (
    <Card className="border-border/50 hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2.5 rounded-xl">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">{subject.name}</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {subject.preferredTime
                  ? `Starts at ${subject.preferredTime}`
                  : "Start time: 09:00 (default)"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs gap-1 shrink-0">
              <Clock className="h-3 w-3" />
              {Math.floor(totalMins / 60)}h {totalMins % 60 > 0 ? `${totalMins % 60}m` : ""}
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        {/* Study Schedule Toggle */}
        <button
          onClick={() => setShowSchedule(!showSchedule)}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-muted/40 border border-border/40 hover:bg-muted/70 transition-colors text-sm font-medium"
        >
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <span>Study Schedule</span>
            <span className="text-xs text-muted-foreground font-normal">({studyBlocks.length} sessions)</span>
          </div>
          {showSchedule ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </button>

        {showSchedule && (
          <div className="space-y-1.5 pl-1">
            {schedule.map((block, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm border ${
                  block.type === "break"
                    ? "bg-muted/30 border-border/30 text-muted-foreground"
                    : "bg-primary/5 border-primary/15 text-foreground"
                }`}
              >
                <div className="shrink-0">
                  {block.type === "break"
                    ? <Coffee className="h-3.5 w-3.5" />
                    : <BookOpen className="h-3.5 w-3.5 text-primary" />}
                </div>
                <span className="flex-1 font-medium">{block.label}</span>
                <span className="font-mono text-xs text-muted-foreground">{block.startTime} – {block.endTime}</span>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">
                  {block.duration}m
                </Badge>
              </div>
            ))}
          </div>
        )}

        {/* Doubt Videos Toggle */}
        <button
          onClick={() => setShowVideos(!showVideos)}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-red-50 border border-red-100 hover:bg-red-100/60 transition-colors text-sm font-medium"
        >
          <div className="flex items-center gap-2 text-red-700">
            <Youtube className="h-4 w-4" />
            <span>Doubt Videos</span>
            <span className="text-xs font-normal text-red-500">({videos.length} links)</span>
          </div>
          {showVideos ? <ChevronUp className="h-4 w-4 text-red-400" /> : <ChevronDown className="h-4 w-4 text-red-400" />}
        </button>

        {showVideos && (
          <div className="space-y-2 pl-1">
            {videos.map((video, i) => (
              <a
                key={i}
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-border/40 bg-card hover:border-red-300 hover:bg-red-50 transition-colors group text-sm"
              >
                <Youtube className="h-4 w-4 text-red-500 shrink-0" />
                <span className="flex-1 font-medium group-hover:text-red-700 transition-colors line-clamp-1">{video.title}</span>
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-red-500 shrink-0 transition-colors" />
              </a>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function MySubjects() {
  const { toast } = useToast();
  const [subjects, setSubjects] = useState<UserSubject[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [preferredTime, setPreferredTime] = useState("");

  useEffect(() => {
    setSubjects(loadSubjects());
  }, []);

  const handleAdd = () => {
    const trimmed = subjectName.trim();
    if (!trimmed) return;

    const alreadyExists = subjects.some(
      s => s.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (alreadyExists) {
      toast({ variant: "destructive", title: "Subject already added", description: `"${trimmed}" is already in your list.` });
      return;
    }

    const newSubject: UserSubject = {
      id: crypto.randomUUID(),
      name: trimmed,
      preferredTime: preferredTime || "",
      addedAt: Date.now(),
    };

    const updated = [newSubject, ...subjects];
    setSubjects(updated);
    saveSubjects(updated);
    setSubjectName("");
    setPreferredTime("");
    setDialogOpen(false);
    toast({ title: "Subject added!", description: `"${trimmed}" has been added to your subjects.` });
  };

  const handleDelete = (id: string) => {
    const updated = subjects.filter(s => s.id !== id);
    setSubjects(updated);
    saveSubjects(updated);
    toast({ title: "Subject removed" });
  };

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Subjects</h1>
          <p className="text-muted-foreground mt-1">
            Manage your subjects, view daily schedules, and find learning videos.
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2 shrink-0 shadow-sm shadow-primary/20">
          <Plus className="h-4 w-4" />
          Add Subject
        </Button>
      </div>

      {subjects.length === 0 ? (
        <Card className="border-dashed border-2 border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center gap-4">
            <div className="bg-primary/10 p-4 rounded-2xl">
              <BookOpen className="h-10 w-10 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-lg">No subjects yet</p>
              <p className="text-muted-foreground text-sm mt-1 max-w-xs">
                Add a subject that's missing from your schedule to get a study plan and video resources instantly.
              </p>
            </div>
            <Button onClick={() => setDialogOpen(true)} className="gap-2 mt-2">
              <Plus className="h-4 w-4" />
              Add Your First Subject
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
          {subjects.map(subject => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onDelete={() => handleDelete(subject.id)}
            />
          ))}
        </div>
      )}

      {/* Add Subject Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              Add a Subject
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="subject-name" className="text-sm font-medium">
                Subject Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="subject-name"
                placeholder="e.g. Thermodynamics, Linear Algebra…"
                value={subjectName}
                onChange={e => setSubjectName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleAdd()}
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="preferred-time" className="text-sm font-medium">
                Preferred Start Time <span className="text-muted-foreground text-xs font-normal">(optional)</span>
              </Label>
              <Input
                id="preferred-time"
                type="time"
                value={preferredTime}
                onChange={e => setPreferredTime(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Your study schedule for this subject will start from this time. Defaults to 09:00 if not set.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-muted/40 border border-border/40 text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">What you'll get:</p>
              <p>• A daily study schedule (3 sessions + breaks)</p>
              <p>• Curated YouTube video links for doubt clearing</p>
              <p>• Subject saved locally — survives page refresh</p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!subjectName.trim()} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Subject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
