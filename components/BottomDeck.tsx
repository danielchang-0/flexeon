import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { usePathname, useRouter } from 'expo-router';

type Item = {
  key: string;
  label: string;
  icon: string;
  href: string;
};

const items: Item[] = [
  { key: 'dashboard', label: 'Dashboard', icon: '🏠', href: '/dashboard' },
  { key: 'pain', label: 'Pain Tracker', icon: '📈', href: '/pain-tracker' },
];

export default function BottomDeck() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 68,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#E6E6E6',
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
      }}
    >
      {items.map((it) => {
        const active = pathname?.startsWith(it.href);
        return (
          <TouchableOpacity
            key={it.key}
            onPress={() => router.replace(it.href)}
            style={{ alignItems: 'center' }}
          >
            <Text style={{ fontSize: 18, color: active ? '#2567E8' : '#6B7280' }}>{it.icon}</Text>
            <Text style={{
              marginTop: 4,
              fontSize: 12,
              color: active ? '#2567E8' : '#6B7280',
              fontWeight: active ? '600' as const : '400' as const,
            }}>{it.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
