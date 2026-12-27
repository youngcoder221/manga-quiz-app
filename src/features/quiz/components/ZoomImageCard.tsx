import { Eye, Search } from "lucide-react-native";
import { useEffect, useMemo, useRef } from "react";
import { Animated, Image, Text, View } from "react-native";

type ZoomImageCardProps = {
  questionId: string;
  imageUrl: string;
  timeLeft: number;
  isRevealed: boolean;
};

function getZoomStage(timeLeft: number, isRevealed: boolean) {
  if (isRevealed) {
    return { scale: 1, blur: 0, offsetFactor: 0, label: "Image révélée" };
  }
  if (timeLeft >= 12) {
    return { scale: 5.2, blur: 6, offsetFactor: 1, label: "Zoom x5.2" };
  }
  if (timeLeft >= 8) {
    return { scale: 3.5, blur: 3, offsetFactor: 0.7, label: "Zoom x3.5" };
  }
  if (timeLeft >= 4) {
    return { scale: 2.1, blur: 1, offsetFactor: 0.4, label: "Zoom x2.1" };
  }
  return { scale: 1.4, blur: 0, offsetFactor: 0, label: "Zoom x1.4" };
}

export function ZoomImageCard({
  questionId,
  imageUrl,
  timeLeft,
  isRevealed,
}: ZoomImageCardProps) {
  const stage = getZoomStage(timeLeft, isRevealed);

  // Décalage focal déterministe par question (évite de toujours zoomer au centre)
  const baseOffset = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < questionId.length; i++) {
      hash = questionId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const x = ((Math.abs(hash) % 70) - 35); // entre -35 et +34 px
    const y = ((Math.abs(hash >> 3) % 90) - 45); // entre -45 et +44 px
    return { x, y };
  }, [questionId]);

  const animScale = useRef(new Animated.Value(stage.scale)).current;
  const animX = useRef(new Animated.Value(baseOffset.x)).current;
  const animY = useRef(new Animated.Value(baseOffset.y)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(animScale, {
        toValue: stage.scale,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(animX, {
        toValue: baseOffset.x * stage.offsetFactor,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(animY, {
        toValue: baseOffset.y * stage.offsetFactor,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();
  }, [stage.scale, stage.offsetFactor, baseOffset, animScale, animX, animY]);

  return (
    <View className="items-center">
      {/* Badge niveau de zoom */}
      <View
        className={`mb-3 flex-row items-center gap-1.5 rounded-full px-3 py-1 ${
          isRevealed ? "bg-emerald-500/15" : "bg-emerald-500/10"
        }`}
      >
        {isRevealed ? (
          <Eye size={14} color="#34d399" />
        ) : (
          <Search size={14} color="#34d399" />
        )}
        <Text className="text-xs font-bold uppercase tracking-wider text-emerald-400">
          {stage.label}
        </Text>
      </View>

      {/* Cadre de recadrage strict */}
      <View className="h-48 w-36 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950">
        <Animated.View
          className="h-full w-full"
          style={{ transform: [{ scale: animScale }] }}
        >
          <Animated.View
            className="h-full w-full"
            style={{
              transform: [{ translateX: animX }, { translateY: animY }],
            }}
          >
            <Image
              source={{ uri: imageUrl }}
              className="h-full w-full"
              resizeMode="cover"
              blurRadius={stage.blur}
            />
          </Animated.View>
        </Animated.View>
      </View>
    </View>
  );
}