import React,{useState,useEffect} from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getAuthSession } from "../utils/authStorage";
import { logoutUser } from "../api/authApi";

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const [session, setSession] = useState(null);

  useEffect(() => {
     
    const loadSession = async () => {
      const savedSession = await getAuthSession();

      console.log("Access Token:", savedSession.accessToken);
      console.log("Refresh Token:", savedSession.refreshToken);
      console.log("User:", savedSession.user);
      console.log("Address:", savedSession.address);
      console.log("Permissions:", savedSession.permissions);
      setSession(savedSession);
    };

    loadSession();
  }, []);

  

    if (!session) {
    return <Text>Loading your account...</Text>;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>ELVERO CUSTOMER APP</Text>
        <Text style={styles.title}>You're signed in.</Text>
        {/* <Text style={styles.description}>
          Welcome{user?.email ? `, ${user.email}` : ""}. This is a protected screen. Only an authenticated session can access it.
        </Text> */}
        <View>
      <Text>Welcome {session.user?.firstName || session.user?.full_name}</Text>
      <Text>Email: {session.user?.email}</Text>
      <Text>Permissions: {session.permissions.join(", ")}</Text>
    </View>
        < View style={styles.panel}>
          <Text style={styles.panelTitle}>Next steps</Text>
          <Text style={styles.item}>• Connect products and categories API</Text>
          <Text style={styles.item}>• Add cart and wishlist screens</Text>
          <Text style={styles.item}>• Add Razorpay checkout and location</Text>
        </View>
       <Pressable
  onPress={async () => {
    try {
      console.log("Starting logout...");

      try {
        await logoutUser(session.refreshToken);
        console.log("Backend logout successful");
      } catch (apiError) {
        console.log(
          "Backend logout failed:",
          apiError.response?.data || apiError.message
        );
      }

      console.log("Calling AuthContext logout...");
      await logout();

      console.log("Local logout completed");
    } catch (error) {
      console.log("Logout error:", error.message);
    }
  }}
  style={styles.button}
>
  <Text style={styles.buttonText}>Sign out</Text>
</Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F7F8FA" },
  container: { flex: 1, padding: 24, justifyContent: "center" },
  eyebrow: { fontSize: 11, fontWeight: "800", letterSpacing: 2, color: "#737373" },
  title: { fontSize: 30, fontWeight: "800", color: "#171717", marginTop: 12 },
  description: { fontSize: 15, lineHeight: 23, color: "#737373", marginTop: 10 },
  panel: { backgroundColor: "#fff", borderRadius: 16, padding: 18, marginTop: 28, borderWidth: 1, borderColor: "#E5E7EB" },
  panelTitle: { fontSize: 16, fontWeight: "800", marginBottom: 12, color: "#171717" },
  item: { color: "#525252", lineHeight: 27, fontSize: 13 },
  button: { height: 52, borderRadius: 13, backgroundColor: "#171717", alignItems: "center", justifyContent: "center", marginTop: 26 },
  buttonText: { color: "#fff", fontWeight: "700" },
});
