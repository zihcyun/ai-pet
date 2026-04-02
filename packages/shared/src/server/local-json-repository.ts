import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PetProfileRepository, SavePetProfileInput } from "../repository";
import type { PetProfile } from "../profile";

type StoreShape = {
  profiles: PetProfile[];
};

export function resolveWorkspaceRoot(startDir: string) {
  return path.resolve(startDir, "../..");
}

export function createLocalJsonPetProfileRepository({
  workspaceRoot,
  relativeDataFile = "data/pet-profiles.json"
}: {
  workspaceRoot?: string;
  relativeDataFile?: string;
} = {}): PetProfileRepository {
  const root = workspaceRoot ?? resolveWorkspaceRoot(process.cwd());
  const dataFile = path.join(root, relativeDataFile);

  return {
    async save(profile: SavePetProfileInput) {
      const store = await loadStore(dataFile);
      const now = new Date().toISOString();
      const saved: PetProfile = {
        ...profile,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now
      };

      store.profiles.unshift(saved);
      await persistStore(dataFile, store);
      return saved;
    },
    async getById(id: string) {
      const store = await loadStore(dataFile);
      return store.profiles.find((profile) => profile.id === id) ?? null;
    },
    async getLatest() {
      const store = await loadStore(dataFile);
      return store.profiles[0] ?? null;
    },
    async list() {
      const store = await loadStore(dataFile);
      return store.profiles;
    }
  };
}

async function loadStore(dataFile: string): Promise<StoreShape> {
  try {
    const raw = await readFile(dataFile, "utf8");
    const parsed = JSON.parse(raw) as StoreShape;
    return { profiles: parsed.profiles ?? [] };
  } catch {
    return { profiles: [] };
  }
}

async function persistStore(dataFile: string, store: StoreShape) {
  await mkdir(path.dirname(dataFile), { recursive: true });
  await writeFile(dataFile, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}
