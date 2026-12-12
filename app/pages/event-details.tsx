/**
 * Event Details Screen — Aanandvan
 * Opens when clicking a Green Event card; displays full event details and RSVP toggle.
 */

import React, { useMemo } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from '@/components/common';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/context/AppContext';

export default function EventDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { greenEvents, toggleJoinGreenEvent } = useApp();

  const event = useMemo(() => {
    if (!id) return greenEvents[0];
    return greenEvents.find((e) => e.id === id) ?? greenEvents[0];
  }, [id, greenEvents]);

  if (!event) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Icon name="chevron-left" size={22} color="#163E2B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Event Details</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleToggleJoin = () => {
    const joining = !event.joinedByUser;
    toggleJoinGreenEvent(event.id);
    if (joining) {
      Alert.alert(
        'Spot Reserved! 🌱',
        `You have joined "${event.title}". See you at ${event.location} on ${event.date}!`
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="chevron-left" size={22} color="#163E2B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Event Details
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={{ uri: event.coverPhoto }}
          style={styles.heroImage}
          resizeMode="cover"
        />

        <View style={styles.contentWrap}>
          <View style={styles.badgeRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{event.category}</Text>
            </View>
            <Text style={styles.postedText}>Posted {event.createdAt}</Text>
          </View>

          <Text style={styles.title}>{event.title}</Text>

          <View style={styles.metaCard}>
            <View style={styles.metaItem}>
              <View style={styles.metaIconCircle}>
                <Icon name="calendar" size={16} color="#163E2B" />
              </View>
              <View style={styles.metaTextCol}>
                <Text style={styles.metaLabel}>Date &amp; Time</Text>
                <Text style={styles.metaValue}>
                  {event.date} • {event.time}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.metaItem}>
              <View style={styles.metaIconCircle}>
                <Icon name="map-pin" size={16} color="#163E2B" />
              </View>
              <View style={styles.metaTextCol}>
                <Text style={styles.metaLabel}>Location</Text>
                <Text style={styles.metaValue}>{event.location}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.metaItem}>
              <View style={styles.metaIconCircle}>
                <Icon name="users" size={16} color="#163E2B" />
              </View>
              <View style={styles.metaTextCol}>
                <Text style={styles.metaLabel}>Organizer &amp; Impact Goal</Text>
                <Text style={styles.metaValue}>
                  {event.organizer} • {event.saplingsTarget} saplings target
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionHeading}>About This Event</Text>
          <Text style={styles.description}>{event.description}</Text>

          <View style={styles.attendeeBanner}>
            <Icon name="check-circle" size={18} color="#166534" />
            <Text style={styles.attendeeBannerText}>
              {event.attendeesCount} community members are already joining this drive.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Join / Attending CTA */}
      <View style={styles.footerBar}>
        <TouchableOpacity
          style={[styles.joinBtn, event.joinedByUser && styles.joinedBtn]}
          activeOpacity={0.85}
          onPress={handleToggleJoin}
        >
          <Icon
            name={event.joinedByUser ? 'check' : 'calendar'}
            size={18}
            color={event.joinedByUser ? '#163E2B' : '#FFFFFF'}
          />
          <Text style={[styles.joinBtnText, event.joinedByUser && styles.joinedBtnText]}>
            {event.joinedByUser ? 'Attending (Tap to Leave)' : 'Join This Event'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFBF9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#163E2B',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  heroImage: {
    width: '100%',
    height: 220,
    backgroundColor: '#E5E7EB',
  },
  contentWrap: {
    padding: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  categoryBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#166534',
  },
  postedText: {
    fontSize: 11.5,
    color: '#6B7280',
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 27,
    marginBottom: 16,
  },
  metaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 18,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  metaIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EBF4EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaTextCol: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
  },
  metaValue: {
    fontSize: 13.5,
    color: '#111827',
    fontWeight: '600',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 6,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#163E2B',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 21,
    marginBottom: 18,
  },
  attendeeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: 12,
  },
  attendeeBannerText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#166534',
  },
  footerBar: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  joinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#163E2B',
    borderRadius: 12,
    paddingVertical: 14,
  },
  joinedBtn: {
    backgroundColor: '#EBF4EF',
    borderWidth: 1.5,
    borderColor: '#163E2B',
  },
  joinBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  joinedBtnText: {
    color: '#163E2B',
  },
});
