import { ScrollView, Text, View, Pressable, Switch } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";

/**
 * Live Commentary Screen
 *
 * Displays:
 * - Real-time AI voice commentary text stream
 * - Translation subtitle toggle
 * - Vibration alert settings
 * - Game info header
 */
export default function CommentaryScreen() {
  const colors = useColors();
  const [translationEnabled, setTranslationEnabled] = useState(false);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [vibrationStrength, setVibrationStrength] = useState(0.5);

  // Mock commentary data
  const commentaryItems = [
    {
      id: 1,
      text: "투수가 공을 던졌습니다.",
      timestamp: "14:32:45",
      type: "pitch",
    },
    {
      id: 2,
      text: "타자가 좌측으로 타구를 보냈습니다.",
      timestamp: "14:32:47",
      type: "hit",
    },
    {
      id: 3,
      text: "외야수가 공을 잡아 아웃되었습니다.",
      timestamp: "14:32:50",
      type: "out",
    },
    {
      id: 4,
      text: "다음 타자가 타석에 들어섭니다.",
      timestamp: "14:32:55",
      type: "batter",
    },
  ];

  const vibrationPatterns = [
    { id: "home_run", label: "홈런 (긴 진동)", pattern: "long" },
    { id: "hit", label: "안타 (짧은 진동)", pattern: "short" },
    { id: "strikeout", label: "삼진 (두 번 진동)", pattern: "double" },
    { id: "score", label: "득점 (긴 진동 2회)", pattern: "score" },
  ];

  const handleTranslationToggle = () => {
    setTranslationEnabled(!translationEnabled);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleVibrationToggle = () => {
    setVibrationEnabled(!vibrationEnabled);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleVibrationTest = async (pattern: string) => {
    if (!vibrationEnabled) return;

    switch (pattern) {
      case "long":
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case "short":
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case "double":
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setTimeout(
          () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
          200
        );
        break;
      case "score":
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        setTimeout(
          () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
          300
        );
        break;
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="gap-4 p-4">
          {/* Game Info Header */}
          <View className="bg-surface rounded-xl p-3 gap-1">
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-xs text-muted">한화 이글스 vs 삼성 라이온즈</Text>
                <Text className="text-sm font-semibold text-foreground">3 - 2</Text>
              </View>
              <View className="items-end">
                <Text className="text-xs text-muted">6회 초, 2아웃</Text>
                <Text className="text-sm font-semibold text-foreground">1루, 2루 주자</Text>
              </View>
            </View>
          </View>

          {/* Translation Toggle */}
          <View className="flex-row items-center justify-between bg-surface rounded-xl p-4">
            <Text className="text-sm font-semibold text-foreground">번역 자막</Text>
            <Switch
              value={translationEnabled}
              onValueChange={handleTranslationToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={translationEnabled ? colors.foreground : colors.muted}
            />
          </View>

          {/* Live Commentary Stream */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground px-2">
              실시간 중계 (최신순)
            </Text>

            {commentaryItems.map((item) => (
              <View key={item.id} className="bg-surface rounded-xl p-4 gap-2">
                <View className="flex-row justify-between items-start">
                  <Text className="text-sm font-medium text-foreground flex-1">
                    {item.text}
                  </Text>
                  <Text className="text-xs text-muted ml-2">{item.timestamp}</Text>
                </View>

                {translationEnabled && (
                  <View className="bg-background rounded-lg p-2 border border-border">
                    <Text className="text-xs text-muted">
                      {item.text === "투수가 공을 던졌습니다."
                        ? "The pitcher throws the ball."
                        : item.text === "타자가 좌측으로 타구를 보냈습니다."
                          ? "The batter hits the ball to the left."
                          : item.text === "외야수가 공을 잡아 아웃되었습니다."
                            ? "The outfielder catches the ball for an out."
                            : "The next batter steps up to the plate."}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Vibration Settings */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between px-2">
              <Text className="text-sm font-semibold text-foreground">진동 알림</Text>
              <Switch
                value={vibrationEnabled}
                onValueChange={handleVibrationToggle}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={vibrationEnabled ? colors.foreground : colors.muted}
              />
            </View>

            {vibrationEnabled && (
              <View className="gap-2">
                {vibrationPatterns.map((pattern) => (
                  <Pressable
                    key={pattern.id}
                    onPress={() => handleVibrationTest(pattern.pattern)}
                    style={({ pressed }) => [
                      {
                        transform: [{ scale: pressed ? 0.97 : 1 }],
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                    className="bg-surface rounded-xl p-4 flex-row items-center justify-between"
                  >
                    <Text className="text-sm text-foreground">{pattern.label}</Text>
                    <Text className="text-xs text-muted">테스트</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* Vibration Strength Slider Info */}
          {vibrationEnabled && (
            <View className="bg-surface rounded-xl p-4 gap-2">
              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-foreground">진동 강도</Text>
                <Text className="text-sm font-semibold text-primary">
                  {Math.round(vibrationStrength * 100)}%
                </Text>
              </View>
              <View className="h-2 bg-border rounded-full overflow-hidden">
                <View
                  className="h-full bg-primary"
                  style={{ width: `${vibrationStrength * 100}%` }}
                />
              </View>
            </View>
          )}

          {/* Accessibility Info */}
          <View className="bg-surface rounded-xl p-4 border border-border gap-2">
            <Text className="text-xs font-semibold text-foreground">💡 접근성 팁</Text>
            <Text className="text-xs text-muted leading-relaxed">
              시각장애인 모드에서는 모든 경기 상황이 자동으로 음성으로 설명됩니다. 설정에서
              해설 스타일을 변경할 수 있습니다.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
