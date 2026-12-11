export interface ApiUsageMetric {
  endpoint: string;
  method: string;
  status: number;
  durationMs: number;
  ip: string;
  timestamp: string;
}

const MAX_METRICS = 2000;
const usageBuffer: ApiUsageMetric[] = [];

export function trackApiUsage(metric: Omit<ApiUsageMetric, "timestamp">): void {
  if (usageBuffer.length >= MAX_METRICS) {
    usageBuffer.shift();
  }
  usageBuffer.push({
    ...metric,
    timestamp: new Date().toISOString(),
  });
}

export function getRecentApiUsage(limit = 50): ApiUsageMetric[] {
  return usageBuffer.slice(-limit);
}
