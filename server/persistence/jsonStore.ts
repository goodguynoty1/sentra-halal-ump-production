import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

export function readJsonFile<T>(filename: string): T[] {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([]));
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T[];
  } catch (err) {
    console.error(`[Database] Error reading fallback file ${filename}:`, err);
    return [];
  }
}

export function writeJsonFile<T>(filename: string, data: T[]): void {
  fs.writeFileSync(
    path.join(DATA_DIR, filename),
    JSON.stringify(data, null, 2),
    "utf-8",
  );
}
