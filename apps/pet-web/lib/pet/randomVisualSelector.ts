type Candidate = {
  id: string;
  weight: number;
};

export function stableHash(input: string) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

export function pickWeightedVariant<T extends string>({
  candidates,
  seed,
  avoid
}: {
  candidates: Candidate[];
  seed: string;
  avoid?: T | null;
}): { id: T; randomSeed: number } {
  const hash = stableHash(seed);
  const totalWeight = candidates.reduce((sum, candidate) => sum + candidate.weight, 0);
  let cursor = totalWeight === 0 ? 0 : hash % totalWeight;
  let selected = candidates[0]?.id as T;

  for (const candidate of candidates) {
    if (cursor < candidate.weight) {
      selected = candidate.id as T;
      break;
    }
    cursor -= candidate.weight;
  }

  if (avoid && candidates.length > 1 && selected === avoid) {
    const currentIndex = candidates.findIndex((candidate) => candidate.id === selected);
    selected = candidates[(currentIndex + 1) % candidates.length].id as T;
  }

  return {
    id: selected,
    randomSeed: hash
  };
}
