import { ScrollView, Text, View, Pressable } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Image } from "react-native";

/**
 * Player Info Screen
 *
 * Displays:
 * - Current batter/pitcher selector
 * - Player details (name, number, position)
 * - Season statistics
 * - Recent game records
 */
export default function PlayerScreen() {
  const colors = useColors();
  const [selectedTab, setSelectedTab] = useState<"batter" | "pitcher">("batter");

  // Mock player data
  const playerData = {
    batter: {
      name: "박수진",
      image: require("../../assets/images/batter.png"),
      number: 27,
      position: "3루수",
      team: "한화 이글스",
      seasonStats: {
        average: ".285",
        homeRuns: 12,
        rbis: 45,
        hits: 78,
        atBats: 273,
        strikeouts: 35,
      },
      recentGames: [
        { date: "3월 10일", result: "1-3", note: "삼진" },
        { date: "3월 9일", result: "2-4", note: "안타 2개" },
        { date: "3월 8일", result: "0-2", note: "삼진" },
        { date: "3월 7일", result: "3-4", note: "홈런 1개" },
        { date: "3월 6일", result: "1-3", note: "안타" },
      ],
    },
    pitcher: {
      name: "이수연",
       image: require("../../assets/images/pitcher.png"),
      number: 22,
      position: "우완 투수",
      team: "삼성 라이온즈",
      seasonStats: {
        wins: 2,
        losses: 1,
        era: "2.45",
        strikeouts: 28,
        innings: "18.1",
        pitches: 234,
      },
      recentGames: [
        { date: "3월 10일", result: "W", note: "7이닝 2실점" },
        { date: "3월 5일", result: "W", note: "6이닝 3실점" },
        { date: "2월 28일", result: "L", note: "5이닝 4실점" },
      ],
    },
  };

  const currentPlayer =
    selectedTab === "batter" ? playerData.batter : playerData.pitcher;

  const handleTabChange = (tab: "batter" | "pitcher") => {
    setSelectedTab(tab);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="gap-4 p-4">
          {/* Tab Selector */}
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => handleTabChange("batter")}
              style={({ pressed }) => [
                {
                  backgroundColor:
                    selectedTab === "batter" ? colors.primary : colors.surface,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
              className="flex-1 rounded-xl p-3 items-center justify-center min-h-[48px]"
            >
              <Text
                className={`font-semibold ${
                  selectedTab === "batter"
                    ? "text-background"
                    : "text-foreground"
                }`}
              >
                타자
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleTabChange("pitcher")}
              style={({ pressed }) => [
                {
                  backgroundColor:
                    selectedTab === "pitcher" ? colors.primary : colors.surface,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
              className="flex-1 rounded-xl p-3 items-center justify-center min-h-[48px]"
            >
              <Text
                className={`font-semibold ${
                  selectedTab === "pitcher"
                    ? "text-background"
                    : "text-foreground"
                }`}
              >
                투수
              </Text>
            </Pressable>
          </View>

          {/* Player Basic Info */}
          <View className="bg-surface rounded-2xl p-6 gap-4">
            <View className="gap-2">
              <Text className="text-3xl font-bold text-foreground">
                {currentPlayer.name}
              </Text>
              <View className="flex-row items-center gap-4">
                <View>
                  <Text className="text-xs text-muted">번호</Text>
                  <Text className="text-lg font-semibold text-foreground">
                    #{currentPlayer.number}
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-muted">포지션</Text>
                  <Text className="text-lg font-semibold text-foreground">
                    {currentPlayer.position}
                  </Text>
                </View>
              </View>
            </View>

            {/* Player Avatar Placeholder */}
            <View className="w-full h-40 bg-background rounded-xl border border-border overflow-hidden">
              <Image
                source={currentPlayer.image}
                style={{ width: "100%", height: "100%" }}
                resizeMode="cover"
              />
            </View>

            {/* Team Info */}
            <View className="pt-2 border-t border-border">
              <Text className="text-xs text-muted mb-1">소속팀</Text>
              <Text className="text-sm font-semibold text-foreground">
                {currentPlayer.team}
              </Text>
            </View>
          </View>

          {/* Season Statistics */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground px-2">
              시즌 기록
            </Text>

            {selectedTab === "batter" ? (
              <View className="bg-surface rounded-xl p-4 gap-3">
                <View className="flex-row justify-between">
                  <View>
                    <Text className="text-xs text-muted">타율</Text>
                    <Text className="text-lg font-bold text-primary">
                      {playerData.batter.seasonStats.average}
                    </Text>
                  </View>
                  <View>
                    <Text className="text-xs text-muted">홈런</Text>
                    <Text className="text-lg font-bold text-primary">
                      {playerData.batter.seasonStats.homeRuns}개
                    </Text>
                  </View>
                  <View>
                    <Text className="text-xs text-muted">타점</Text>
                    <Text className="text-lg font-bold text-primary">
                      {playerData.batter.seasonStats.rbis}점
                    </Text>
                  </View>
                </View>

                <View className="border-t border-border pt-3 flex-row justify-between">
                  <View>
                    <Text className="text-xs text-muted">안타</Text>
                    <Text className="text-base font-semibold text-foreground">
                      {playerData.batter.seasonStats.hits}개
                    </Text>
                  </View>
                  <View>
                    <Text className="text-xs text-muted">타수</Text>
                    <Text className="text-base font-semibold text-foreground">
                      {playerData.batter.seasonStats.atBats}회
                    </Text>
                  </View>
                  <View>
                    <Text className="text-xs text-muted">삼진</Text>
                    <Text className="text-base font-semibold text-foreground">
                      {playerData.batter.seasonStats.strikeouts}회
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View className="bg-surface rounded-xl p-4 gap-3">
                <View className="flex-row justify-between">
                  <View>
                    <Text className="text-xs text-muted">승리</Text>
                    <Text className="text-lg font-bold text-success">
                      {playerData.pitcher.seasonStats.wins}승
                    </Text>
                  </View>
                  <View>
                    <Text className="text-xs text-muted">패배</Text>
                    <Text className="text-lg font-bold text-error">
                      {playerData.pitcher.seasonStats.losses}패
                    </Text>
                  </View>
                  <View>
                    <Text className="text-xs text-muted">평균자책점</Text>
                    <Text className="text-lg font-bold text-primary">
                      {playerData.pitcher.seasonStats.era}
                    </Text>
                  </View>
                </View>

                <View className="border-t border-border pt-3 flex-row justify-between">
                  <View>
                    <Text className="text-xs text-muted">탈삼진</Text>
                    <Text className="text-base font-semibold text-foreground">
                      {playerData.pitcher.seasonStats.strikeouts}개
                    </Text>
                  </View>
                  <View>
                    <Text className="text-xs text-muted">이닝</Text>
                    <Text className="text-base font-semibold text-foreground">
                      {playerData.pitcher.seasonStats.innings}
                    </Text>
                  </View>
                  <View>
                    <Text className="text-xs text-muted">투구수</Text>
                    <Text className="text-base font-semibold text-foreground">
                      {playerData.pitcher.seasonStats.pitches}개
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* Recent Games */}
          <View className="gap-4">
            <Text className="text-sm font-semibold text-foreground px-2">
              최근 경기
            </Text>

            {currentPlayer.recentGames.map((game, index) => (
              <View
                key={index}
                className="bg-surface rounded-2xl p-4 flex-row items-center justify-between border border-border"
              >
                <View className="gap-1">
                  <Text className="text-sm font-bold text-foreground">
                    {game.date}
                  </Text>
                  <Text className="text-xs text-muted">{game.note}</Text>
                </View>
                <View className="bg-primary px-4 py-2 rounded-xl">
                  <Text className="text-base font-bold text-background">
                    {game.result}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Accessibility Info */}
          <View className="bg-surface rounded-xl p-4 border border-border gap-2 mb-4">
            <Text className="text-xs font-semibold text-foreground">
              🔊 음성 읽기
            </Text>
            <Text className="text-xs text-muted leading-relaxed">
              설정에서 음성 읽기를 활성화하면 선수 정보가 자동으로 읽혀집니다.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
