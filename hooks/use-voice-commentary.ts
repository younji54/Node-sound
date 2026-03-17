import { useState, useCallback, useEffect } from "react";
import * as Speech from "expo-speech";
import { Platform } from "react-native";

/**
 * Hook for managing voice commentary
 * Handles text-to-speech conversion and playback control
 */

export interface VoiceCommentaryOptions {
  rate?: number;
  pitch?: number;
  language?: string;
}

export function useVoiceCommentary(options: VoiceCommentaryOptions = {}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentText, setCurrentText] = useState("");

  const {
    rate = 1.0,
    pitch = 1.0,
    language = "ko-KR",
  } = options;

  // Initialize speech settings
  useEffect(() => {
    const initializeSpeech = async () => {
      try {
        if (Platform.OS !== "web") {
          // Note: expo-speech doesn't have setDefault methods
          // Settings are passed directly to speak() function
        }
      } catch (error) {
        console.error("Failed to initialize speech:", error);
      }
    };

    initializeSpeech();
  }, [language, rate, pitch]);

  // Speak text
  const speak = useCallback(
    async (text: string) => {
      try {
        setCurrentText(text);
        setIsPlaying(true);
        setIsSpeaking(true);

        await Speech.speak(text, {
          language,
          rate,
          pitch,
          onDone: () => {
            setIsPlaying(false);
            setIsSpeaking(false);
          },
          onError: (error: any) => {
            console.error("Speech error:", error);
            setIsPlaying(false);
            setIsSpeaking(false);
          },
        });
      } catch (error) {
        console.error("Failed to speak:", error);
        setIsPlaying(false);
        setIsSpeaking(false);
      }
    },
    [language, rate, pitch]
  );

  // Stop speaking
  const stop = useCallback(async () => {
    try {
      await Speech.stop();
      setIsPlaying(false);
      setIsSpeaking(false);
      setCurrentText("");
    } catch (error) {
      console.error("Failed to stop speech:", error);
    }
  }, []);

  // Pause speaking
  const pause = useCallback(async () => {
    try {
      // Note: expo-speech doesn't have pause, so we stop instead
      await Speech.stop();
      setIsPlaying(false);
    } catch (error) {
      console.error("Failed to pause speech:", error);
    }
  }, []);

  // Resume speaking (restart from beginning)
  const resume = useCallback(async () => {
    if (currentText) {
      await speak(currentText);
    }
  }, [currentText, speak]);

  return {
    speak,
    stop,
    pause,
    resume,
    isPlaying,
    isSpeaking,
    currentText,
  };
}

/**
 * Generate game commentary based on game state
 */
export function generateGameCommentary(
  homeTeam: string,
  awayTeam: string,
  homeScore: number,
  awayScore: number,
  inning: number,
  inningType: string,
  outs: number,
  runners: { first: boolean; second: boolean; third: boolean },
  currentBatter: { name: string; average: string },
  style: "general" | "data" | "fun" | "accessibility" = "general"
): string {
  const runnerText = [];
  if (runners.first) runnerText.push("1루");
  if (runners.second) runnerText.push("2루");
  if (runners.third) runnerText.push("3루");
  const runnerStatus =
    runnerText.length > 0 ? `${runnerText.join(", ")} 주자` : "주자 없음";

  const baseCommentary = `현재 ${inning}회 ${inningType}, ${outs}아웃입니다. ${homeTeam}이 ${homeScore}대${awayScore}로 ${homeScore > awayScore ? "앞서" : "뒤져"} 있습니다. ${runnerStatus}. 현재 타자는 ${currentBatter.name}입니다.`;

  switch (style) {
    case "data":
      return `${baseCommentary} ${currentBatter.name}의 시즌 타율은 ${currentBatter.average}입니다.`;

    case "fun":
      return `${baseCommentary} 긴장되는 순간입니다!`;

    case "accessibility":
      return `${baseCommentary} 상세 설명: 현재 경기 상황은 ${inning}회 ${inningType}이고, ${homeTeam}이 ${homeScore}점, ${awayTeam}이 ${awayScore}점입니다. ${runnerStatus}이 있으며, ${outs}아웃입니다. 현재 타자는 ${currentBatter.name}이고, 시즌 타율은 ${currentBatter.average}입니다.`;

    default: // general
      return baseCommentary;
  }
}

/**
 * Generate event commentary
 */
export function generateEventCommentary(
  eventType: "pitch" | "hit" | "out" | "run" | "strikeout" | "batter_change" | "pitcher_change",
  playerName?: string,
  style: "general" | "data" | "fun" | "accessibility" = "general"
): string {
  const commentaries: Record<typeof eventType, Record<string, string>> = {
    pitch: {
      general: "투수가 공을 던졌습니다.",
      data: "투수가 공을 던졌습니다. 구속을 확인해보겠습니다.",
      fun: "여기 옵니다!",
      accessibility: "투수가 공을 던졌습니다.",
    },
    hit: {
      general: "타자가 타구를 보냈습니다.",
      data: "타자가 타구를 보냈습니다. 타구 각도와 거리를 분석 중입니다.",
      fun: "오! 좋은 타구입니다!",
      accessibility: "타자가 공을 쳤습니다. 공이 필드로 나갑니다.",
    },
    out: {
      general: "아웃되었습니다.",
      data: "아웃 처리되었습니다.",
      fun: "아웃! 좋은 수비입니다!",
      accessibility: "아웃되었습니다.",
    },
    run: {
      general: "득점! 점수가 올라갑니다.",
      data: "득점! 현재 점수가 업데이트되었습니다.",
      fun: "득점! 환호성이 터집니다!",
      accessibility: "득점! 홈팀이 1점을 더합니다.",
    },
    strikeout: {
      general: "삼진 아웃!",
      data: "삼진 아웃! 투수의 좋은 피칭입니다.",
      fun: "삼진! 멋진 피칭입니다!",
      accessibility: "삼진 아웃!",
    },
    batter_change: {
      general: `${playerName}이 타석에 들어섭니다.`,
      data: `${playerName}이 타석에 들어섭니다. 통계를 확인해보겠습니다.`,
      fun: `${playerName}이 나타났습니다!`,
      accessibility: `${playerName}이 타석에 들어섭니다.`,
    },
    pitcher_change: {
      general: `${playerName} 투수가 마운드에 올라섭니다.`,
      data: `${playerName} 투수가 마운드에 올라섭니다. 평균자책점을 확인해보겠습니다.`,
      fun: `${playerName} 투수가 나타났습니다!`,
      accessibility: `${playerName} 투수가 마운드에 올라섭니다.`,
    },
  };

  return commentaries[eventType]?.[style] || commentaries[eventType]?.general || "";
}
