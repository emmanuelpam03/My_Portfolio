"use client";

import { useActionState, useEffect, useState } from "react";
import { saveProfile } from "@/lib/actions/profile-actions";

type ProfileFormValues = {
  name: string;
  role: string;
  secondaryRole: string;
  location: string;
  university: string;
  degree: string;
  graduationYear: number;
  introduction: string;
  about: string;
  currentInterests: string;
  techStack: string[];
  availability: string;
  githubUrl: string;
  linkedinUrl: string;
  email: string;
  availabilityEnabled: boolean;
};

type ProfileActionState = {
  status: "success" | "error";
  message: string;
};

const initialState: ProfileActionState = { status: "success", message: "" };

export function ProfileForm({ initialValues }: { initialValues: ProfileFormValues }) {
  const [state, formAction, pending] = useActionState(saveProfile, initialState);
  const [dismissedState, setDismissedState] = useState<ProfileActionState | null>(null);

  useEffect(() => {
    if (!state.message || dismissedState === state) return;

    const timeout = window.setTimeout(() => setDismissedState(state), 5000);
    return () => window.clearTimeout(timeout);
  }, [dismissedState, state]);

  return (
    <>
      <form action={formAction} onSubmit={() => setDismissedState(state)} aria-busy={pending} className="mt-8 space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          {[
            ["name", "Name", initialValues.name],
            ["role", "Primary role", initialValues.role],
            ["secondaryRole", "Secondary role", initialValues.secondaryRole],
            ["location", "Location", initialValues.location],
            ["university", "University", initialValues.university],
            ["degree", "Degree", initialValues.degree],
          ].map(([name, label, value]) => (
            <label key={name} className="text-sm font-medium text-primary">
              {label}
              <input name={name} defaultValue={value} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
            </label>
          ))}
          <label className="text-sm font-medium text-primary">
            Expected graduation year
            <input name="graduationYear" type="number" min="2000" max="2100" defaultValue={initialValues.graduationYear} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
          </label>
        </div>
        {[
          ["introduction", "Homepage introduction", initialValues.introduction],
          ["about", "About text", initialValues.about],
          ["currentInterests", "Currently exploring", initialValues.currentInterests],
          ["availability", "Availability status", initialValues.availability],
        ].map(([name, label, value]) => (
          <label key={name} className="block text-sm font-medium text-primary">
            {label}
            <textarea name={name} defaultValue={value} rows={4} className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-3 text-sm" />
          </label>
        ))}
        <label className="block text-sm font-medium text-primary">
          Tech stack
          <textarea
            name="techStack"
            defaultValue={initialValues.techStack.join("\n")}
            rows={5}
            aria-describedby="profile-tech-stack-help"
            className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-3 text-sm"
          />
          <span id="profile-tech-stack-help" className="mt-2 block text-xs font-normal text-secondary">
            Add, edit, or remove skills using commas or new lines. Leave the field blank to hide Technical skills.
          </span>
        </label>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["githubUrl", "GitHub URL", initialValues.githubUrl],
            ["linkedinUrl", "LinkedIn URL", initialValues.linkedinUrl],
            ["email", "Email", initialValues.email],
          ].map(([name, label, value]) => (
            <label key={name} className="text-sm font-medium text-primary">
              {label}
              <input
                name={name}
                type={name === "email" ? "email" : name === "linkedinUrl" ? "text" : "url"}
                inputMode={name === "linkedinUrl" ? "url" : undefined}
                autoCapitalize={name === "linkedinUrl" ? "none" : undefined}
                placeholder={name === "linkedinUrl" ? "linkedin.com/in/your-profile" : undefined}
                defaultValue={value}
                className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm"
              />
            </label>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-secondary">
          <input type="checkbox" name="availabilityEnabled" value="true" defaultChecked={initialValues.availabilityEnabled} />
          Show availability status
        </label>
        <button type="submit" disabled={pending} className="h-11 rounded-lg bg-accent px-5 text-sm font-medium text-[var(--accent-foreground)] disabled:cursor-wait disabled:opacity-70">
          {pending ? "Saving..." : "Save profile"}
        </button>
      </form>
      {state.message && dismissedState !== state && (
        <div
          role={state.status === "error" ? "alert" : "status"}
          aria-atomic="true"
          className={`fixed right-4 top-4 z-[110] flex max-w-[calc(100vw-2rem)] items-center gap-4 rounded-lg border bg-surface px-4 py-3 text-sm text-primary shadow-xl ${
            state.status === "error" ? "border-[var(--error)]" : "border-[var(--success)]"
          }`}
        >
          <p>{state.message}</p>
          <button type="button" onClick={() => setDismissedState(state)} className="text-secondary underline">
            Dismiss
          </button>
        </div>
      )}
    </>
  );
}
