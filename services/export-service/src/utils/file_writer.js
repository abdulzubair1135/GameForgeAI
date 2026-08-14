"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileWriter = void 0;
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
const shared_1 = require("@gameforge/shared");
class FileWriter {
    static logger = new shared_1.Logger('ExportFileWriter');
    /**
     * Ensures the target directory exists and writes the content to the specified path.
     * @param targetPath Absolute path to write the file to.
     * @param content Content of the file.
     * @returns Promise resolving to true if write succeeded, false otherwise.
     */
    static async write(targetPath, content) {
        try {
            const absolutePath = path.resolve(targetPath);
            const directory = path.dirname(absolutePath);
            // 1. Ensure directory exists
            await fs.mkdir(directory, { recursive: true });
            // 2. Write content
            await fs.writeFile(absolutePath, content, 'utf8');
            this.logger.info(`Successfully exported file to: ${absolutePath}`);
            return true;
        }
        catch (error) {
            this.logger.error(`Failed to export file to ${targetPath}: ${error.message}`, error);
            return false;
        }
    }
    /**
     * Check if a path is inside a given workspace path (security helper).
     */
    static isPathInside(childPath, parentPath) {
        const relative = path.relative(parentPath, childPath);
        return !relative.startsWith('..') && !path.isAbsolute(relative);
    }
}
exports.FileWriter = FileWriter;
