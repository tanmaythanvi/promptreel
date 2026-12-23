import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { stripAudioTags } from "@/lib/text";

const HISTORY_DIR = path.join(process.cwd(), "history");
const MAX_ENTRIES = 10;

function getHistoryPath(topicId: string) {
  return path.join(HISTORY_DIR, `${topicId.replace(/[^a-z0-9_-]/gi, "_")}.json`);
}

/** The last scripts written for a topic, so that the next one can avoid their facts. */
export async function getHistory(topicId: string): Promise<string[]> {
  try {
    const parsed: unknown = JSON.parse(await readFile(getHistoryPath(topicId), "utf8"));
    return Array.isArray(parsed) ? parsed.map(cleanEntry).filter(Boolean) : [];
  } catch {
    return [];
  }
}

/** Call this only once the video is saved, so that failed runs don't use up facts. */
export async function appendHistory(topicId: string, script: string) {
  const entry = cleanEntry(script);
  if (!entry) {
    return;
  }

  const history = [...(await getHistory(topicId)), entry].slice(-MAX_ENTRIES);
  await mkdir(HISTORY_DIR, { recursive: true });
  await writeFile(getHistoryPath(topicId), JSON.stringify(history, null, 2), "utf8");
}

function cleanEntry(value: unknown) {
  return typeof value === "string" ? stripAudioTags(value) : "";
}
