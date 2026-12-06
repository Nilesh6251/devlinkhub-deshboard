import type { Metric } from 'web-vitals';

function logMetric(metric: Metric): void {
  const value = metric.name === 'CLS' ? Number(metric.value.toFixed(4)) : Math.round(metric.value);
  console.warn(`[WebVitals] ${metric.name}: ${value} (${metric.rating})`);
}

export function reportDevVitals(): void {
  if (!import.meta.env.DEV) return;
  void import('web-vitals').then(({ onCLS, onFCP, onINP, onLCP, onTTFB }) => {
    onCLS(logMetric);
    onFCP(logMetric);
    onINP(logMetric);
    onLCP(logMetric);
    onTTFB(logMetric);
  });
}
