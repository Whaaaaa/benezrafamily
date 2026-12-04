import puppeteer from "puppeteer-core";

/**
 * Renders a Dvar Torah's printer-friendly page (/zichronyonatan/print/<id>) to
 * a PDF, so it can ride along with the weekly email. Uses a serverless build
 * of Chromium; set ZY_PDF_CHROME to a local Chrome binary to run it elsewhere.
 */
export async function renderEssayPdf(printUrl: string): Promise<Buffer> {
  const chromium = (await import("@sparticuz/chromium")).default;
  const local = process.env.ZY_PDF_CHROME;
  const browser = await puppeteer.launch({
    args: local ? ["--no-sandbox"] : chromium.args,
    executablePath: local || (await chromium.executablePath()),
    headless: true,
  });
  try {
    const page = await browser.newPage();
    const res = await page.goto(printUrl, { waitUntil: "networkidle0", timeout: 45_000 });
    if (!res || !res.ok()) throw new Error(`Print page returned ${res?.status() ?? "no response"}`);
    await page.evaluate(() => document.fonts.ready);
    const pdf = await page.pdf({ format: "letter", printBackground: true, preferCSSPageSize: true });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

export function pdfFilename(title: string): string {
  const base = title
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return `Zichron-Yonatan-${base || "Dvar-Torah"}.pdf`;
}
