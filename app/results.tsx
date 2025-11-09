import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Platform, Pressable, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Trophy, Users, Trash2, ShieldAlert } from 'lucide-react-native';
import { useVoting } from '@/contexts/VotingContext';

export default function ResultsScreen() {
  const { getCandidatesByArea, getTotalVotes, deleteCandidate } = useVoting();
  const areaGroups = getCandidatesByArea();
  const totalVotes = getTotalVotes();
  const [adminMode, setAdminMode] = useState(false);

  const handleDeleteCandidate = (candidateId: string, candidateName: string) => {
    Alert.alert(
      '⚠️ Delete Candidate',
      `Are you sure you want to delete ${candidateName}? This will also remove all votes for this candidate. This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCandidate(candidateId);
              Alert.alert('✅ Deleted', `${candidateName} has been removed from the election.`);
            } catch (error) {
              console.error('Error deleting candidate:', error);
              Alert.alert('Error', 'Failed to delete candidate. Please try again.');
            }
          },
        },
      ]
    );
  };

  if (areaGroups.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No results available yet.</Text>
        <Text style={styles.emptySubtext}>
          Results will appear once candidates register and votes are cast.
        </Text>
      </View>
    );
  }

  const allCandidates = areaGroups.flatMap((group) => group.candidates);
  const topCandidate = allCandidates.reduce((prev, current) =>
    prev.votes > current.votes ? prev : current
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Pressable 
        style={styles.adminToggle}
        onPress={() => setAdminMode(!adminMode)}
      >
        <ShieldAlert color={adminMode ? '#ef4444' : '#94a3b8'} size={20} />
        <Text style={[styles.adminToggleText, adminMode && styles.adminToggleTextActive]}>
          {adminMode ? 'Admin Mode: ON' : 'Admin Mode: OFF'}
        </Text>
      </Pressable>
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Users color="#3b82f6" size={32} />
          <Text style={styles.statValue}>{totalVotes}</Text>
          <Text style={styles.statLabel}>Total Votes</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Trophy color="#f59e0b" size={32} />
          <Text style={styles.statValue}>{allCandidates.length}</Text>
          <Text style={styles.statLabel}>Candidates</Text>
        </View>
      </View>

      {topCandidate.votes > 0 && (
        <View style={styles.leaderCard}>
          <View style={styles.leaderBadge}>
            <Trophy color="#f59e0b" size={20} />
            <Text style={styles.leaderBadgeText}>Current Leader</Text>
          </View>
          <View style={styles.leaderContent}>
            <Image
              source={{ uri: topCandidate.photoUri }}
              style={styles.leaderPhoto}
              contentFit="cover"
            />
            <View style={styles.leaderInfo}>
              <Text style={styles.leaderName}>{topCandidate.name}</Text>
              <Text style={styles.leaderArea}>{topCandidate.area}</Text>
              <View style={styles.leaderVotes}>
                <Text style={styles.leaderVotesNumber}>{topCandidate.votes}</Text>
                <Text style={styles.leaderVotesLabel}>votes</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {areaGroups.map((group) => (
        <View key={group.area} style={styles.areaSection}>
          <Text style={styles.areaTitle}>{group.area}</Text>
          <View style={styles.candidatesContainer}>
            {group.candidates.map((candidate, index) => {
              const percentage = totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0;
              return (
                <View key={candidate.id} style={styles.resultCard}>
                  <View style={styles.resultHeader}>
                    <View style={styles.resultRank}>
                      <Text style={styles.resultRankText}>#{index + 1}</Text>
                    </View>
                    <Image
                      source={{ uri: candidate.photoUri }}
                      style={styles.resultPhoto}
                      contentFit="cover"
                    />
                    <View style={styles.resultInfo}>
                      <Text style={styles.resultName}>{candidate.name}</Text>
                      <Text style={styles.resultVotes}>
                        {candidate.votes} {candidate.votes === 1 ? 'vote' : 'votes'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.progressBarContainer}>
                    <View
                      style={[
                        styles.progressBar,
                        { width: `${percentage}%` as any },
                        index === 0 && styles.progressBarFirst,
                      ]}
                    />
                  </View>
                  <View style={styles.resultFooter}>
                    <Text style={styles.percentage}>{percentage.toFixed(1)}%</Text>
                    {adminMode && (
                      <Pressable
                        style={styles.deleteButton}
                        onPress={() => handleDeleteCandidate(candidate.id, candidate.name)}
                      >
                        <Trash2 color="#ef4444" size={18} />
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  statsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    flexDirection: 'row',
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 16,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#1e293b',
  },
  statLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500' as const,
  },
  leaderCard: {
    backgroundColor: '#fffbeb',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#fbbf24',
    ...Platform.select({
      ios: {
        shadowColor: '#f59e0b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  leaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  leaderBadgeText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#92400e',
  },
  leaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  leaderPhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fef3c7',
    borderWidth: 3,
    borderColor: '#fbbf24',
  },
  leaderInfo: {
    flex: 1,
  },
  leaderName: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#1e293b',
    marginBottom: 4,
  },
  leaderArea: {
    fontSize: 14,
    color: '#78716c',
    marginBottom: 8,
  },
  leaderVotes: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  leaderVotesNumber: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#f59e0b',
  },
  leaderVotesLabel: {
    fontSize: 14,
    color: '#92400e',
    fontWeight: '600' as const,
  },
  areaSection: {
    marginBottom: 32,
  },
  areaTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#1e3a8a',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
  },
  candidatesContainer: {
    gap: 12,
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  resultRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultRankText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#475569',
  },
  resultPhoto: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e2e8f0',
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1e293b',
    marginBottom: 2,
  },
  resultVotes: {
    fontSize: 14,
    color: '#64748b',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 4,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%' as any,
    backgroundColor: '#3b82f6',
    borderRadius: 4,
  },
  progressBarFirst: {
    backgroundColor: '#10b981',
  },
  resultFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentage: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#64748b',
  },
  adminToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  adminToggleText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#64748b',
  },
  adminToggleTextActive: {
    color: '#ef4444',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#ef4444',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#f8fafc',
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
  },
});
