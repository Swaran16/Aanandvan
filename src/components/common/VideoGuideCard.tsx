import React from 'react';
import { Alert, Linking, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/common/Text';

export const VideoGuideCard: React.FC = () => {
  const handleOpenTutorial = async () => {
    const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('How to use this app', 'Opening tutorial walkthrough video on YouTube.');
      }
    } catch {
      Alert.alert('How to use this app', 'Tutorial walkthrough video available on YouTube.');
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.textCol}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>VIDEO GUIDE</Text>
        </View>
        <Text style={styles.title}>How to use this app</Text>
        <Text style={styles.subtitle}>
          Watch a quick 2-minute walkthrough on requesting native saplings, tracking volunteer verification, and participating in green events.
        </Text>

        <TouchableOpacity
          style={styles.cta}
          activeOpacity={0.85}
          onPress={handleOpenTutorial}
        >
          <Text style={styles.ctaText}>Watch on YouTube ▷</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 22,
  },
  textCol: {
    width: '100%',
  },
  badge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#166534',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 12.5,
    color: '#4B5563',
    lineHeight: 18,
    marginBottom: 14,
  },
  cta: {
    alignSelf: 'flex-start',
    backgroundColor: '#163E2B',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  ctaText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
