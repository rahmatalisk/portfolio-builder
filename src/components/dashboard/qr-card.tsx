"use client";

/**
 * QR code for the portfolio link (made in the browser by qrcode.react,
 * no outside service). "Download PNG" saves a large 1024px version that
 * stays sharp when printed on a CV or a poster.
 */
import { useRef } from "react";
import { DownloadIcon, QrCodeIcon } from "lucide-react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { Panel } from "@/components/dashboard/ui";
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
    <Panel title="QR code" icon={QrCodeIcon} className="content-between">
      <div className="grid justify-items-center gap-5 text-center">
        {/* Always black on white: phone cameras read that best, even in dark mode. */}
        <div className="rounded-2xl bg-white p-3.5 shadow-[0_0_0_1px_rgb(16_36_29/0.08),0_18px_34px_-22px_rgb(16_36_29/0.5)]">
          <QRCodeSVG value={url} size={136} level="M" title={`QR code for ${url}`} />
        </div>
        <p className="max-w-[16rem] text-sm text-muted-foreground">
          Print it on your CV or show it at a career fair. Scanning opens your portfolio.
        </p>
        <Button variant="outline" className="h-10 px-4" onClick={download}>
          <DownloadIcon /> Download PNG
        </Button>
      </div>

      {/* Hidden high-resolution copy used only for the download. */}
      <QRCodeCanvas ref={bigQrRef} value={url} size={1024} level="M" marginSize={4} className="hidden" />
    </Panel>
  );
}
