import { Clock } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";
import { QUESTION_DURATION_SECONDS } from "../hooks/useQuizSession";

type TimerBarProps = {
  timeLeft: number;
};

export function TimerBar({ timeLeft }: TimerBarProps) {
  const progress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: timeLeft / QUESTION_DURATION_SECONDS,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [timeLeft, progress]);

  const barColorClass =
    timeLeft <= 4
      ? "bg-rose-500"
      : timeLeft <= 8
        ? "bg-amber-500"
        : "bg-indigo-500";

  const widthInterpolated = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View className="w-full">
      <View className="mb-1.5 flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <Clock size={14} color={timeLeft <= 4 ? "#f43f5e" : "#94a3b8"} />
          <Text
            className={`text-xs font-bold ${
              timeLeft <= 4 ? "text-rose-400" : "text-slate-400"
            }`}
          >
            Temps restant
          </Text>
        </View>
        <Text
          className={`text-xs font-extrabold ${
            timeLeft <= 4 ? "text-rose-400" : "text-white"
          }`}
        >
          {timeLeft}s
        </Text>
      </View>

      <View className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
        <Animated.View
          className={`h-full rounded-full ${barColorClass}`}
          style={{ width: widthInterpolated }}
        />
      </View>
    </View>
  );
}