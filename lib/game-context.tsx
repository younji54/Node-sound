import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

/**
 * Game State Context
 * Manages real-time game data and state updates
 */

export interface GameEvent {
  id: string;
  timestamp: number;
  type: "pitch" | "hit" | "out" | "run" | "strikeout" | "batter_change" | "pitcher_change";
  description: string;
  translation?: string;
}

export interface RunnerStatus {
  first: boolean;
  second: boolean;
  third: boolean;
}

export interface GameState {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  inning: number;
  inningType: "초" | "말";
  outs: number;
  runners: RunnerStatus;
  currentBatter: {
    name: string;
    number: number;
    average: string;
    homeRuns: number;
  };
  currentPitcher: {
    name: string;
    number: number;
    era: string;
    strikeouts: number;
  };
  recentEvents: GameEvent[];
  isLive: boolean;
}

interface GameContextType {
  gameState: GameState;

  setGameState: React.Dispatch<React.SetStateAction<GameState>>;

  addEvent: (event: Omit<GameEvent, "id" | "timestamp">) => void;
  updateScore: (homeScore: number, awayScore: number) => void;
  updateRunners: (runners: RunnerStatus) => void;
  updateBatter: (batter: GameState["currentBatter"]) => void;
  updatePitcher: (pitcher: GameState["currentPitcher"]) => void;
  advanceInning: () => void;
  triggerVibration: (pattern: "home_run" | "hit" | "strikeout" | "score") => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

/**
 * Mock game data for simulation
 */
const mockGameEvents = [
  {
    type: "pitch" as const,
    description: "투수가 공을 던졌습니다.",
    translation: "The pitcher throws the ball.",
  },
  {
    type: "hit" as const,
    description: "타자가 좌측으로 타구를 보냈습니다.",
    translation: "The batter hits the ball to the left.",
  },
  {
    type: "out" as const,
    description: "외야수가 공을 잡아 아웃되었습니다.",
    translation: "The outfielder catches the ball for an out.",
  },
  {
    type: "run" as const,
    description: "득점! 홈팀이 1점을 더합니다.",
    translation: "Score! The home team adds 1 point.",
  },
  {
    type: "strikeout" as const,
    description: "삼진 아웃!",
    translation: "Strikeout!",
  },
];

const initialGameState: GameState = {
  homeTeam: "한화 이글스",
  awayTeam: "삼성 라이온즈",
  homeScore: 0,
  awayScore: 0,
  inning: 1,
  inningType: "초",
  outs: 2,
  runners: {
    first: true,
    second: true,
    third: false,
  },
  currentBatter: {
    name: "박수진",
    number: 27,
    average: ".285",
    homeRuns: 12,
  },
  currentPitcher: {
    name: "이수연",
    number: 22,
    era: "2.45",
    strikeouts: 28,
  },
  recentEvents: [],
  isLive: true,
};

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(initialGameState);

  // Add event to recent events
  const addEvent = useCallback(
    (event: Omit<GameEvent, "id" | "timestamp">) => {
      const newEvent: GameEvent = {
        ...event,
        id: `event-${Date.now()}`,
        timestamp: Date.now(),
      };

      setGameState((prev) => ({
        ...prev,
        recentEvents: [newEvent, ...prev.recentEvents.slice(0, 9)], // Keep last 10 events
      }));

      // Trigger vibration based on event type
      triggerVibration(event.type as "home_run" | "hit" | "strikeout" | "score");
    },
    []
  );

  // Update score
  const updateScore = useCallback((homeScore: number, awayScore: number) => {
    setGameState((prev) => ({
      ...prev,
      homeScore,
      awayScore,
    }));
  }, []);

  // Update runners
  const updateRunners = useCallback((runners: RunnerStatus) => {
    setGameState((prev) => ({
      ...prev,
      runners,
    }));
  }, []);

  // Update current batter
  const updateBatter = useCallback((batter: GameState["currentBatter"]) => {
    setGameState((prev) => ({
      ...prev,
      currentBatter: batter,
    }));
  }, []);

  // Update current pitcher
  const updatePitcher = useCallback((pitcher: GameState["currentPitcher"]) => {
    setGameState((prev) => ({
      ...prev,
      currentPitcher: pitcher,
    }));
  }, []);

  // Advance inning
  const advanceInning = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      inning: prev.inningType === "말" ? prev.inning + 1 : prev.inning,
      inningType: prev.inningType === "초" ? "말" : "초",
      outs: 0,
      runners: { first: false, second: false, third: false },
    }));
  }, []);

  // Trigger vibration feedback
  const triggerVibration = useCallback(
    async (pattern: "home_run" | "hit" | "strikeout" | "score") => {
      try {
        const Haptics = await import("expo-haptics");

        switch (pattern) {
          case "home_run":
            // Long vibration for home run
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            break;
          case "hit":
            // Short vibration for hit
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            break;
          case "strikeout":
            // Double vibration for strikeout
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setTimeout(
              () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
              200
            );
            break;
          case "score":
            // Double long vibration for score
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            setTimeout(
              () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
              300
            );
            break;
        }
      } catch (error) {
        console.error("Vibration error:", error);
      }
    },
    []
  );

  // Simulate game events every 10 seconds
  useEffect(() => {
    if (!gameState.isLive) return;

    const interval = setInterval(() => {
      const randomEvent =
        mockGameEvents[Math.floor(Math.random() * mockGameEvents.length)];
      addEvent({
        type: randomEvent.type,
        description: randomEvent.description,
        translation: randomEvent.translation,
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [gameState.isLive, addEvent]);

  const value: GameContextType = {
    gameState,
    setGameState,
    addEvent,
    updateScore,
    updateRunners,
    updateBatter,
    updatePitcher,
    advanceInning,
    triggerVibration,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

/**
 * Hook to use game context
 */
export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within GameProvider");
  }
  return context;
}
