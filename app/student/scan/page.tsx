import { PageHeader } from "@/components/shared/StatCard";
import { QrScanner } from "@/components/attendance/QrScanner";

export default function Page() {
  return (<><PageHeader title="Scan attendance" subtitle="Point your camera at the QR code your teacher is showing." /><QrScanner /></>);
}
