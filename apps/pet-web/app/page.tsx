import { createLocalJsonPetProfileRepository, resolveWorkspaceRoot } from "@ai-pet/shared/server";
import { PetConsole } from "@/components/PetConsole";

export default async function HomePage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const profileId = typeof params.profileId === "string" ? params.profileId : undefined;
  const repository = createLocalJsonPetProfileRepository({
    workspaceRoot: resolveWorkspaceRoot(process.cwd())
  });
  const initialProfile = profileId ? await repository.getById(profileId) : await repository.getLatest();

  return <PetConsole initialProfile={initialProfile} />;
}
