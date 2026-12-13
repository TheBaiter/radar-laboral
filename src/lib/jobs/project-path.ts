import { isAbsolute, relative, resolve } from "node:path";

/** Keep demo input paths inside the project. */
export function resolveProjectPath(inputPath: string, projectRoot: string): string {
  const outputPath = resolve(projectRoot, inputPath);
  const relativePath = relative(projectRoot, outputPath);
  if (isAbsolute(relativePath) || relativePath.startsWith("..")) {
    throw new Error("La ruta de salida debe permanecer dentro del proyecto");
  }
  return outputPath;
}
