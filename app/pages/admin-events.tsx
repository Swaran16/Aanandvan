/**
 * Admin Events Management Screen — Aanandvan
 * Allows Admin to view posted events and schedule/publish new Green Events
 * that immediately appear in Citizen & Volunteer Green Events feeds.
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
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/common';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/context/AppContext';

const EVENT_COVERS = [
  'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=700&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=700&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&auto=format&fit=crop&q=80',
];

export default function AdminEventsScreen() {
  const { greenEvents, createGreenEvent } = useApp();

  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('7:30 AM – 10:00 AM');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('Community Drive');
  const [saplingsTarget, setSaplingsTarget] = useState('50');
  const [description, setDescription] = useState('');
  const [coverIndex, setCoverIndex] = useState(0);

  const handlePublishEvent = () => {
    if (!title.trim() || !location.trim() || !description.trim()) {
      Alert.alert(
        'Missing Fields',
        'Please enter event title, location, and description.'
      );
      return;
    }

    createGreenEvent({
      title: title.trim(),
      date: date.trim() || 'Upcoming Sunday',
      time: time.trim() || '7:30 AM – 10:00 AM',
      location: location.trim(),
      category: category.trim() || 'Community Drive',
      saplingsTarget: Math.max(1, parseInt(saplingsTarget, 10) || 50),
      description: description.trim(),
      coverPhoto: EVENT_COVERS[coverIndex % EVENT_COVERS.length],
      organizer: 'Aanandvan Admin Team',
    });

    setTitle('');
    setDate('');
    setLocation('');
    setDescription('');
    setModalVisible(false);
    Alert.alert(
      'Event Published! 🌱',
      'This event is now live in Green Events for all Citizens and Volunteers.'
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="chevron-left" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Plantation Events</Text>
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
          <Text style={styles.addBtnText}>Post New Green Event</Text>
        </TouchableOpacity>

        {greenEvents.map((evt) => (
          <TouchableOpacity
            key={evt.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: '/pages/event-details',
                params: { id: evt.id },
              } as any)
            }
          >
            <Image source={{ uri: evt.coverPhoto }} style={styles.cardCover} resizeMode="cover" />
            <View style={styles.cardBody}>
              <View style={styles.catBadge}>
                <Text style={styles.catText}>{evt.category}</Text>
              </View>
              <Text style={styles.eventTitle}>{evt.title}</Text>
              <Text style={styles.eventDate}>
                {evt.date} • {evt.time}
              </Text>
              <Text style={styles.eventLoc}>📍 {evt.location}</Text>
              <Text style={styles.eventDesc} numberOfLines={2}>
                {evt.description}
              </Text>
              <Text style={styles.eventMeta}>
                {evt.attendeesCount} joined • Target: {evt.saplingsTarget} saplings
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Post Event Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Post New Green Event</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeBtn}
              >
                <Icon name="close" size={18} color="#374151" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Event Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Dadar West Sunday Plantation Drive"
                placeholderTextColor="#9CA3AF"
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.label}>Category Tag</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Mega Plantation / Sapling Care"
                placeholderTextColor="#9CA3AF"
                value={category}
                onChangeText={setCategory}
              />

              <View style={styles.rowTwo}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Date</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Sunday, 20 Dec 2026"
                    placeholderTextColor="#9CA3AF"
                    value={date}
                    onChangeText={setDate}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Time</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="7:30 AM – 10:00 AM"
                    placeholderTextColor="#9CA3AF"
                    value={time}
                    onChangeText={setTime}
                  />
                </View>
              </View>

              <Text style={styles.label}>Location *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Shivaji Park Gate 4, Dadar West"
                placeholderTextColor="#9CA3AF"
                value={location}
                onChangeText={setLocation}
              />

              <Text style={styles.label}>Target Saplings Count</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                placeholder="50"
                placeholderTextColor="#9CA3AF"
                value={saplingsTarget}
                onChangeText={setSaplingsTarget}
              />

              <Text style={styles.label}>Choose Cover Photo</Text>
              <View style={styles.coverRow}>
                {EVENT_COVERS.map((uri, idx) => (
                  <TouchableOpacity
                    key={uri}
                    onPress={() => setCoverIndex(idx)}
                    style={[
                      styles.coverPickWrap,
                      coverIndex === idx && styles.coverPickActive,
                    ]}
                  >
                    <Image source={{ uri }} style={styles.coverPickImg} resizeMode="cover" />
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Event Description &amp; Details *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe saplings, meeting point, and instructions for citizens and volunteers..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={description}
                onChangeText={setDescription}
              />

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handlePublishEvent}
                activeOpacity={0.85}
              >
                <Text style={styles.submitBtnText}>Publish Event</Text>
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
  content: { padding: 16, gap: 14, paddingBottom: 50 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#163E2B',
    borderRadius: 14,
    height: 48,
    gap: 8,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  cardCover: {
    width: '100%',
    height: 130,
    backgroundColor: '#E5E7EB',
  },
  cardBody: {
    padding: 14,
    gap: 4,
  },
  catBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EBF4EF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 4,
  },
  catText: { fontSize: 11, fontWeight: '700', color: '#163E2B' },
  eventTitle: { fontSize: 16, fontWeight: '800', color: '#111827' },
  eventDate: { fontSize: 12, fontWeight: '700', color: '#059669' },
  eventLoc: { fontSize: 12.5, color: '#4B5563' },
  eventDesc: { fontSize: 12.5, color: '#6B7280', lineHeight: 18, marginTop: 2 },
  eventMeta: { fontSize: 11.5, fontWeight: '600', color: '#163E2B', marginTop: 4 },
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
  rowTwo: { flexDirection: 'row', gap: 10 },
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
  textArea: { minHeight: 88 },
  coverRow: { flexDirection: 'row', gap: 10, marginVertical: 4 },
  coverPickWrap: {
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  coverPickActive: { borderColor: '#163E2B' },
  coverPickImg: { width: 78, height: 56 },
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
