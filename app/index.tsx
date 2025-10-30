import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { auth } from "@/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";

export default function Index() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState<boolean>(!!auth.currentUser);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthed(!!u);
      setReady(true);
    });
    return unsub;
  }, []);

  if (!ready) return null;
  return <Redirect href={authed ? "/dashboard" : "/(auth)/login"} />;
}
