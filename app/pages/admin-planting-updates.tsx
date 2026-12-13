/**
 * Admin Planting Updates Screen — Aanandvan
 * Opened when clicking the "Planting updates" Pending Actions KPI on Admin Dashboard.
 *
 * Shows 3 dedicated tabs:
 * - Completed: Volunteer posted 1st plantation activity (marked completed for Admin)
 * - Active: Volunteer accepted & scheduled a drive for an upcoming day
 * - Suspended: Volunteer suspended the request with a reason note (wrong location, no space, etc.)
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
import { Text } from '@/components/common';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/context/AppContext';
import { PlantationRequest } from '@/types';

type TabKey = 'completed' | 'active' | 'suspended';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400&auto=format&fit=crop&q=80';

function isCompletedForAdmin(r: PlantationRequest): boolean {
  return (
    !!r.isPlantationCompletedForAdmin ||
    r.status === 'completed' ||
    !!r.activityReport ||
    !!r.activityUpdate
  );
}

function isActiveScheduled(r: PlantationRequest): boolean {
  return !isCompletedForAdmin(r) && (r.status === 'scheduled' || r.status === 'in_progress');
}

export default function AdminPlantingUpdatesScreen() {
  const { tab: tabParam } = useLocalSearchParams<{ tab?: string }>();
  const { requests } = useApp();
  const [selectedTab, setSelectedTab] = useState<{
    param?: string;
    value: TabKey;
  } | null>(null);

  const paramTab: TabKey | undefined =
    tabParam === 'completed' || tabParam === 'active' || tabParam === 'suspended'
      ? tabParam
      : undefined;
  const activeTab: TabKey =
    (selectedTab && selectedTab.param === tabParam ? selectedTab.value : paramTab) ??
    'completed';
  const setActiveTab = (value: TabKey) =>
    setSelectedTab({ param: tabParam, value });

  const completedList = useMemo(
    () => requests.filter(isCompletedForAdmin),
    [requests]
  );
  const activeList = useMemo(
    () => requests.filter(isActiveScheduled),
    [requests]
  );
  const suspendedList = useMemo(
    () => requests.filter((r) => r.status === 'suspended'),
    [requests]
  );

  const visibleList = useMemo(() => {
    if (activeTab === 'completed') return completedList;
    if (activeTab === 'active') return activeList;
    return suspendedList;
  }, [activeTab, completedList, activeList, suspendedList]);

  const renderCard = ({ item }: { item: PlantationRequest }) => {
    const activity = item.activityReport || item.activityUpdate;
    const thumb =
      activity?.photos?.[0] ||
      activity?.afterPhotos?.[0] ||
      item.areaPhotos?.[0] ||
      FALLBACK_PHOTO;

    const isComp = activeTab === 'completed';
    const isAct = activeTab === 'active';
    const isSusp = activeTab === 'suspended';

    const badge = isComp
      ? { label: 'Completed', bg: '#DCFCE7', fg: '#166534' }
      : isAct
      ? { label: 'Scheduled Drive', bg: '#DBEAFE', fg: '#1E40AF' }
      : { label: 'Suspended', bg: '#FEE2E2', fg: '#B91C1C' };

    return (
      <View style={[styles.card, isSusp && styles.cardSuspended]}>
        <View style={styles.cardTopRow}>
          <Image source={{ uri: thumb }} style={styles.thumb} resizeMode="cover" />

          <View style={styles.cardInfo}>
            <View style={styles.cardMetaRow}>
              <Text style={styles.reqIdText}>#{item.id.toUpperCase()}</Text>
              <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                <Text style={[styles.badgeText, { color: badge.fg }]}>{badge.label}</Text>
              </View>
            </View>

            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.title}
            </Text>

            <View style={styles.locRow}>
              <Icon name="map-pin" size={12} color="#6B7280" />
              <Text style={styles.locText} numberOfLines={1}>
                {item.manualAddress || item.location}
              </Text>
            </View>
          </View>
        </View>

        {/* Tab-specific detail box */}
        {isComp && (
          <View style={styles.completedBox}>
            <View style={styles.detailRow}>
              <Icon name="check-circle" size={14} color="#166534" />
              <Text style={styles.completedHighlight}>
                {activity?.saplingsPlanted || 5} saplings planted
                {activity?.date ? ` • ${activity.date}` : ''}
              </Text>
            </View>
            <Text style={styles.detailSubText}>
              Volunteer: {activity?.volunteerName || item.assignedVolunteerName || 'Vaibhav Shirke'}
            </Text>
            {activity?.notes ? (
              <Text style={styles.notesPreview} numberOfLines={2}>
                &ldquo;{activity.notes}&rdquo;
              </Text>
            ) : null}
          </View>
        )}

        {isAct && (
          <View style={styles.activeBox}>
            <View style={styles.detailRow}>
              <Icon name="calendar" size={14} color="#1E40AF" />
              <Text style={styles.activeHighlight}>
                {item.schedule?.date || 'Scheduled'}
                {item.schedule?.timeSlot ? ` • ${item.schedule.timeSlot}` : ''}
              </Text>
            </View>
            <Text style={styles.detailSubText}>
              Assigned Volunteer: {item.assignedVolunteerName || 'Vaibhav Shirke'}
            </Text>
            {item.schedule?.notes ? (
              <Text style={styles.notesPreview} numberOfLines={2}>
                &ldquo;{item.schedule.notes}&rdquo;
              </Text>
            ) : null}
          </View>
        )}

        {isSusp && (
          <View style={styles.suspendedBox}>
            <View style={styles.detailRow}>
              <Icon name="alert-triangle" size={14} color="#B91C1C" />
              <Text style={styles.suspendedHighlight}>
                Suspended by {item.suspendedByVolunteerName || item.assignedVolunteerName || 'Volunteer'}
                {item.suspendedAt ? ` • ${item.suspendedAt}` : ''}
              </Text>
            </View>
            <Text style={styles.suspendedReasonLabel}>Reason Note:</Text>
            <Text style={styles.suspendedReasonText}>
              {item.suspensionReason || 'No reason provided.'}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.actionBtn, isSusp && styles.actionBtnSuspended]}
          activeOpacity={0.85}
          onPress={() =>
            router.push({
              pathname: isSusp ? '/pages/admin-review-request' : '/pages/request-details',
              params: { id: item.id },
            } as any)
          }
        >
          <Text style={styles.actionBtnText}>
            {isSusp ? 'Review Suspension & Take Action' : 'View Full Details'}
          </Text>
          <Icon name="arrow-right" size={14} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    );
  };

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
        <View style={styles.headerTextCol}>
          <Text style={styles.headerTitle}>Planting Updates</Text>
          <Text style={styles.headerSubtitle}>
            Completed drives, scheduled visits &amp; suspended spots
          </Text>
        </View>
      </View>

      {/* Filter Tabs: Completed, Active, Suspended */}
      <View style={styles.filtersWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        >
          <TouchableOpacity
            style={[styles.filterPill, activeTab === 'completed' && styles.filterPillActive]}
            onPress={() => setActiveTab('completed')}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, activeTab === 'completed' && styles.filterTextActive]}>
              Completed ({completedList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterPill, activeTab === 'active' && styles.filterPillActive]}
            onPress={() => setActiveTab('active')}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, activeTab === 'active' && styles.filterTextActive]}>
              Active ({activeList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterPill, activeTab === 'suspended' && styles.filterPillActive]}
            onPress={() => setActiveTab('suspended')}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, activeTab === 'suspended' && styles.filterTextActive]}>
              Suspended ({suspendedList.length})
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <FlatList
        data={visibleList}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Icon
              name={
                activeTab === 'suspended'
                  ? 'alert-triangle'
                  : activeTab === 'active'
                  ? 'calendar'
                  : 'check-circle'
              }
              size={36}
              color="#9CA3AF"
            />
            <Text style={styles.emptyTitle}>
              {activeTab === 'completed'
                ? 'No completed plantations yet'
                : activeTab === 'active'
                ? 'No upcoming scheduled drives'
                : 'No suspended requests'}
            </Text>
            <Text style={styles.emptySub}>
              {activeTab === 'completed'
                ? 'Once a volunteer uploads their first plantation activity, it will appear here.'
                : activeTab === 'active'
                ? 'Scheduled drives accepted by volunteers for upcoming dates will appear here.'
                : 'Requests flagged by volunteers for wrong location or space issues will appear here.'}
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
  headerTextCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#163E2B',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 1,
  },
  filtersWrap: {
    backgroundColor: '#FAFBF9',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filtersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterPillActive: {
    backgroundColor: '#163E2B',
    borderColor: '#163E2B',
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#374151',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 48,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardSuspended: {
    borderColor: '#FECACA',
    backgroundColor: '#FFFDFD',
  },
  cardTopRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  thumb: {
    width: 66,
    height: 66,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  reqIdText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#6B7280',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
    marginTop: 2,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locText: {
    fontSize: 12,
    color: '#4B5563',
    flex: 1,
  },
  completedBox: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  activeBox: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  suspendedBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  completedHighlight: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#166534',
    flex: 1,
  },
  activeHighlight: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1E40AF',
    flex: 1,
  },
  suspendedHighlight: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#991B1B',
    flex: 1,
  },
  detailSubText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  notesPreview: {
    fontSize: 12,
    fontStyle: 'italic',
    color: '#4B5563',
    marginTop: 4,
    lineHeight: 17,
  },
  suspendedReasonLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#991B1B',
    marginTop: 4,
  },
  suspendedReasonText: {
    fontSize: 12.5,
    color: '#7F1D1D',
    lineHeight: 18,
    marginTop: 2,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#163E2B',
    borderRadius: 10,
    paddingVertical: 10,
  },
  actionBtnSuspended: {
    backgroundColor: '#991B1B',
  },
  actionBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 54,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#374151',
    marginTop: 10,
  },
  emptySub: {
    fontSize: 12.5,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
});
