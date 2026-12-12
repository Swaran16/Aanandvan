/**
 * Blog Details Screen — Aanandvan
 * Displays full blog title, content, and photos when any blog is tapped.
 */

import React, { useMemo } from 'react';
import {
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

export default function BlogDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { greenBlogs } = useApp();

  const blog = useMemo(() => {
    if (!id) return greenBlogs[0];
    return greenBlogs.find((b) => b.id === id) ?? greenBlogs[0];
  }, [id, greenBlogs]);

  if (!blog) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Icon name="chevron-left" size={22} color="#163E2B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Green Blog</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="chevron-left" size={22} color="#163E2B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Article
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Main Cover Photo */}
        {blog.photos[0] ? (
          <Image
            source={{ uri: blog.photos[0] }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        ) : null}

        <View style={styles.contentWrap}>
          <View style={styles.metaRow}>
            <View style={styles.tagPill}>
              <Text style={styles.tagText}>{blog.tag}</Text>
            </View>
            <Text style={styles.dateText}>{blog.publishedAt}</Text>
          </View>

          {/* Blog Title */}
          <Text style={styles.title}>{blog.title}</Text>

          <View style={styles.authorRow}>
            <Icon name="profile" size={14} color="#163E2B" />
            <Text style={styles.authorText}>By {blog.author}</Text>
          </View>

          <View style={styles.divider} />

          {/* Blog Content */}
          <Text style={styles.content}>{blog.content}</Text>

          {/* Additional Photos Gallery */}
          {blog.photos.length > 0 && (
            <View style={styles.gallerySection}>
              <Text style={styles.galleryHeading}>
                Photos ({blog.photos.length})
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.galleryRow}
              >
                {blog.photos.map((uri, idx) => (
                  <Image
                    key={`${blog.id}-img-${idx}`}
                    source={{ uri }}
                    style={styles.galleryImg}
                    resizeMode="cover"
                  />
                ))}
              </ScrollView>
            </View>
          )}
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 60,
  },
  heroImage: {
    width: '100%',
    height: 220,
    backgroundColor: '#E5E7EB',
  },
  contentWrap: {
    padding: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tagPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
  },
  dateText: {
    fontSize: 12,
    color: '#6B7280',
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 28,
    marginBottom: 8,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  authorText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#4B5563',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
  },
  content: {
    fontSize: 14.5,
    color: '#1F2937',
    lineHeight: 23,
  },
  gallerySection: {
    marginTop: 24,
  },
  galleryHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#163E2B',
    marginBottom: 10,
  },
  galleryRow: {
    gap: 10,
  },
  galleryImg: {
    width: 200,
    height: 140,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },
});
