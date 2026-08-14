"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vite_1 = require("vite");
const plugin_react_1 = __importDefault(require("@vitejs/plugin-react"));
const path_1 = require("path");
exports.default = (0, vite_1.defineConfig)({
    plugins: [(0, plugin_react_1.default)()],
    base: './',
    root: (0, path_1.resolve)(__dirname, 'src/renderer'),
    build: {
        outDir: (0, path_1.resolve)(__dirname, 'dist/renderer'),
        emptyOutDir: true,
        rollupOptions: {
            input: {
                main: (0, path_1.resolve)(__dirname, 'src/renderer/index.html'),
            },
        },
    },
    resolve: {
        alias: {
            '@': (0, path_1.resolve)(__dirname, 'src/renderer'),
            '@gameforge/types': (0, path_1.resolve)(__dirname, '../../packages/types/index.ts'),
            '@gameforge/shared': (0, path_1.resolve)(__dirname, '../../packages/shared/src/index.ts'),
        },
    },
});
