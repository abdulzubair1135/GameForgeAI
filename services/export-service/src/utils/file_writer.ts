import * as fs from 'fs/promises';
import * as path from 'path';
import { Logger } from '@gameforge/shared';

export class FileWriter {
  private static logger = new Logger('ExportFileWriter');

  /**
   * Ensures the target directory exists and writes the content to the specified path.
   * @param targetPath Absolute path to write the file to.
   * @param content Content of the file.
   * @returns Promise resolving to true if write succeeded, false otherwise.
   */
  static async write(targetPath: string, content: string): Promise<boolean> {
    try {
      const absolutePath = path.resolve(targetPath);
      const directory = path.dirname(absolutePath);

      // 1. Ensure directory exists
      await fs.mkdir(directory, { recursive: true });

      // 2. Write content
      await fs.writeFile(absolutePath, content, 'utf8');

      this.logger.info(`Successfully exported file to: ${absolutePath}`);
      return true;
    } catch (error: any) {
      this.logger.error(`Failed to export file to ${targetPath}: ${error.message}`, error);
      return false;
    }
  }

  /**
   * Check if a path is inside a given workspace path (security helper).
   */
  static isPathInside(childPath: string, parentPath: string): boolean {
    const relative = path.relative(parentPath, childPath);
    return !relative.startsWith('..') && !path.isAbsolute(relative);
  }
}
