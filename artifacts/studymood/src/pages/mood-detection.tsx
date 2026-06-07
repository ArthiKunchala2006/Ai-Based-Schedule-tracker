import { useEffect, useRef, useState, useCallback } from "react";
import { useLocation } from "wouter";
import * as faceapi from "face-api.js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  Camera,
  ScanFace,
  CheckCircle2,
  Loader2,
  Brain,
  ChevronRight,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

const MODEL_URL =
  "https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights";

type StudyMood = "happy" | "neutral" | "stressed";

interface DetectionResult {
  emotion: string;
  confidence: number;
  studyMood: StudyMood;
  allExpressions: Record<string, number>;
}

const EMOTION_TO_MOOD: Record<string, StudyMood> = {
  happy: "happy",
  surprised: "happy",
  neutral: "neutral",
  sad: "stressed",
  angry: "stressed",
  fearful: "stressed",
  disgusted: "stressed",
};

const MOOD_CONFIG: Record<StudyMood, { label: string; color: string; bg: string; border: string; description: string }> = {
  happy: {
    label: "Happy",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-300",
    description: "Energized & focused — tackle your hardest subjects first!",
  },
  neutral: {
    label: "Neutral",
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-300",
    description: "Balanced & steady — a well-rounded study session awaits.",
  },
  stressed: {
    label: "Stressed",
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-300",
    description: "Take it easy — short sessions with plenty of breaks planned.",
  },
};

const EMOTION_EMOJI: Record<string, string> = {
  happy: "😄",
  surprised: "😮",
  neutral: "😐",
  sad: "😢",
  angry: "😠",
  fearful: "😨",
  disgusted: "🤢",
};

type PageStatus = "idle" | "loading-models" | "starting-camera" | "ready" | "scanning" | "done" | "error";

export default function MoodDetection() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<PageStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  // Load models then start camera
  const initialize = useCallback(async () => {
    setStatus("loading-models");
    setErrorMsg("");
    setResult(null);
    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ]);

      setStatus("starting-camera");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStatus("ready");
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access and try again."
          : err instanceof Error
          ? err.message
          : "Failed to initialize. Please try again.";
      setErrorMsg(msg);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    initialize();
    return () => stopCamera();
  }, [initialize, stopCamera]);

  const handleScan = async () => {
    if (!videoRef.current || status !== "ready") return;
    setStatus("scanning");

    try {
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 320 }))
        .withFaceExpressions();

      if (!detection) {
        toast({ variant: "destructive", title: "No face detected", description: "Make sure your face is clearly visible and well-lit." });
        setStatus("ready");
        return;
      }

      // Draw face box on canvas
      if (canvasRef.current && videoRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const displaySize = { width: video.videoWidth, height: video.videoHeight };
        faceapi.matchDimensions(canvas, displaySize);
        const resized = faceapi.resizeResults(detection, displaySize);
        const ctx = canvas.getContext("2d")!;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = "#6366f1";
        ctx.lineWidth = 3;
        const box = resized.detection.box;
        ctx.strokeRect(box.x, box.y, box.width, box.height);
      }

      // Find dominant emotion
      const expressions = detection.expressions as unknown as Record<string, number>;
      const dominant = Object.entries(expressions).sort(([, a], [, b]) => b - a)[0];
      const [emotion, confidence] = dominant;
      const studyMood = EMOTION_TO_MOOD[emotion] ?? "neutral";

      const detectionResult: DetectionResult = {
        emotion,
        confidence,
        studyMood,
        allExpressions: expressions,
      };

      setResult(detectionResult);
      setStatus("done");

      // Save to localStorage for new-plan page
      localStorage.setItem("studymood_detected_mood", studyMood);
      localStorage.setItem("studymood_detected_emotion", JSON.stringify({ emotion, confidence, timestamp: Date.now() }));

      // Save to backend
      setIsSaving(true);
      try {
        await fetch("/api/mood", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ mood: studyMood, detectedEmotion: emotion, confidence }),
        });
      } catch {
        // Non-fatal
      } finally {
        setIsSaving(false);
      }

      toast({ title: "Mood detected successfully!", description: `You appear to be feeling ${emotion}. Your study mood is set to ${studyMood}.` });
    } catch {
      toast({ variant: "destructive", title: "Detection failed", description: "Please ensure good lighting and try again." });
      setStatus("ready");
    }
  };

  const handleRetry = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setResult(null);
    setStatus("ready");
  };

  const handleUseThisMood = () => {
    setLocation("/plan/new");
  };

  const mood = result ? MOOD_CONFIG[result.studyMood] : null;

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ScanFace className="h-6 w-6 text-primary" />
          Mood Detection
        </h1>
        <p className="text-muted-foreground mt-1">
          AI analyzes your face to determine the perfect study schedule
        </p>
      </div>

      {/* Camera card */}
      <Card className="border-border/50 overflow-hidden">
        <CardContent className="p-0">
          {/* Camera frame */}
          <div className="relative bg-black aspect-video w-full overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover scale-x-[-1]"
              style={{ display: status === "error" || status === "loading-models" || status === "idle" ? "none" : "block" }}
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full scale-x-[-1]"
              style={{ pointerEvents: "none" }}
            />

            {/* Corner frame decorations */}
            {(status === "ready" || status === "scanning" || status === "done") && (
              <>
                <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-primary rounded-tl-sm" />
                <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-primary rounded-tr-sm" />
                <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-primary rounded-bl-sm" />
                <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-primary rounded-br-sm" />
              </>
            )}

            {/* Scanning animation */}
            {status === "scanning" && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <div className="text-white text-center">
                  <div className="w-16 h-1 bg-primary mx-auto rounded-full animate-pulse mb-3" />
                  <p className="text-sm font-medium">Analyzing...</p>
                </div>
              </div>
            )}

            {/* Placeholder when no video */}
            {(status === "idle" || status === "loading-models" || status === "starting-camera") && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/70 gap-3 bg-slate-900">
                {status === "loading-models" ? (
                  <>
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    <p className="text-sm">Loading AI models…</p>
                  </>
                ) : status === "starting-camera" ? (
                  <>
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    <p className="text-sm">Starting camera…</p>
                  </>
                ) : (
                  <>
                    <Camera className="h-12 w-12 opacity-40" />
                    <p className="text-sm opacity-60">Camera will appear here</p>
                  </>
                )}
              </div>
            )}

            {/* Error placeholder */}
            {status === "error" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900 text-white/80 p-6 text-center">
                <AlertTriangle className="h-10 w-10 text-amber-400" />
                <p className="text-sm">{errorMsg}</p>
                <Button size="sm" variant="outline" onClick={initialize} className="mt-2 text-white border-white/30 hover:bg-white/10">
                  <RefreshCw className="h-4 w-4 mr-2" /> Try Again
                </Button>
              </div>
            )}

            {/* Done overlay badge */}
            {status === "done" && result && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-sm px-4 py-1.5 rounded-full text-white text-sm font-medium flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Detection complete
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Controls */}
      <div className="flex gap-3 justify-center">
        {status === "ready" && (
          <Button size="lg" onClick={handleScan} className="gap-2 px-8 shadow-lg shadow-primary/20">
            <ScanFace className="h-5 w-5" />
            Scan Mood
          </Button>
        )}
        {status === "scanning" && (
          <Button size="lg" disabled className="gap-2 px-8">
            <Loader2 className="h-5 w-5 animate-spin" />
            Scanning…
          </Button>
        )}
        {status === "done" && (
          <>
            <Button variant="outline" size="lg" onClick={handleRetry} className="gap-2">
              <RefreshCw className="h-4 w-4" /> Rescan
            </Button>
            <Button
              size="lg"
              onClick={handleUseThisMood}
              disabled={isSaving}
              className="gap-2 shadow-lg shadow-primary/20"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-5 w-5" />}
              Use This Mood
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}
        {(status === "loading-models" || status === "starting-camera") && (
          <Button size="lg" disabled className="gap-2 px-8">
            <Loader2 className="h-5 w-5 animate-spin" />
            Initializing…
          </Button>
        )}
        {status === "error" && (
          <Button size="lg" onClick={initialize} className="gap-2 px-8">
            <RefreshCw className="h-5 w-5" /> Retry
          </Button>
        )}
      </div>

      {/* Results */}
      {result && mood && (
        <div className="space-y-4 animate-in fade-in-0 slide-in-from-bottom-4 duration-400">
          {/* Detected info */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="border-border/50">
              <CardContent className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide font-medium">Detected Emotion</p>
                <p className="text-2xl mb-1">{EMOTION_EMOJI[result.emotion] ?? "😶"}</p>
                <p className="text-sm font-semibold capitalize">{result.emotion}</p>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide font-medium">Confidence</p>
                <p className="text-2xl font-bold text-primary mb-1">{Math.round(result.confidence * 100)}%</p>
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div
                    className="bg-primary h-1.5 rounded-full transition-all duration-1000"
                    style={{ width: `${Math.round(result.confidence * 100)}%` }}
                  />
                </div>
              </CardContent>
            </Card>
            <Card className={`border-2 ${mood.border} ${mood.bg}`}>
              <CardContent className="p-4 text-center">
                <p className={`text-xs mb-1 uppercase tracking-wide font-medium ${mood.color}`}>Study Mood</p>
                <p className={`text-xl font-bold mb-1 ${mood.color}`}>{mood.label}</p>
                <p className={`text-xs ${mood.color} opacity-80`}>Mapped</p>
              </CardContent>
            </Card>
          </div>

          {/* Mood description */}
          <Card className={`border ${mood.border} ${mood.bg}`}>
            <CardContent className="p-4 flex items-start gap-3">
              <CheckCircle2 className={`h-5 w-5 mt-0.5 shrink-0 ${mood.color}`} />
              <div>
                <p className={`font-semibold ${mood.color}`}>Mood detected successfully.</p>
                <p className={`text-sm mt-0.5 ${mood.color} opacity-80`}>{mood.description}</p>
              </div>
            </CardContent>
          </Card>

          {/* All expressions breakdown */}
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Expression Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(result.allExpressions)
                .sort(([, a], [, b]) => b - a)
                .map(([emotion, score]) => (
                  <div key={emotion} className="flex items-center gap-3">
                    <span className="text-sm w-4">{EMOTION_EMOJI[emotion] ?? "😶"}</span>
                    <span className="text-sm capitalize w-20 text-muted-foreground">{emotion}</span>
                    <div className="flex-1 bg-muted rounded-full h-2">
                      <div
                        className="bg-primary/70 h-2 rounded-full transition-all duration-700"
                        style={{ width: `${Math.round(score * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-10 text-right">
                      {Math.round(score * 100)}%
                    </span>
                  </div>
                ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Help text */}
      {(status === "ready" || status === "idle") && (
        <p className="text-xs text-center text-muted-foreground">
          Position your face in the frame, ensure good lighting, then press <strong>Scan Mood</strong>.
        </p>
      )}
    </div>
  );
}
