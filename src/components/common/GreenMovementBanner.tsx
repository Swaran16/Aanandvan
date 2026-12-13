import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/common/Text';
import { useApp } from '@/context/AppContext';

export const GreenMovementBanner: React.FC = () => {
  const { currentRole, currentUser, requests, contributionPosts } = useApp();

  const movementCount = useMemo(() => {
    const isVolunteer = currentRole === 'volunteer';

    const userRequests = isVolunteer
      ? requests.filter(
          (r) =>
            r.assignedVolunteerId === currentUser.id ||
            (currentUser.name && r.assignedVolunteerName?.includes(currentUser.name))
        )
      : requests.filter(
          (r) =>
            r.citizenId === currentUser.id ||
            (currentUser.name && r.citizenName?.includes(currentUser.name))
        );

    const plantedFromRequests = userRequests.reduce(
      (sum, r) =>
        sum + (r.activityUpdate?.saplingsPlanted || (r.status === 'completed' ? 5 : 0)),
      0
    );

    const userContributions = contributionPosts.filter(
      (p) => p.userId === currentUser.id || p.userRole === currentRole
    ).length;

    return (currentUser.treesCount || 0) + plantedFromRequests + userContributions;
  }, [currentRole, currentUser, requests, contributionPosts]);

  const digits = String(Math.max(0, movementCount)).padStart(5, '0').split('');

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Track My Green Movement</Text>
      <View style={styles.counterRow}>
        {digits.map((digit, idx) => (
          <View key={`digit-${idx}`} style={styles.digitBox}>
            <Text style={styles.digitText}>{digit}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 22,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#163E2B',
    marginBottom: 12,
    marginTop: 4,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  digitBox: {
    flex: 1,
    maxWidth: 62,
    height: 62,
    borderRadius: 12,
    borderWidth: 1.8,
    borderColor: '#163E2B',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitText: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '800',
    color: '#163E2B',
    fontVariant: ['tabular-nums'],
  },
});
