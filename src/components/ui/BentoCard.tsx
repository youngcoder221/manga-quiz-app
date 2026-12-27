import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

type BentoCardProps = {
  children: ReactNode;
  className?: string;
  onPress?: () => void;
};

export function BentoCard({ children, className = "", onPress }: BentoCardProps) {
  const baseStyle = `rounded-3xl border border-slate-800 bg-slate-900/90 p-5 ${className}`;

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        className={`${baseStyle} active:scale-[0.98] active:opacity-90`}
      >
        {children}
      </Pressable>
    );
  }

  return <View className={baseStyle}>{children}</View>;
}