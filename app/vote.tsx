import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Alert, ActivityIndicator, Platform } from 'react-native';
import { Image } from 'expo-image';
import { CheckCircle2 } from 'lucide-react-native';
import { useVoting } from '@/contexts/VotingContext';

export default function VoteScreen() {
  const { getCandidatesByArea, vote } = useVoting();
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);

  const areaGroups = getCandidatesByArea();

  const handleVote = async () => {
    console.log('handleVote called, selected candidate:', selectedCandidateId);
    
    if (!selectedCandidateId) {
      Alert.alert('Selection Required', 'Please select a candidate to vote for.');
      return;
    }

    const candidate = areaGroups
      .flatMap(g => g.candidates)
      .find(c => c.id === selectedCandidateId);

    console.log('Found candidate:', candidate);

    if (!candidate) {
      console.error('Candidate not found!');
      return;
    }

    Alert.alert(
      'Confirm Vote',
      `Are you sure you want to vote for ${candidate.name}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Vote',
          onPress: async () => {
            console.log('User confirmed vote');
            setIsVoting(true);
            try {
              console.log('Calling vote function...');
              await vote(selectedCandidateId);
              console.log('Vote function completed successfully');
              
              const votedFor = candidate.name;
              setSelectedCandidateId(null);
              
              Alert.alert(
                '✅ Vote Cast Successfully!',
                `Your vote for ${votedFor} has been recorded. Thank you for participating! You can vote for another candidate if you wish.`,
                [{ text: 'OK' }]
              );
            } catch (error) {
              console.error('Error casting vote:', error);
              Alert.alert('Error', 'Failed to cast vote. Please try again.');
            } finally {
              setIsVoting(false);
            }
          },
        },
      ]
    );
  };

  if (areaGroups.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No candidates registered yet.</Text>
        <Text style={styles.emptySubtext}>
          Please check back later or register as a candidate.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.instruction}>
          Select a candidate below to cast your vote
        </Text>

        {areaGroups.map((group) => (
          <View key={group.area} style={styles.areaSection}>
            <Text style={styles.areaTitle}>{group.area}</Text>
            <View style={styles.candidatesContainer}>
              {group.candidates.map((candidate) => {
                const isSelected = selectedCandidateId === candidate.id;
                return (
                  <Pressable
                    key={candidate.id}
                    style={[
                      styles.candidateCard,
                      isSelected && styles.candidateCardSelected,
                    ]}
                    onPress={() => setSelectedCandidateId(candidate.id)}
                  >
                    <View style={styles.candidateContent}>
                      <Image
                        source={{ uri: candidate.photoUri }}
                        style={styles.candidatePhoto}
                        contentFit="cover"
                      />
                      <View style={styles.candidateInfo}>
                        <Text style={styles.candidateName}>{candidate.name}</Text>
                        <Text style={styles.candidateArea}>{candidate.area}</Text>
                      </View>
                      {isSelected && (
                        <View style={styles.selectedIndicator}>
                          <CheckCircle2 color="#10b981" size={28} />
                        </View>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.voteButtonContainer}>
        <Pressable
          style={[
            styles.voteButton,
            (!selectedCandidateId || isVoting) && styles.voteButtonDisabled,
          ]}
          onPress={handleVote}
          disabled={!selectedCandidateId || isVoting}
        >
          {isVoting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.voteButtonText}>Cast Vote</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 20,
  },
  instruction: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '500' as const,
  },
  areaSection: {
    marginBottom: 20,
  },
  areaTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1e3a8a',
    marginBottom: 12,
    paddingBottom: 6,
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
  },
  candidatesContainer: {
    gap: 10,
  },
  candidateCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  candidateCardSelected: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  candidateContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  candidatePhoto: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#e2e8f0',
  },
  candidateInfo: {
    flex: 1,
  },
  candidateName: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1e293b',
    marginBottom: 3,
  },
  candidateArea: {
    fontSize: 13,
    color: '#64748b',
  },
  selectedIndicator: {
    marginLeft: 8,
  },
  voteButtonContainer: {
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  voteButton: {
    backgroundColor: '#1e3a8a',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  voteButtonDisabled: {
    opacity: 0.5,
  },
  voteButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700' as const,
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
