/**
 * Admin Plant Info Management Screen — Aanandvan
 * Allows Admin to add new tree species (name, scientific name, photo, explanation, care info)
 * which immediately appear in the Plant Info tab for Citizens and Volunteers.
 */

import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text } from '@/components/common';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/context/AppContext';

const TREE_PHOTOS = [
  'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=700&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1511497584788-876760111969?w=700&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=700&auto=format&fit=crop&q=80',
];

export default function AdminPlantInfoScreen() {
  const { treeInfoList, addTreeInfo } = useApp();

  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [nativeZone, setNativeZone] = useState('Avenue Roads & Parks');
  const [explanation, setExplanation] = useState('');
  const [careInfo, setCareInfo] = useState('');
  const [photoIdx, setPhotoIdx] = useState(0);

  const handleSaveTree = () => {
    if (!name.trim() || !explanation.trim()) {
      Alert.alert('Missing Details', 'Please provide at least the tree name and explanation.');
      return;
    }

    addTreeInfo({
      name: name.trim(),
      scientificName: scientificName.trim() || 'Native Species',
      nativeZone: nativeZone.trim() || 'Urban Canopy',
      explanation: explanation.trim(),
      careInfo:
        careInfo.trim() ||
        'Sunlight: Full sun • Watering: Twice weekly for first 12 months • Soil: Well-drained garden soil.',
      photo: TREE_PHOTOS[photoIdx % TREE_PHOTOS.length],
    });

    setName('');
    setScientificName('');
    setExplanation('');
    setCareInfo('');
    setModalVisible(false);
    Alert.alert(
      'Tree Info Added! 🌳',
      'This species is now visible in the Plant Info tab for Citizens and Volunteers.'
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="chevron-left" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Plant Info Catalog</Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={styles.topAddBtn}
        >
          <Icon name="plus" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
        >
          <Icon name="plus" size={18} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Add New Tree Info</Text>
        </TouchableOpacity>

        {treeInfoList.map((tree) => (
          <TouchableOpacity
            key={tree.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: '/pages/plant-details',
                params: { id: tree.id },
              } as any)
            }
          >
            <View style={styles.cardHeader}>
              <Image source={{ uri: tree.photo }} style={styles.thumb} resizeMode="cover" />
              <View style={styles.titleCol}>
                <Text style={styles.treeName}>{tree.name}</Text>
                <Text style={styles.sciName}>{tree.scientificName}</Text>
                <View style={styles.zoneBadge}>
                  <Text style={styles.zoneText}>{tree.nativeZone}</Text>
                </View>
              </View>
              <Icon name="chevron-right" size={18} color="#6B7280" />
            </View>
            <Text style={styles.explanation}>{tree.explanation}</Text>
            <View style={styles.careBox}>
              <Text style={styles.careLabel}>Care &amp; Plantation Info:</Text>
              <Text style={styles.careText}>{tree.careInfo}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Tree to Plant Info</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeBtn}
              >
                <Icon name="close" size={18} color="#374151" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Tree Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Jamun (Indian Blackberry)"
                placeholderTextColor="#9CA3AF"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.label}>Scientific Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Syzygium cumini"
                placeholderTextColor="#9CA3AF"
                value={scientificName}
                onChangeText={setScientificName}
              />

              <Text style={styles.label}>Recommended Zone / Location</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Parks, School Campuses & Wide Lanes"
                placeholderTextColor="#9CA3AF"
                value={nativeZone}
                onChangeText={setNativeZone}
              />

              <Text style={styles.label}>Select Tree Photo</Text>
              <View style={styles.photoRow}>
                {TREE_PHOTOS.map((uri, idx) => (
                  <TouchableOpacity
                    key={uri}
                    onPress={() => setPhotoIdx(idx)}
                    style={[
                      styles.photoPickWrap,
                      photoIdx === idx && styles.photoPickActive,
                    ]}
                  >
                    <Image source={{ uri }} style={styles.photoPickImg} resizeMode="cover" />
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Explanation &amp; Benefits *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Explain tree benefits, canopy shade, and native ecological value..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                value={explanation}
                onChangeText={setExplanation}
              />

              <Text style={styles.label}>Planting &amp; Care Information</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Sunlight, watering schedule, soil type, spacing..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                value={careInfo}
                onChangeText={setCareInfo}
              />

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleSaveTree}
                activeOpacity={0.85}
              >
                <Text style={styles.submitBtnText}>Save Tree Info</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFBF9' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: { padding: 6 },
  topTitle: { fontSize: 18, fontWeight: '800', color: '#0B3B24' },
  topAddBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#163E2B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 16, gap: 12, paddingBottom: 50 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#163E2B',
    borderRadius: 14,
    height: 48,
    gap: 8,
    marginBottom: 4,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  thumb: { width: 56, height: 56, borderRadius: 10, backgroundColor: '#E5E7EB' },
  titleCol: { flex: 1 },
  treeName: { fontSize: 15.5, fontWeight: '800', color: '#111827' },
  sciName: { fontSize: 12, fontStyle: 'italic', color: '#6B7280', marginTop: 1 },
  zoneBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EBF4EF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
  zoneText: { fontSize: 10.5, fontWeight: '600', color: '#163E2B' },
  explanation: { fontSize: 13, color: '#374151', lineHeight: 19 },
  careBox: {
    marginTop: 10,
    backgroundColor: '#F3F7F4',
    borderRadius: 10,
    padding: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#163E2B',
  },
  careLabel: { fontSize: 11.5, fontWeight: '700', color: '#163E2B', marginBottom: 2 },
  careText: { fontSize: 12, color: '#374151', lineHeight: 17 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#163E2B' },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: '#111827',
  },
  textArea: { minHeight: 78 },
  photoRow: { flexDirection: 'row', gap: 10, marginVertical: 4 },
  photoPickWrap: {
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  photoPickActive: { borderColor: '#163E2B' },
  photoPickImg: { width: 68, height: 54 },
  submitBtn: {
    backgroundColor: '#163E2B',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  submitBtnText: { fontSize: 14.5, fontWeight: '700', color: '#FFFFFF' },
});
