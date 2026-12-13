import { Directory, File } from "expo-file-system";

export async function exportFile(name: string, contents: string) {
  let directory: Directory;
  try {
    directory = await Directory.pickDirectoryAsync();
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ERR_PICKER_CANCELLED") return false;
    throw error;
  }
  const file = directory.createFile(name, "application/json");
  await file.write(contents);
  return true;
}

export async function importFile() {
  const selection = await File.pickFileAsync({ mimeTypes: ["application/json", "text/plain"] });
  return selection.canceled ? null : selection.result.text();
}
