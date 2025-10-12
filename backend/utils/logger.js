/**
 * Simple logging utility for the application
 * Provides consistent logging format and levels
 */

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

class Logger {
  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  formatMessage(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const levelUpper = level.toUpperCase().padEnd(5);
    
    if (this.isDevelopment) {
      const colorMap = {
        info: colors.blue,
        warn: colors.yellow,
        error: colors.red,
        debug: colors.magenta,
        success: colors.green
      };
      
      const color = colorMap[level] || colors.white;
      const reset = colors.reset;
      
      let formatted = `${color}[${timestamp}] ${levelUpper}${reset} ${message}`;
      
      if (data) {
        formatted += `\n${colors.dim}${JSON.stringify(data, null, 2)}${colors.reset}`;
      }
      
      return formatted;
    }
    
    // Production format (JSON)
    return JSON.stringify({
      timestamp,
      level: levelUpper.trim(),
      message,
      ...(data && { data })
    });
  }

  info(message, data = null) {
    console.log(this.formatMessage('info', message, data));
  }

  warn(message, data = null) {
    console.warn(this.formatMessage('warn', message, data));
  }

  error(message, data = null) {
    console.error(this.formatMessage('error', message, data));
  }

  debug(message, data = null) {
    if (this.isDevelopment) {
      console.log(this.formatMessage('debug', message, data));
    }
  }

  success(message, data = null) {
    console.log(this.formatMessage('success', message, data));
  }

  // HTTP request logging
  logRequest(req, res, next) {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      const status = res.statusCode;
      const method = req.method;
      const url = req.originalUrl;
      const userAgent = req.get('User-Agent') || 'Unknown';
      
      const logData = {
        method,
        url,
        status,
        duration: `${duration}ms`,
        userAgent: userAgent.substring(0, 100) // Limit user agent length
      };
      
      if (status >= 400) {
        this.error(`${method} ${url} - ${status}`, logData);
      } else {
        this.info(`${method} ${url} - ${status}`, logData);
      }
    });
    
    next();
  }

  // Database operation logging
  logDatabase(operation, collection, data = null) {
    this.debug(`Database ${operation} on ${collection}`, data);
  }

  // Authentication logging
  logAuth(action, userId = null, success = true) {
    const message = `Authentication ${action} ${success ? 'successful' : 'failed'}`;
    const data = userId ? { userId } : null;
    
    if (success) {
      this.info(message, data);
    } else {
      this.warn(message, data);
    }
  }
}

// Create and export a singleton instance
const logger = new Logger();
export default logger;
