import React from 'react';
import { View, Text } from 'react-native';

type Props = {
  nameOrEmail?: string | null;
  size?: number;
  bg?: string;
  color?: string;
};

export default function AvatarInitial({ nameOrEmail, size = 36, bg = '#E7F0FF', color = '#2567E8' }: Props) {
  const initial = (nameOrEmail || '')
    .trim()
    .replace(/^\s+|\s+$/g, '')
    .charAt(0)
    .toUpperCase() || '?';

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color, fontWeight: '700', fontSize: size * 0.46 }}>{initial}</Text>
    </View>
  );
}

