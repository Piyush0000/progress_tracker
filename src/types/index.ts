export type Platform = 'LeetCode' | 'GFG' | 'Codeforces' | 'Other';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Status = 'Solved' | 'Partially' | "Couldn't Solve";
export type Subject = 'GenAI' | 'LLD' | 'DBMS';

export type DSAProblem = {
  name: string;
  platform: Platform;
  difficulty: Difficulty;
  topic: string;
  status: Status;
  notes?: string;
};

export type SubjectLog = {
  subject: Subject;
  topic: string;
  notes: string;
  confidence: 1 | 2 | 3 | 4 | 5;
};

export type DayLog = {
  date: string; // 'YYYY-MM-DD'
  dsa: DSAProblem[]; // max 2
  subject?: SubjectLog;
  ctoNote?: string;
  energy?: 1 | 2 | 3 | 4 | 5;
};

export type Settings = {
  rotationStartDate: string; // 'YYYY-MM-DD'
};
