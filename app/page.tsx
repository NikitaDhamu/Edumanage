import Link from "next/link";
import {
  QrCode,
  ClipboardCheck,
  Wallet,
  BarChart3,
  MessageSquare,
  FileBadge,
  ShieldCheck,
  CalendarDays,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Logo } from "@/components/shared/Logo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ContactForm } from "@/components/forms/ContactForm";

export const dynamic = "force-dynamic";

async function liveStats() {
  try {
    const [students, teachers, classes, sessions] = await Promise.all([
      prisma.student.count(),
      prisma.teacher.count(),
      prisma.class.count(),
      prisma.attendance.count(),
    ]);
    return [
      ["Students managed", students],
      ["Teachers", teachers],
      ["Classes", classes],
      ["Attendance records", sessions],
    ] as const;
  } catch {
    return null; // database not set up yet: hide the strip rather than show invented numbers
  }
}

const features = [
  {
    icon: QrCode,
    title: "QR attendance",
    text: "Short-lived codes per class session. One scan per student, checked against enrolment and a time window.",
  },
  {
    icon: ClipboardCheck,
    title: "Exams and results",
    text: "Enter marks, get grades and percentages automatically, publish when ready.",
  },
  {
    icon: Wallet,
    title: "Fees and receipts",
    text: "Partial payments, overdue tracking and a receipt number for every payment.",
  },
  {
    icon: BarChart3,
    title: "Academic insights",
    text: "Plain, rule-based flags for falling marks and low attendance. No black-box predictions.",
  },
  {
    icon: MessageSquare,
    title: "Parent communication",
    text: "Parents see only their own children and talk to the teachers who teach them.",
  },
  {
    icon: CalendarDays,
    title: "Timetables",
    text: "Weekly schedules with checks for teacher and room clashes.",
  },
  {
    icon: FileBadge,
    title: "ID cards and certificates",
    text: "Generate printable student IDs and signed certificates.",
  },
  {
    icon: ShieldCheck,
    title: "Audit trail",
    text: "Every sensitive change is logged with who, what and when.",
  },
];

const roles = [
  [
    "Administrators",
    "Run students, staff, fees, exams and reports from one place.",
  ],
  [
    "Teachers",
    "Take attendance, enter marks, set assignments for the classes you teach.",
  ],
  [
    "Students",
    "Check attendance, results, fees and deadlines. Scan in to class.",
  ],
  ["Parents", "Follow each child's attendance, results and fee status."],
];

const faqs = [
  [
    "Who can create administrator accounts?",
    "Only the institution, through the seed script or the admin console. Public sign-up can never grant admin access.",
  ],
  [
    "Can parents register themselves?",
    "Yes, but each parent must verify against a student ID and the guardian phone number the school has on file.",
  ],
  [
    "Where is our data stored?",
    "In your own PostgreSQL database. Uploaded documents are served only through permission-checked routes.",
  ],
  [
    "Does it use AI?",
    "Insights are transparent rules today. The module is structured so you can plug in an AI API later.",
  ],
];

export default async function Home() {
  const stats = await liveStats();
  return (
    <div className="bg-surface dark:bg-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <nav className="hidden gap-6 text-sm font-medium text-muted md:flex">
            <a href="#home" className="hover:text-ink">
              Home
            </a>
            <a href="#features" className="hover:text-ink">
              Features
            </a>
            <a href="#solutions" className="hover:text-ink">
              Solutions
            </a>
            <a href="#about" className="hover:text-ink">
              About
            </a>
            <a href="#contact" className="hover:text-ink">
              Contact
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-navy hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="hidden rounded-lg bg-royal px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 sm:block"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section
        id="home"
        className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:py-24"
      >
        <div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-navy dark:text-white sm:text-5xl">
            Transform the Way You Manage Education.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            An intelligent, centralized platform that simplifies student
            management, academic operations, attendance, examinations, and
            institutional administration.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-lg bg-royal px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Get Started
            </Link>
            <a
              href="#features"
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-ink hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            >
              Explore Features
            </a>
          </div>
        </div>
        {/* Product preview: the attendance moment, since that is what makes EduManage different from a spreadsheet */}
        <div
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-700 dark:bg-slate-900"
          aria-label="Dashboard preview"
        >
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-navy dark:text-white">
              Year 1 · Data Structures
            </span>
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-success">
              Session open
            </span>
          </div>
          <div className="mt-4 grid grid-cols-[auto,1fr] gap-5">
            <div
              className="grid h-32 w-32 grid-cols-5 gap-1 rounded-lg bg-navy p-2"
              aria-hidden
            >
              {Array.from({ length: 25 }, (_, i) => (
                <span
                  key={i}
                  className={
                    [
                      0, 1, 2, 4, 5, 6, 10, 12, 14, 18, 20, 22, 23, 24, 8, 16,
                    ].includes(i)
                      ? "rounded-sm bg-white"
                      : "rounded-sm bg-white/10"
                  }
                />
              ))}
            </div>
            <div>
              <p className="text-4xl font-bold text-navy dark:text-white">
                18
                <span className="text-lg font-medium text-muted">
                  {" "}
                  / 22 present
                </span>
              </p>
              <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-2 w-[82%] rounded-full bg-royal" />
              </div>
              <p className="mt-2 text-xs text-muted">
                Code expires in 3 min · one scan per student
              </p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center text-xs">
            {[
              ["Attendance", "92%"],
              ["Avg. marks", "76%"],
              ["Fees paid", "81%"],
            ].map(([l, v]) => (
              <div
                key={l}
                className="rounded-lg bg-sky-50 p-3 dark:bg-slate-800"
              >
                <div className="text-lg font-bold text-navy dark:text-white">
                  {v}
                </div>
                <div className="text-muted">{l}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-[11px] text-muted">
            Illustrative preview
          </p>
        </div>
      </section>

      {stats && (
        <section className="border-y border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4">
            {stats.map(([label, n]) => (
              <div key={label}>
                <div className="text-3xl font-bold text-navy dark:text-white">
                  {n}
                </div>
                <div className="text-sm text-muted">{label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="features" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-bold text-navy dark:text-white">
          Everything an institution runs on, in one place
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: I, title, text }) => (
            <div
              key={title}
              className="rounded-xl2 border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"
            >
              <I className="text-royal" size={22} />
              <h3 className="mt-3 font-semibold text-ink dark:text-white">
                {title}
              </h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="solutions" className="bg-navy py-20 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-3xl font-bold">A dashboard for every role</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {roles.map(([t, d]) => (
              <div key={t} className="border-l-2 border-royal pl-5">
                <h3 className="text-lg font-semibold">{t}</h3>
                <p className="mt-1 text-blue-100/80">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-bold text-navy dark:text-white">
          What institutions say
        </h2>
        <p className="mt-1 text-xs text-muted">
          Sample feedback shown for demonstration.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            [
              "Attendance used to take ten minutes a class. Now it takes thirty seconds.",
              "Lecturer, Computer Science",
            ],
            [
              "I can finally see my daughter's results and fee status without calling the office.",
              "Parent",
            ],
            [
              "Receipts and balances match, so month-end closing is far less stressful.",
              "Accounts officer",
            ],
          ].map(([q, a]) => (
            <figure
              key={a}
              className="rounded-xl2 border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"
            >
              <blockquote className="text-ink dark:text-slate-100">
                {q}
              </blockquote>
              <figcaption className="mt-3 text-sm text-muted">{a}</figcaption>
            </figure>
          ))}
        </div>
        <h2 className="mt-20 text-3xl font-bold text-navy dark:text-white">
          Questions, answered
        </h2>
        <div className="mt-6 max-w-3xl divide-y divide-slate-200 dark:divide-slate-800">
          {faqs.map(([q, a]) => (
            <details key={q} className="py-4">
              <summary className="cursor-pointer font-semibold text-ink dark:text-white">
                {q}
              </summary>
              <p className="mt-2 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section
        id="contact"
        className="border-t border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold text-navy dark:text-white">
              Talk to us
            </h2>
            <p className="mt-2 max-w-md text-muted">
              Tell us about your institution and we&apos;ll show you how
              EduManage fits.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>

      <footer className="bg-navy py-10 text-sm text-blue-100/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4">
          <Logo light />
          <span>One Platform. Smarter Education. Better Management.</span>
          <div className="flex gap-4">
            <a href="#features">Features</a>
            <a href="#contact">Contact</a>
            <Link href="/login">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
