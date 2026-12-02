import { RegisterForm } from "@/components/forms/AuthForms";

export default function Page() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold text-navy dark:text-white">
        Parent registration
      </h1>
      <p className="mb-6 text-sm text-muted">
        Students and teachers are added by the school administrator.
      </p>
      <RegisterForm />
    </>
  );
}
