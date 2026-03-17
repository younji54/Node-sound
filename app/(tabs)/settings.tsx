import { ScrollView, Text, View, Pressable, Switch } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import Slider from "@react-native-community/slider";

/**
 * Settings Screen
 *
 * Manages:
 * - Commentary style selection (4 modes)
 * - Vibration alert settings
 * - Accessibility settings (large text, voice reading)
 * - Other settings (dark theme, language, app info)
 */
export default function SettingsScreen() {
  const colors = useColors();

  // State management
  const [commentaryStyle, setCommentaryStyle] = useState("general");
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [vibrationStrength, setVibrationStrength] = useState(0.5);
  const [largeTextMode, setLargeTextMode] = useState(false);
  const [voiceReadingEnabled, setVoiceReadingEnabled] = useState(false);
  const [darkThemeEnabled, setDarkThemeEnabled] = useState(true);
  const [fontSizeLevel, setFontSizeLevel] = useState(0.75);

  const commentaryStyles = [
    {
      id: "general",
      label: "일반 중계 모드",
      description: "표준적인 경기 설명",
    },
    {
      id: "data",
      label: "데이터 분석 모드",
      description: "통계와 분석 중심",
    },
    {
      id: "fun",
      label: "재미있는 해설 모드",
      description: "유머와 재미 중심",
    },
    {
      id: "accessibility",
      label: "시각장애인 접근성 모드",
      description: "상황을 매우 자세하게 설명",
    },
  ];

  const handleCommentaryStyleChange = (styleId: string) => {
    setCommentaryStyle(styleId);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleToggle = (callback: (value: boolean) => void, currentValue: boolean) => {
    callback(!currentValue);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="gap-6 p-4">
          {/* Commentary Style Section */}
          <View className="gap-3">
            <Text className="text-base font-bold text-foreground px-2">
              해설 스타일 선택
            </Text>
            <Text className="text-xs text-muted px-2">
              AI 음성 해설의 스타일을 선택하세요
            </Text>

            {commentaryStyles.map((style) => (
              <Pressable
                key={style.id}
                onPress={() => handleCommentaryStyleChange(style.id)}
                style={({ pressed }) => [
                  {
                    borderColor:
                      commentaryStyle === style.id ? colors.primary : colors.border,
                    backgroundColor:
                      commentaryStyle === style.id ? colors.surface : colors.background,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
                className="rounded-xl border-2 p-4 gap-2"
              >
                <View className="flex-row items-center gap-3">
                  <View
                    className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
                      commentaryStyle === style.id
                        ? "border-primary bg-primary"
                        : "border-border"
                    }`}
                  >
                    {commentaryStyle === style.id && (
                      <Text className="text-xs font-bold text-background">✓</Text>
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-foreground">
                      {style.label}
                    </Text>
                    <Text className="text-xs text-muted mt-1">
                      {style.description}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>

          {/* Vibration Settings Section */}
          <View className="gap-3">
            <Text className="text-base font-bold text-foreground px-2">
              진동 알림 설정
            </Text>

            <View className="bg-surface rounded-xl p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">
                  진동 알림 활성화
                </Text>
                <Text className="text-xs text-muted mt-1">
                  중요한 경기 상황에서 진동으로 알림
                </Text>
              </View>
              <Switch
                value={vibrationEnabled}
                onValueChange={() =>
                  handleToggle(setVibrationEnabled, vibrationEnabled)
                }
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={vibrationEnabled ? colors.foreground : colors.muted}
              />
            </View>

            {vibrationEnabled && (
              <View className="bg-surface rounded-xl p-4 gap-3">
                <View className="flex-row justify-between items-center">
                  <Text className="text-sm text-foreground">진동 강도</Text>
                  <Text className="text-sm font-semibold text-primary">
  {vibrationStrength < 0.33
    ? "약함"
    : vibrationStrength < 0.66
    ? "중간"
    : "강함"}
</Text>
                </View>
                <Slider
  minimumValue={0}
  maximumValue={1}
  step={0.01}
  value={vibrationStrength}
  onValueChange={setVibrationStrength}
  minimumTrackTintColor="#ff7a00"
maximumTrackTintColor="#ddd"
thumbTintColor="#ff7a00"
/>
              </View>
            )}
          </View>

          {/* Accessibility Settings Section */}
          <View className="gap-3">
            <Text className="text-base font-bold text-foreground px-2">
              접근성 설정
            </Text>

            <View className="bg-surface rounded-xl p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">
                  큰 글씨 모드
                </Text>
                <Text className="text-xs text-muted mt-1">
                  모든 텍스트를 더 크게 표시
                </Text>
              </View>
              <Switch
                value={largeTextMode}
                onValueChange={() =>
                  handleToggle(setLargeTextMode, largeTextMode)
                }
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={largeTextMode ? colors.foreground : colors.muted}
              />
            </View>

            <View className="bg-surface rounded-xl p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">
                  음성 읽기
                </Text>
                <Text className="text-xs text-muted mt-1">
                  모든 텍스트를 음성으로 읽어줌
                </Text>
              </View>
              <Switch
                value={voiceReadingEnabled}
                onValueChange={() =>
                  handleToggle(setVoiceReadingEnabled, voiceReadingEnabled)
                }
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={voiceReadingEnabled ? colors.foreground : colors.muted}
              />
            </View>

            {largeTextMode && (
              <View className="bg-surface rounded-xl p-4 gap-3">
                <View className="flex-row justify-between items-center">
                  <Text className="text-sm text-foreground">글씨 크기</Text>
                  <Text className="text-sm font-semibold text-primary">
  {fontSizeLevel < 0.8
    ? "작게"
    : fontSizeLevel < 1.1
    ? "보통"
    : "크게"}
</Text>
                </View>
                <Slider
 minimumValue={0.5}
 maximumValue={1.5}
 value={fontSizeLevel}
 onValueChange={(value) => setFontSizeLevel(value)}
 minimumTrackTintColor={colors.primary}
 maximumTrackTintColor={colors.border}
 thumbTintColor={colors.primary}
/>
              </View>
            )}
          </View>

          {/* Other Settings Section */}
          <View className="gap-3">
            <Text className="text-base font-bold text-foreground px-2">
              기타 설정
            </Text>

            <View className="bg-surface rounded-xl p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">
                  다크 테마
                </Text>
                <Text className="text-xs text-muted mt-1">
                  어두운 배경 사용
                </Text>
              </View>
              <Switch
                value={darkThemeEnabled}
                onValueChange={() =>
                  handleToggle(setDarkThemeEnabled, darkThemeEnabled)
                }
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={darkThemeEnabled ? colors.foreground : colors.muted}
              />
            </View>

            <Pressable
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
              className="bg-surface rounded-xl p-4 flex-row items-center justify-between"
            >
              <Text className="text-sm font-semibold text-foreground">
                언어 선택
              </Text>
              <Text className="text-sm text-muted">한국어</Text>
            </Pressable>
          </View>

          {/* App Info Section */}
          <View className="gap-3 pb-4">
            <Text className="text-base font-bold text-foreground px-2">
              앱 정보
            </Text>

            <View className="bg-surface rounded-xl p-4 gap-3">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">앱 이름</Text>
                <Text className="text-sm font-semibold text-foreground">
                  AI Baseball Companion
                </Text>
              </View>
              <View className="border-t border-border pt-3 flex-row justify-between">
                <Text className="text-sm text-muted">버전</Text>
                <Text className="text-sm font-semibold text-foreground">
                  1.0.0
                </Text>
              </View>
              <View className="border-t border-border pt-3 flex-row justify-between">
                <Text className="text-sm text-muted">개발사</Text>
                <Text className="text-sm font-semibold text-foreground">
                  Node Sound
                </Text>
                 </View>
              <View className="border-t border-border pt-3 flex-row justify-between">
                <Text className="text-sm text-muted">Assist</Text>
                <Text className="text-sm font-semibold text-foreground">
                  Manus AI
                </Text>
              </View>
            </View>

            {/* Privacy & Terms */}
            <View className="gap-2">
              <Pressable
                style={({ pressed }) => [
                  {
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
                className="bg-surface rounded-xl p-4"
              >
                <Text className="text-sm font-semibold text-primary text-center">
                  개인정보 처리방침
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  {
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
                className="bg-surface rounded-xl p-4"
              >
                <Text className="text-sm font-semibold text-primary text-center">
                  이용약관
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
