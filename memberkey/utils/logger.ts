// Logger utility สำหรับบันทึก logs ทั้งฝั่ง client
// เก็บ logs ใน localStorage และแสดงใน console

interface LogEntry {
  timestamp: string;
  level: "info" | "warn" | "error" | "debug";
  message: string;
  data?: any;
  functionName?: string;
  userId?: string;
}

const MAX_LOGS = 100; // เก็บสูงสุด 100 logs
const LOG_STORAGE_KEY = "betting_interface_logs";

// ฟังก์ชันสำหรับเก็บ logs ใน localStorage
const saveLogToStorage = (entry: LogEntry) => {
  if (typeof window === "undefined") return; // ไม่ทำงานฝั่ง server

  try {
    const existingLogs = getLogsFromStorage();
    existingLogs.unshift(entry); // เพิ่ม log ใหม่ไว้ด้านหน้า

    // จำกัดจำนวน logs
    if (existingLogs.length > MAX_LOGS) {
      existingLogs.splice(MAX_LOGS);
    }

    localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(existingLogs));
  } catch (error) {
    console.warn("ไม่สามารถบันทึก log ลง localStorage:", error);
  }
};

// ฟังก์ชันดึง logs จาก localStorage
export const getLogsFromStorage = (): LogEntry[] => {
  if (typeof window === "undefined") return [];

  try {
    const logs = localStorage.getItem(LOG_STORAGE_KEY);
    return logs ? JSON.parse(logs) : [];
  } catch (error) {
    console.warn("ไม่สามารถอ่าน logs จาก localStorage:", error);
    return [];
  }
};

// ฟังก์ชันล้าง logs ทั้งหมด
export const clearLogs = () => {
  if (typeof window === "undefined") return;

  try {
    localStorage.removeItem(LOG_STORAGE_KEY);
    console.log("✅ ล้าง logs เรียบร้อยแล้ว");
  } catch (error) {
    console.warn("ไม่สามารถล้าง logs:", error);
  }
};

// ฟังก์ชันส่ง logs ไปยัง server (optional - ถ้าต้องการบันทึกใน server)
export const sendLogsToServer = async (logs: LogEntry[]) => {
  try {
    const API_BASE_URL = "https://api.ultra7.uk";
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    await fetch(`${API_BASE_URL}/api/logs/client`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ logs }),
    });
  } catch (error) {
    console.warn("ไม่สามารถส่ง logs ไปยัง server:", error);
  }
};

// ฟังก์ชัน export logs เป็นไฟล์ JSON (สำหรับดาวน์โหลด)
export const exportLogsToFile = () => {
  if (typeof window === "undefined") return;

  const logs = getLogsFromStorage();
  const dataStr = JSON.stringify(logs, null, 2);
  const dataBlob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(dataBlob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `betting-logs-${new Date().toISOString().split("T")[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  console.log("✅ Export logs เรียบร้อย");
};

// Logger class
class Logger {
  private formatMessage(level: string, message: string, data?: any): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
  }

  private log(
    level: LogEntry["level"],
    message: string,
    data?: any,
    functionName?: string,
    userId?: string
  ) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data: data ? JSON.parse(JSON.stringify(data)) : undefined, // Deep copy เพื่อหลีกเลี่ยง mutation
      functionName,
      userId,
    };

    // แสดงใน console (ฝั่ง client เท่านั้น)
    if (typeof window !== "undefined") {
      const formattedMessage = this.formatMessage(level, message);
      switch (level) {
        case "error":
          console.error(formattedMessage, data || "");
          break;
        case "warn":
          console.warn(formattedMessage, data || "");
          break;
        case "debug":
          console.debug(formattedMessage, data || "");
          break;
        default:
          console.log(formattedMessage, data || "");
      }
    }

    // บันทึกลง localStorage
    saveLogToStorage(entry);
  }

  info(message: string, data?: any, functionName?: string, userId?: string) {
    this.log("info", message, data, functionName, userId);
  }

  warn(message: string, data?: any, functionName?: string, userId?: string) {
    this.log("warn", message, data, functionName, userId);
  }

  error(message: string, data?: any, functionName?: string, userId?: string) {
    this.log("error", message, data, functionName, userId);
  }

  debug(message: string, data?: any, functionName?: string, userId?: string) {
    this.log("debug", message, data, functionName, userId);
  }
}

// Export singleton instance
export const logger = new Logger();

export default logger;

