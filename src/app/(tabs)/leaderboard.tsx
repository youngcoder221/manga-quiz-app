import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LeaderboardScreen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-950 px-5 pt-4">
      <View className="w-full max-w-3xl self-center">
        <Text className="text-2xl font-extrabold text-white">Classement</Text>
        <Text className="mt-2 text-sm text-slate-400">
          Bientôt : classement mondial et historique de tes duels ELO.
        </Text>
      </View>
    </SafeAreaView>
  );
}