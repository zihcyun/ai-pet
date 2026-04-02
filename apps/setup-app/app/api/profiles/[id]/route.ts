import { createLocalJsonPetProfileRepository, resolveWorkspaceRoot } from "@ai-pet/shared/server";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const repository = createLocalJsonPetProfileRepository({
    workspaceRoot: resolveWorkspaceRoot(process.cwd())
  });
  const profile = await repository.getById(id);

  if (!profile) {
    return Response.json({ error: "Profile not found." }, { status: 404 });
  }

  return Response.json({ profile });
}
