import { Suspense } from "react";
import { ResetForm } from "@/components/forms/AuthForms";
export default function Page() {
  return (<><h1 className="mb-6 text-2xl font-bold text-navy dark:text-white">Choose a new password</h1><Suspense><ResetForm /></Suspense></>);
}
