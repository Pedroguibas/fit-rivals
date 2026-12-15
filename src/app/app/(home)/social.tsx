import FriendListItem from "@/components/FriendListItem";
import FriendRequestListItem from "@/components/FriendRequestListItem";
import GroupInviteCard from "@/components/GroupInviteCard";
import LoadingScreen from "@/components/LoadingScreen";
import Chip from "@/components/ui/Chip";
import ThemedText from "@/components/ui/Theme/ThemedText";
import useFriendRequests from "@/hooks/useFriendRequests";
import useFriends from "@/hooks/useFriends";
import useGroupInvites from "@/hooks/useGroupInvites";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

const PendingTab = () => {
  const { data: requests, isLoading: areRequestsLoading } = useFriendRequests();
  const { data: invites, isLoading: areInvitesLoading } = useGroupInvites();

  if (areInvitesLoading || areRequestsLoading) return <LoadingScreen />;

  if (
    (!requests || requests.length == 0) &&
    (!invites || invites.length == 0)
  ) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ThemedText>Nada por aqui...</ThemedText>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 200 }}>
      {invites && invites.map((i) => <GroupInviteCard key={i.id} invite={i} />)}
      {requests &&
        requests.map((r) => <FriendRequestListItem key={r.id} request={r} />)}
    </ScrollView>
  );
};

const FriendTab = () => {
  const { data, isLoading } = useFriends();

  if (isLoading) return <LoadingScreen />;

  if (!data || data.length == 0)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ThemedText>Lista de amigos vazia :(</ThemedText>
      </View>
    );

  return (
    <ScrollView>
      {data.map((d) => (
        <FriendListItem
          onPress={() =>
            router.push({
              pathname: "/app/user_profile",
              params: { user: JSON.stringify(d.friend), dismissTo: "social" },
            })
          }
          friend={d}
          key={d.id}
        />
      ))}
    </ScrollView>
  );
};

const renderTab = (tab: "friends" | "pending") => {
  if (tab == "friends") return <FriendTab />;

  return <PendingTab />;
};

const Social = () => {
  const [tab, setTab] = useState<"friends" | "pending">("friends");

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.chipsContainer}>
        <Chip
          onPress={() => setTab("friends")}
          value={tab == "friends"}
          label="Amigos"
          style={styles.chip}
        />
        <Chip
          onPress={() => setTab("pending")}
          value={tab == "pending"}
          label="Pendentes"
          style={styles.chip}
        />
      </View>
      {renderTab(tab)}
    </View>
  );
};

const styles = StyleSheet.create({
  chipsContainer: {
    flexDirection: "row",
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 8,
  },
  chip: {
    flex: 1,
  },
});

export default Social;
