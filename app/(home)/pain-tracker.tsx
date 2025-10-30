import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import BottomDeck from '@/components/BottomDeck';
import PainGraph, { PainDataPoint } from '@/components/PainGraph';
import { getAll } from '@/lib/painStore';
import { useFocusEffect } from '@react-navigation/native';

export default function PainTrackerScreen() {
  const [data, setData] = useState<PainDataPoint[]>(getAll());
  // Refresh when screen focuses
  useFocusEffect(
    useCallback(() => {
      setData(getAll());
    }, [])
  );
  const [contentHeight, setContentHeight] = useState(0);
  const onContentLayout = (e: LayoutChangeEvent) => setContentHeight(e.nativeEvent.layout.height);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pain Tracker</Text>
      <Text style={styles.sub}>Track daily pain ratings and notes.</Text>
      <View style={styles.graphArea} onLayout={onContentLayout}>
        <View style={styles.graphCenter}>
          <PainGraph data={data} width={440} height={440} domain={[1,5]} ticks={[1,2,3,4,5]} />
        </View>
      </View>
      <BottomDeck />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f2', padding: 24, paddingTop: 56, paddingBottom: 90 },
  title: { fontSize: 22, fontWeight: '700', color: '#111' },
  sub: { marginTop: 6, color: '#6b6b6b' },
  graphArea: { flex: 1, marginTop: 12 },
  graphCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
