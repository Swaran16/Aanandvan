import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text } from '@/components/common/Text';
import { Icon, IconName } from '@/components/common/Icon';
import { DashboardPalette } from '@/constants/colors';
import { useApp } from '@/context/AppContext';

type CityModalType = 'trees' | 'volunteers' | 'aqi' | 'breaths' | null;

const CITY_AQI_DATA: { city: string; aqi: number; status: string }[] = [
  { city: 'Shivaji Park, Mumbai', aqi: 64, status: 'Satisfactory' },
  { city: 'Dadar West, Mumbai', aqi: 72, status: 'Satisfactory' },
  { city: 'Prabhadevi, Mumbai', aqi: 74, status: 'Satisfactory' },
  { city: 'Matunga East, Mumbai', aqi: 78, status: 'Satisfactory' },
  { city: 'Wadala, Mumbai', aqi: 89, status: 'Moderate' },
  { city: 'Bandra West, Mumbai', aqi: 84, status: 'Moderate' },
];

// Historical baseline trees distributed across active zones (sums to 312)
const BASE_ZONE_TREES: { city: string; keywords: string[]; baseTrees: number }[] = [
  { city: 'Shivaji Park, Mumbai', keywords: ['shivaji park'], baseTrees: 86 },
  { city: 'Dadar West, Mumbai', keywords: ['dadar'], baseTrees: 68 },
  { city: 'Prabhadevi, Mumbai', keywords: ['prabhadevi'], baseTrees: 52 },
  { city: 'Matunga East, Mumbai', keywords: ['matunga'], baseTrees: 44 },
  { city: 'Wadala, Mumbai', keywords: ['wadala'], baseTrees: 34 },
  { city: 'Bandra West, Mumbai', keywords: ['bandra'], baseTrees: 28 },
];

function resolveZoneName(rawLocation?: string): string {
  const loc = (rawLocation || '').trim();
  const lower = loc.toLowerCase();
  const matched = BASE_ZONE_TREES.find((zone) =>
    zone.keywords.some((kw) => lower.includes(kw))
  );
  return matched ? matched.city : loc || 'Dadar West, Mumbai';
}

export const CommunityOverviewSection: React.FC = () => {
  const { requests, volunteers } = useApp();
  const [modalType, setModalType] = useState<CityModalType>(null);

  const activeVolunteers = volunteers.filter((v) => v.status === 'verified' && !v.isBlocked);
  const activeVolunteersCount = activeVolunteers.length;

  const totalTreesPlanted = requests.reduce(
    (acc, r) => acc + (r.activityUpdate?.saplingsPlanted || (r.status === 'completed' ? 5 : 0)),
    312
  );

  // Formula: total number of trees planted / 2 (2 trees per person)
  const infiniteBreathsCount = Math.floor(totalTreesPlanted / 2);

  const avgAqi = useMemo(() => {
    const sum = CITY_AQI_DATA.reduce((acc, c) => acc + c.aqi, 0);
    return Math.round(sum / CITY_AQI_DATA.length);
  }, []);

  const locationTreeStats = useMemo(() => {
    const map = new Map<string, number>();
    BASE_ZONE_TREES.forEach((z) => map.set(z.city, z.baseTrees));

    requests.forEach((r) => {
      const planted =
        r.activityUpdate?.saplingsPlanted || (r.status === 'completed' ? 5 : 0);
      if (planted > 0) {
        const zone = resolveZoneName(r.location);
        map.set(zone, (map.get(zone) || 0) + planted);
      }
    });

    return Array.from(map.entries())
      .map(([city, trees]) => ({
        city,
        trees,
        breaths: Math.floor(trees / 2),
      }))
      .sort((a, b) => b.trees - a.trees);
  }, [requests]);

  const volunteerCityBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    activeVolunteers.forEach((v) => {
      const city = v.city || 'Dadar, Mumbai';
      map.set(city, (map.get(city) || 0) + 1);
    });
    // Ensure key zone cities always show if empty
    const defaults = ['Dadar, Mumbai', 'Matunga East, Mumbai', 'Prabhadevi, Mumbai'];
    defaults.forEach((d) => {
      if (!map.has(d)) map.set(d, 0);
    });
    return Array.from(map.entries())
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count);
  }, [activeVolunteers]);

  const modalMeta = useMemo<{
    icon: IconName;
    title: string;
    subtitle: string;
    rows: { key: string; city: string; sub?: string; value: string | number }[];
  } | null>(() => {
    switch (modalType) {
      case 'trees':
        return {
          icon: 'plant',
          title: 'Location-wise Trees Planted',
          subtitle: `Total ${totalTreesPlanted.toLocaleString()} native trees planted across Aanandvan locations`,
          rows: locationTreeStats.map((item) => ({
            key: item.city,
            city: item.city,
            sub: `${item.breaths.toLocaleString()} breaths supported`,
            value: item.trees.toLocaleString(),
          })),
        };
      case 'breaths':
        return {
          icon: 'sun',
          title: 'Location-wise Infinite Breaths',
          subtitle: `Formula: Trees Planted ÷ 2 (2 trees per person) • Total ${infiniteBreathsCount.toLocaleString()}`,
          rows: locationTreeStats.map((item) => ({
            key: item.city,
            city: item.city,
            sub: `${item.trees.toLocaleString()} trees planted (2 trees/person)`,
            value: item.breaths.toLocaleString(),
          })),
        };
      case 'aqi':
        return {
          icon: 'sun',
          title: 'City-wise AQI Index',
          subtitle: 'Live air quality index across active Aanandvan zones',
          rows: CITY_AQI_DATA.map((item) => ({
            key: item.city,
            city: item.city,
            sub: item.status,
            value: item.aqi,
          })),
        };
      case 'volunteers':
        return {
          icon: 'volunteers',
          title: 'Volunteers by City',
          subtitle: 'Verified volunteers active across city zones',
          rows: volunteerCityBreakdown.map((item) => ({
            key: item.city,
            city: item.city,
            value: item.count,
          })),
        };
      default:
        return null;
    }
  }, [modalType, totalTreesPlanted, infiniteBreathsCount, locationTreeStats, volunteerCityBreakdown]);

  return (
    <>
      <Text style={styles.sectionHeading}>Community overview</Text>
      <View style={styles.overviewGrid}>
        {/* Row 1: Trees Planted & Active Volunteers */}
        <View style={styles.overviewRow}>
          {/* Trees Planted (Pastel Sage Green - Clickable for Location Breakdown) */}
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => setModalType('trees')}
            style={[
              styles.overviewCard,
              {
                backgroundColor: DashboardPalette.overviewSage,
                borderColor: DashboardPalette.overviewSageBorder,
                borderWidth: 1,
              },
            ]}
          >
            <View style={styles.overviewTopRow}>
              <Text style={styles.overviewNumber}>{totalTreesPlanted.toLocaleString()}</Text>
              <Icon name="arrow-up-right" size={16} color={DashboardPalette.overviewArrow} />
            </View>
            <Text style={styles.overviewTitle}>Trees Planted</Text>
            <Text style={styles.overviewSub}>Tap for location data</Text>
          </TouchableOpacity>

          {/* Active Volunteers (Pastel Blue - Clickable for City Breakdown) */}
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => setModalType('volunteers')}
            style={[
              styles.overviewCard,
              {
                backgroundColor: DashboardPalette.overviewBlue,
                borderColor: DashboardPalette.overviewBlueBorder,
                borderWidth: 1,
              },
            ]}
          >
            <View style={styles.overviewTopRow}>
              <Text style={styles.overviewNumber}>{activeVolunteersCount}</Text>
              <Icon name="arrow-up-right" size={16} color={DashboardPalette.overviewArrow} />
            </View>
            <Text style={styles.overviewTitle}>Active Volunteers</Text>
            <Text style={styles.overviewSub}>Tap for city breakdown</Text>
          </TouchableOpacity>
        </View>

        {/* Row 2: AQI & Infinite Breaths */}
        <View style={styles.overviewRow}>
          {/* AQI (Pastel Lime - Clickable for City Breakdown) */}
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => setModalType('aqi')}
            style={[
              styles.overviewCard,
              {
                backgroundColor: DashboardPalette.overviewLime,
                borderColor: DashboardPalette.overviewLimeBorder,
                borderWidth: 1,
              },
            ]}
          >
            <View style={styles.overviewTopRow}>
              <Text style={styles.overviewNumber}>{avgAqi}</Text>
              <Icon name="arrow-up-right" size={16} color={DashboardPalette.overviewArrow} />
            </View>
            <Text style={styles.overviewTitle}>AQI</Text>
            <Text style={styles.overviewSub}>Tap for city AQI</Text>
          </TouchableOpacity>

          {/* Infinite Breaths (Pastel Mint/Sage - Clickable for Location Breakdown) */}
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => setModalType('breaths')}
            style={[
              styles.overviewCard,
              {
                backgroundColor: '#E3F2EA',
                borderColor: '#C4E2D1',
                borderWidth: 1,
              },
            ]}
          >
            <View style={styles.overviewTopRow}>
              <Text style={styles.overviewNumber}>{infiniteBreathsCount.toLocaleString()}</Text>
              <Icon name="arrow-up-right" size={16} color={DashboardPalette.overviewArrow} />
            </View>
            <Text style={styles.overviewTitle}>Infinite Breaths</Text>
            <Text style={styles.overviewSub}>Tap for location data</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* City-wise / Location-wise Breakdown Modal */}
      <Modal
        visible={modalMeta !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setModalType(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {modalMeta && (
              <>
                <View style={styles.modalHeader}>
                  <View style={styles.modalHeaderLeft}>
                    <Icon name={modalMeta.icon} size={18} color="#163E2B" />
                    <Text style={styles.modalTitle}>{modalMeta.title}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setModalType(null)}
                    style={styles.closeBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Icon name="close" size={18} color="#374151" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.modalSubtitle}>{modalMeta.subtitle}</Text>

                <ScrollView style={styles.modalList} showsVerticalScrollIndicator={false}>
                  {modalMeta.rows.map((row) => (
                    <View key={row.key} style={styles.cityRow}>
                      <View style={styles.cityLeft}>
                        <Icon name="map-pin" size={14} color="#163E2B" />
                        <View style={styles.cityTextCol}>
                          <Text style={styles.cityName}>{row.city}</Text>
                          {row.sub ? <Text style={styles.citySub}>{row.sub}</Text> : null}
                        </View>
                      </View>
                      <View style={styles.rightNumBadge}>
                        <Text style={styles.rightNumText}>{row.value}</Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>

                <TouchableOpacity
                  style={styles.modalCloseCta}
                  onPress={() => setModalType(null)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.modalCloseCtaText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#163E2B',
    marginBottom: 12,
    marginTop: 4,
  },
  overviewGrid: {
    gap: 12,
    marginBottom: 22,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 12,
  },
  overviewCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    minHeight: 96,
    justifyContent: 'space-between',
  },
  overviewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overviewNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.4,
  },
  overviewTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
    marginTop: 6,
  },
  overviewSub: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
    marginTop: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#163E2B',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 14,
  },
  modalList: {
    maxHeight: 290,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  cityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 10,
  },
  cityTextCol: {
    flex: 1,
  },
  cityName: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#111827',
  },
  citySub: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  rightNumBadge: {
    backgroundColor: '#EBF4EF',
    borderWidth: 1,
    borderColor: '#C9E2D4',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    minWidth: 42,
    alignItems: 'center',
  },
  rightNumText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#163E2B',
  },
  modalCloseCta: {
    marginTop: 14,
    backgroundColor: '#163E2B',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  modalCloseCtaText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
