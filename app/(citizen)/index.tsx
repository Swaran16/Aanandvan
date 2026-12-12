/**
 * Citizen Home / Dashboard Screen — Aanandvan
 *
 * Implements the approved visual spec:
 * - Header: Avatar, Namaste, Kartik Vichare, RoleSwitcher pill, Bell icon
 * - Section 1: "Track My Green Movement" (3 distinct pastel cards: Blue, Sage, Lime for Pending, Verified, In Progress — Non-clickable)
 * - Section 2: "Quick Steps" (3 circular lime buttons: New Tree Request, My Contribution, Green Event)
 * - Section 3: "Community overview" (3 Platform KPIs: Active Volunteers, Total Trees Planted, Total Requests — Non-clickable)
 * - Section 4: "How to use this app" Video guide card with YouTube link
 * - Floating action button (+)
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Text,
  RoleSwitcher,
  CommunityOverviewSection,
  VideoGuideCard,
  GreenBlogsPreviewSection,
} from '@/components/common';
import { Icon, IconName } from '@/components/common/Icon';
import { useApp } from '@/context/AppContext';
import { DashboardPalette } from '@/constants/colors';

export default function CitizenHomeScreen() {
  const { currentUser, requests } = useApp();

  const citizenName = currentUser.name || 'Kartik Vichare';

  // Requests submitted by this citizen or relevant to citizen
  const myRequests = requests.filter(
    (r) => r.citizenName?.includes('Kartik') || r.citizenId === currentUser.id
  );
  const myPendingCount = myRequests.filter((r) => r.status === 'pending' || r.status === 'needs_info').length;
  const myVerifiedCount = myRequests.filter((r) => r.status === 'verified').length;
  const myInProgressCount = myRequests.filter((r) => r.status === 'assigned' || r.status === 'scheduled' || r.status === 'in_progress' || r.status === 'completed').length;

  const quickSteps: {
    id: string;
    label: string;
    icon: IconName;
    onPress: () => void;
  }[] = [
    {
      id: 'new-request',
      label: 'New Tree\nRequest',
      icon: 'plant',
      onPress: () => router.push('/pages/create-request' as any),
    },
    {
      id: 'my-requests',
      label: 'My\nRequests',
      icon: 'requests',
      onPress: () => router.push('/(citizen)/requests' as any),
    },
    {
      id: 'my-contribution',
      label: 'My\nContribution',
      icon: 'bookmark',
      onPress: () => router.push('/pages/my-contribution' as any),
    },
    {
      id: 'green-event',
      label: 'Green\nEvents',
      icon: 'calendar',
      onPress: () => router.push('/pages/green-events' as any),
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Top Header ─── */}
        <View style={styles.headerRow}>
          <View style={styles.userGroup}>
            <Image
              source={{
                uri:
                  currentUser.avatar ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
              }}
              style={styles.avatar}
            />
            <View style={styles.userTextCol}>
              <Text style={styles.greetingText}>Namaste,</Text>
              <Text style={styles.userName} numberOfLines={1}>
                {citizenName}
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <RoleSwitcher theme="light" />

            <TouchableOpacity
              style={styles.bellBtn}
              onPress={() => router.push('/pages/notifications' as any)}
              activeOpacity={0.75}
            >
              <Icon name="bell" size={20} color="#D97706" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ─── Section 1: Track My Green Movement (3 Pastel Non-Clickable Cards) ─── */}
        <Text style={styles.sectionHeading}>Track My Green Movement</Text>
        <View style={styles.pendingRow}>
          {/* Card 1: Pending review (Pastel Blue) - Non-clickable */}
          <View
            style={[
              styles.pendingCard,
              {
                backgroundColor: DashboardPalette.cardBlue,
                borderColor: DashboardPalette.cardBlueBorder,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={[styles.pendingNumber, { color: '#111827' }]}>{myPendingCount}</Text>
            <Text style={[styles.pendingLabel, { color: '#374151' }]}>Pending{'\n'}review</Text>
          </View>

          {/* Card 2: Verified requests (Pastel Sage Green) - Non-clickable */}
          <View
            style={[
              styles.pendingCard,
              {
                backgroundColor: DashboardPalette.cardSage,
                borderColor: DashboardPalette.cardSageBorder,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={[styles.pendingNumber, { color: '#111827' }]}>{myVerifiedCount}</Text>
            <Text style={[styles.pendingLabel, { color: '#374151' }]}>Verified{'\n'}requests</Text>
          </View>

          {/* Card 3: In progress requests (Pastel Yellow / Lime) - Non-clickable */}
          <View
            style={[
              styles.pendingCard,
              {
                backgroundColor: DashboardPalette.cardLime,
                borderColor: DashboardPalette.cardLimeBorder,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={[styles.pendingNumber, { color: '#111827' }]}>{myInProgressCount}</Text>
            <Text style={[styles.pendingLabel, { color: '#374151' }]}>In progress{'\n'}requests</Text>
          </View>
        </View>

        {/* ─── Section 2: Quick Steps (3 Circular Buttons) ─── */}
        <Text style={styles.sectionHeading}>Quick Steps</Text>
        <View style={styles.quickRow}>
          {quickSteps.map((step) => (
            <TouchableOpacity
              key={step.id}
              style={styles.quickItem}
              onPress={step.onPress}
              activeOpacity={0.8}
            >
              <View style={styles.quickCircle}>
                <Icon name={step.icon} size={22} color={DashboardPalette.quickIcon} />
              </View>
              <Text style={styles.quickLabel}>{step.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ─── Section 3: Community Overview (4 KPIs + City Breakdown Modals) ─── */}
        <CommunityOverviewSection />

        {/* ─── Section 4: "How to use this app" Video Guide ─── */}
        <VideoGuideCard />

        {/* ─── Section 5: Green Blogs Preview + View All ─── */}
        <GreenBlogsPreviewSection />
      </ScrollView>

      {/* Floating Action Button (+) */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.88}
        onPress={() => router.push('/pages/create-request' as any)}
      >
        <Icon name="plus" size={26} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFBF9',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 80,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    minHeight: 44,
  },
  userGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginRight: 8,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#C7EED8',
  },
  userTextCol: {
    flex: 1,
  },
  greetingText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  userName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#163E2B',
    letterSpacing: -0.3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#163E2B',
    marginBottom: 12,
    marginTop: 4,
  },
  /* Pending Actions 3 Pastel Cards */
  pendingRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },
  pendingCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    minHeight: 96,
    justifyContent: 'space-between',
  },
  pendingNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.4,
  },
  pendingLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    lineHeight: 16,
  },
  /* Quick Steps Circular Buttons */
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22,
    paddingHorizontal: 2,
  },
  quickItem: {
    alignItems: 'center',
    flex: 1,
  },
  quickCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: DashboardPalette.quickCircle,
    borderWidth: 1,
    borderColor: DashboardPalette.quickCircleBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
    lineHeight: 15,
  },
  /* Floating Action Button */
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#163E2B',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
});
