export type GameStatus = "NAO_INICIADO" | "EM_ANDAMENTO" | "PLATINADO";

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Game {
  id: number;
  title: string;
  appId?: string | null;
  unlockedAchievements: number;
  totalAchievements: number;
  hoursPlayed: number;
  status: GameStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  userId: number;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}