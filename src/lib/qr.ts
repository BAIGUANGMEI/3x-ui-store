import QRCode from "qrcode";

export async function createQrDataUrl(value: string): Promise<string> {
  return QRCode.toDataURL(value, {
    errorCorrectionLevel: "M",
    margin: 1,
    scale: 7,
    color: {
      dark: "#111827",
      light: "#ffffff",
    },
  });
}
