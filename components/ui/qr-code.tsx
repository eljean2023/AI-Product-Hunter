import QRCode from "qrcode";
import { cn } from "../../lib/cn";

export async function QrCode({
  value,
  size = 200,
  className,
}: {
  value: string;
  size?: number;
  className?: string;
}) {
  const dataUrl = await QRCode.toDataURL(value, {
    width: size,
    margin: 1,
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  return (
    <div className={cn("inline-flex rounded-xl bg-white p-3 shadow-sm shadow-slate-900/5", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={dataUrl} alt="QR code" width={size} height={size} />
    </div>
  );
}
