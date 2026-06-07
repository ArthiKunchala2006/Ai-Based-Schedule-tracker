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

  switch (mood) {
    case "happy":
      sessionDuration = 60;
      breakDuration = 10;
      break;
    case "neutral":
      sessionDuration = 50;
      breakDuration = 10;
      break;
    case "tired":
      sessionDuration = 30;
      breakDuration = 10;
      break;
    case "stressed":
      sessionDuration = 40;
      breakDuration = 15;
      break;
    default:
      sessionDuration = 50;
      breakDuration = 10;
  }

  const totalMinutes = studyHours * 60;

  // Build priority-ordered subject list
  const subjects = [...selectedSubjects];
  const prioritySubjects: string[] = [];

  // Exam subject gets highest priority (appears multiple times)
  if (examSubject && subjects.includes(examSubject)) {
    prioritySubjects.push(examSubject);
    if (studyHours >= 3) prioritySubjects.push(examSubject);
  }

  // Difficult subject gets extra time
  if (difficultSubject && subjects.includes(difficultSubject) && difficultSubject !== examSubject) {
    prioritySubjects.push(difficultSubject);
    if (studyHours >= 4) prioritySubjects.push(difficultSubject);
  }

  // Add remaining subjects
  const remaining = subjects.filter(s => s !== examSubject && s !== difficultSubject);
  const subjectQueue = [...prioritySubjects, ...remaining];

  // Generate timetable
  const blocks: ScheduleBlock[] = [];
  let currentTime = "16:00"; // Start at 4 PM
  let minutesUsed = 0;
  let subjectIndex = 0;

  while (minutesUsed < totalMinutes && subjectIndex < subjectQueue.length * 3) {
    const remaining = totalMinutes - minutesUsed;
    const duration = Math.min(sessionDuration, remaining);
    if (duration < 15) break;

    const subject = subjectQueue[subjectIndex % subjectQueue.length];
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

    // Add break between sessions (not after last block)
    if (minutesUsed < totalMinutes) {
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
