
export enum MainTab {
  STUDY = 0,
  DISCOVER = 1,
  TOOL = 2,
  MY = 3
}

export enum StudyTab {
  BOARD = 0,
  PLAN = 1,
  TARGET = 2
}

export enum DiscoverTab {
  PARTNER = 0,
  GROUP = 1,
  ATTENTION = 2,
  PLAYGROUND = 3
}

export enum ToolTab {
  AI = 0,
  NOTE = 1
}

export interface User {
  id: string;
  username: string;
  token: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  noteCards?: NoteCard[];
}

export interface NoteCard {
  id: string;
  title: string;
  summary: string;
  content: string;
  tags?: string[];
}

export interface ChatSession {
  id: string;
  title: string;
  model: string;
  messages: ChatMessage[];
  updatedAt: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string; // Added: Note Group (e.g., 'Math', 'English')
  isPublic: boolean; // Added: Privacy status
  createdAt: number;
  updatedAt: number;
}

export interface Group {
  id: string;
  name: string;
  members: number;
  maxMembers: number;
  tags: string[];
  desc: string;
  role?: 'owner' | 'admin' | 'member';
  avatar?: string;
  creatorId?: string;
}

export interface Post {
  id: string;
  userId: string;
  user: string;
  avatar: string;
  time: string;
  timestamp: number;
  content: string;
  image?: string;
  likes: number;
  comments: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  bgImage?: string;
  bio: string;
  tags: string[];
  stats: {
    following: number;
    followers: number;
    likes: number;
  };
  isFollowing: boolean;
  groups: {
    id: string;
    name: string;
    role: 'owner' | 'admin' | 'member';
    memberCount: number;
    desc: string;
  }[];
  posts: {
    id: string;
    content: string;
    time: string;
    likes: number;
    image?: string;
  }[];
}
