import { Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-slate-950 px-6">
      <View className="w-full max-w-md items-center rounded-3xl border border-slate-800 bg-slate-900 p-8">
        <Text className="text-xs font-bold uppercase tracking-widest text-rose-500">
          Culture &amp; Quiz
        </Text>
        <Text className="mt-2 text-center text-3xl font-extrabold text-white">
          Manga Quiz App
        </Text>
        <Text className="mt-3 text-center text-sm text-slate-400">
          NativeWind est configuré sur Mobile et Web !
        </Text>
      </View>
    </View>
  );
}