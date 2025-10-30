import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import Svg, { G, Line, Path, Circle, Text as SvgText } from 'react-native-svg';

export interface PainDataPoint {
  date: string; // e.g. 2025-10-29 or MM/DD
  rating: number; // 0..10
}

interface PainGraphProps {
  data: PainDataPoint[];
  title?: string;
  width?: number; // fixed width in px; if omitted, fills parent width
  height?: number; // chart height (including margins)
  domain?: [number, number]; // y-axis min/max
  ticks?: number[]; // custom y-axis ticks
}

const GRAPH_HEIGHT = 240;
const MARGINS = { top: 16, right: 24, bottom: 28, left: 44 };
const Y_TICKS = [0, 2, 4, 6, 8, 10];

// Simple number clamp
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export default function PainGraph({ data, title = 'Pain Trend', width: fixedWidth, height, domain, ticks }: PainGraphProps) {
  const [measuredWidth, setMeasuredWidth] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => {
    if (fixedWidth) return; // ignore measurements when fixed width is provided
    setMeasuredWidth(e.nativeEvent.layout.width);
  };

  const effectiveWidth = fixedWidth ?? measuredWidth;
  const h = height ?? GRAPH_HEIGHT;
  const dom = { min: domain?.[0] ?? 0, max: domain?.[1] ?? 10 };
  const yTicks = ticks ?? [0, 2, 4, 6, 8, 10];
  const plotW = Math.max(0, effectiveWidth - MARGINS.left - MARGINS.right);
  const plotH = h - MARGINS.top - MARGINS.bottom;

  // Format x tick labels from date
  const xLabels = useMemo(() => {
    return data.map(d => {
      // Try to format as M/D; fall back to original
      const t = new Date(d.date);
      if (!isNaN(t.getTime())) {
        return `${t.getMonth() + 1}/${t.getDate()}`;
      }
      return d.date;
    });
  }, [data]);

  const points = useMemo(() => {
    if (plotW <= 0) return [] as { x: number; y: number }[];
    const n = data.length;
    if (n === 0) return [];
    const xs = (i: number) => (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW);
    const ys = (v: number) => {
      const nv = (clamp(v, dom.min, dom.max) - dom.min) / (dom.max - dom.min);
      return plotH * (1 - nv);
    };
    return data.map((d, i) => ({
      x: MARGINS.left + xs(i),
      y: MARGINS.top + ys(d.rating),
    }));
  }, [data, plotW, plotH]);

  const pathD = useMemo(() => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    // Simple monotone-like path using straight lines (could add smoothing if desired)
    return points.reduce((acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : acc + ` L ${p.x} ${p.y}`), '');
  }, [points]);

  return (
    <View style={[styles.card, fixedWidth ? { width: fixedWidth, alignSelf: 'center' } : null]} onLayout={onLayout}>
      <Text style={styles.title}>{title}</Text>
      {data.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No pain data yet. Start tracking to see your progress!</Text>
        </View>
      ) : (
        <Svg width={effectiveWidth} height={h}>
          <G>
            {/* Grid + Axes */}
            {yTicks.map((t) => {
              const y = MARGINS.top + (plotH * (1 - (t - dom.min) / (dom.max - dom.min)));
              return (
                <G key={`grid-${t}`}>
                  <Line
                    x1={MARGINS.left}
                    x2={MARGINS.left + plotW}
                    y1={y}
                    y2={y}
                    stroke="#E6E6E6"
                    strokeDasharray="3 3"
                  />
                  <SvgText
                    x={MARGINS.left - 8}
                    y={y}
                    fontSize={10}
                    fill="#6B7280"
                    textAnchor="end"
                    alignmentBaseline="middle"
                  >
                    {t}
                  </SvgText>
                </G>
              );
            })}

            {/* Axes lines */}
            <Line
              x1={MARGINS.left}
              y1={MARGINS.top}
              x2={MARGINS.left}
              y2={MARGINS.top + plotH}
              stroke="#D1D5DB"
            />
            <Line
              x1={MARGINS.left}
              y1={MARGINS.top + plotH}
              x2={MARGINS.left + plotW}
              y2={MARGINS.top + plotH}
              stroke="#D1D5DB"
            />

            {/* X axis labels (show ~6 max) */}
            {points.map((p, i) => {
              const step = Math.ceil(points.length / 6);
              if (i % step !== 0 && i !== points.length - 1) return null;
              const xMax = MARGINS.left + plotW - 6;
              const xVal = Math.min(p.x, xMax);
              return (
                <SvgText
                  key={`x-${i}`}
                  x={xVal}
                  y={MARGINS.top + plotH + 16}
                  fontSize={10}
                  fill="#6B7280"
                  textAnchor="middle"
                >
                  {xLabels[i]}
                </SvgText>
              );
            })}

            {/* Line */}
            <Path d={pathD} fill="none" stroke="#2567E8" strokeWidth={3} />

            {/* Dots */}
            {points.map((p, i) => (
              <Circle key={`dot-${i}`} cx={p.x} cy={p.y} r={4} fill="#2567E8" />
            ))}
          </G>
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  title: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 8 },
  empty: {
    height: GRAPH_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { color: '#6B7280', textAlign: 'center', paddingHorizontal: 16 },
});

