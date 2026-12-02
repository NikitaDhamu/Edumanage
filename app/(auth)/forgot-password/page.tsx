import { ForgotForm } from "@/components/forms/AuthForms";
export default function Page() {
  return (<><h1 className="mb-1 text-2xl font-bold text-navy dark:text-white">Reset your password</h1><p className="mb-6 text-sm text-muted">We will email you a link that works for 30 minutes.</p><ForgotForm /></>);
}
