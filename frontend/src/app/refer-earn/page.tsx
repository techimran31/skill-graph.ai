"use client";

import { useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, ProgressBar, Spinner } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { ecosystemService } from "@/services";
import { formatDate } from "@/utils";

export default function ReferEarnPage() {
  const referrals = useApi(ecosystemService.referrals, []);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const data = referrals.data;

  async function copyLink() {
    if (!data) return;
    await navigator.clipboard.writeText(data.referral_link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await ecosystemService.inviteReferral({ referred_name: name, referred_email: email });
      setName("");
      setEmail("");
      setNotice("Referral invitation recorded! Share your link with them to complete registration.");
      await referrals.refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send invite");
    } finally {
      setBusy(false);
    }
  }

  const pct = data ? Math.round((data.total_earned_inr / data.cap_inr) * 100) : 0;

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="Refer & Earn ₹2500"
          description="Invite friends to SkillGraph.AI and earn ₹500 per qualified conversion, up to ₹2500."
        />

        {referrals.loading && <Spinner label="Loading referral program…" />}
        {error && <div className="mb-4"><ErrorNote message={error} /></div>}
        {notice && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </div>
        )}

        {data && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-4">
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Total Earned</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-emerald-700">₹{data.total_earned_inr}</p>
                <ProgressBar value={pct} className="mt-2.5" />
                <p className="mt-1 text-xs text-slate-500">₹{data.remaining_inr} remaining of ₹{data.cap_inr} cap</p>
              </Card>
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Referral Code</p>
                <p className="mt-1 font-mono text-xl font-bold text-violet-700">{data.referral_code}</p>
              </Card>
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Invited Users</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums">{data.invited_count}</p>
              </Card>
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Conversions</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-violet-700">{data.converted_count}</p>
              </Card>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <Card>
                <h2 className="text-lg font-semibold">Your Unique Referral Link</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  <input
                    readOnly
                    value={data.referral_link}
                    className="input flex-1 font-mono text-xs"
                  />
                  <Button variant="brand" onClick={copyLink}>
                    {copied ? "Copied!" : "Copy Link"}
                  </Button>
                </div>

                <form onSubmit={invite} className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                  <p className="text-sm font-semibold text-slate-800">Invite a Friend Directly</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Friend's full name"
                      className="input"
                    />
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="friend@example.com"
                      className="input"
                    />
                  </div>
                  <Button type="submit" variant="brand" disabled={busy}>
                    {busy ? "Inviting…" : "Send Referral Invite"}
                  </Button>
                </form>
              </Card>

              <Card>
                <h2 className="text-lg font-semibold">Eligibility &amp; Reward Distribution</h2>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                  {data.rules.map((rule, idx) => (
                    <li key={idx} className="flex gap-2.5 rounded-xl bg-slate-50 p-3">
                      <span className="font-bold text-violet-700">{idx + 1}.</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <Card>
              <h2 className="text-lg font-semibold">Referral History &amp; Reward Transactions</h2>
              <div className="mt-3 space-y-2">
                {data.referrals.length ? (
                  data.referrals.map((r) => (
                    <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{r.referred_name}</p>
                        <p className="text-xs text-slate-500">{r.referred_email} · {formatDate(r.created_at)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone={r.status === "converted" ? "success" : "warn"}>{r.status}</Badge>
                        <span className="font-semibold text-slate-800">₹{r.reward_amount}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No referrals yet. Share your link to start earning up to ₹2500.</p>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </Protected>
  );
}
