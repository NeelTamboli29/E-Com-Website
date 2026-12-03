"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ASSIGNED_ROLES,
  AUTH_INPUT_BASE,
  AUTH_SUBMIT_BTN,
  EMAIL_REGEX,
  getInputBorderClass,
  type SessionUser,
} from "@/components/authShared";
import { CloseIcon, SarahAvatar } from "@/components/dashboard/DashboardIcons";

interface ProfileEditModalProps {
  open: boolean;
  user: SessionUser;
  onClose: () => void;
  onSave: (updated: SessionUser) => Promise<boolean> | boolean;
}

interface ProfileErrors {
  name?: string;
  email?: string;
}

export function ProfileEditModal({
  open,
  user,
  onClose,
  onSave,
}: ProfileEditModalProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.role);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    setErrors({});
    setIsSaving(false);
  }, [open, user]);

  if (!open) return null;

  const roleOptions = ASSIGNED_ROLES.includes(
    role as (typeof ASSIGNED_ROLES)[number]
  )
    ? ASSIGNED_ROLES
    : [role, ...ASSIGNED_ROLES];

  function clearFieldError(field: keyof ProfileErrors) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSaving) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const nextErrors: ProfileErrors = {};

    if (!trimmedName) {
      nextErrors.name = "Please enter your display name.";
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        name: trimmedName,
        email: trimmedEmail,
        role: role.trim() || user.role,
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-edit-title"
        onClick={(e) => e.stopPropagation()}
        className="auth-card-border animate-view-in relative w-full max-w-[440px] rounded-[18px] bg-linear-to-b from-[#171f32]/96 to-[#0d101e]/98 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-[22px]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 ring-cyan-400/50 shadow-[0_0_16px_rgba(34,211,238,0.25)]">
              <SarahAvatar />
            </div>
            <div>
              <h2
                id="profile-edit-title"
                className="text-base font-semibold tracking-tight text-slate-50"
              >
                Edit Profile
              </h2>
              <p className="text-xs text-slate-400">
                Update your store admin details
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile editor"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/4 text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="flex flex-col">
            <label
              htmlFor="profile-name"
              className="mb-2 text-[12.5px] font-medium text-slate-200"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError("name");
              }}
              placeholder="Sarah"
              aria-invalid={Boolean(errors.name)}
              className={`${AUTH_INPUT_BASE} ${getInputBorderClass(Boolean(errors.name))}`}
            />
            {errors.name && (
              <span role="alert" className="mt-1.5 text-xs text-rose-400">
                {errors.name}
              </span>
            )}
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="profile-email"
              className="mb-2 text-[12.5px] font-medium text-slate-200"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              placeholder="sarah@vortexstore.io"
              aria-invalid={Boolean(errors.email)}
              className={`${AUTH_INPUT_BASE} ${getInputBorderClass(Boolean(errors.email))}`}
            />
            {errors.email && (
              <span role="alert" className="mt-1.5 text-xs text-rose-400">
                {errors.email}
              </span>
            )}
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="profile-role"
              className="mb-2 text-[12.5px] font-medium text-slate-200"
            >
              Assigned Role
            </label>
            <div className="relative">
              <select
                id="profile-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={`${AUTH_INPUT_BASE} cursor-pointer appearance-none pr-9 font-medium ${getInputBorderClass(false)}`}
              >
                {roleOptions.map((item) => (
                  <option
                    key={item}
                    value={item}
                    className="bg-[#101626] text-slate-100"
                  >
                    {item}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-200"
              >
                <path
                  d="M4 6l4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[9px] border border-white/10 bg-white/4 px-4 text-xs font-medium text-slate-200 transition hover:bg-white/8"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`${AUTH_SUBMIT_BTN} mt-0 h-10 w-auto px-5`}
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
