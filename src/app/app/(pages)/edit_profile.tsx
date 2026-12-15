import { uploadImage } from "@/api/r2";
import { emailExists, updateUser, usernameExists } from "@/api/users";
import DimmerLoading from "@/components/DimmerLoading";
import LoadingScreen from "@/components/LoadingScreen";
import Button from "@/components/ui/Button";
import FloatingActionButton from "@/components/ui/FloatingActionButton";
import Input from "@/components/ui/Input";
import ThemedKeyboardAwareScrollView from "@/components/ui/Theme/ThemedKeyboardAwareScrollView";
import ThemedText from "@/components/ui/Theme/ThemedText";
import Colors from "@/constants/Colors";
import { useAppbar } from "@/contexts/AppbarContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { toImageUrl } from "@/helpers/toImageUrl";
import { UpdateUserRequest } from "@/types/requests/UpdateUserRequest";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { usePathname } from "expo-router";
import { dismissTo } from "expo-router/build/global-state/router.js";
import { Check, Pencil, Plus, Trash } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

const EditProfile = () => {
  const pathname = usePathname();
  const setAppbar = useAppbar();
  const callToast = useToast();
  const { user, refetchSelf } = useAuth();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [pic, setPic] = useState<string | null>("");
  const source = user?.picture
    ? toImageUrl(user.picture)
    : require("@/assets/images/user_pic.png");

  useEffect(() => {
    if (!user) return;

    setPic(user.picture);
    setName(user.name);
    setUsername(user.username);
    setEmail(user.email);
    setBio(user.bio);
  }, [user]);

  if (!user) return <LoadingScreen />;

  setAppbar(pathname, {
    title: "Editar Perfil",
    dismissTo: "/app/profile",
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (result.canceled) return;

    setPic(result.assets[0].uri);
  };

  const validateData = async (): Promise<UpdateUserRequest | null> => {
    const trimmed = {
      name: name.trim(),
      username: username.trim(),
      email: email.trim(),
      bio: bio.trim(),
    };

    if (!(trimmed.email && trimmed.name && trimmed.username)) {
      callToast({
        variant: "danger",
        title: "Erro ao criar conta",
        message: "Preencha todos os campos",
      });
      return null;
    }

    if (!/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(trimmed.email)) {
      callToast({
        variant: "danger",
        title: "Erro ao criar conta",
        message: "Email inválido",
      });
      return null;
    }

    setLoading(true);
    if (email != user.email) {
      const emailInUse = await emailExists(trimmed.email);
      if (emailInUse) {
        callToast({
          variant: "danger",
          title: "Erro ao criar conta",
          message: "Email já cadastrado",
        });
        return null;
      }
    }

    if (username != user.username) {
      const usernameInUse = await usernameExists(trimmed.username);
      if (usernameInUse) {
        callToast({
          variant: "danger",
          title: "Erro ao criar conta",
          message: "Username já cadastrado",
        });
        return null;
      }
    }

    return {
      name: trimmed.name,
      username: trimmed.username,
      email: trimmed.email,
      bio: trimmed.bio,
    };
  };

  const handleSubmit = async () => {
    try {
      const validated = await validateData();
      if (!validated) return;

      const picUri = !pic
        ? null
        : pic != user.picture
          ? await uploadImage(pic)
          : pic;
      await updateUser({ ...validated, picture: picUri });

      await refetchSelf();

      dismissTo("/app/profile");
    } catch (e) {
      console.log(e);
      callToast({
        variant: "danger",
        title: "Algo deu errado",
        message: "Erro ao editar usuário. Tente novamente mais tarde.",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSource = () => {
    return !pic
      ? require("@/assets/images/user_pic.png")
      : pic != user.picture
        ? pic
        : toImageUrl(pic);
  };

  return (
    <>
      {loading && <DimmerLoading />}
      <ThemedKeyboardAwareScrollView contentContainerStyle={styles.container}>
        <View style={styles.picSection}>
          <Image source={getSource()} style={styles.picPreview} />
          {pic ? (
            <>
              <View>
                <Button style={styles.picButtons} onPress={pickImage}>
                  <Pencil size={20} color={Colors.foreground} />
                  <ThemedText>Editar foto</ThemedText>
                </Button>
              </View>

              <View>
                <Button
                  style={styles.picButtons}
                  variant="danger"
                  onPress={() => setPic(null)}
                >
                  <Trash size={20} color={Colors.foreground} />
                  <ThemedText>Remover foto</ThemedText>
                </Button>
              </View>
            </>
          ) : (
            <View>
              <Button style={styles.picButtons} onPress={pickImage}>
                <Plus size={20} color={Colors.foreground} />
                <ThemedText>Adicionar foto</ThemedText>
              </Button>
            </View>
          )}
        </View>
        <View style={styles.formContainer}>
          <View>
            <ThemedText fontSize={14} variant="secondary">
              Bio
            </ThemedText>
            <Input
              value={bio}
              onChangeText={setBio}
              placeholder="Um pouco sobre você..."
            />
          </View>
          <View>
            <ThemedText fontSize={14} variant="secondary">
              Name
            </ThemedText>
            <Input
              value={name}
              onChangeText={setName}
              placeholder="Seu Nome..."
            />
          </View>
          <View>
            <ThemedText fontSize={14} variant="secondary">
              Username
            </ThemedText>
            <Input
              value={username}
              onChangeText={setUsername}
              placeholder="Seu username..."
            />
          </View>
          <View>
            <ThemedText fontSize={14} variant="secondary">
              Email
            </ThemedText>
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="Seu Email..."
            />
          </View>
        </View>
      </ThemedKeyboardAwareScrollView>
      <FloatingActionButton icon={Check} onPress={handleSubmit} />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    alignItems: "center",
  },
  picSection: {
    alignItems: "center",
    gap: 16,
    width: "100%",
  },
  picPreview: {
    width: "50%",
    aspectRatio: 1,
    borderRadius: 1000,
  },
  picButtons: {
    gap: 4,
    paddingVertical: 8,
  },
  formContainer: {
    paddingVertical: 32,
    width: "100%",
    gap: 28,
  },
});

export default EditProfile;
