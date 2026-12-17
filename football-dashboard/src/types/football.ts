export type TeamSide = "home" | "away";

export type ShotOutcome = "goal" | "saved" | "blocked" | "off_target";

export type ShotSituation =
  | "Open Play"
  | "Fast Break"
  | "Set Piece"
  | "Corner"
  | "Penalty";

export type BodyPart = "Right Foot" | "Left Foot" | "Header";

export type MatchPeriodFilter = "full" | "first_half" | "second_half" | "final_15";

export interface TeamInfo {
  id: string;
  name: string;
  shortName: string;
  code: string;
  formation: string;
  manager: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  score: number;
}

export interface TeamTacticalStats {
  possession: number;
  xg: number;
  xgot: number;
  shots: number;
  shotsOnTarget: number;
  bigChances: number;
  bigChancesMissed: number;
  passes: number;
  passAccuracy: number;
  progressivePasses: number;
  finalThirdEntries: number;
  boxTouches: number;
  ppda: number; // Passes allowed per defensive action (lower = more intense press)
  fieldTilt: number; // Share of final-third passes (%)
  highTurnovers: number;
  tacklesWon: number;
  interceptions: number;
  corners: number;
  radar: {
    attackingThreat: number; // 0-100
    buildUpControl: number;
    pressingIntensity: number;
    directness: number;
    boxEfficiency: number;
    defensiveSolidity: number;
  };
}

export interface PlayerMatchStats {
  id: string;
  name: string;
  shortName: string;
  number: number;
  team: TeamSide;
  position: string;
  role: string;
  starter: boolean;
  minutes: number;
  subbedIn?: number;
  subbedOut?: number;
  rating: number;
  // Coordinates on 0-100 pitch (x: own goal 0 -> opponent goal 100, y: top 0 -> bottom 100)
  avgX: number;
  avgY: number;
  goals: number;
  assists: number;
  shots: number;
  xg: number;
  xa: number;
  keyPasses: number;
  passesCompleted: number;
  passesAttempted: number;
  progressivePasses: number;
  progressiveCarries: number;
  dribblesWon: number;
  touchesInBox: number;
  pressures: number;
  tacklesAndInterceptions: number;
  duelsWonPct: number;
  yellowCard?: boolean;
  redCard?: boolean;
  radar: {
    shooting: number;
    creativity: number;
    progression: number;
    ballRetention: number;
    pressing: number;
    dueling: number;
  };
}

export interface ShotEvent {
  id: string;
  minute: number;
  team: TeamSide;
  playerId: string;
  playerName: string;
  assistPlayerName?: string;
  // Pitch coordinates in 0-100 (always oriented left-to-right attacking, or home left->right, away right->left on full pitch)
  // We store normalized attacking coordinates (x: 50-100 in attacking half, y: 0-100 across width)
  x: number;
  y: number;
  xg: number;
  xgot: number;
  outcome: ShotOutcome;
  situation: ShotSituation;
  bodyPart: BodyPart;
  distanceMeters: number;
}

export interface PassLink {
  fromId: string;
  toId: string;
  team: TeamSide;
  count: number;
  progressiveCount: number;
}

export interface PitchZoneMetric {
  id: string;
  col: number; // 0..5 (left to right from home perspective)
  row: number; // 0..3 (top to bottom)
  label: string;
  homeControlPct: number; // 0-100
  defensiveActionsHome: number;
  defensiveActionsAway: number;
  progressiveEntries: number;
}

export interface MomentumPoint {
  minute: number;
  homeXgCumulative: number;
  awayXgCumulative: number;
  momentum: number; // -100 (away dominance) to +100 (home dominance)
}

export type MatchEventType =
  | "goal"
  | "big_chance"
  | "yellow_card"
  | "red_card"
  | "substitution"
  | "tactical_shift";

export interface MatchEvent {
  id: string;
  minute: number;
  team: TeamSide;
  type: MatchEventType;
  title: string;
  detail: string;
  xg?: number;
}

export interface TacticalInsight {
  id: string;
  category: "Pressing" | "Build-up" | "Transition" | "Threat";
  team: TeamSide | "both";
  headline: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
}

export interface MatchAnalysis {
  id: string;
  competition: string;
  matchday: string;
  date: string;
  venue: string;
  attendance: string;
  referee: string;
  status: string;
  home: TeamInfo;
  away: TeamInfo;
  stats: {
    home: TeamTacticalStats;
    away: TeamTacticalStats;
  };
  players: PlayerMatchStats[];
  shots: ShotEvent[];
  passLinks: PassLink[];
  zones: PitchZoneMetric[];
  timeline: MomentumPoint[];
  events: MatchEvent[];
  insights: TacticalInsight[];
}

export interface MatchSummary {
  id: string;
  competition: string;
  matchday: string;
  date: string;
  status: string;
  home: TeamInfo;
  away: TeamInfo;
  homeXg: number;
  awayXg: number;
}
