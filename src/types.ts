export type AssassinType = 'STANDARD' | 'STALKER' | 'PHANTOM';
export type ItemType = 'ADRENALINE' | 'SHIELD' | 'EMP';
export type GamePhase = 'MENU' | 'PLAYING' | 'GAMEOVER';
export type SidebarTab = 'STATUS' | 'INVENTORY' | 'LOGS' | 'SYSTEM';

export interface Position {
  x: number;
  y: number;
}

export interface Player {
  x: number;
  y: number;
  speed: number;
  health: number;
  maxHealth: number;
  invulnerable: boolean;
  invulnerableTime: number;
  shield: boolean;
  color: string;
}

export interface Assassin {
  id: string;
  x: number;
  y: number;
  speed: number;
  type: AssassinType;
  phase: number; // for tracking states as stalker pauses or phantom fades
  angle: number; // target angle for rendering triangles pointing in direct trajectory
  color: string;
}

export interface PowerUp {
  id: string;
  x: number;
  y: number;
  type: ItemType;
  pulseScale: number;
}

export interface LogEntry {
  id: string;
  time: string;
  text: string;
  type: 'SYSTEM' | 'WARNING' | 'ALERT' | 'INFO';
}

export interface HighScore {
  id: string;
  timestamp: string;
  secondsSurvived: number;
  timeSurvivedString: string;
  assassinsCount: number;
  playerName: string;
}

export interface GameSettings {
  sensitivity: number; // 1 to 5
  soundEnabled: boolean;
  playerColor: string; // Hex color code
  controlType: 'KEYBOARD' | 'MOUSE' | 'BOTH';
}
