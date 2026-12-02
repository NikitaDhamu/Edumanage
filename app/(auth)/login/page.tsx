import { LoginForm } from "@/components/forms/AuthForms";
export default function Page() {
  return (
    <>
      <p className="mb-2 text-sm font-semibold text-royal">
        Secure portal access
      </p>
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-navy dark:text-white">
        Welcome back
      </h1>
      <p className="mb-6 text-sm text-muted">
        Select your role and sign in with your institution account.
      </p>
      <LoginForm />
    </>
  );
}
