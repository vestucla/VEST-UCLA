"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import PortalShell from "@/components/Members/PortalShell";
import { useAuth } from "@/lib/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { MembersOrm } from "@/lib/orm/members";
import {
  isOffRoster,
  MemberRole,
  MemberStatus,
  memberSlug,
  type MemberDoc,
} from "@/data/members";
import { Input, Select } from "@/components/ui/Forms";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/card";

async function authToken() {
  const currentUser = getFirebaseAuth().currentUser;
  if (!currentUser) throw new Error("Not signed in");
  return currentUser.getIdToken();
}

export default function UnlistedMembersPage() {
  const { isAdmin, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState<MemberRole>(MemberRole.Member);
  const [submitting, setSubmitting] = useState(false);
  const [members, setMembers] = useState<MemberDoc[]>([]);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);

  const loadMembers = async () => {
    const list = await MembersOrm.findAll();
    const hidden = list.filter((m) => isOffRoster(m.status));
    hidden.sort((a, b) => (a.lastName ?? "").localeCompare(b.lastName ?? ""));
    setMembers(hidden);
  };

  useEffect(() => {
    if (!isAdmin) return;
    loadMembers().catch(() => toast.error("Failed to load unlisted members"));
  }, [isAdmin]);

  if (loading) {
    return (
      <PortalShell title="Unlisted">
        <p className="text-black-80">Loading…</p>
      </PortalShell>
    );
  }

  if (!isAdmin) {
    return (
      <PortalShell title="Unlisted">
        <p className="text-black-80">This page is for admins only.</p>
      </PortalShell>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = await authToken();
      const res = await fetch("/api/admin/create-member", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email,
          firstName,
          lastName,
          role,
          status: MemberStatus.Unlisted,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create member");
      toast.success("Unlisted member added");
      setEmail("");
      setFirstName("");
      setLastName("");
      setRole(MemberRole.Member);
      await loadMembers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create member");
    } finally {
      setSubmitting(false);
    }
  };

  const onMakeActive = async (member: MemberDoc) => {
    const name = `${member.firstName ?? ""} ${member.lastName ?? ""}`.trim();
    if (
      !confirm(
        `List ${name || member.email} on the public roster? They will show up in Manage and with the current class.`
      )
    ) {
      return;
    }
    setBusyEmail(member.email);
    try {
      const token = await authToken();
      const res = await fetch("/api/members/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          targetEmail: member.email,
          status: MemberStatus.Active,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update member");
      toast.success("Member is now public");
      await loadMembers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update member");
    } finally {
      setBusyEmail(null);
    }
  };

  return (
    <PortalShell
      title={
        <>
          Unlisted <span className="italic font-sans font-normal text-blue">Members</span>
        </>
      }
      subtitle="New members and anyone marked Inactive live here. They stay off the public site and out of Manage until you set them to Active or choose Make public."
    >
      <div className="mx-auto max-w-5xl flex flex-col gap-12 pb-16">
        <section>
          <h2 className="text-xl font-bold text-black mb-4">Add new member</h2>
          <Card className="p-6 bg-haze">
            <form onSubmit={onSubmit} className="flex flex-col gap-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-wider text-black-80 font-medium">Email</label>
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="member@ucla.edu"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-wider text-black-80 font-medium">First name</label>
                  <Input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Jane"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-wider text-black-80 font-medium">Last name</label>
                  <Input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Doe"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-wider text-black-80 font-medium">Role</label>
                  <Select
                    value={role}
                    onChange={(e) => setRole(e.target.value as MemberRole)}
                  >
                    <option value={MemberRole.Member}>Member</option>
                    <option value={MemberRole.Admin}>Admin</option>
                  </Select>
                </div>
              </div>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? "Adding…" : "Add unlisted member"}
              </Button>
            </form>
          </Card>
        </section>

        <section>
          <h2 className="text-xl font-bold text-black mb-4">
            Off the roster ({members.length})
          </h2>
          <Card className="overflow-x-auto">
            <table className="min-w-[760px] w-full text-left border-collapse">
              <thead>
                <tr className="bg-haze border-b-2 border-black-10">
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-black-80">Name</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-black-80">Email</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-black-80">Status</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-black-80 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-black-80">
                      No unlisted members yet.
                    </td>
                  </tr>
                ) : (
                  members.map((member) => {
                    const slug = memberSlug(member.firstName ?? "", member.lastName ?? "");
                    const busy = busyEmail === member.email;
                    return (
                      <tr key={member.uuid} className="border-b border-black-10 last:border-0">
                        <td className="px-4 py-3 text-sm font-medium text-black">
                          {member.firstName} {member.lastName}
                        </td>
                        <td className="px-4 py-3 text-sm text-black-80">{member.email}</td>
                        <td className="px-4 py-3 text-sm text-black-80">{member.status}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <button
                              type="button"
                              onClick={() => onMakeActive(member)}
                              disabled={busy}
                              className="text-sm font-medium text-blue hover:text-blue-80 disabled:opacity-50"
                            >
                              {busy ? "…" : "Make public"}
                            </button>
                            <Link
                              href={`/members/edit/${slug}`}
                              className="text-sm font-medium text-blue hover:text-blue-80"
                            >
                              Edit
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </Card>
        </section>
      </div>
    </PortalShell>
  );
}
