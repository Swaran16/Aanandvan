/**
 * All Green Blogs Screen — Aanandvan
 * Opened via "View all" from Citizen or Volunteer Home.
 * Displays all blogs posted by Admin; tapping any card opens full Blog Details.
 */

import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text } from '@/components/common';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/context/AppContext';

export default function GreenBlogsScreen() {
  const { greenBlogs } = useApp();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="chevron-left" size={22} color="#163E2B" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Green Blogs</Text>
          <Text style={styles.headerSubtitle}>Stories, tree guides &amp; community insights</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{greenBlogs.length} Posts</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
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
              source={{
                uri:
                  blog.photos[0] ||
                  'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=700&auto=format&fit=crop&q=80',
              }}
              style={styles.cover}
              resizeMode="cover"
            />
            <View style={styles.cardBody}>
              <View style={styles.metaRow}>
                <View style={styles.tagPill}>
                  <Text style={styles.tagText}>{blog.tag}</Text>
                </View>
                <Text style={styles.dateText}>{blog.publishedAt}</Text>
              </View>

              <Text style={styles.title}>{blog.title}</Text>
              <Text style={styles.summary} numberOfLines={3}>
                {blog.summary}
              </Text>

              <View style={styles.footerRow}>
                <Text style={styles.authorText}>By {blog.author}</Text>
                <View style={styles.readMoreRow}>
                  <Text style={styles.readMoreText}>Read article</Text>
                  <Icon name="chevron-right" size={14} color="#163E2B" />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {greenBlogs.length === 0 && (
          <View style={styles.emptyBox}>
            <Icon name="document" size={36} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No blogs published yet</Text>
          </View>
        )}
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
    marginTop: 1,
  },
  countBadge: {
    backgroundColor: '#EBF4EF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#163E2B',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 60,
    gap: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  cover: {
    width: '100%',
    height: 160,
    backgroundColor: '#E5E7EB',
  },
  cardBody: {
    padding: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  tagPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#166534',
  },
  dateText: {
    fontSize: 11.5,
    color: '#6B7280',
  },
  title: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 22,
    marginBottom: 6,
  },
  summary: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 19,
    marginBottom: 12,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 10,
  },
  authorText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#6B7280',
  },
  readMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  readMoreText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#163E2B',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#374151',
  },
});
