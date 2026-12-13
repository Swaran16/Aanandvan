/**
 * Volunteer Dashboard / Home Screen — Aanandvan
 *
 * Implements the approved visual spec:
 * - Header: Avatar, Namaste, Vaibhav Shirke, RoleSwitcher pill, Bell icon
 * - Section 1: "Track My Green Movement" (Single dark-green 5-digit counter banner)
 * - Section 2: "Quick Steps" (4 circular buttons: Take New Step, Active Challenges, Update Log Care, My Contribution)
 * - Section 3: "Platform overview" (3 Platform KPIs matching citizen side: Active Volunteers, Total Trees Planted, Total Requests — Non-clickable)
 * - Removed: Priority Nurturing Alerts & Active Requests in Dadar (clean & lightweight)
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
  GreenMovementBanner,
  CommunityOverviewSection,
  VideoGuideCard,
  GreenBlogsPreviewSection,
} from '@/components/common';
import { Icon, IconName } from '@/components/common/Icon';
import { useApp } from '@/context/AppContext';
import { DashboardPalette } from '@/constants/colors';

export default function VolunteerHomeScreen() {
  const { currentUser } = useApp();

  const volunteerName = currentUser.name || 'Vaibhav Shirke';
  const isBlocked = !!currentUser.isBlocked;

  const quickSteps: {
    id: string;
    label: string;
    icon: IconName;
    onPress: () => void;
  }[] = [
    {
      id: 'take-step',
      label: 'Take New\nStep',
      icon: 'plant',
      onPress: () => router.push('/(volunteer)/available' as any),
    },
    {
      id: 'challenges',
      label: 'Active\nChallenges',
      icon: 'sun',
      onPress: () => router.push('/pages/active-challenges' as any),
    },
    {
      id: 'green-events',
      label: 'Green\nEvents',
      icon: 'calendar',
      onPress: () => router.push('/pages/green-events' as any),
    },
    {
      id: 'contribution',
      label: 'My\nContribution',
      icon: 'bookmark',
      onPress: () => router.push('/pages/my-contribution' as any),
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
                  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
              }}
              style={styles.avatar}
            />
            <View style={styles.userTextCol}>
              <Text style={styles.greetingText}>Namaste,</Text>
              <Text style={styles.userName} numberOfLines={1}>
                {volunteerName}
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

        {/* ─── Volunteer Account Suspended Banner (if blocked) ─── */}
        {isBlocked && (
          <View style={styles.blockedBanner}>
            <Icon name="alert-triangle" size={18} color="#991B1B" />
            <View style={{ flex: 1 }}>
              <Text style={styles.blockedTitle}>Volunteer Account Suspended</Text>
              <Text style={styles.blockedDesc}>
                Reason: {currentUser.blockReason || 'Under administrative review'}. Contact administration to reactivate your profile.
              </Text>
            </View>
          </View>
        )}

        {/* ─── Section 1: Track My Green Movement ─── */}
        <GreenMovementBanner />

        {/* ─── Section 2: Quick Steps (4 Circular Buttons) ─── */}
        <Text style={styles.sectionHeading}>Quick Steps</Text>
        <View style={styles.quickRow}>
          {quickSteps.map((act) => (
            <TouchableOpacity
              key={act.id}
              style={styles.quickItem}
              onPress={act.onPress}
              activeOpacity={0.8}
            >
              <View style={styles.quickCircle}>
                <Icon name={act.icon} size={22} color={DashboardPalette.quickIcon} />
              </View>
              <Text style={styles.quickLabel}>{act.label}</Text>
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
    paddingBottom: 90,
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
  blockedBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#F87171',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 10,
  },
  blockedTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#991B1B',
    marginBottom: 2,
  },
  blockedDesc: {
    fontSize: 12,
    color: '#B91C1C',
    lineHeight: 16,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#163E2B',
    marginBottom: 12,
    marginTop: 4,
  },
  /* Quick Steps Circular Buttons */
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 22,
    paddingHorizontal: 4,
  },
  quickItem: {
    alignItems: 'center',
    width: 72,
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
});
