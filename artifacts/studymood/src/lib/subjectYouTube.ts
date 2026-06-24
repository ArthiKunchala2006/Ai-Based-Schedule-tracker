export type VideoLink = {
  title: string;
  url: string;
  type: "playlist" | "video" | "search";
};

const SUBJECT_LINKS: Record<string, VideoLink[]> = {
  mathematics: [
    { title: "Khan Academy – Maths (Full Courses)", url: "https://www.youtube.com/c/khanacademy/playlists", type: "playlist" },
    { title: "3Blue1Brown – Essence of Calculus", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr", type: "playlist" },
    { title: "Professor Leonard – Full Math Lectures", url: "https://www.youtube.com/c/ProfessorLeonard/playlists", type: "playlist" },
    { title: "Search: Mathematics Concepts", url: "https://www.youtube.com/results?search_query=mathematics+concepts+explained", type: "search" },
  ],
  physics: [
    { title: "Michel van Biezen – Physics Lectures", url: "https://www.youtube.com/c/MichelvanBiezen/playlists", type: "playlist" },
    { title: "Khan Academy – Physics", url: "https://www.youtube.com/playlist?list=PLSQl0a2vh4HCLqA-rhMi_Z_WnBkD3wUka", type: "playlist" },
    { title: "Physics Galaxy – IIT/JEE Physics", url: "https://www.youtube.com/c/PhysicsGalaxy/playlists", type: "playlist" },
    { title: "Search: Physics Problems Solved", url: "https://www.youtube.com/results?search_query=physics+problems+solved", type: "search" },
  ],
  chemistry: [
    { title: "Crash Course Chemistry", url: "https://www.youtube.com/playlist?list=PL8dPuuaLjXtPHzzYuWy6fYEaX9mQQ8oGr", type: "playlist" },
    { title: "Khan Academy – Chemistry", url: "https://www.youtube.com/playlist?list=PLdtHpBrJBhYlDdYZx4K43fXX3BVEIMRM4", type: "playlist" },
    { title: "Tyler DeWitt – Chem Made Easy", url: "https://www.youtube.com/c/tylerodewitt/playlists", type: "playlist" },
    { title: "Search: Chemistry Basics", url: "https://www.youtube.com/results?search_query=chemistry+basics+tutorial", type: "search" },
  ],
  biology: [
    { title: "Crash Course Biology", url: "https://www.youtube.com/playlist?list=PL3EED4C1D684D3ADF", type: "playlist" },
    { title: "Khan Academy – Biology", url: "https://www.youtube.com/playlist?list=PLSQl0a2vh4HB1V0qq4QL3gvdpkRPEFaFH", type: "playlist" },
    { title: "Amoeba Sisters – Biology Concepts", url: "https://www.youtube.com/c/AmoebaSisters/playlists", type: "playlist" },
    { title: "Search: Biology for Beginners", url: "https://www.youtube.com/results?search_query=biology+concepts+beginners", type: "search" },
  ],
  "data structures": [
    { title: "mycodeschool – Data Structures", url: "https://www.youtube.com/playlist?list=PL2_aWCzGMAwI3W_JlcBbtYTwiQSsOTa6P", type: "playlist" },
    { title: "William Fiset – Data Structures", url: "https://www.youtube.com/playlist?list=PLDV1Zeh2NRsB6SWUrDFW2RmDotAfPbeHu", type: "playlist" },
    { title: "Abdul Bari – Data Structures", url: "https://www.youtube.com/playlist?list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O", type: "playlist" },
    { title: "Search: Data Structures Tutorial", url: "https://www.youtube.com/results?search_query=data+structures+tutorial", type: "search" },
  ],
  algorithms: [
    { title: "Abdul Bari – Algorithms", url: "https://www.youtube.com/playlist?list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O", type: "playlist" },
    { title: "William Fiset – Algorithms", url: "https://www.youtube.com/playlist?list=PLDV1Zeh2NRsDGO4--qzvCmZaoo4bErIOa", type: "playlist" },
    { title: "MIT OpenCourseWare – Introduction to Algorithms", url: "https://www.youtube.com/playlist?list=PLUl4u3cNGP61Oq3tWYp6V_F-5jb5L2iHb", type: "playlist" },
    { title: "Search: Algorithm Problems Explained", url: "https://www.youtube.com/results?search_query=algorithm+problems+explained", type: "search" },
  ],
  dbms: [
    { title: "Gate Smashers – DBMS Full Course", url: "https://www.youtube.com/playlist?list=PLxCzCOWd3aiort9HRFmGkQgnpRjnBUHhA", type: "playlist" },
    { title: "Neso Academy – Database Management System", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRi_CUQ-FXxgZZZMiYmkGltU", type: "playlist" },
    { title: "Search: DBMS Concepts", url: "https://www.youtube.com/results?search_query=DBMS+database+management+system+concepts", type: "search" },
  ],
  "operating systems": [
    { title: "Gate Smashers – Operating Systems", url: "https://www.youtube.com/playlist?list=PLxCzCOWd3aioWtJFzTAJbXat3lUsDAmBH", type: "playlist" },
    { title: "Neso Academy – Operating Systems", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O", type: "playlist" },
    { title: "Search: OS Concepts Tutorial", url: "https://www.youtube.com/results?search_query=operating+systems+concepts+tutorial", type: "search" },
  ],
  "computer networks": [
    { title: "Gate Smashers – Computer Networks", url: "https://www.youtube.com/playlist?list=PLxCzCOWd3aioCpieDCgMsLCk5Yosx8A_C", type: "playlist" },
    { title: "Neso Academy – Computer Networks", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRgMCUAG0XRw78UA8qnmVjjr", type: "playlist" },
    { title: "Search: Computer Networking Basics", url: "https://www.youtube.com/results?search_query=computer+networking+basics", type: "search" },
  ],
  "software engineering": [
    { title: "Sudhakar Atchala – Software Engineering", url: "https://www.youtube.com/results?search_query=software+engineering+lecture+series", type: "search" },
    { title: "Search: SDLC Concepts", url: "https://www.youtube.com/results?search_query=SDLC+software+development+lifecycle", type: "search" },
    { title: "Search: Software Design Patterns", url: "https://www.youtube.com/results?search_query=software+design+patterns+tutorial", type: "search" },
  ],
  "ai/ml": [
    { title: "Andrew Ng – Machine Learning Specialization", url: "https://www.youtube.com/playlist?list=PLkDaE6sCZn6FNC6YRfRQc_FbeQrF8BwGI", type: "playlist" },
    { title: "StatQuest – Machine Learning", url: "https://www.youtube.com/c/joshstarmer/playlists", type: "playlist" },
    { title: "Sentdex – Python Machine Learning", url: "https://www.youtube.com/c/sentdex/playlists", type: "playlist" },
    { title: "Search: AI Machine Learning Tutorial", url: "https://www.youtube.com/results?search_query=artificial+intelligence+machine+learning+tutorial", type: "search" },
  ],
  "web development": [
    { title: "Traversy Media – Web Dev Crash Courses", url: "https://www.youtube.com/c/TraversyMedia/playlists", type: "playlist" },
    { title: "Fireship – Modern Web Dev", url: "https://www.youtube.com/c/Fireship/playlists", type: "playlist" },
    { title: "Kevin Powell – CSS Mastery", url: "https://www.youtube.com/kepowob/playlists", type: "playlist" },
    { title: "Search: Web Development Full Course", url: "https://www.youtube.com/results?search_query=web+development+full+course+beginners", type: "search" },
  ],
  "digital electronics": [
    { title: "Neso Academy – Digital Electronics", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm", type: "playlist" },
    { title: "Gate Smashers – Digital Logic", url: "https://www.youtube.com/results?search_query=gate+smashers+digital+electronics", type: "search" },
    { title: "Search: Digital Electronics Basics", url: "https://www.youtube.com/results?search_query=digital+electronics+basics+tutorial", type: "search" },
  ],
  "engineering mechanics": [
    { title: "Michel van Biezen – Engineering Mechanics", url: "https://www.youtube.com/c/MichelvanBiezen/playlists", type: "playlist" },
    { title: "Search: Engineering Mechanics Statics", url: "https://www.youtube.com/results?search_query=engineering+mechanics+statics+tutorial", type: "search" },
    { title: "Search: Engineering Mechanics Dynamics", url: "https://www.youtube.com/results?search_query=engineering+mechanics+dynamics+tutorial", type: "search" },
  ],
};

export function getYouTubeLinks(subject: string): VideoLink[] {
  const key = subject.toLowerCase().trim();

  for (const [mapKey, links] of Object.entries(SUBJECT_LINKS)) {
    if (key === mapKey || key.includes(mapKey) || mapKey.includes(key)) {
      return links;
    }
  }

  const encoded = encodeURIComponent(subject);
  return [
    {
      title: `${subject} – Lecture Series`,
      url: `https://www.youtube.com/results?search_query=${encoded}+lecture+series`,
      type: "search",
    },
    {
      title: `${subject} – Concepts Explained`,
      url: `https://www.youtube.com/results?search_query=${encoded}+concepts+explained`,
      type: "search",
    },
    {
      title: `${subject} – Beginner Tutorial`,
      url: `https://www.youtube.com/results?search_query=${encoded}+beginner+tutorial`,
      type: "search",
    },
    {
      title: `${subject} – Problem Solving`,
      url: `https://www.youtube.com/results?search_query=${encoded}+problems+solved`,
      type: "search",
    },
  ];
}

export type TimeBlock = {
  label: string;
  startTime: string;
  endTime: string;
  type: "study" | "break";
  duration: number;
};

export function generateSubjectSchedule(preferredTime: string): TimeBlock[] {
  const [startHour, startMin] = preferredTime
    ? preferredTime.split(":").map(Number)
    : [9, 0];

  const toTime = (totalMins: number) => {
    const h = Math.floor(totalMins / 60) % 24;
    const m = totalMins % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };

  let cursor = startHour * 60 + (startMin || 0);

  const blocks: TimeBlock[] = [
    { label: "Study Session 1", type: "study", duration: 45, startTime: "", endTime: "" },
    { label: "Short Break", type: "break", duration: 10, startTime: "", endTime: "" },
    { label: "Study Session 2", type: "study", duration: 45, startTime: "", endTime: "" },
    { label: "Break", type: "break", duration: 15, startTime: "", endTime: "" },
    { label: "Revision & Practice", type: "study", duration: 30, startTime: "", endTime: "" },
  ];

  return blocks.map((b) => {
    const start = toTime(cursor);
    cursor += b.duration;
    const end = toTime(cursor);
    return { ...b, startTime: start, endTime: end };
  });
}
