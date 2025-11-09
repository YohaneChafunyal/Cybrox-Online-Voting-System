import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Candidate, VoteRecord } from '@/types/voting';
import * as ImageManipulator from 'expo-image-manipulator';

const CANDIDATES_KEY = 'voting_candidates';
const VOTES_KEY = 'voting_votes';

export const [VotingProvider, useVoting] = createContextHook(() => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [candidatesData, votesData] = await Promise.all([
        AsyncStorage.getItem(CANDIDATES_KEY),
        AsyncStorage.getItem(VOTES_KEY),
      ]);

      if (candidatesData) {
        const parsedCandidates = JSON.parse(candidatesData);
        setCandidates(parsedCandidates.map((c: Candidate) => ({
          ...c,
          registeredAt: new Date(c.registeredAt),
        })));
      }

      if (votesData) {
        const parsedVotes = JSON.parse(votesData);
        setVotes(parsedVotes.map((v: VoteRecord) => ({
          ...v,
          votedAt: new Date(v.votedAt),
        })));
      }
    } catch (error) {
      console.error('Error loading voting data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const registerCandidate = useCallback(async (name: string, area: string, photoUri: string) => {
    let compressedPhotoUri = photoUri;
    
    try {
      const manipResult = await ImageManipulator.manipulateAsync(
        photoUri,
        [{ resize: { width: 400 } }],
        { compress: 0.5, format: ImageManipulator.SaveFormat.JPEG }
      );
      compressedPhotoUri = manipResult.uri;
      console.log('Image compressed successfully');
    } catch (error) {
      console.error('Error compressing image, using original:', error);
    }

    const newCandidate: Candidate = {
      id: Date.now().toString(),
      name,
      area,
      photoUri: compressedPhotoUri,
      votes: 0,
      registeredAt: new Date(),
    };

    const updatedCandidates = [...candidates, newCandidate];
    setCandidates(updatedCandidates);
    
    try {
      await AsyncStorage.setItem(CANDIDATES_KEY, JSON.stringify(updatedCandidates));
      console.log(`Candidate registered: ${name} from ${area}`);
      return newCandidate;
    } catch (error) {
      console.error('Error saving to storage:', error);
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        throw new Error('Storage quota exceeded. Please delete some candidates before adding new ones.');
      }
      throw error;
    }
  }, [candidates]);

  const vote = useCallback(async (candidateId: string) => {
    console.log('=== VOTE START ===');
    console.log('Voting for candidate ID:', candidateId);
    console.log('Current candidates:', candidates);
    console.log('Current votes count:', votes.length);

    const newVote: VoteRecord = {
      candidateId,
      votedAt: new Date(),
    };

    const updatedVotes = [...votes, newVote];
    const updatedCandidates = candidates.map(c => {
      if (c.id === candidateId) {
        console.log(`Incrementing vote for ${c.name} from ${c.votes} to ${c.votes + 1}`);
        return { ...c, votes: c.votes + 1 };
      }
      return c;
    });

    console.log('Updated votes count:', updatedVotes.length);
    console.log('Updated candidates:', updatedCandidates);

    try {
      await Promise.all([
        AsyncStorage.setItem(VOTES_KEY, JSON.stringify(updatedVotes)),
        AsyncStorage.setItem(CANDIDATES_KEY, JSON.stringify(updatedCandidates)),
      ]);
      console.log(`✅ Vote successfully saved! Candidate ${candidateId}, Total votes: ${updatedVotes.length}`);
      
      setCandidates(updatedCandidates);
      setVotes(updatedVotes);
      
      console.log('=== VOTE END ===');
    } catch (error) {
      console.error('❌ Error saving vote:', error);
      throw error;
    }
  }, [candidates, votes]);

  const getCandidatesByArea = useCallback(() => {
    const areaMap = new Map<string, Candidate[]>();
    
    candidates.forEach(candidate => {
      const areaCandidates = areaMap.get(candidate.area) || [];
      areaCandidates.push(candidate);
      areaMap.set(candidate.area, areaCandidates);
    });

    return Array.from(areaMap.entries()).map(([area, candidates]) => ({
      area,
      candidates: candidates.sort((a, b) => b.votes - a.votes),
    }));
  }, [candidates]);

  const getTotalVotes = useCallback(() => votes.length, [votes]);

  const deleteCandidate = useCallback(async (candidateId: string) => {
    const updatedCandidates = candidates.filter(c => c.id !== candidateId);
    const updatedVotes = votes.filter(v => v.candidateId !== candidateId);

    setCandidates(updatedCandidates);
    setVotes(updatedVotes);

    try {
      await Promise.all([
        AsyncStorage.setItem(CANDIDATES_KEY, JSON.stringify(updatedCandidates)),
        AsyncStorage.setItem(VOTES_KEY, JSON.stringify(updatedVotes)),
      ]);
      console.log(`Candidate ${candidateId} deleted. Remaining candidates: ${updatedCandidates.length}, Remaining votes: ${updatedVotes.length}`);
    } catch (error) {
      console.error('Error deleting candidate:', error);
      throw error;
    }
  }, [candidates, votes]);

  return useMemo(() => ({
    candidates,
    votes,
    isLoading,
    registerCandidate,
    vote,
    getCandidatesByArea,
    getTotalVotes,
    deleteCandidate,
  }), [candidates, votes, isLoading, registerCandidate, vote, getCandidatesByArea, getTotalVotes, deleteCandidate]);
});
