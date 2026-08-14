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
exports.Logger = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class Logger {
    context;
    logFilePath;
    constructor(context) {
        this.context = context;
        const logsDir = path.resolve(process.cwd(), 'logs');
        if (!fs.existsSync(logsDir)) {
            fs.mkdirSync(logsDir, { recursive: true });
        }
        this.logFilePath = path.join(logsDir, 'system.log');
    }
    formatMessage(level, message) {
        const timestamp = new Date().toISOString();
        return `[${timestamp}] [${level}] [${this.context}]: ${message}`;
    }
    writeToFile(formattedMsg) {
        try {
            fs.appendFileSync(this.logFilePath, formattedMsg + '\n', 'utf8');
        }
        catch (e) {
            console.error('Failed to write to log file:', e);
        }
    }
    info(message, ...args) {
        const formatted = this.formatMessage('INFO', message);
        console.log(`\x1b[32m${formatted}\x1b[0m`, ...args);
        this.writeToFile(formatted + (args.length ? ' ' + JSON.stringify(args) : ''));
    }
    warn(message, ...args) {
        const formatted = this.formatMessage('WARN', message);
        console.warn(`\x1b[33m${formatted}\x1b[0m`, ...args);
        this.writeToFile(formatted + (args.length ? ' ' + JSON.stringify(args) : ''));
    }
    error(message, ...args) {
        const formatted = this.formatMessage('ERROR', message);
        console.error(`\x1b[31m${formatted}\x1b[0m`, ...args);
        this.writeToFile(formatted + (args.length ? ' ' + JSON.stringify(args) : ''));
    }
    debug(message, ...args) {
        if (process.env.NODE_ENV !== 'production') {
            const formatted = this.formatMessage('DEBUG', message);
            console.log(`\x1b[36m${formatted}\x1b[0m`, ...args);
            this.writeToFile(formatted + (args.length ? ' ' + JSON.stringify(args) : ''));
        }
    }
}
exports.Logger = Logger;
