import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { EXERCISES } from '../lib/exercises';
import { Link } from 'expo-router';

type Props = { slug: string };

export default function ExerciseDetail({ slug }: Props) {
  const ex = EXERCISES[slug];
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <Link href="/dashboard" asChild>
          <TouchableOpacity style={{ marginBottom: 12 }}>
            <Text style={{ color: '#2567E8' }}>{'<'} Back</Text>
          </TouchableOpacity>
        </Link>

        <Text style={styles.title}>{ex?.title ?? 'Exercise'}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Overview</Text>
          <Text style={styles.body}>{ex?.overview ?? ''}</Text>
          <View style={styles.chipsRow}>
            <View style={styles.chip}><Text style={styles.chipText}>{ex?.sets ?? 3} sets</Text></View>
            <View style={styles.chip}><Text style={styles.chipText}>{ex?.reps ?? 10} reps</Text></View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>How to Perform</Text>
          {(ex?.steps ?? []).map((s, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>{i + 1}</Text></View>
              <Text style={styles.body}>{s}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Important Tips</Text>
          {(ex?.tips ?? []).map((t, i) => (
            <Text key={i} style={styles.tip}>• {t}</Text>
          ))}
        </View>
      </ScrollView>

      <Link href="/poseDetect" asChild>
        <TouchableOpacity style={styles.cta}>
          <Text style={styles.ctaText}>Start Video Exercise</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f2', padding: 24, paddingTop: 56 },
  title: { fontSize: 28, fontWeight: '700', color: '#111', marginBottom: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 8 },
  body: { fontSize: 14, color: '#333', lineHeight: 20 },
  chipsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  chip: { backgroundColor: '#E7F0FF', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 10 },
  chipText: { color: '#2567E8', fontWeight: '600' },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  stepBadge: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#2567E8', alignItems: 'center', justifyContent: 'center' },
  stepBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  tip: { fontSize: 14, color: '#333', marginBottom: 6 },
  cta: { position: 'absolute', left: 24, right: 24, bottom: 24, backgroundColor: '#2567E8', borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  ctaText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
