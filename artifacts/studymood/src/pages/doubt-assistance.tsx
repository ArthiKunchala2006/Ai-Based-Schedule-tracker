import { useState, useEffect, useCallback } from "react";
import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Search, BookOpen, ExternalLink, Clock, HelpCircle, Youtube, Trash2 } from "lucide-react";

const SUBJECTS = [
  "DBMS",
  "Operating Systems",
  "Software Engineering",
  "Computer Networks",
  "Artificial Intelligence",
  "Data Structures",
  "Algorithms",
  "Computer Architecture",
  "Theory of Computation",
  "Custom Subject",
];

interface Doubt {
  id: number;
  subject: string;
  topic: string;
  searchDate: string;
}

export default function DoubtAssistance() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const { toast } = useToast();

  // Pre-fill subject from ?subject= URL param (e.g. from plan-view "Find Resources" button)
  const urlSubject = new URLSearchParams(search).get("subject") ?? "";
  const matchedSubject = SUBJECTS.includes(urlSubject) ? urlSubject : urlSubject ? "Custom Subject" : "";

  const [subject, setSubject] = useState(matchedSubject);
  const [customSubject, setCustomSubject] = useState(SUBJECTS.includes(urlSubject) ? "" : urlSubject);
  const [topic, setTopic] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [recentDoubts, setRecentDoubts] = useState<Doubt[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  const effectiveSubject = subject === "Custom Subject" ? customSubject : subject;

  const fetchRecentDoubts = useCallback(async () => {
    try {
      const res = await fetch("/api/doubts", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setRecentDoubts(data);
      }
    } catch {
      // silently ignore
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    fetchRecentDoubts();
  }, [fetchRecentDoubts]);

  const handleSearch = async () => {
    if (!effectiveSubject.trim() || !topic.trim()) {
      toast({ variant: "destructive", title: "Missing fields", description: "Please select a subject and enter a topic." });
      return;
    }

    setIsSearching(true);

    // Build YouTube search URL
    const query = encodeURIComponent(`${effectiveSubject} ${topic}`);
    const youtubeUrl = `https://www.youtube.com/results?search_query=${query}`;

    // Open in new tab
    window.open(youtubeUrl, "_blank", "noopener,noreferrer");

    // Save to backend
    try {
      const res = await fetch("/api/doubts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ subject: effectiveSubject.trim(), topic: topic.trim() }),
      });
      if (res.ok) {
        const saved = await res.json();
        setRecentDoubts((prev) => [saved, ...prev].slice(0, 5));
        toast({ title: "Resources opened!", description: `Searching YouTube for "${effectiveSubject}: ${topic}"` });
      }
    } catch {
      toast({ title: "Resources opened!", description: "YouTube search launched successfully." });
    } finally {
      setIsSearching(false);
    }
  };

  const handleRecentClick = (doubt: Doubt) => {
    const query = encodeURIComponent(`${doubt.subject} ${doubt.topic}`);
    window.open(`https://www.youtube.com/results?search_query=${query}`, "_blank", "noopener,noreferrer");
  };

  const handleQuickSearch = (d: Doubt) => {
    setSubject(d.subject);
    setTopic(d.topic);
  };

  const formatDate = (iso: string) => {
    const date = new Date(iso);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return "Yesterday";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-primary" />
          Doubt Assistance
        </h1>
        <p className="text-muted-foreground mt-1">
          Search for video explanations and learning resources instantly
        </p>
      </div>

      {/* Info card */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardContent className="p-5 flex items-start gap-4">
          <div className="bg-primary/10 p-2.5 rounded-xl text-primary shrink-0">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Need help with a topic?</p>
            <p className="text-sm text-muted-foreground mt-1">
              Search educational resources and video explanations related to your doubts. We'll open YouTube with the best matching tutorials instantly.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Search form */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Search className="h-4 w-4 text-primary" />
            Search Learning Resources
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Subject */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Subject</Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger>
                <SelectValue placeholder="Select a subject…" />
              </SelectTrigger>
              <SelectContent>
                {SUBJECTS.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Custom subject input */}
          {subject === "Custom Subject" && (
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Custom Subject Name</Label>
              <Input
                placeholder="e.g. Digital Electronics, Thermodynamics…"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
              />
            </div>
          )}

          {/* Topic */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Topic</Label>
            <Input
              placeholder="Enter the topic you need help with (e.g. Normalization, Deadlock…)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <p className="text-xs text-muted-foreground">
              Examples: Normalization · Deadlock · Dijkstra Algorithm · CPU Scheduling
            </p>
          </div>

          {/* Preview URL */}
          {effectiveSubject && topic && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100 text-sm text-red-700">
              <Youtube className="h-4 w-4 shrink-0 text-red-600" />
              <span className="font-mono text-xs break-all">
                youtube.com/results?search_query={encodeURIComponent(`${effectiveSubject} ${topic}`)}
              </span>
            </div>
          )}

          <Button
            onClick={handleSearch}
            disabled={isSearching || !effectiveSubject || !topic}
            className="w-full gap-2 shadow-md shadow-primary/20"
            size="lg"
          >
            <Youtube className="h-5 w-5" />
            Search Learning Resources
            <ExternalLink className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      {/* Recent Doubts */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Recent Doubts
            {recentDoubts.length > 0 && (
              <span className="ml-auto text-xs font-normal text-muted-foreground">Last {recentDoubts.length} searches</span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingHistory ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-lg bg-muted/40 animate-pulse" />
              ))}
            </div>
          ) : recentDoubts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-10 w-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm font-medium">No searches yet</p>
              <p className="text-xs mt-1">Your recent doubt searches will appear here</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentDoubts.map((doubt) => (
                <div
                  key={doubt.id}
                  className="group flex items-center gap-3 p-3.5 rounded-xl border border-border/50 hover:border-primary/30 hover:bg-primary/3 transition-all cursor-pointer"
                  onClick={() => handleRecentClick(doubt)}
                >
                  <div className="bg-primary/10 p-2 rounded-lg text-primary shrink-0">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{doubt.topic}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      <span className="text-primary font-medium">{doubt.subject}</span>
                      {" · "}
                      {formatDate(doubt.searchDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleQuickSearch(doubt); }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
                      title="Fill search form"
                    >
                      <Search className="h-3.5 w-3.5" />
                    </button>
                    <div className="p-1.5 rounded-lg text-red-500 group-hover:bg-red-50 transition-colors">
                      <Youtube className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Popular topics */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-muted-foreground">Quick Searches</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {[
              { subject: "DBMS", topic: "Normalization" },
              { subject: "Operating Systems", topic: "Deadlock" },
              { subject: "Algorithms", topic: "Dijkstra Algorithm" },
              { subject: "Operating Systems", topic: "CPU Scheduling" },
              { subject: "Computer Networks", topic: "TCP/IP Model" },
              { subject: "DBMS", topic: "SQL Joins" },
              { subject: "Artificial Intelligence", topic: "Neural Networks" },
              { subject: "Data Structures", topic: "Binary Trees" },
            ].map(({ subject: s, topic: t }) => (
              <button
                key={`${s}-${t}`}
                onClick={() => { setSubject(s); setTopic(t); }}
                className="px-3 py-1.5 text-xs rounded-full border border-border hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-colors font-medium"
              >
                {s}: {t}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
