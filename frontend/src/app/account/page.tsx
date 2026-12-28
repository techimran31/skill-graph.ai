"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, SectionHeading } from "@/components/common";
import { Field, Input, Textarea } from "@/components/forms";
import { useAuth } from "@/context/AuthContext";
import { accountService, authService } from "@/services";
import { formatMoney } from "@/utils";

function AccountContent() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({
    full_name: "",
    phone: "",
    college: "",
    degree: "",
    graduation_year: "",
    location: "",
    bio: "",
    linkedin_url: "",
    github_url: "",
  });
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setProfile({
      full_name: user.full_name,
      phone: user.profile?.phone ?? "",
      college: user.profile?.college ?? "",
      degree: user.profile?.degree ?? "",
      graduation_year: user.profile?.graduation_year ? String(user.profile.graduation_year) : "",
      location: user.profile?.location ?? "",
      bio: user.profile?.bio ?? "",
      linkedin_url: user.profile?.linkedin_url ?? "",
      github_url: user.profile?.github_url ?? "",
    });
  }, [user]);

  function set(key: keyof typeof profile) {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setProfile((prev) => ({ ...prev, [key]: event.target.value }));
  }

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setProfileMsg(null);
    setProfileError(null);
    try {
      const updated = await authService.updateProfile({
        full_name: profile.full_name,
        phone: profile.phone || null,
        college: profile.college || null,
        degree: profile.degree || null,
        graduation_year: profile.graduation_year ? Number(profile.graduation_year) : null,
        location: profile.location || null,
        bio: profile.bio || null,
        linkedin_url: profile.linkedin_url || null,
        github_url: profile.github_url || null,
      });
      setUser(updated);
      setProfileMsg("Profile updated.");
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setPwMsg(null);
    setPwError(null);
    if (passwords.next !== passwords.confirm) {
      setPwError("New passwords do not match.");
      return;
    }
    setPwBusy(true);
    try {
      await accountService.changePassword(passwords.current, passwords.next);
      setPwMsg("Password updated. Use it the next time you sign in.");
      setPasswords({ current: "", next: "", confirm: "" });
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Could not change password");
    } finally {
      setPwBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader title="My Account" description="Profile details, plan and security.">
        <Badge tone="brand">{user?.plan} plan</Badge>
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <SectionHeading eyebrow="Profile" title="Student details" />
          <form onSubmit={saveProfile} className="mt-4 space-y-4">
            {profileError && <ErrorNote message={profileError} />}
            {profileMsg && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                {profileMsg}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="full_name">
                <Input id="full_name" value={profile.full_name} onChange={set("full_name")} required />
              </Field>
              <Field label="Phone" htmlFor="phone">
                <Input id="phone" value={profile.phone} onChange={set("phone")} placeholder="+91…" />
              </Field>
              <Field label="College" htmlFor="college">
                <Input id="college" value={profile.college} onChange={set("college")} />
              </Field>
              <Field label="Degree" htmlFor="degree">
                <Input id="degree" value={profile.degree} onChange={set("degree")} />
              </Field>
              <Field label="Graduation year" htmlFor="graduation_year">
                <Input
                  id="graduation_year"
                  type="number"
                  min={1990}
                  max={2100}
                  value={profile.graduation_year}
                  onChange={set("graduation_year")}
                />
              </Field>
              <Field label="Location" htmlFor="location">
                <Input id="location" value={profile.location} onChange={set("location")} />
              </Field>
              <Field label="LinkedIn" htmlFor="linkedin">
                <Input id="linkedin" value={profile.linkedin_url} onChange={set("linkedin_url")} />
              </Field>
              <Field label="GitHub" htmlFor="github">
                <Input id="github" value={profile.github_url} onChange={set("github_url")} />
              </Field>
            </div>
            <Field label="Short bio" htmlFor="bio">
              <Textarea id="bio" value={profile.bio} onChange={set("bio")} className="min-h-24" />
            </Field>
            <Button type="submit" variant="brand" disabled={saving}>
              {saving ? "Saving…" : "Save profile"}
            </Button>
          </form>
        </Card>

        <div className="space-y-4">
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Account</p>
            <dl className="mt-3 space-y-2 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Email</dt>
                <dd className="truncate font-medium">{user?.email}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Member since</dt>
                <dd className="font-medium">
                  {user ? new Date(user.created_at).toLocaleDateString() : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Plan</dt>
                <dd className="font-medium capitalize">{user?.plan}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Pro price</dt>
                <dd className="font-medium">{formatMoney(49900)}/mo</dd>
              </div>
            </dl>
            <a href="/pricing" className="mt-3 inline-block text-[12.5px] font-semibold text-violet-700 hover:underline">
              Manage plan →
            </a>
          </Card>

          <Card id="password" className="scroll-mt-24">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Security</p>
            <form onSubmit={changePassword} className="mt-3 space-y-3">
              {pwError && <ErrorNote message={pwError} />}
              {pwMsg && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[13px] text-emerald-800">
                  {pwMsg}
                </div>
              )}
              <Field label="Current password" htmlFor="current">
                <Input
                  id="current"
                  type="password"
                  required
                  value={passwords.current}
                  onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
                />
              </Field>
              <Field label="New password" htmlFor="next" hint="At least 8 characters.">
                <Input
                  id="next"
                  type="password"
                  required
                  minLength={8}
                  value={passwords.next}
                  onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))}
                />
              </Field>
              <Field label="Confirm new password" htmlFor="confirm">
                <Input
                  id="confirm"
                  type="password"
                  required
                  minLength={8}
                  value={passwords.confirm}
                  onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
                />
              </Field>
              <Button type="submit" variant="ghost" disabled={pwBusy}>
                {pwBusy ? "Updating…" : "Change password"}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Protected>
      <AccountContent />
    </Protected>
  );
}
