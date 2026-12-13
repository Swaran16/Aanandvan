/**
 * My Contribution Screen — Aanandvan
 * Role-aware green activity log for both Citizen & Volunteer:
 * - Upload photos and description of green activities performed
 * - Personal Contribution Feed displaying uploaded activities
 */

import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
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

const SAMPLE_ACTIVITY_PHOTOS = [
  'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=600&auto=format&fit=crop&q=80',
];

export default function MyContributionScreen() {
  const { currentRole, currentUser, contributionPosts, addContributionPost } = useApp();

  const isVolunteer = currentRole === 'volunteer';

  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(currentUser.city || 'Dadar, Mumbai');
  const [photos, setPhotos] = useState<string[]>([SAMPLE_ACTIVITY_PHOTOS[0]]);

  // My uploaded contributions (filter by current user/role)
  const myPosts = contributionPosts.filter(
    (p) => p.userId === currentUser.id || p.userRole === currentRole
  );

  const handleAddSamplePhoto = () => {
    const next = SAMPLE_ACTIVITY_PHOTOS[photos.length % SAMPLE_ACTIVITY_PHOTOS.length];
    setPhotos((prev) => [...prev, next]);
  };

  const handlePickWebFile = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      handleAddSamplePhoto();
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleRemovePhoto = (idx: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmitContribution = () => {
    if (!description.trim()) {
      Alert.alert(
        'Description Required',
        'Please describe the green activity you completed.'
      );
      return;
    }
    if (photos.length === 0) {
      Alert.alert('Photo Required', 'Please attach at least one photo of your activity.');
      return;
    }

    addContributionPost({
      description: description.trim(),
      photos,
      location: location.trim() || currentUser.city || 'Dadar, Mumbai',
    });

    setDescription('');
    setPhotos([SAMPLE_ACTIVITY_PHOTOS[0]]);
    setUploadModalVisible(false);
    Alert.alert('Contribution Logged! 🌱', 'Your green activity and photos have been saved.');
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
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>My Contribution</Text>
          <Text style={styles.headerSubtitle}>
            {isVolunteer ? 'Volunteer drives & care logs' : 'Personal urban green impact'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.headerAddBtn}
          onPress={() => setUploadModalVisible(true)}
          activeOpacity={0.8}
        >
          <Icon name="plus" size={16} color="#FFFFFF" />
          <Text style={styles.headerAddText}>Upload</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Upload Contribution CTA Card */}
        <TouchableOpacity
          style={styles.uploadBanner}
          activeOpacity={0.85}
          onPress={() => setUploadModalVisible(true)}
        >
          <View style={styles.uploadBannerIcon}>
            <Icon name="camera" size={20} color="#163E2B" />
          </View>
          <View style={styles.uploadBannerText}>
            <Text style={styles.uploadBannerTitle}>Share what you did today</Text>
            <Text style={styles.uploadBannerSub}>
              Upload photos &amp; write a description of your watering, planting, or tree care work.
            </Text>
          </View>
          <Icon name="plus" size={20} color="#163E2B" />
        </TouchableOpacity>

        {/* Uploaded Activities Feed */}
        <View style={styles.feedHeaderRow}>
          <Text style={styles.sectionHeading}>My Uploaded Activities</Text>
          <Text style={styles.feedCount}>{myPosts.length} posts</Text>
        </View>

        {myPosts.map((post) => (
          <View key={post.id} style={styles.postCard}>
            <View style={styles.postHeader}>
              <Text style={styles.postAuthor}>{post.userName}</Text>
              <Text style={styles.postDate}>{post.createdAt}</Text>
            </View>
            {post.location ? (
              <View style={styles.postLocRow}>
                <Icon name="map-pin" size={12} color="#6B7280" />
                <Text style={styles.postLocText}>{post.location}</Text>
              </View>
            ) : null}
            <Text style={styles.postDesc}>{post.description}</Text>

            {post.photos.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.postPhotosRow}
              >
                {post.photos.map((uri, idx) => (
                  <Image
                    key={`${post.id}-ph-${idx}`}
                    source={{ uri }}
                    style={styles.postPhoto}
                    resizeMode="cover"
                  />
                ))}
              </ScrollView>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Upload Contribution Modal */}
      <Modal
        visible={uploadModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setUploadModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload My Contribution</Text>
              <TouchableOpacity
                onPress={() => setUploadModalVisible(false)}
                style={styles.closeModalBtn}
              >
                <Icon name="close" size={18} color="#374151" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Photos of Your Green Work</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.photoEditRow}
              >
                {photos.map((uri, idx) => (
                  <View key={`up-${idx}`} style={styles.photoThumbWrap}>
                    <Image source={{ uri }} style={styles.photoThumb} resizeMode="cover" />
                    <TouchableOpacity
                      style={styles.removePhotoBtn}
                      onPress={() => handleRemovePhoto(idx)}
                    >
                      <Icon name="close" size={12} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ))}

                <TouchableOpacity
                  style={styles.addPhotoBox}
                  onPress={handlePickWebFile}
                  activeOpacity={0.8}
                >
                  <Icon name="camera" size={20} color="#163E2B" />
                  <Text style={styles.addPhotoText}>Add Photo</Text>
                </TouchableOpacity>
              </ScrollView>

              <Text style={styles.fieldLabel}>Location / Spot</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Shivaji Park Gate 3, Dadar"
                placeholderTextColor="#9CA3AF"
                value={location}
                onChangeText={setLocation}
              />

              <Text style={styles.fieldLabel}>Description (What did you do?)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe watering, sapling planting, compost, or tree guard repair..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={description}
                onChangeText={setDescription}
              />

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleSubmitContribution}
                activeOpacity={0.85}
              >
                <Icon name="upload" size={18} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Post Contribution</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAF8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EB',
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
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#163E2B',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  headerAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#163E2B',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  headerAddText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 50,
  },
  uploadBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EBF4EF',
    borderWidth: 1,
    borderColor: '#C9E2D4',
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  uploadBannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadBannerText: {
    flex: 1,
  },
  uploadBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#163E2B',
  },
  uploadBannerSub: {
    fontSize: 11.5,
    color: '#374151',
    marginTop: 2,
    lineHeight: 16,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#163E2B',
    marginBottom: 10,
  },
  feedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  feedCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 10,
  },
  postCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  postAuthor: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#111827',
  },
  postDate: {
    fontSize: 11.5,
    color: '#6B7280',
  },
  postLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  postLocText: {
    fontSize: 11.5,
    color: '#6B7280',
  },
  postDesc: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 19,
    marginBottom: 10,
  },
  postPhotosRow: {
    gap: 8,
  },
  postPhoto: {
    width: 140,
    height: 100,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
  },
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
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#163E2B',
  },
  closeModalBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
    marginTop: 8,
  },
  photoEditRow: {
    gap: 10,
    paddingBottom: 6,
  },
  photoThumbWrap: {
    position: 'relative',
  },
  photoThumb: {
    width: 86,
    height: 86,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoBox: {
    width: 86,
    height: 86,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#163E2B',
    backgroundColor: '#F3F7F4',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addPhotoText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#163E2B',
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
    marginBottom: 8,
  },
  textArea: {
    minHeight: 96,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#163E2B',
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 10,
    marginBottom: 12,
  },
  submitBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
