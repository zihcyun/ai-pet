import { createPetProfileDraft, type PersonaScores } from "@ai-pet/shared";
import { createLocalJsonPetProfileRepository, resolveWorkspaceRoot } from "@ai-pet/shared/server";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: unknown;
    personaScores?: PersonaScores;
  };

  if (typeof body.name !== "string" || !body.name.trim()) {
    return Response.json({ error: "Profile name is required." }, { status: 400 });
  }

  if (!body.personaScores) {
    return Response.json({ error: "Persona scores are required." }, { status: 400 });
  }

  const repository = createLocalJsonPetProfileRepository({
    workspaceRoot: resolveWorkspaceRoot(process.cwd())
  });
  const profile = await repository.save(createPetProfileDraft({ name: body.name, personaScores: body.personaScores }));

  return Response.json({ profile }, { status: 201 });
}
