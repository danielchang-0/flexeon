import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import BottomDeck from '@/components/BottomDeck';

export default function ExercisesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Exercises</Text>
      <Text style={styles.sub}>Your assigned routines appear here.</Text>
      <BottomDeck />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f2', padding: 24, paddingTop: 56, paddingBottom: 90 },
  title: { fontSize: 22, fontWeight: '700', color: '#111' },
  sub: { marginTop: 6, color: '#6b6b6b' },
});

