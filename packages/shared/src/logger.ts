import * as fs from 'fs';
import * as path from 'path';

export class Logger {
  private logFilePath: string;

  constructor(private context: string) {
    const logsDir = path.resolve(process.cwd(), 'logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
    this.logFilePath = path.join(logsDir, 'system.log');
  }

  private formatMessage(level: string, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level}] [${this.context}]: ${message}`;
  }

  private writeToFile(formattedMsg: string) {
    try {
      fs.appendFileSync(this.logFilePath, formattedMsg + '\n', 'utf8');
    } catch (e) {
      console.error('Failed to write to log file:', e);
    }
  }

  info(message: string, ...args: any[]) {
    const formatted = this.formatMessage('INFO', message);
    console.log(`\x1b[32m${formatted}\x1b[0m`, ...args);
    this.writeToFile(formatted + (args.length ? ' ' + JSON.stringify(args) : ''));
  }

  warn(message: string, ...args: any[]) {
    const formatted = this.formatMessage('WARN', message);
    console.warn(`\x1b[33m${formatted}\x1b[0m`, ...args);
    this.writeToFile(formatted + (args.length ? ' ' + JSON.stringify(args) : ''));
  }

  error(message: string, ...args: any[]) {
    const formatted = this.formatMessage('ERROR', message);
    console.error(`\x1b[31m${formatted}\x1b[0m`, ...args);
    this.writeToFile(formatted + (args.length ? ' ' + JSON.stringify(args) : ''));
  }

  debug(message: string, ...args: any[]) {
    if (process.env.NODE_ENV !== 'production') {
      const formatted = this.formatMessage('DEBUG', message);
      console.log(`\x1b[36m${formatted}\x1b[0m`, ...args);
      this.writeToFile(formatted + (args.length ? ' ' + JSON.stringify(args) : ''));
    }
  }
}
