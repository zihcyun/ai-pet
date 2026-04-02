import type { PetProfile } from "./profile";

export type SavePetProfileInput = Omit<PetProfile, "id" | "createdAt" | "updatedAt">;

export interface PetProfileRepository {
  save(profile: SavePetProfileInput): Promise<PetProfile>;
  getById(id: string): Promise<PetProfile | null>;
  getLatest(): Promise<PetProfile | null>;
  list(): Promise<PetProfile[]>;
}

export type SupabasePetProfileRepositoryConfig = {
  provider: "supabase";
  urlEnvVar?: string;
  serviceRoleEnvVar?: string;
  tableName?: string;
};
