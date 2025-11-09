export interface Candidate {
  id: string;
  name: string;
  area: string;
  photoUri: string;
  votes: number;
  registeredAt: Date;
}

export interface VoteRecord {
  candidateId: string;
  votedAt: Date;
}

export type AreaGroup = {
  area: string;
  candidates: Candidate[];
};
