import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['israeli-bank-scrapers', 'puppeteer', 'puppeteer-core', '@sparticuz/chromium', 'web-push'],
  // Chromium's compressed binaries are loaded at runtime, so the file tracer
  // can't see them; include them for the routes that email the PDF.
  outputFileTracingIncludes: {
    '/api/zichronyonatan/send': ['./node_modules/@sparticuz/chromium/bin/**'],
    '/api/zichronyonatan/cron/weekly': ['./node_modules/@sparticuz/chromium/bin/**'],
  },
};

export default nextConfig;
