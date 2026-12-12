import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from '@/components/common/Text';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/context/AppContext';

export const GreenBlogsPreviewSection: React.FC = () => {
  const { greenBlogs } = useApp();
  const previewBlogs = greenBlogs.slice(0, 3);

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionHeading}>Green Blogs</Text>
        <TouchableOpacity
          style={styles.viewAllBtn}
          activeOpacity={0.75}
          onPress={() => router.push('/pages/green-blogs' as any)}
        >
          <Text style={styles.viewAllText}>View all</Text>
          <Icon name="chevron-right" size={15} color="#163E2B" />
        </TouchableOpacity>
      </View>

      <View style={styles.list}>
        {previewBlogs.map((blog) => (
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
                  'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=500&auto=format&fit=crop&q=80',
              }}
              style={styles.thumb}
              resizeMode="cover"
            />
            <View style={styles.body}>
              <View style={styles.metaRow}>
                <View style={styles.tagPill}>
                  <Text style={styles.tagText}>{blog.tag}</Text>
                </View>
                <Text style={styles.dateText}>{blog.publishedAt}</Text>
              </View>
              <Text style={styles.title} numberOfLines={2}>
                {blog.title}
              </Text>
              <Text style={styles.summary} numberOfLines={2}>
                {blog.summary}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
  },
  headerRow: {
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
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: '#EBF4EF',
  },
  viewAllText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#163E2B',
  },
  list: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  thumb: {
    width: 84,
    height: 84,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  tagPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#166534',
  },
  dateText: {
    fontSize: 10.5,
    color: '#6B7280',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 18,
  },
  summary: {
    fontSize: 11.5,
    color: '#4B5563',
    lineHeight: 16,
    marginTop: 2,
  },
});
