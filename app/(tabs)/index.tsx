import { Image } from "react-native";
import { ScrollView, Text, View, TouchableOpacity, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useGame } from "@/lib/game-context";
import { useVoiceCommentary, generateGameCommentary } from "@/hooks/use-voice-commentary";
import * as Haptics from "expo-haptics";
import { Animated } from "react-native";
import { Dimensions } from "react-native";
import { Easing } from "react-native";



/**
 * Home Screen - Live Game
 *
 * Displays real-time game information:
 * - Score (Home vs Away)
 * - Inning information
 * - Runner status (base diagram)
 * - Current batter info
 * - Voice commentary toggle
 * - Game summary button
 */
export default function HomeScreen() {
  const colors = useColors();
  const { gameState, setGameState } = useGame();
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const scoreAnim = useState(new Animated.Value(1))[0];
  const shakeAnim = useState(new Animated.Value(0))[0];
  const [showEffect, setShowEffect] = useState(false);
  const scaleAnim = useState(new Animated.Value(0))[0];
  const ballAnim = useState(new Animated.ValueXY({ x: 0, y: 0 }))[0];
  const [showBall, setShowBall] = useState(false);
  const { width, height } = Dimensions.get("window");

const [fireworks, setFireworks] = useState<
  { id: string; top: number; left: number; emoji: string }[]
>([]);
useEffect(() => {
  return () => {
    setFireworks([]);
  };
}, []);
  const [commentaryStyle, setCommentaryStyle] = useState<"general" | "data" | "fun" | "accessibility">("general");
const [pitchX, setPitchX] = useState(60)
const [pitchY, setPitchY] = useState(100)
  const { speak, stop, isPlaying } = useVoiceCommentary({
    rate: 1.0,
    pitch: 1.0,
    language: "ko-KR",
  });
const startBallAnimation = () => {
  setShowBall(true);

  ballAnim.setValue({ x: 0, y: 0 });

  Animated.timing(ballAnim, {
    toValue: { x: 250, y: -200 },
    duration: 800,
    useNativeDriver: true,
  }).start(() => {
    setShowBall(false);
  });
};
const emojis = ["🎆", "🎇", "✨", "💥"];

const triggerFireworks = () => {
  const arr = Array.from({ length: 8 }, () => ({
    id: Math.random().toString(),
    top: Math.random() * height * 0.5 + height * 0.1,
    left: Math.random() * width,
    emoji: emojis[Math.floor(Math.random() * emojis.length)],
  }));

   setFireworks(arr);
   setTimeout(() => {
     setFireworks([]);
    }, 1500);
   

};
  const handleVoiceToggle = async () => {
    if (voiceEnabled) {
      await stop();
      setVoiceEnabled(false);
    } else {
      setVoiceEnabled(true);
      // Generate and speak game commentary
      const commentary = generateGameCommentary(
        gameState.homeTeam,
        gameState.awayTeam,
        gameState.homeScore,
        gameState.awayScore,
        gameState.inning,
        gameState.inningType,
        gameState.outs,
        gameState.runners,
        gameState.currentBatter,
        commentaryStyle
      );
      await speak(commentary);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleGameSummary = async () => {
    
    setShowSummary(!showSummary);
    if (!showSummary) {
      const summary = generateGameCommentary(
        gameState.homeTeam,
        gameState.awayTeam,
        gameState.homeScore,
        gameState.awayScore,
        gameState.inning,
        gameState.inningType,
        gameState.outs,
        gameState.runners,
        gameState.currentBatter,
        commentaryStyle
      );
      await speak(summary);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };
  const animateScore = () => {

  Animated.sequence([
    Animated.timing(scoreAnim, {
      toValue: 2,
      duration: 200,
      useNativeDriver: true,
    }),
    Animated.timing(scoreAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }),
  ]).start();

};
const shakeScreen = () => {

  Animated.sequence([
    Animated.timing(shakeAnim,{toValue:10,duration:50,useNativeDriver:true}),
    Animated.timing(shakeAnim,{toValue:-10,duration:50,useNativeDriver:true}),
    Animated.timing(shakeAnim,{toValue:10,duration:50,useNativeDriver:true}),
    Animated.timing(shakeAnim,{toValue:0,duration:50,useNativeDriver:true}),
  ]).start();

};
const simulateGame = () => {
  const events = ["single", "double", "out", "strikeout", "homeRun"];
  const event = events[Math.floor(Math.random() * events.length)];

  setPitchX(Math.random() * 120);
  setPitchY(Math.random() * 170);

  if (event === "single") {
    setGameState(prev => ({
      ...prev,
      runners: {
        ...prev.runners,
        first: true,
      },
    }));

  } else if (event === "double") {
    setGameState(prev => ({
      ...prev,
      runners: {
        ...prev.runners,
        second: true,
      },
    }));

  } else if (event === "out" || event === "strikeout") {
     setGameState(prev => {
    const newOuts = prev.outs + 1;

    if (newOuts >= 3) {
      const isTop = prev.inningType === "초";

      return {
        ...prev,
        outs: 0,
        inning: isTop ? prev.inning : prev.inning + 1,
        inningType: isTop ? "말" : "초",
        runners: {
          first: false,
          second: false,
          third: false,
          },
        };
      }

      return {
        ...prev,
        outs: newOuts,
      };
    });

  } else if (event === "homeRun") {
  setGameState(prev => {
    const runs =
      1 +
      (prev.runners.first ? 1 : 0) +
      (prev.runners.second ? 1 : 0) +
      (prev.runners.third ? 1 : 0);

    return {
      ...prev,
      homeScore: prev.homeScore + runs,
      runners: {
        first: false,
        second: false,
        third: false,
      },
    };
  });

    setShowEffect(true);
    setTimeout(() => setShowEffect(false), 1500);

    shakeScreen();
    triggerHomeRunEffect();
    startBallAnimation();
    triggerFireworks();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
};
useEffect(() => {

  const interval = setInterval(() => {
    simulateGame();
  }, 3000);

  return () => clearInterval(interval);

}, []);
const triggerHomeRunEffect = () => {
  scaleAnim.setValue(0);

  Animated.sequence([
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }),
    Animated.delay(800),
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration: 300,
      easing: Easing.in(Easing.exp),
      useNativeDriver: true,
    }),
  ]).start();
};
 return (

<Animated.View
  style={{
       flex: 1,
      transform: [{ translateX: shakeAnim }],
    }}
  >

    {showEffect && (
  <View
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "center",
      alignItems: "center",
      zIndex: 999,
      pointerEvents: "none",
    }}
  >
    <Animated.Text
      style={{
        fontSize: 50,
        transform: [{ scale: scaleAnim }],
        opacity: scaleAnim,
        color: "gold",
        fontWeight: "bold",
        textAlign: "center",
      }}
    >
      🎉 HOMERUN 🎉
    </Animated.Text>
  </View>
)}
   {fireworks.map((fw, i) => (
  <Text
    key={fw.id}
    style={{
      position: "absolute",
      top: fw.top,
      left: fw.left,
      fontSize: 30,
      zIndex: 999,
    }}
  >
    {fw.emoji}
  </Text>
))}
   {showBall && (
  <Animated.Text
    style={{
      position: "absolute",
      transform: [
        { translateX: ballAnim.x },
        { translateY: ballAnim.y },
      ],
      fontSize: 30,
    }}
  >
    ⚾
  </Animated.Text>
)}
<ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View style={{ marginBottom:20 }}>
  <Image
    source={require("../../assets/images/stadium.png")}
    style={{
      width:"100%",
      height:180,
      borderRadius:20
    }}
    resizeMode="cover"
  />
</View>
        <View className="flex-1 gap-6 p-4">
          {/* Game Header */}
          <View className="gap-1">
            <Text className="text-xs text-muted text-center">
              {gameState.homeTeam} vs {gameState.awayTeam}
            </Text>
            <Text className="text-xs text-muted text-center">
              2026년 3월 11일 · 한화생명 볼파크
            </Text>
          </View>

          {/* Score Board - Large Display */}
          <View className="bg-surface rounded-2xl p-6 items-center gap-4">
            <View className="flex-row items-center justify-center gap-8 w-full">
              {/* Home Team Score */}
              <View className="flex-1 items-center gap-2">
                <Text className="text-sm text-muted">{gameState.homeTeam}</Text>
                <Text className="text-6xl font-bold text-foreground">
                  {gameState.homeScore}
                </Text>
              </View>

              {/* VS */}
              <Text className="text-2xl text-muted font-semibold">vs</Text>

              {/* Away Team Score */}
              <View className="flex-1 items-center gap-2">
                <Text className="text-sm text-muted">{gameState.awayTeam}</Text>
                <Text className="text-6xl font-bold text-foreground">
                  {gameState.awayScore}
                </Text>
              </View>
            </View>
          </View>

          {/* Inning Information */}
          <View className="bg-surface rounded-xl p-4 gap-2">
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-xs text-muted mb-1">이닝</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {gameState.inning}회 {gameState.inningType}
                </Text>
              </View>
              <View>
                <Text className="text-xs text-muted mb-1">아웃</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {gameState.outs}아웃
                </Text>
              </View>
            </View>
          </View>

          {/* Runner Status Diagram */}
          <View className="bg-surface rounded-xl p-6 items-center">
            <Text className="text-xs text-muted mb-4">주자 상황</Text>

            {/* Baseball Diamond */}
            <View className="w-full items-center gap-4">
              {/* 2루 */}
              <View className="flex-row justify-center">
                <View
                  className={`w-12 h-12 rounded-full border-2 items-center justify-center ${
                    gameState.runners.second
                      ? "bg-success border-success"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text className="text-xs text-center font-semibold">
                    {gameState.runners.second ? "2루" : ""}
                  </Text>
                </View>
              </View>

              {/* 3루, 1루 */}
              <View className="flex-row justify-between w-full px-4">
                <View
                  className={`w-12 h-12 rounded-full border-2 items-center justify-center ${
                    gameState.runners.first
                      ? "bg-success border-success"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text className="text-xs text-center font-semibold">
                    {gameState.runners.first ? "3루" : ""}
                  </Text>
                </View>

                <View
                  className={`w-12 h-12 rounded-full border-2 items-center justify-center ${
                    gameState.runners.third
                      ? "bg-success border-success"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text className="text-xs text-center font-semibold">
                    {gameState.runners.third ? "1루" : ""}
                  </Text>
                </View>
              </View>

              {/* Home Plate */}
              <View className="w-10 h-10 rounded-full bg-primary border-2 border-primary items-center justify-center">
                <Text className="text-xs font-bold text-background">홈</Text>
              </View>
            </View>
          </View>

          {/* Current Batter Information */}
          <View className="bg-surface rounded-xl p-4 gap-3">
            <Text className="text-xs text-muted">현재 타자</Text>
            <View className="gap-2">
              <View className="flex-row items-baseline gap-2">
                <Text className="text-2xl font-bold text-foreground">
                  {gameState.currentBatter.name}
                </Text>
                <Text className="text-sm text-muted">#{gameState.currentBatter.number}</Text>
              </View>
              <View className="flex-row gap-6">
                <View>
                  <Text className="text-xs text-muted">타율</Text>
                  <Text className="text-lg font-semibold text-foreground">
                    {gameState.currentBatter.average}
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-muted">홈런</Text>
                  <Text className="text-lg font-semibold text-foreground">
                    {gameState.currentBatter.homeRuns}개
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View className="bg-surface rounded-xl p-4 gap-3">
  
  <Text className="text-xs text-muted">Pitch Tracker</Text>

  <View
    style={{
      width: 150,
      height: 200,
      borderWidth: 2,
      borderColor: "#888",
      alignSelf: "center",
      position: "relative",
    }}
  >

    {/* 투구 위치 */}
    <View
      style={{
        position: "absolute",
        left: pitchX,
        top: pitchY,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: "red",
      }}
    />

  </View>

</View>

          {/* Voice Commentary Toggle Button */}
          <Pressable
            onPress={handleVoiceToggle}
            style={({ pressed }) => [
              {
                backgroundColor: voiceEnabled ? colors.primary : colors.surface,
                transform: [{ scale: pressed ? 0.97 : 1 }],
                opacity: pressed ? 0.9 : 1,
              },
            ]}
            className="rounded-2xl p-6 items-center justify-center min-h-[64px]"
          >
            <Text
              className={`text-lg font-bold ${
                voiceEnabled ? "text-background" : "text-foreground"
              }`}
            >
              🔊 {voiceEnabled ? "음성 해설 ON" : "음성 해설 OFF"}
            </Text>
          </Pressable>

          {/* Game Summary Button */}
          <Pressable
            onPress={handleGameSummary}
            style={({ pressed }) => [
              {
                transform: [{ scale: pressed ? 0.97 : 1 }],
                opacity: pressed ? 0.8 : 1,
              },
            ]}
            className="rounded-2xl border-2 border-primary p-4 items-center justify-center min-h-[56px]"
          >
            <Text className="text-base font-semibold text-primary">경기 요약 보기</Text>
          </Pressable>

          {/* Game Summary Display */}
          {showSummary && (
            <View className="bg-surface rounded-xl p-4 gap-3 border border-border">
              <Text className="text-sm font-semibold text-foreground">경기 요약</Text>
              <Text className="text-sm text-muted leading-relaxed">
                현재 {gameState.inning}회 {gameState.inningType}, {gameState.outs}아웃입니다.
                {gameState.homeTeam}이 {gameState.homeScore}대{gameState.awayScore}로{" "}
                {gameState.homeScore > gameState.awayScore ? "앞서" : "뒤져"} 있습니다.{" "}
                {gameState.runners.first || gameState.runners.second || gameState.runners.third
                  ? "주자가 있으며"
                  : "주자가 없으며"}, 현재 타자는 {gameState.currentBatter.name}입니다.
              </Text>
            </View>
          )}
        </View>
     </ScrollView>
</ScreenContainer>
</Animated.View>
);
}
