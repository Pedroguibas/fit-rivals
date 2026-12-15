import Colors from "@/constants/Colors";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { toImageUrl } from "@/helpers/toImageUrl";
import { User } from "@/types/User";
import { Image } from "expo-image";
import { router } from "expo-router";
import { EllipsisVertical, LogOut, Pencil } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import DimmerLoading from "./DimmerLoading";
import Button from "./ui/Button";
import ThemedModal from "./ui/Theme/ThemedModal";
import ThemedText from "./ui/Theme/ThemedText";

export type ProfilePageProps = {
  user?: User;
};

const ProfilePage = ({ user }: ProfilePageProps) => {
  const callToast = useToast();
  const { user: self, logout } = useAuth();
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!self) return;

  const isSelf = !user || user.id == self?.id;
  const u = user ? user : self;
  const source = u.picture
    ? toImageUrl(u.picture)
    : require("@/assets/images/user_pic.png");

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
    } catch (e) {
      console.log(e);
      callToast({
        variant: "danger",
        title: "Algo deu errado",
        message: "Erro ao sair. Tente novamente mais tarde.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <DimmerLoading />}
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerContainer}>
          <View style={styles.header}>
            <Image source={source} style={styles.profilePic} />
            <View style={styles.nameContainer}>
              <ThemedText fontSize={18}>{u.name}</ThemedText>
              {isSelf && (
                <ThemedText variant="secondary" fontSize={14}>
                  {u.username}
                </ThemedText>
              )}
            </View>
          </View>
          {isSelf && (
            <TouchableOpacity onPress={() => setModalVisible(true)}>
              <EllipsisVertical color={Colors.foreground} />
            </TouchableOpacity>
          )}
        </View>
        {u.bio != "" && <ThemedText>{u.bio}</ThemedText>}
        <View style={styles.pointsDisplayContainer}>
          <View style={styles.pointDisplay}>
            <ThemedText style={styles.pointDisplayText}>
              {u.rankRating} FP
            </ThemedText>
          </View>
          <View style={styles.pointDisplay}>
            <ThemedText style={styles.pointDisplayText}>
              {u.streak} 🔥
            </ThemedText>
          </View>
        </View>
        {isSelf && (
          <ThemedModal
            visible={modalVisible}
            dismiss={() => setModalVisible(false)}
          >
            <Button
              style={styles.modalButtons}
              onPress={() => router.push("/app/edit_profile")}
            >
              <Pencil size={20} color={Colors.foreground} />
              <ThemedText>Editar perfil</ThemedText>
            </Button>
            <Button
              variant="danger"
              onPress={handleLogout}
              style={styles.modalButtons}
            >
              <LogOut size={20} color={Colors.foreground} />
              <ThemedText>Sair</ThemedText>
            </Button>
          </ThemedModal>
        )}
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  headerContainer: {
    paddingTop: 32,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  nameContainer: {
    gap: 2,
  },
  profilePic: {
    width: 80,
    height: 80,
    borderRadius: 1000,
  },
  pointsDisplayContainer: {
    width: "100%",
    flexDirection: "row",
    gap: 8,
  },
  pointDisplay: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  pointDisplayText: {
    fontSize: 20,
    fontWeight: 600,
  },
  modalButtons: {
    width: "100%",
    paddingVertical: 8,
    gap: 4,
  },
});

export default ProfilePage;
