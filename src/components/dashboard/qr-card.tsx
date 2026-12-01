"use client";

/**
 * QR code for the portfolio link (made in the browser by qrcode.react,
 * no outside service). "Download PNG" saves a large 1024px version that
 * stays sharp when printed on a CV or a poster.
 */
import { useRef } from "react";
import { DownloadIcon } from "lucide-react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";

export function QrCard({ url, username }: { url: string; username: string }) {
  const bigQrRef = useRef<HTMLCanvasElement>(null);

  function download() {
    const canvas = bigQrRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `portfolio-qr-${username}.png`;
    link.click();
  }

  return (
    <section className="flex flex-col items-center gap-5 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center">
      {/* Always black on white: phone cameras read that best, even in dark mode. */}
      <div className="rounded-xl bg-white p-3">
        <QRCodeSVG value={url} size={128} level="M" title={`QR code for ${url}`} />
      </div>
      <div className="grid gap-2 text-center sm:text-left">
        <h2 className="text-lg font-semibold">QR code</h2>
        <p className="max-w-xs text-sm text-muted-foreground">
          Print it on your CV or show it at a career fair. Scanning opens your portfolio.
        </p>
        <Button variant="outline" className="h-9 w-fit px-3 max-sm:mx-auto" onClick={download}>
          <DownloadIcon /> Download PNG
        </Button>
      </div>

      {/* Hidden high-resolution copy used only for the download. */}
      <QRCodeCanvas ref={bigQrRef} value={url} size={1024} level="M" marginSize={4} className="hidden" />
    </section>
  );
}
