/**
 * Plant Details Screen — Aanandvan
 * Displays full botanical, ecological, and planting/care information
 * when a user taps a tree card on the Plant Info screen.
 */

import React, { useMemo } from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from '@/components/common';
import { Icon, IconName } from '@/components/common/Icon';
import { ADMIN_CONTACT_PHONE, useApp } from '@/context/AppContext';
import { DashboardPalette } from '@/constants/colors';

interface CareDetailItem {
  label: string;
  value: string;
  icon: IconName;
}

function getCareIcon(label: string): IconName {
  const lower = label.toLowerCase();
  if (lower.includes('sun') || lower.includes('light')) return 'sun';
  if (lower.includes('water') || lower.includes('moist')) return 'water';
  if (lower.includes('spac') || lower.includes('dist')) return 'grid';
  if (lower.includes('soil') || lower.includes('ground')) return 'plant';
  return 'info';
}

function parseCareInfo(careInfo: string): CareDetailItem[] {
  const segments = careInfo
    .split('•')
    .map((part) => part.trim())
    .filter(Boolean);

  if (segments.length <= 1 && !careInfo.includes(':')) {
    return [];
  }

  const parsed: CareDetailItem[] = [];
  for (const segment of segments) {
    const colonIdx = segment.indexOf(':');
    if (colonIdx > 0 && colonIdx < 32) {
      const label = segment.slice(0, colonIdx).trim();
      const value = segment.slice(colonIdx + 1).trim();
      if (label && value) {
        parsed.push({
          label,
          value,
          icon: getCareIcon(label),
        });
      }
    }
  }

  return parsed;
}

export default function PlantDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { treeInfoList } = useApp();

  const tree = useMemo(() => {
    if (!id) return treeInfoList[0];
    return treeInfoList.find((item) => item.id === id);
  }, [id, treeInfoList]);

  const careItems = useMemo(
    () => (tree ? parseCareInfo(tree.careInfo) : []),
    [tree]
  );

  const handleCallAdmin = async () => {
    const telUrl = `tel:${ADMIN_CONTACT_PHONE.replace(/\s+/g, '')}`;
    try {
      const supported = await Linking.canOpenURL(telUrl);
      if (supported) {
        await Linking.openURL(telUrl);
      } else {
        Alert.alert(
          'Contact Aanandvan Admin',
          `Call us directly at ${ADMIN_CONTACT_PHONE} to plan a plantation with ${tree?.name ?? 'native saplings'}.`
        );
      }
    } catch {
      Alert.alert(
        'Contact Aanandvan Admin',
        `Call us directly at ${ADMIN_CONTACT_PHONE} to plan a plantation with ${tree?.name ?? 'native saplings'}.`
      );
    }
  };

  if (!tree) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Icon name="chevron-left" size={22} color="#163E2B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Plant Details</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.emptyState}>
          <Icon name="plant" size={38} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>Plant information not found</Text>
          <Text style={styles.emptySubtitle}>
            This species may have been removed or is unavailable.
          </Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={() => router.back()}>
            <Text style={styles.emptyBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Icon name="chevron-left" size={22} color="#163E2B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Plant Details
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        <Image
          source={{ uri: tree.photo }}
          style={styles.heroImage}
          resizeMode="cover"
        />

        <View style={styles.contentWrap}>
          {/* Zone Badge & Date */}
          <View style={styles.badgeRow}>
            <View style={styles.zonePill}>
              <Icon name="map-pin" size={12} color="#163E2B" />
              <Text style={styles.zonePillText}>{tree.nativeZone}</Text>
            </View>
            <Text style={styles.addedDateText}>Updated {tree.createdAt}</Text>
          </View>

          {/* Common & Scientific Name */}
          <Text style={styles.treeName}>{tree.name}</Text>
          <Text style={styles.scientificName}>{tree.scientificName}</Text>

          {/* Quick Reference Card */}
          <View style={styles.metaCard}>
            <View style={styles.metaItem}>
              <View style={styles.metaIconCircle}>
                <Icon name="tree" size={16} color="#163E2B" />
              </View>
              <View style={styles.metaTextCol}>
                <Text style={styles.metaLabel}>Botanical Name</Text>
                <Text style={styles.metaValueItalic}>{tree.scientificName}</Text>
              </View>
            </View>

            <View style={styles.metaDivider} />

            <View style={styles.metaItem}>
              <View style={styles.metaIconCircle}>
                <Icon name="map-pin" size={16} color="#163E2B" />
              </View>
              <View style={styles.metaTextCol}>
                <Text style={styles.metaLabel}>Recommended Plantation Zone</Text>
                <Text style={styles.metaValue}>{tree.nativeZone}</Text>
              </View>
            </View>

            <View style={styles.metaDivider} />

            <View style={styles.metaItem}>
              <View style={styles.metaIconCircle}>
                <Icon name="shield" size={16} color="#163E2B" />
              </View>
              <View style={styles.metaTextCol}>
                <Text style={styles.metaLabel}>Curated By</Text>
                <Text style={styles.metaValue}>
                  {tree.addedBy} • {tree.createdAt}
                </Text>
              </View>
            </View>
          </View>

          {/* Overview & Ecological Benefits */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeading}>About &amp; Ecological Benefits</Text>
            <View style={styles.overviewCard}>
              <Text style={styles.explanationText}>{tree.explanation}</Text>
            </View>
          </View>

          {/* Planting & Care Guide */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeading}>Planting &amp; Care Guide</Text>
            {careItems.length > 0 ? (
              <View style={styles.careList}>
                {careItems.map((item, idx) => (
                  <View key={`${item.label}-${idx}`} style={styles.careItemCard}>
                    <View style={styles.careIconWrap}>
                      <Icon name={item.icon} size={17} color="#163E2B" />
                    </View>
                    <View style={styles.careTextCol}>
                      <Text style={styles.careLabel}>{item.label}</Text>
                      <Text style={styles.careValue}>{item.value}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.careFallbackBox}>
                <Text style={styles.careFallbackText}>{tree.careInfo}</Text>
              </View>
            )}
          </View>

          {/* Plantation Callout */}
          <View style={styles.ctaCard}>
            <View style={styles.ctaRow}>
              <View style={styles.ctaIconWrap}>
                <Icon name="plant" size={20} color="#163E2B" />
              </View>
              <View style={styles.ctaTextCol}>
                <Text style={styles.ctaTitle}>Interested in planting {tree.name}?</Text>
                <Text style={styles.ctaBody}>
                  Reach out to our Aanandvan team to check sapling availability and site suitability.
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.contactBtn}
              activeOpacity={0.85}
              onPress={handleCallAdmin}
            >
              <Icon name="phone" size={16} color="#FFFFFF" />
              <Text style={styles.contactBtnText}>
                Contact Coordinator ({ADMIN_CONTACT_PHONE})
              </Text>
            </TouchableOpacity>
          </View>
        </View>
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
  headerSpacer: {
    width: 36,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 48,
  },
  heroImage: {
    width: '100%',
    height: 240,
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
    gap: 8,
  },
  zonePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EBF4EF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  zonePillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#163E2B',
  },
  addedDateText: {
    fontSize: 11.5,
    color: '#6B7280',
    fontWeight: '500',
  },
  treeName: {
    fontSize: 23,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 29,
  },
  scientificName: {
    fontSize: 14.5,
    fontStyle: 'italic',
    color: '#4B5563',
    marginTop: 3,
    marginBottom: 16,
  },
  metaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 20,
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
  metaValueItalic: {
    fontSize: 13.5,
    color: '#111827',
    fontWeight: '600',
    fontStyle: 'italic',
    marginTop: 2,
  },
  metaDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 6,
  },
  sectionBlock: {
    marginBottom: 20,
  },
  sectionHeading: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#163E2B',
    marginBottom: 10,
  },
  overviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  explanationText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
  },
  careList: {
    gap: 10,
  },
  careItemCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#F3F7F4',
    borderRadius: 12,
    padding: 13,
    borderLeftWidth: 3,
    borderLeftColor: '#163E2B',
  },
  careIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  careTextCol: {
    flex: 1,
  },
  careLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#163E2B',
    marginBottom: 2,
  },
  careValue: {
    fontSize: 13.5,
    color: '#1F2937',
    lineHeight: 20,
  },
  careFallbackBox: {
    backgroundColor: '#F3F7F4',
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#163E2B',
  },
  careFallbackText: {
    fontSize: 13.5,
    color: '#1F2937',
    lineHeight: 21,
  },
  ctaCard: {
    backgroundColor: DashboardPalette.cardSage,
    borderWidth: 1,
    borderColor: DashboardPalette.cardSageBorder,
    borderRadius: 16,
    padding: 16,
    marginTop: 4,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  ctaIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaTextCol: {
    flex: 1,
  },
  ctaTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#163E2B',
    marginBottom: 3,
  },
  ctaBody: {
    fontSize: 12.5,
    color: '#1F2937',
    lineHeight: 18,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#163E2B',
    borderRadius: 12,
    paddingVertical: 12,
  },
  contactBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginTop: 4,
  },
  emptySubtitle: {
    fontSize: 13.5,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: 12,
    backgroundColor: '#163E2B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
