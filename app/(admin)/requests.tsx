/**
 * Admin Plantation Requests Screen — Aanandvan
 *
 * Dedicated pipeline for admin triage:
 * - Sleek filter tabs (Pending, Active, Clarification)
 * - Prioritized request listing
 * - Citizen details, assigned volunteer info, area photos strip, and direct review navigation
 */

import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, RoleSwitcher } from '@/components/common';
import { Icon } from '@/components/common/Icon';
import { AdminTakeoverModal } from '@/components/admin/AdminTakeoverModal';
import { useApp } from '@/context/AppContext';
import { PlantationRequest } from '@/types';

type FilterKey = 'pending' | 'active' | 'clarification';

const FALLBACK_PHOTOS = [
  'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1448375240586-882707db888b?w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=300&auto=format&fit=crop',
];

const isActivePipeline = (r: PlantationRequest) => {
  const isCompletedForAdmin =
    !!r.isPlantationCompletedForAdmin ||
    r.status === 'completed' ||
    !!r.activityReport ||
    !!r.activityUpdate;
  return (
    !isCompletedForAdmin &&
    (r.status === 'verified' ||
      r.status === 'assigned' ||
      r.status === 'scheduled' ||
      r.status === 'in_progress')
  );
};

export default function AdminRequestsScreen() {
  const { filter: filterParam } = useLocalSearchParams<{ filter?: string }>();
  const { requests, adminTakeoverRequest } = useApp();
  const [takeoverTarget, setTakeoverTarget] = useState<PlantationRequest | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<{
    param?: string;
    value: FilterKey;
  } | null>(null);

  const paramFilter: FilterKey | undefined =
    filterParam === 'pending' || filterParam === 'active' || filterParam === 'clarification'
      ? filterParam
      : undefined;
  const filter: FilterKey =
    (selectedFilter && selectedFilter.param === filterParam
      ? selectedFilter.value
      : paramFilter) ?? 'pending';
  const setFilter = (value: FilterKey) =>
    setSelectedFilter({ param: filterParam, value });

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const activeCount = requests.filter(isActivePipeline).length;
  const clarificationCount = requests.filter((r) => r.status === 'needs_info').length;

  const filteredRequests = useMemo(() => {
    if (filter === 'pending') {
      return requests.filter((r) => r.status === 'pending');
    }
    if (filter === 'active') {
      return requests.filter(isActivePipeline);
    }
    return requests.filter((r) => r.status === 'needs_info');
  }, [requests, filter]);

  const handleConfirmTakeover = (note: string) => {
    if (!takeoverTarget) return;
    const reqId = takeoverTarget.id;
    setTakeoverTarget(null);
    adminTakeoverRequest(reqId, note);
    router.push({
      pathname: '/pages/upload-activity',
      params: { id: reqId },
    } as any);
  };

  const renderCard = ({ item }: { item: PlantationRequest }) => {
    const photos = [...(item.areaPhotos ?? []), ...(item.landmarkPhotos ?? []), ...FALLBACK_PHOTOS].slice(
      0,
      4
    );

    const isPending = item.status === 'pending';
    const isVerifiedUnassigned = item.status === 'verified';
    const isNeedsInfo = item.status === 'needs_info';
    const canTakeOver = !item.isTakenOverByAdmin && !isNeedsInfo;

    return (
      <View style={[styles.card, isPending && styles.cardPending]}>
        {/* Photo Strip */}
        <View style={styles.photosStrip}>
          {photos.map((uri, idx) => (
            <View key={`${item.id}-ph-${idx}`} style={styles.stripCell}>
              <Image source={{ uri }} style={styles.stripImg} resizeMode="cover" />
            </View>
          ))}
        </View>

        <View style={styles.cardHeaderRow}>
          <Text style={styles.reqIdText}>#{item.id.toUpperCase()}</Text>
          <View
            style={[
              styles.statusBadge,
              isPending
                ? { backgroundColor: '#FEF3C7' }
                : isNeedsInfo
                ? { backgroundColor: '#FEE2E2' }
                : isVerifiedUnassigned
                ? { backgroundColor: '#E0F2FE' }
                : { backgroundColor: '#DCFCE7' },
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                isPending
                  ? { color: '#92400E' }
                  : isNeedsInfo
                  ? { color: '#B91C1C' }
                  : isVerifiedUnassigned
                  ? { color: '#0369A1' }
                  : { color: '#166534' },
              ]}
            >
              {isPending
                ? 'Pending Review'
                : isNeedsInfo
                ? 'Clarification Needed'
                : isVerifiedUnassigned
                ? 'Verified • Open for Volunteers'
                : item.isTakenOverByAdmin
                ? 'Admin Squad Assigned'
                : item.status === 'scheduled'
                ? 'Scheduled by Volunteer'
                : 'Assigned to Volunteer'}
            </Text>
          </View>
        </View>

        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.cardLocation} numberOfLines={1}>
          📍 {item.manualAddress || item.location}
        </Text>
        <Text style={styles.cardDesc} numberOfLines={2}>
          &ldquo;{item.description}&rdquo;
        </Text>

        <View style={styles.submitterRow}>
          <Image
            source={{
              uri:
                item.citizenAvatar ||
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
            }}
            style={styles.citizenAvatar}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.submittedBy}>Submitted by: {item.citizenName || 'Kartik Vichare'}</Text>
            <Text style={styles.submittedDate}>
              {item.assignedVolunteerName
                ? `Assigned to: ${item.assignedVolunteerName} • ${item.createdAt}`
                : `${item.createdAt} • Dadar Ward`}
            </Text>
          </View>
        </View>

        {isNeedsInfo && item.adminClarificationNotes ? (
          <View style={styles.clarifyNoteBox}>
            <Text style={styles.clarifyNoteLabel}>Clarification Requested:</Text>
            <Text style={styles.clarifyNoteText}>{item.adminClarificationNotes}</Text>
          </View>
        ) : null}

        {item.isTakenOverByAdmin && item.adminTakeoverNote ? (
          <View style={styles.takeoverNoteBox}>
            <Text style={styles.takeoverNoteLabel}>Admin Takeover Note:</Text>
            <Text style={styles.takeoverNoteText}>{item.adminTakeoverNote}</Text>
          </View>
        ) : null}

        {/* Buttons Row */}
        <View style={styles.cardActionsRow}>
          <TouchableOpacity
            style={styles.reviewBtn}
            onPress={() =>
              router.push({
                pathname: '/pages/admin-review-request',
                params: { id: item.id },
              } as any)
            }
            activeOpacity={0.85}
          >
            <Text style={styles.reviewBtnText}>
              {isPending ? 'Review & Verify Spot' : 'View Full Details'}
            </Text>
          </TouchableOpacity>

          {/* Admin Takeover Button (for pending, verified, or volunteer-assigned requests) */}
          {canTakeOver && (
            <TouchableOpacity
              style={styles.takeoverBtn}
              onPress={() => setTakeoverTarget(item)}
              activeOpacity={0.85}
            >
              <Icon name="plant" size={14} color="#FFFFFF" />
              <Text style={styles.takeoverBtnText}>Take Over</Text>
            </TouchableOpacity>
          )}

          {/* Upload Update if Admin already took over */}
          {item.isTakenOverByAdmin && (
            <TouchableOpacity
              style={styles.takeoverBtn}
              onPress={() =>
                router.push({
                  pathname: '/pages/upload-activity',
                  params: { id: item.id },
                } as any)
              }
              activeOpacity={0.85}
            >
              <Icon name="camera" size={14} color="#FFFFFF" />
              <Text style={styles.takeoverBtnText}>Upload Update</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Plantation Requests</Text>
          <Text style={styles.headerSubtitle}>
            {requests.length} Total Requests{pendingCount > 0 ? ` • ${pendingCount} Awaiting Review` : ''} • Dadar Ward
          </Text>
        </View>

        <View style={styles.headerRight}>
          <RoleSwitcher theme="light" />
        </View>
      </View>

      {/* Filter Tabs: Pending, Active, Clarification */}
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
            style={[styles.filterPill, filter === 'active' && styles.filterPillActive]}
            onPress={() => setFilter('active')}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, filter === 'active' && styles.filterTextActive]}>
              Active ({activeCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterPill, filter === 'clarification' && styles.filterPillActive]}
            onPress={() => setFilter('clarification')}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, filter === 'clarification' && styles.filterTextActive]}>
              Clarification ({clarificationCount})
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <FlatList
        data={filteredRequests}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No requests match this filter.</Text>
          </View>
        }
      />

      <AdminTakeoverModal
        visible={takeoverTarget !== null}
        requestTitle={takeoverTarget?.title || ''}
        assignedVolunteerName={
          takeoverTarget?.assignedVolunteerId !== 'admin-team'
            ? takeoverTarget?.assignedVolunteerName
            : undefined
        }
        onConfirmTakeover={handleConfirmTakeover}
        onClose={() => setTakeoverTarget(null)}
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
    paddingBottom: 12,
    backgroundColor: '#FAFBF9',
  },
  headerLeft: {
    flex: 1,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#163E2B',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filtersWrap: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FAFBF9',
    paddingVertical: 6,
  },
  filtersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterPillActive: {
    backgroundColor: '#163E2B',
    borderColor: '#163E2B',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4B5563',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 100,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardPending: {
    borderColor: '#FDE68A',
  },
  photosStrip: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  stripCell: {
    flex: 1,
    aspectRatio: 1.2,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  stripImg: {
    width: '100%',
    height: '100%',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  reqIdText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 3,
  },
  cardLocation: {
    fontSize: 12,
    color: '#4B5563',
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  submitterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    marginBottom: 12,
  },
  citizenAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  submittedBy: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
  submittedDate: {
    fontSize: 11,
    color: '#6B7280',
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  reviewBtn: {
    flex: 1,
    height: 38,
    borderRadius: 6,
    backgroundColor: '#163E2B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  takeoverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 38,
    borderRadius: 6,
    backgroundColor: '#166534',
  },
  takeoverBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  clarifyNoteBox: {
    backgroundColor: '#FEF2F2',
    borderLeftWidth: 3,
    borderLeftColor: '#DC2626',
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  clarifyNoteLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#991B1B',
    marginBottom: 2,
  },
  clarifyNoteText: {
    fontSize: 12,
    color: '#7F1D1D',
    lineHeight: 16,
  },
  takeoverNoteBox: {
    backgroundColor: '#EBF4EF',
    borderLeftWidth: 3,
    borderLeftColor: '#163E2B',
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  takeoverNoteLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#163E2B',
    marginBottom: 2,
  },
  takeoverNoteText: {
    fontSize: 12,
    color: '#1F2937',
    lineHeight: 16,
  },
  emptyBox: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
  },
});
