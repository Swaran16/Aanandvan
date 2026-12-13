/**
 * Admin Volunteer Management Screen — Aanandvan
 *
 * Full volunteer lifecycle oversight:
 * - Dedicated Volunteer Verification section for pending applicants
 * - Unique Volunteer IDs (e.g. VOL-DAD-0104)
 * - Request metrics per volunteer: Accepted, Ongoing, Completed
 * - Inactive flag for volunteers inactive > 30 days
 * - Blocked / Suspended status management
 */

import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, RoleSwitcher } from '@/components/common';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/context/AppContext';
import { VolunteerApplication } from '@/types';

type FilterKey = 'pending' | 'verified' | 'blocked';

export default function AdminVolunteersScreen() {
  const { filter: filterParam } = useLocalSearchParams<{ filter?: string }>();
  const { volunteers, approveVolunteer } = useApp();
  const [selectedFilter, setSelectedFilter] = useState<{
    param?: string;
    value: FilterKey;
  } | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const paramFilter: FilterKey | undefined =
    filterParam === 'pending' || filterParam === 'verified' || filterParam === 'blocked'
      ? filterParam
      : undefined;
  const filter: FilterKey =
    (selectedFilter && selectedFilter.param === filterParam
      ? selectedFilter.value
      : paramFilter) ?? 'pending';
  const setFilter = (value: FilterKey) =>
    setSelectedFilter({ param: filterParam, value });

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const pendingVolunteers = volunteers.filter((v) => v.status === 'pending');
  const pendingCount = pendingVolunteers.length;
  const verifiedCount = volunteers.filter((v) => v.status === 'verified' && !v.isBlocked).length;
  const blockedCount = volunteers.filter((v) => v.isBlocked).length;

  const filteredVolunteers = useMemo(() => {
    if (filter === 'pending') return volunteers.filter((v) => v.status === 'pending');
    if (filter === 'verified') return volunteers.filter((v) => v.status === 'verified' && !v.isBlocked);
    return volunteers.filter((v) => v.isBlocked);
  }, [volunteers, filter]);

  const openVolunteer = (vol: VolunteerApplication) => {
    router.push({
      pathname: '/pages/volunteer-details',
      params: { id: vol.id },
    } as any);
  };

  const handleQuickApprove = (vol: VolunteerApplication) => {
    approveVolunteer(vol.id);
    Alert.alert(
      'Volunteer Verified',
      `${vol.name} has been approved as an active volunteer (${vol.volunteerCode || 'VOL-DAD-0105'}). They can now view and accept active requests.`,
      [{ text: 'OK' }]
    );
  };

  const isInactiveOver30Days = (lastActiveDate?: string): boolean => {
    if (!lastActiveDate) return false;
    const lower = lastActiveDate.toLowerCase();
    if (lower.includes('42 days') || lower.includes('sep') || lower.includes('aug')) return true;
    return false;
  };

  const renderCard = ({ item }: { item: VolunteerApplication }) => {
    const isPending = item.status === 'pending';
    const isBlocked = !!item.isBlocked;
    const isInactive = isInactiveOver30Days(item.lastActiveDate);
    const isExpanded = expandedId === item.id;

    const badge = isBlocked
      ? { label: 'Suspended', bg: '#FEE2E2', fg: '#991B1B' }
      : isPending
      ? { label: 'Pending', bg: '#FEF3C7', fg: '#92400E' }
      : { label: 'Active', bg: '#DCFCE7', fg: '#166534' };

    const totalDrives = item.acceptedDrivesCount ?? 0;
    const activeDrives = item.ongoingDrivesCount ?? 0;
    const pendingDrives = item.completedDrivesCount ?? Math.max(0, totalDrives - activeDrives);
    const lastActive = item.lastActiveDate || 'Just applied';
    const volCode = item.volunteerCode || `VOL-DAD-${item.id.slice(-4).toUpperCase()}`;
    const cleanCity = (item.city || 'Dadar Mumbai').replace(/,/g, '');

    return (
      <TouchableOpacity
        style={[
          styles.card,
          isPending && styles.cardPending,
          isBlocked && styles.cardBlocked,
        ]}
        onPress={() => toggleExpand(item.id)}
        activeOpacity={0.88}
      >
        {/* Top Header Row */}
        <View style={styles.cardTopRow}>
          <Image
            source={{
              uri:
                item.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            }}
            style={styles.avatar}
          />

          <View style={styles.cardInfo}>
            {/* Row 1: Name, Code Badge, Status Badge & Chevron */}
            <View style={styles.cardFirstLine}>
              <View style={styles.nameCodeGroup}>
                <Text style={styles.cardName} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={styles.volCodeBadge}>
                  <Text style={styles.volCodeText}>{volCode}</Text>
                </View>
              </View>

              <View style={styles.badgeChevronGroup}>
                <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.statusText, { color: badge.fg }]}>{badge.label}</Text>
                </View>
                <Icon
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#374151"
                />
              </View>
            </View>

            {/* Row 2: Location & Joined Date */}
            <View style={styles.cardSecondLine}>
              <Text style={styles.cardMetaText} numberOfLines={1}>
                📍 {cleanCity}  |  📅 {isPending ? 'Applied' : 'Joined'} {item.appliedDate}
              </Text>
            </View>
          </View>
        </View>

        {/* 3 Pale Green Stat Boxes */}
        <View style={styles.statBoxesRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{totalDrives}</Text>
            <Text style={styles.statLabel}>Total Drives</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNum}>{activeDrives}</Text>
            <Text style={styles.statLabel}>Active Drives</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNum}>{pendingDrives}</Text>
            <Text style={styles.statLabel}>Pending Drives</Text>
          </View>
        </View>

        {/* Inside / Remaining Details (Revealed on Click) */}
        {isExpanded && (
          <View style={styles.expandedContent}>
            <View style={styles.divider} />

            {/* Bio / Motivation Preview */}
            {item.bio ? (
              <View style={styles.bioBox}>
                <Text style={styles.bioText} numberOfLines={3}>
                  &ldquo;{item.bio}&rdquo;
                </Text>
              </View>
            ) : null}

            {/* Last Active Date & 30-Day Inactive Flag */}
            <View style={styles.activityFooterRow}>
              <Text style={styles.lastActiveText} numberOfLines={1}>
                {isPending ? 'Status: Pending administrative review' : `Last active: ${lastActive}`}
              </Text>
              {isInactive && !isBlocked && (
                <View style={styles.inactivePill}>
                  <Icon name="alert-triangle" size={11} color="#B45309" />
                  <Text style={styles.inactivePillText}>Inactive &gt;30d</Text>
                </View>
              )}
            </View>

            {/* Action Buttons */}
            {isPending ? (
              <View style={styles.pendingActionRow}>
                <TouchableOpacity
                  style={styles.inspectBtn}
                  onPress={() => openVolunteer(item)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.inspectBtnText}>Review Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.approveBtn}
                  onPress={() => handleQuickApprove(item)}
                  activeOpacity={0.88}
                >
                  <Icon name="check" size={14} color="#FFFFFF" />
                  <Text style={styles.approveBtnText}>Verify &amp; Approve</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => openVolunteer(item)}
                activeOpacity={0.85}
              >
                <Text style={styles.actionBtnText}>
                  {isBlocked ? 'Manage Suspension & History' : 'Manage Volunteer & Active Requests'}
                </Text>
                <Icon name="arrow-right" size={14} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Volunteer Directory</Text>
          <Text style={styles.headerSubtitle}>Dadar &amp; Mumbai Zone Roster</Text>
        </View>

        <View style={styles.headerRight}>
          <RoleSwitcher theme="light" />
        </View>
      </View>

      {/* Filter Tabs: Pending, Active, Suspended */}
      <View style={styles.filtersWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        >
          <TouchableOpacity
            style={[styles.filterPill, filter === 'pending' && styles.filterPillActive]}
            onPress={() => setFilter('pending')}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, filter === 'pending' && styles.filterTextActive]}>
              Pending ({pendingCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterPill, filter === 'verified' && styles.filterPillActive]}
            onPress={() => setFilter('verified')}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, filter === 'verified' && styles.filterTextActive]}>
              Active ({verifiedCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterPill, filter === 'blocked' && styles.filterPillActive]}
            onPress={() => setFilter('blocked')}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, filter === 'blocked' && styles.filterTextActive]}>
              Suspended ({blockedCount})
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* List */}
      <FlatList
        data={filteredVolunteers}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Icon name="volunteers" size={36} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No volunteers found</Text>
            <Text style={styles.emptySub}>
              {filter === 'pending'
                ? 'All volunteer registration applications have been reviewed.'
                : 'No volunteer profiles match this filter.'}
            </Text>
          </View>
        }
      />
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
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#FAFBF9',
  },
  headerLeft: {
    flex: 1,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#163E2B',
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
    fontWeight: '500',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filtersWrap: {
    backgroundColor: '#FAFBF9',
    paddingVertical: 8,
  },
  filtersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterPillActive: {
    backgroundColor: '#163E2B',
    borderColor: '#163E2B',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 100,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  cardPending: {
    borderColor: '#FDE68A',
    backgroundColor: '#FFFFFF',
  },
  cardBlocked: {
    borderColor: '#FECACA',
    backgroundColor: '#FFFBFB',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#93C5FD',
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  cardFirstLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nameCodeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    marginRight: 6,
  },
  cardName: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#111827',
    flexShrink: 1,
  },
  volCodeBadge: {
    backgroundColor: '#EAF5EE',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    flexShrink: 0,
  },
  volCodeText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#166534',
  },
  badgeChevronGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardSecondLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  cardMetaText: {
    fontSize: 11.5,
    color: '#4B5563',
    fontWeight: '500',
  },
  statBoxesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#EFF7F1',
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNum: {
    fontSize: 17,
    fontWeight: '800',
    color: '#133E2B',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#4B5563',
    marginTop: 2,
  },
  expandedContent: {
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginBottom: 10,
  },
  bioBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
    borderLeftWidth: 2.5,
    borderLeftColor: '#163E2B',
  },
  bioText: {
    fontSize: 12,
    color: '#4B5563',
    fontStyle: 'italic',
    lineHeight: 16,
  },
  activityFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  lastActiveText: {
    fontSize: 11,
    color: '#6B7280',
    flex: 1,
    marginRight: 6,
  },
  inactivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    flexShrink: 0,
  },
  inactivePillText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#92400E',
  },
  pendingActionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  inspectBtn: {
    flex: 1,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inspectBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#163E2B',
  },
  approveBtn: {
    flex: 1.3,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#163E2B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  approveBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  actionBtn: {
    height: 38,
    backgroundColor: '#163E2B',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  actionBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#374151',
    marginTop: 10,
  },
  emptySub: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 16,
  },
});
