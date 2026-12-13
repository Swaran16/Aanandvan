import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text, RoleSwitcher } from '@/components/common';
import { Icon } from '@/components/common/Icon';
import { ADMIN_CONTACT_PHONE, useApp } from '@/context/AppContext';
import { DashboardPalette } from '@/constants/colors';

export const PlantInfoView: React.FC = () => {
  const { treeInfoList } = useApp();
  const [search, setSearch] = useState('');

  const filteredTrees = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return treeInfoList;
    return treeInfoList.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.scientificName.toLowerCase().includes(q) ||
        t.nativeZone.toLowerCase().includes(q) ||
        t.explanation.toLowerCase().includes(q)
    );
  }, [treeInfoList, search]);

  const handleCallAdmin = async () => {
    const telUrl = `tel:${ADMIN_CONTACT_PHONE.replace(/\s+/g, '')}`;
    try {
      const supported = await Linking.canOpenURL(telUrl);
      if (supported) {
        await Linking.openURL(telUrl);
      } else {
        Alert.alert(
          'Contact Aanandvan Admin',
          `Call us directly at ${ADMIN_CONTACT_PHONE} to plan a plantation on your land.`
        );
      }
    } catch {
      Alert.alert(
        'Contact Aanandvan Admin',
        `Call us directly at ${ADMIN_CONTACT_PHONE} to plan a plantation on your land.`
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Plant Info</Text>
          <Text style={styles.headerSubtitle}>Native Trees &amp; Plantation Guide</Text>
        </View>
        <RoleSwitcher theme="light" />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Note: Got Land? Need to Plant? Contact Us */}
        <View style={styles.landCalloutCard}>
          <View style={styles.calloutTopRow}>
            <View style={styles.calloutIconWrap}>
              <Icon name="plant" size={22} color="#163E2B" />
            </View>
            <View style={styles.calloutTextCol}>
              <Text style={styles.calloutTitle}>Got land? Need to plant?</Text>
              <Text style={styles.calloutBody}>
                Have open land, a housing society garden, or roadside plot? Talk directly with our Aanandvan coordinator to arrange native saplings and volunteers.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.contactBtn}
            activeOpacity={0.85}
            onPress={handleCallAdmin}
          >
            <Icon name="phone" size={16} color="#FFFFFF" />
            <Text style={styles.contactBtnText}>Contact Us ({ADMIN_CONTACT_PHONE})</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchWrap}>
          <Icon name="search" size={16} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search native trees (e.g. Neem, Peepal)..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Icon name="close" size={16} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeading}>Native Tree Directory</Text>
          <Text style={styles.sectionCount}>{filteredTrees.length} species</Text>
        </View>

        {/* Tree Encyclopedia List */}
        {filteredTrees.map((tree) => (
          <TouchableOpacity
            key={tree.id}
            style={styles.treeCard}
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: '/pages/plant-details',
                params: { id: tree.id },
              } as any)
            }
          >
            <View style={styles.treeHeaderRow}>
              <Image
                source={{ uri: tree.photo }}
                style={styles.treePhoto}
                resizeMode="cover"
              />
              <View style={styles.treeTitleCol}>
                <Text style={styles.treeName}>{tree.name}</Text>
                <Text style={styles.treeSci}>{tree.scientificName}</Text>
                <View style={styles.zoneBadge}>
                  <Text style={styles.zoneBadgeText}>{tree.nativeZone}</Text>
                </View>
              </View>
              <Icon
                name="chevron-right"
                size={18}
                color="#4B5563"
              />
            </View>

            <Text style={styles.treeExplanation} numberOfLines={2}>
              {tree.explanation}
            </Text>

            <View style={styles.cardFooterRow}>
              <Text style={styles.viewDetailsText}>View planting &amp; care details</Text>
              <Icon name="arrow-right" size={14} color="#163E2B" />
            </View>
          </TouchableOpacity>
        ))}

        {filteredTrees.length === 0 && (
          <View style={styles.emptyBox}>
            <Icon name="plant" size={32} color="#9CA3AF" />
            <Text style={styles.emptyText}>No matching tree species found.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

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
    paddingBottom: 10,
    backgroundColor: '#FAFBF9',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerLeft: {
    flex: 1,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#163E2B',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 90,
  },
  landCalloutCard: {
    backgroundColor: DashboardPalette.cardSage,
    borderWidth: 1,
    borderColor: DashboardPalette.cardSageBorder,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  calloutTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  calloutIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calloutTextCol: {
    flex: 1,
  },
  calloutTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#163E2B',
    marginBottom: 4,
  },
  calloutBody: {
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
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#111827',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#163E2B',
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  treeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  treeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  treePhoto: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },
  treeTitleCol: {
    flex: 1,
  },
  treeName: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#111827',
  },
  treeSci: {
    fontSize: 12,
    fontStyle: 'italic',
    color: '#6B7280',
    marginTop: 1,
  },
  zoneBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EBF4EF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 5,
  },
  zoneBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#163E2B',
  },
  treeExplanation: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 19,
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 5,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  viewDetailsText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#163E2B',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  emptyText: {
    fontSize: 13.5,
    color: '#6B7280',
  },
});
