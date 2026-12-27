import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ExploreScreen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-950 px-5 pt-4">
      <View className="w-full max-w-3xl self-center">
        <Text className="text-2xl font-extrabold text-white">Culture &amp; Wiki</Text>
        <Text className="mt-2 text-sm text-slate-400">
          Bientôt : explore les fiches mangas, studios et personnages via AniList.
        </Text>
      </View>
    </SafeAreaView>
  );
}