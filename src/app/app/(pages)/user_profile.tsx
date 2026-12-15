import ProfilePage from "@/components/ProfilePage";
import { useAppbar } from "@/contexts/AppbarContext";
import { User } from "@/types/User";
import { useLocalSearchParams, usePathname } from "expo-router";
import { View } from "react-native";

const Profile = () => {
  const setAppbar = useAppbar();
  const pathname = usePathname();
  const { user: userString, dismissTo } = useLocalSearchParams();
  const user: User = JSON.parse(userString as string);

  setAppbar(pathname, {
    title: user.username,
    dismissTo: dismissTo == "social" ? "/app/social" : "/app",
  });

  return (
    <View style={{ paddingHorizontal: 16 }}>
      <ProfilePage user={user} />
    </View>
  );
};

export default Profile;
