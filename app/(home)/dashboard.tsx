import AvatarInitial from '@/components/AvatarInitial';
import BottomDeck from '@/components/BottomDeck';
import { auth, db } from '@/firebaseConfig';
import { getToday, upsertToday } from '@/lib/painStore';
import { useRouter } from 'expo-router';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type UserDoc = {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  email?: string;
};

export default function Dashboard() {
  const router = useRouter();
  const [fbUser, setFbUser] = useState<User | null>(auth.currentUser);
  const [profile, setProfile] = useState<UserDoc | null>(null);
  const [painRating, setPainRating] = useState<number | null>(null);
  const todayKey = useMemo(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setFbUser(u));
    return unsub;
  }, []);

  useEffect(() => {
    if (!fbUser?.uid) return;
    const ref = doc(db, 'users', fbUser.uid);
    const unsub = onSnapshot(ref, (snap) => setProfile((snap.data() as UserDoc) ?? null));
    return unsub;
  }, [fbUser?.uid]);

  // Initialize today's rating from in-memory store
  useEffect(() => {
    setPainRating(getToday());
  }, [todayKey]);

  const savePain = (value: number) => {
    upsertToday(value);
    setPainRating(value);
  };

  const fullName = useMemo(() => {
    const n = `${profile?.firstName ?? ''} ${profile?.lastName ?? ''}`.trim();
    if (n.length) return n;
    if (profile?.displayName?.trim()) return profile.displayName!.trim();
    if (fbUser?.displayName?.trim()) return fbUser.displayName!.trim();
    const email = profile?.email ?? fbUser?.email ?? '';
    return email.split('@')[0] || 'Patient';
  }, [profile, fbUser]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>Hi, <Text style={styles.greetingBold}>{fullName}</Text> 👋</Text>
        </View>
        <AvatarInitial nameOrEmail={profile?.firstName ? profile.firstName : (profile?.email ?? fbUser?.email ?? fullName)} />
      </View>

      {/* Pain rating card (tap to open tracker) */}
      <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={() => router.push('/pain-tracker')}>
        <Text style={styles.cardTitle}>Rank Your Pain</Text>
        <Text style={styles.cardSub}>Tap to rate</Text>
        <View style={styles.painRow}>
          {['😁','😊','😐','🙁','😣'].map((emo, idx) => {
            const value = idx + 1;
            const selected = painRating === value;
            return (
              <TouchableOpacity key={emo} style={styles.painDot} onPress={() => savePain(value)}>
                <View style={[styles.painCircle, selected && styles.painCircleSelected]}>
                  <Text style={styles.painEmoji}>{emo}</Text>
                </View>
                <Text style={[styles.painLabel, selected && styles.painLabelSelected]}>{value}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.trackerLink}>Open Pain Tracker </Text>
      </TouchableOpacity>

      <View style={styles.cardRow}>
        <RoutineCard slug="shoulder-flexion" emoji="🙋" title="Shoulder Flexion" subtitle="Raise your arm forward and overhead within comfort."  />
      </View>
      <View style={styles.cardRow}>
        <RoutineCard slug="shoulder-abduction" emoji={"💪"} title="Shoulder Abduction" subtitle="Lift your arm out to the side up to shoulder height."  />
      </View>
      <View style={styles.cardRow}>
        <RoutineCard slug="heel-slides" emoji="👣" title="Heel Slides" subtitle="Slide your heel toward your hips to bend the knee."  />
      </View>
      <View style={styles.cardRow}>
        <RoutineCard slug="straight-leg-raises" emoji="🦵" title="Straight Leg Raises" subtitle="Tighten the thigh and lift the straight leg while lying."  />
      </View>

      <BottomDeck />
    </View>
  );
}

function RoutineCard({ slug, emoji, title, subtitle }: { slug: string; emoji: string; title: string; subtitle: string }) {
  const router = useRouter();
  return (
    <TouchableOpacity onPress={() => router.push({ pathname: '/(home)/exercise/[slug]', params: { slug } })}>
      <View style={styles.routineCard}>
        <View style={styles.routineEmoji}><Text style={{ fontSize: 18 }}>{emoji}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.routineTitle}>{title}</Text>
          <Text style={styles.routineSub}>{subtitle}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 90,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  greeting: { fontSize: 26, color: '#111' },
  greetingBold: { fontWeight: '700' },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 20,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#111', textAlign: 'center' },
  cardSub: { fontSize: 12, color: '#6b6b6b', textAlign: 'center', marginTop: 4 },
  painRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, paddingHorizontal: 8 },
  painDot: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  painCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#D7E4FF',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  painCircleSelected: {
    borderColor: '#2567E8',
    backgroundColor: '#2567E8',
  },
  painEmoji: { fontSize: 24 },
  painLabel: { fontSize: 12, color: '#666', marginTop: 8 },
  painLabelSelected: { color: '#2567E8', fontWeight: '600' },
  trackerLink: { textAlign: 'center', color: '#2567E8', marginTop: 12, fontWeight: '600' },

  cardRow: { marginBottom: 16 },
  routineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  routineEmoji: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#E7F0FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  routineTitle: { fontSize: 16, fontWeight: '700', color: '#111' },
  routineSub: { fontSize: 12, color: '#666', marginTop: 2 },
  routineMeta: { fontSize: 12, color: '#6b6b6b', marginTop: 6 },
});
