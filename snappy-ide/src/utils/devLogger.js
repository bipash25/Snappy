import { invoke } from '@tauri-apps/api/core';

class DevLogger {
  constructor() {
    this.isDevelopment = import.meta.env.MODE === 'development';
    this.enabled = false;
  }

  setEnabled(enabled) {
    this.enabled = enabled && this.isDevelopment;
  }

  async log(action, details = '', level = 'info') {
    if (!this.enabled || !this.isDevelopment) return;

    const logData = {
      timestamp: new Date().toISOString(),
      level: level.toUpperCase(),
      action,
      details: typeof details === 'object' ? JSON.stringify(details) : details
    };

    // Log to console in development
    console.log(`[${logData.level}] ${action}:`, details);

    // Log to Tauri backend (file logging)
    try {
      await invoke('log_dev_action', {
        action: `[${logData.level}] ${action}`,
        details: logData.details
      });
    } catch (error) {
      console.warn('Failed to write dev log to file:', error);
    }
  }

  // Convenience methods
  async debug(action, details) {
    await this.log(action, details, 'debug');
  }

  async info(action, details) {
    await this.log(action, details, 'info');
  }

  async warn(action, details) {
    await this.log(action, details, 'warn');
  }

  async error(action, details) {
    await this.log(action, details, 'error');
  }

  // Action-specific loggers
  async logFileOperation(operation, filePath, success = true) {
    await this.info('FILE_OPERATION', {
      operation,
      filePath,
      success,
      timestamp: Date.now()
    });
  }

  async logCompilation(language, filePath, success, duration) {
    await this.info('COMPILATION', {
      language,
      filePath,
      success,
      duration,
      timestamp: Date.now()
    });
  }

  async logUserAction(action, context = {}) {
    await this.info('USER_ACTION', {
      action,
      ...context,
      timestamp: Date.now()
    });
  }

  async logPerformance(operation, duration, metadata = {}) {
    await this.info('PERFORMANCE', {
      operation,
      duration,
      ...metadata,
      timestamp: Date.now()
    });
  }

  async logError(error, context = {}) {
    await this.error('ERROR', {
      message: error.message,
      stack: error.stack,
      ...context,
      timestamp: Date.now()
    });
  }
}

// Export singleton instance
export default new DevLogger();