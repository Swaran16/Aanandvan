/**
 * Admin Green Blogs Management Screen — Aanandvan
 * Allows Admin to publish new Green Blogs (title, content, photos)
 * which immediately appear on Citizen & Volunteer Home and Green Blogs screens.
 */

import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Platform,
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

const BLOG_SAMPLE_PHOTOS = [
  'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1511497584788-876760111969?w=800&auto=format&fit=crop&q=80',
];

export default function AdminBlogsScreen() {
  const { greenBlogs, createGreenBlog, currentUser } = useApp();

  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('Urban Forestry');
  const [content, setContent] = useState('');
  const [photos, setPhotos] = useState<string[]>([BLOG_SAMPLE_PHOTOS[0]]);

  const handleAddPhoto = () => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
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
      return;
    }
    const next = BLOG_SAMPLE_PHOTOS[photos.length % BLOG_SAMPLE_PHOTOS.length];
    setPhotos((prev) => [...prev, next]);
  };

  const handlePublish = () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Required', 'Please enter both blog title and content.');
      return;
    }

    const cleanContent = content.trim();
    const summary =
      cleanContent.length > 110 ? `${cleanContent.slice(0, 107)}...` : cleanContent;

    createGreenBlog({
      title: title.trim(),
      summary,
      content: cleanContent,
      photos: photos.length > 0 ? photos : [BLOG_SAMPLE_PHOTOS[0]],
      author: currentUser.name || 'Aanandvan Admin',
      tag: tag.trim() || 'Urban Forestry',
    });

    setTitle('');
    setContent('');
    setPhotos([BLOG_SAMPLE_PHOTOS[0]]);
    setModalVisible(false);
    Alert.alert(
      'Blog Published! 📝',
      'Citizens and Volunteers can now read your blog from Home and Green Blogs.'
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="chevron-left" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Green Blogs</Text>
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
          <Text style={styles.addBtnText}>Post New Green Blog</Text>
        </TouchableOpacity>

        {greenBlogs.map((blog) => (
          <TouchableOpacity
            key={blog.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: '/pages/blog-details',
                params: { id: blog.id },
              } as any)
            }
          >
            <Image
              source={{ uri: blog.photos[0] || BLOG_SAMPLE_PHOTOS[0] }}
              style={styles.thumb}
              resizeMode="cover"
            />
            <View style={styles.cardBody}>
              <View style={styles.metaRow}>
                <View style={styles.tagBadge}>
                  <Text style={styles.tagText}>{blog.tag}</Text>
                </View>
                <Text style={styles.dateText}>{blog.publishedAt}</Text>
              </View>
              <Text style={styles.blogTitle} numberOfLines={2}>
                {blog.title}
              </Text>
              <Text style={styles.blogSummary} numberOfLines={2}>
                {blog.summary}
              </Text>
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
              <Text style={styles.modalTitle}>Publish Green Blog</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeBtn}
              >
                <Icon name="close" size={18} color="#374151" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Blog Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Monsoon Care Tips for Newly Planted Saplings"
                placeholderTextColor="#9CA3AF"
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.label}>Topic Tag</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Sapling Care / Community Story"
                placeholderTextColor="#9CA3AF"
                value={tag}
                onChangeText={setTag}
              />

              <Text style={styles.label}>Blog Photos</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.photosRow}
              >
                {photos.map((uri, idx) => (
                  <View key={`bp-${idx}`} style={styles.photoWrap}>
                    <Image source={{ uri }} style={styles.photoThumb} resizeMode="cover" />
                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Icon name="close" size={12} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity style={styles.addPhotoBox} onPress={handleAddPhoto}>
                  <Icon name="camera" size={20} color="#163E2B" />
                  <Text style={styles.addPhotoText}>Add Photo</Text>
                </TouchableOpacity>
              </ScrollView>

              <Text style={styles.label}>Blog Content *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Write the full article content..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                value={content}
                onChangeText={setContent}
              />

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handlePublish}
                activeOpacity={0.85}
              >
                <Text style={styles.submitBtnText}>Publish Blog</Text>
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
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  thumb: { width: 82, height: 82, borderRadius: 10, backgroundColor: '#E5E7EB' },
  cardBody: { flex: 1, justifyContent: 'space-between' },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagText: { fontSize: 10, fontWeight: '700', color: '#166534' },
  dateText: { fontSize: 11, color: '#6B7280' },
  blogTitle: { fontSize: 14.5, fontWeight: '700', color: '#111827', marginTop: 4 },
  blogSummary: { fontSize: 12, color: '#4B5563', marginTop: 2 },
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
  textArea: { minHeight: 110 },
  photosRow: { gap: 10, paddingVertical: 4 },
  photoWrap: { position: 'relative' },
  photoThumb: { width: 80, height: 80, borderRadius: 10, backgroundColor: '#E5E7EB' },
  removeBtn: {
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
    width: 80,
    height: 80,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#163E2B',
    backgroundColor: '#F3F7F4',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addPhotoText: { fontSize: 11, fontWeight: '700', color: '#163E2B' },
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
