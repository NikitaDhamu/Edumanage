"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

async function post(url: string, body: object) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const issue = data.issues ? Object.values(data.issues).flat()[0] : null;
    throw new Error((issue as string) || data.error || "Something went wrong");
  }
  return data;
}

function PasswordField({
  id,
  label = "Password",
  value,
  onChange,
}: {
  id: string;
  label?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          className="pr-10"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [role, setRole] = useState<
    "ADMIN" | "TEACHER" | "STUDENT" | "PARENT" | ""
  >("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    if (!role) {
      toast.error("Select your account type");
      setBusy(false);
      return;
    }
    try {
      const { redirect } = await post("/api/auth/login", {
        email,
        password,
        role,
        remember,
      });
      router.push(redirect);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }
  const roles = [
    ["ADMIN", "Management", "Institution-wide overview"],
    ["TEACHER", "Teacher", "Classes and attendance"],
    ["STUDENT", "Student", "Results and assignments"],
    ["PARENT", "Parent", "My child's progress"],
  ] as const;
  return (
    <form onSubmit={submit} className="space-y-4">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink dark:text-white">
          I am signing in as
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {roles.map(([value, label, description]) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              aria-pressed={role === value}
              className={`rounded-lg border p-3 text-left transition ${role === value ? "border-royal bg-blue-50 ring-1 ring-royal dark:bg-slate-800" : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900"}`}
            >
              <span className="block text-sm font-semibold text-navy dark:text-white">
                {label}
              </span>
              <span className="mt-0.5 block text-xs text-muted">
                {description}
              </span>
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <PasswordField id="password" value={password} onChange={setPassword} />
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />{" "}
          Remember me
        </label>
        <Link href="/forgot-password" className="text-royal hover:underline">
          Forgot password?
        </Link>
      </div>
      <Button className="w-full" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-center text-sm text-muted">
        Parent without an account?{" "}
        <Link href="/register" className="text-royal hover:underline">
          Register
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [f, setF] = useState({
    name: "",
    email: "",
    password: "",
    studentCode: "",
    guardianPhone: "",
  });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await post("/api/auth/register", f);
      toast.success("Account created. Please sign in.");
      router.push("/login");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="rounded-lg bg-sky-50 p-3 text-sm text-navy dark:bg-slate-800 dark:text-slate-200">
        Parent accounts are linked to a student. Enter the student ID and the
        guardian phone number the school has on file.
      </p>
      <div>
        <Label htmlFor="name">Your name</Label>
        <Input
          id="name"
          value={f.name}
          onChange={(e) => set("name")(e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="remail">Email</Label>
        <Input
          id="remail"
          type="email"
          value={f.email}
          onChange={(e) => set("email")(e.target.value)}
          required
        />
      </div>
      <PasswordField id="rpass" value={f.password} onChange={set("password")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="sc">Student ID</Label>
          <Input
            id="sc"
            placeholder="STU20260001"
            value={f.studentCode}
            onChange={(e) => set("studentCode")(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="gp">Guardian phone</Label>
          <Input
            id="gp"
            value={f.guardianPhone}
            onChange={(e) => set("guardianPhone")(e.target.value)}
            required
          />
        </div>
      </div>
      <Button className="w-full" disabled={busy}>
        {busy ? "Creating…" : "Create parent account"}
      </Button>
      <p className="text-center text-sm text-muted">
        Already registered?{" "}
        <Link href="/login" className="text-royal hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await post("/api/auth/forgot", { email });
      setSent(true);
    } catch (err: any) {
      toast.error(err.message);
    }
  }
  if (sent)
    return (
      <p className="rounded-lg bg-sky-50 p-4 text-sm text-navy dark:bg-slate-800 dark:text-slate-200">
        If an account exists for {email}, a reset link is on its way. In local
        development the link is printed in the server console.
      </p>
    );
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="fe">Email</Label>
        <Input
          id="fe"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <Button className="w-full">Send reset link</Button>
    </form>
  );
}

export function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await post("/api/auth/reset", { token, password });
      toast.success("Password updated");
      router.push("/login");
    } catch (err: any) {
      toast.error(err.message);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <PasswordField
        id="np"
        label="New password"
        value={password}
        onChange={setPassword}
      />
      <Button className="w-full">Update password</Button>
    </form>
  );
}
