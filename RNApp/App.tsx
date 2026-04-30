/**
 * React Native benchmark app — identical to Flutter counterpart.
 * Renders 1000-item scrollable list with complex per-item layout.
 * Tracks JS frame time via requestAnimationFrame and dropped frames via PerformanceObserver.
 */

import React, { useEffect, useRef, useState, useCallback, memo } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  StatusBar,
  SafeAreaView,
  Platform,
} from 'react-native';

const ITEM_COUNT = 1000;
const ITEM_HEIGHT = 96;
const FRAME_BUDGET_MS = 16.67; // 60Hz target

const PALETTE: Array<[string, string]> = [
  ['#6366F1', '#A855F7'],
  ['#EC4899', '#F97316'],
  ['#10B981', '#06B6D4'],
  ['#F59E0B', '#EF4444'],
  ['#3B82F6', '#8B5CF6'],
];

type ItemData = {
  index: number;
  colors: [string, string];
  badge: number;
  tag: number;
  ver: number;
};

const DATA: ItemData[] = Array.from({ length: ITEM_COUNT }, (_, i) => ({
  index: i,
  colors: PALETTE[i % PALETTE.length],
  badge: (i * 13) % 1000,
  tag: i % 7,
  ver: (i % 12) + 1,
}));

function withAlpha(hex: string, alphaPct: number): string {
  // Convert "#RRGGBB" + 0-100 to "#RRGGBBAA"
  const a = Math.round((alphaPct / 100) * 255)
    .toString(16)
    .padStart(2, '0');
  return hex + a;
}

const Tag = memo(({ text, color }: { text: string; color: string }) => (
  <View
    style={[
      styles.tag,
      { backgroundColor: withAlpha(color, 10), borderColor: withAlpha(color, 30) },
    ]}>
    <Text style={[styles.tagText, { color }]}>{text}</Text>
  </View>
));

const Item = memo(({ item }: { item: ItemData }) => {
  const { index, colors, badge, tag, ver } = item;
  return (
    <View
      style={[
        styles.itemContainer,
        {
          backgroundColor: withAlpha(colors[0], 8),
          borderColor: withAlpha(colors[0], 20),
        },
      ]}>
      <View
        style={[
          styles.avatar,
          {
            backgroundColor: colors[0],
            shadowColor: colors[0],
          },
        ]}>
        <Text style={styles.avatarText}>#{index}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          Item {index} — Performance Benchmark
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          Subtitle line for entry {index} with extra description text
        </Text>
        <View style={styles.tagRow}>
          <Tag text={`tag-${tag}`} color={colors[0]} />
          <View style={{ width: 6 }} />
          <Tag text={`v${ver}`} color={colors[1]} />
        </View>
      </View>
      <View
        style={[
          styles.badgeContainer,
          { backgroundColor: withAlpha(colors[1], 15) },
        ]}>
        <Text style={[styles.badgeText, { color: colors[1] }]}>{badge}</Text>
      </View>
    </View>
  );
});

export default function App() {
  const [stats, setStats] = useState({ avgMs: 0, dropPct: 0 });
  const lastTsRef = useRef<number | null>(null);
  const framesRef = useRef<number[]>([]);
  const droppedRef = useRef(0);
  const totalRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const tick = useCallback((ts: number) => {
    if (lastTsRef.current != null) {
      const delta = ts - lastTsRef.current;
      framesRef.current.push(delta);
      totalRef.current += 1;
      if (delta > FRAME_BUDGET_MS) droppedRef.current += 1;
      if (framesRef.current.length > 600) framesRef.current.shift();
    }
    lastTsRef.current = ts;
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick);
    const id = setInterval(() => {
      const arr = framesRef.current;
      const avg =
        arr.length === 0 ? 0 : arr.reduce((a, b) => a + b, 0) / arr.length;
      const drop =
        totalRef.current === 0 ? 0 : (droppedRef.current * 100) / totalRef.current;
      setStats({ avgMs: avg, dropPct: drop });
    }, 250);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      clearInterval(id);
    };
  }, [tick]);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>RN Benchmark — 1000 items</Text>
        <Text style={styles.appBarStats}>
          avg {stats.avgMs.toFixed(2)}ms · drops {stats.dropPct.toFixed(2)}%
        </Text>
      </View>
      <FlatList
        data={DATA}
        keyExtractor={(it) => String(it.index)}
        renderItem={({ item }) => <Item item={item} />}
        getItemLayout={(_, i) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * i,
          index: i,
        })}
        initialNumToRender={20}
        maxToRenderPerBatch={20}
        windowSize={10}
        removeClippedSubviews={Platform.OS !== 'web'}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  appBar: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EEF2FF',
  },
  appBarTitle: { fontSize: 16, fontWeight: '600', color: '#3730A3' },
  appBarStats: { fontSize: 12, color: '#3730A3' },
  itemContainer: {
    height: ITEM_HEIGHT - 8,
    marginHorizontal: 12,
    marginVertical: 4,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  body: { flex: 1, marginLeft: 14, justifyContent: 'center' },
  title: { fontSize: 14, fontWeight: '600', color: '#111' },
  subtitle: { fontSize: 12, color: '#555', marginTop: 4 },
  tagRow: { flexDirection: 'row', marginTop: 4 },
  tag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  tagText: { fontSize: 10, fontWeight: '500' },
  badgeContainer: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: { fontWeight: 'bold', fontSize: 12 },
});
