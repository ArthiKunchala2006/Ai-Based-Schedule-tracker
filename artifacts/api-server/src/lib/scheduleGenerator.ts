export interface ScheduleBlock {
  startTime: string;
  endTime: string;
  subject: string;
  type: "study" | "break";
  duration: number;
}

interface PlanInput {
  studyHours: number;
  selectedSubjects: string[];
  difficultSubject?: string | null;
  examSubject?: string | null;
  examDate?: string | null;
  mood: "happy" | "neutral" | "tired" | "stressed";
}

function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const newH = Math.floor(total / 60) % 24;
  const newM = total % 60;
  return `${String(newH).padStart(2, "0")}:${String(newM).padStart(2, "0")}`;
}

function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const displayH = h % 12 || 12;
  return `${displayH}:${String(m).padStart(2, "0")} ${period}`;
}

export function generateSchedule(input: PlanInput): ScheduleBlock[] {
  const { studyHours, selectedSubjects, difficultSubject, examSubject, mood } = input;

  // Mood-based session parameters
  let sessionDuration: number;
  let breakDuration: number;
  let extraBreakAfterSessions: number | null = null; // add extra break after N sessions

  switch (mood) {
    case "happy":
      // Energized — long focused sessions, short breaks
      sessionDuration = 60;
      breakDuration = 10;
      break;
    case "neutral":
      // Balanced — standard pomodoro-ish
      sessionDuration = 50;
      breakDuration = 10;
      break;
    case "tired":
      // Low energy — shorter sessions, decent breaks
      sessionDuration = 30;
      breakDuration = 15;
      break;
    case "stressed":
      // Anxious — very short sessions, more frequent breaks, lighter load
      sessionDuration = 25;
      breakDuration = 15;
      extraBreakAfterSessions = 2; // extra long break every 2 study sessions
      break;
    default:
      sessionDuration = 50;
      breakDuration = 10;
  }

  const totalMinutes = studyHours * 60;

  // Build priority-ordered subject list based on mood
  const subjects = [...selectedSubjects];
  const prioritySubjects: string[] = [];

  if (mood === "stressed") {
    // Stressed: revision-focused — easier subjects first, difficult subject goes last
    // Exam subject still gets coverage but placed in middle
    const easierSubjects = subjects.filter(s => s !== difficultSubject && s !== examSubject);
    const examPart = examSubject && subjects.includes(examSubject) ? [examSubject] : [];
    const difficultPart = difficultSubject && subjects.includes(difficultSubject) && difficultSubject !== examSubject
      ? [difficultSubject]
      : [];
    const subjectQueue = [...easierSubjects, ...examPart, ...difficultPart];
    return buildBlocks(subjectQueue, sessionDuration, breakDuration, totalMinutes, extraBreakAfterSessions);
  }

  if (mood === "happy") {
    // Happy: tackle difficult subject FIRST for maximum retention
    if (difficultSubject && subjects.includes(difficultSubject)) {
      prioritySubjects.push(difficultSubject);
    }
    if (examSubject && subjects.includes(examSubject) && examSubject !== difficultSubject) {
      prioritySubjects.push(examSubject);
      if (studyHours >= 3) prioritySubjects.push(examSubject);
    }
    const remaining = subjects.filter(s => s !== examSubject && s !== difficultSubject);
    const subjectQueue = [...prioritySubjects, ...remaining];
    return buildBlocks(subjectQueue, sessionDuration, breakDuration, totalMinutes, null);
  }

  // Neutral / Tired: exam subject gets highest priority, difficult gets extra time
  if (examSubject && subjects.includes(examSubject)) {
    prioritySubjects.push(examSubject);
    if (studyHours >= 3) prioritySubjects.push(examSubject);
  }
  if (difficultSubject && subjects.includes(difficultSubject) && difficultSubject !== examSubject) {
    prioritySubjects.push(difficultSubject);
    if (studyHours >= 4) prioritySubjects.push(difficultSubject);
  }
  const remaining = subjects.filter(s => s !== examSubject && s !== difficultSubject);
  const subjectQueue = [...prioritySubjects, ...remaining];
  return buildBlocks(subjectQueue, sessionDuration, breakDuration, totalMinutes, null);
}

function buildBlocks(
  subjectQueue: string[],
  sessionDuration: number,
  breakDuration: number,
  totalMinutes: number,
  extraBreakAfterSessions: number | null,
): ScheduleBlock[] {
  const blocks: ScheduleBlock[] = [];
  let currentTime = "16:00";
  let minutesUsed = 0;
  let subjectIndex = 0;
  let sessionsSinceExtraBreak = 0;

  const queue = subjectQueue.length > 0 ? subjectQueue : ["Review"];

  while (minutesUsed < totalMinutes && subjectIndex < queue.length * 10) {
    const remaining = totalMinutes - minutesUsed;
    const duration = Math.min(sessionDuration, remaining);
    if (duration < 10) break;

    const subject = queue[subjectIndex % queue.length];
    const endTime = addMinutes(currentTime, duration);

    blocks.push({
      startTime: formatTime(currentTime),
      endTime: formatTime(endTime),
      subject,
      type: "study",
      duration,
    });

    currentTime = endTime;
    minutesUsed += duration;
    subjectIndex++;
    sessionsSinceExtraBreak++;

    if (minutesUsed >= totalMinutes) break;

    // For stressed mood: add a longer break after every N sessions
    if (extraBreakAfterSessions && sessionsSinceExtraBreak >= extraBreakAfterSessions) {
      const longBreak = breakDuration * 2; // 30 min long break
      const breakEnd = addMinutes(currentTime, longBreak);
      blocks.push({
        startTime: formatTime(currentTime),
        endTime: formatTime(breakEnd),
        subject: "Long Break",
        type: "break",
        duration: longBreak,
      });
      currentTime = breakEnd;
      minutesUsed += longBreak;
      sessionsSinceExtraBreak = 0;
    } else {
      // Normal break
      const breakEnd = addMinutes(currentTime, breakDuration);
      blocks.push({
        startTime: formatTime(currentTime),
        endTime: formatTime(breakEnd),
        subject: "Break",
        type: "break",
        duration: breakDuration,
      });
      currentTime = breakEnd;
      minutesUsed += breakDuration;
    }
  }

  return blocks;
}
