/* Where prompts come from. Right now: the built-in set. The live database is connected in a later phase. */
export async function loadPrompts() {
  const res = await fetch("data/fallback-prompts.json");
  if (!res.ok) throw new Error(`Could not load prompts (${res.status})`);
  const prompts = await res.json();
  return { source: "built-in", prompts };
}
