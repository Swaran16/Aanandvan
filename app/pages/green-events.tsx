/**
 * Green Events Screen — Aanandvan
 * Shared across Citizen & Volunteer roles.
 * Displays all Green Events posted by Admin as cards; tapping a card opens full event details.
 */

import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text } from '@/components/common';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/context/AppContext';

export default function GreenEventsScreen() {
  const { greenEvents } = useApp();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="chevron-left" size={22} color="#163E2B" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Green Events</Text>
          <Text style={styles.headerSubtitle}>Community drives posted by Aanandvan</Text>
        </View>
        <View style={styles.badgePill}>
          <Text style={styles.badgePillText}>{greenEvents.length} Events</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {greenEvents.map((event) => (
          <TouchableOpacity
            key={event.id}
            style={styles.eventCard}
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: '/pages/event-details',
                params: { id: event.id },
              } as any)
            }
          >
            <Image
              source={{ uri: event.coverPhoto }}
              style={styles.coverImg}
              resizeMode="cover"
            />

            <View style={styles.cardBody}>
              <View style={styles.topMetaRow}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{event.category}</Text>
                </View>

                {event.joinedByUser && (
                  <View style={styles.joinedBadge}>
                    <Icon name="check" size={11} color="#166534" />
                    <Text style={styles.joinedText}>Joined</Text>
                  </View>
                )}
              </View>

              <Text style={styles.eventTitle}>{event.title}</Text>

              <View style={styles.infoRow}>
                <Icon name="calendar" size={13} color="#059669" />
                <Text style={styles.dateText}>
                  {event.date} • {event.time}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Icon name="map-pin" size={13} color="#6B7280" />
                <Text style={styles.locationText} numberOfLines={1}>
                  {event.location}
                </Text>
              </View>

              <Text style={styles.descText} numberOfLines={2}>
                {event.description}
              </Text>

              <View style={styles.footerRow}>
                <View style={styles.attendeeChip}>
                  <Icon name="users" size={12} color="#163E2B" />
                  <Text style={styles.attendeeText}>
                    {event.attendeesCount} joining • {event.saplingsTarget} saplings
                  </Text>
                </View>

                <View style={styles.viewDetailsRow}>
                  <Text style={styles.viewDetailsText}>View details</Text>
                  <Icon name="chevron-right" size={14} color="#163E2B" />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {greenEvents.length === 0 && (
          <View style={styles.emptyBox}>
            <Icon name="calendar" size={36} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No events posted yet</Text>
            <Text style={styles.emptySub}>
              Check back soon for upcoming community plantation and care drives.
            </Text>
          </View>
        )}
      </ScrollView>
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
    marginRight: 12,
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#163E2B',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 1,
  },
  badgePill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgePillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#166534',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 60,
    gap: 14,
  },
  eventCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  coverImg: {
    width: '100%',
    height: 150,
    backgroundColor: '#E5E7EB',
  },
  cardBody: {
    padding: 14,
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: '#EBF4EF',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#163E2B',
  },
  joinedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  joinedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#059669',
  },
  locationText: {
    fontSize: 12.5,
    color: '#4B5563',
    flex: 1,
  },
  descText: {
    fontSize: 12.5,
    color: '#6B7280',
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 12,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 10,
  },
  attendeeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  attendeeText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#374151',
  },
  viewDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewDetailsText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#163E2B',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#374151',
  },
  emptySub: {
    fontSize: 12.5,
    color: '#6B7280',
    textAlign: 'center',
  },
});
