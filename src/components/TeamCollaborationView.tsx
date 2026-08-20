import React, { useState } from 'react';
import {
  Users,
  Shield,
  Lock,
  UserPlus,
  CheckCircle,
  Clock,
  AlertTriangle,
  Trash2,
  Edit2,
  Mail,
  Building,
  UserCheck,
  Crown,
  KeyRound,
  Search,
  Filter,
  Flame,
  Check
} from 'lucide-react';
import { TeamMember, AuditLogEntry, UserProfile } from '../types';

interface TeamCollaborationViewProps {
  teamMembers: TeamMember[];
  auditLogs: AuditLogEntry[];
  currentUser?: UserProfile | null;
  onAddMember?: (member: TeamMember) => void;
  onDeleteMember?: (memberId: string) => void;
  onUpdateMember?: (member: TeamMember) => void;
  triggerToast?: (msg: string) => void;
}

export const TeamCollaborationView: React.FC<TeamCollaborationViewProps> = ({
  teamMembers,
  auditLogs,
  currentUser,
  onAddMember,
  onDeleteMember,
  onUpdateMember,
  triggerToast,
}) => {
  const [showAddMember, setShowAddMember] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<string>('Compliance Officer');
  const [department, setDepartment] = useState('Regulatory Compliance & EHS');
  const [mfaEnforced, setMfaEnforced] = useState(true);

  const resetForm = () => {
    setName('');
    setEmail('');
    setRole('Compliance Officer');
    setDepartment('Regulatory Compliance & EHS');
    setMfaEnforced(true);
    setEditingMember(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setShowAddMember(true);
  };

  const handleOpenEdit = (member: TeamMember) => {
    setEditingMember(member);
    setName(member.name);
    setEmail(member.email);
    setRole(member.role);
    setDepartment(member.department);
    setShowAddMember(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (editingMember) {
      const updated: TeamMember = {
        ...editingMember,
        name: name.trim(),
        email: email.trim(),
        role: role as any,
        department: department.trim(),
      };
      onUpdateMember?.(updated);
      triggerToast?.(`Updated team member ${updated.name}`);
    } else {
      const newMember: TeamMember = {
        id: `MBR-${Date.now()}`,
        name: name.trim(),
        email: email.trim(),
        role: role as any,
        department: department.trim(),
        status: 'Active',
        lastActive: 'Just now',
        avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80`,
      };
      onAddMember?.(newMember);
      triggerToast?.(`Invited and added ${newMember.name} to compliance team!`);
    }

    setShowAddMember(false);
    resetForm();
  };

  const filteredMembers = teamMembers.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || m.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-emerald-400" />
              Compliance Team & Role-Based Access Control
            </h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono">
              Owner Managed
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Invite and manage compliance officers, weighbridge operators, sustainability managers, and auditors.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition shadow-lg shadow-emerald-950/40"
        >
          <UserPlus className="h-4 w-4" /> Add Team Member
        </button>
      </div>

      {/* Owner Identity Banner */}
      {currentUser && (
        <div className="rounded-2xl border border-emerald-500/30 bg-zinc-950 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-extrabold text-sm">
              <Crown className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">{currentUser.name}</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                  Primary Account Owner
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                {currentUser.role} • {currentUser.company} ({currentUser.cpcbRegNo})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800">
            <Shield className="h-3.5 w-3.5 text-emerald-400" />
            <span>Authorized to invite & revoke team permissions</span>
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      {teamMembers.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search team members by name, email, or department..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500 text-xs text-zinc-100 placeholder-zinc-500 outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-zinc-400" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 focus:border-emerald-500 outline-none"
            >
              <option value="ALL">All Roles ({teamMembers.length})</option>
              <option value="Compliance Officer">Compliance Officers</option>
              <option value="Sustainability Lead">Sustainability Leads</option>
              <option value="Weighbridge Officer">Weighbridge Officers</option>
              <option value="Auditor">Auditors</option>
              <option value="Super Admin">Super Admins</option>
            </select>
          </div>
        </div>
      )}

      {/* Team Member Cards or Empty State */}
      {teamMembers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-800 bg-zinc-950/60 p-12 text-center space-y-4">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
            <Users className="h-8 w-8 text-zinc-400" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-bold text-white">No Team Members Added Yet</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              You have not added any compliance officers, weighbridge operators, or auditors to this organization. Add your first team member below.
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition shadow-lg shadow-emerald-950/40"
            >
              <UserPlus className="h-4 w-4" /> Add First Team Member
            </button>
          </div>
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center text-zinc-400 text-xs">
          No team members match your search query "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member) => (
            <div
              key={member.id}
              className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3 shadow-lg hover:border-zinc-700 transition relative group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center font-bold text-emerald-400 text-xs shrink-0">
                    {member.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-white truncate">{member.name}</h3>
                    <p className="text-[10px] text-zinc-400 truncate flex items-center gap-1">
                      <Mail className="h-3 w-3 shrink-0" />
                      <span>{member.email}</span>
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition">
                  <button
                    onClick={() => handleOpenEdit(member)}
                    title="Edit Member"
                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 transition"
                  >
                    <Edit2 className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Remove ${member.name} from the compliance team?`)) {
                        onDeleteMember?.(member.id);
                        triggerToast?.(`Removed ${member.name} from team.`);
                      }
                    }}
                    title="Delete Member"
                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-red-950 text-zinc-400 hover:text-red-400 border border-zinc-800 transition"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 text-[11px] text-zinc-300 pt-2 border-t border-zinc-800/80">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Role</span>
                  <span className="font-bold text-emerald-400">{member.role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Department</span>
                  <span className="text-zinc-300 font-medium truncate max-w-[150px]">{member.department}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] pt-1 border-t border-zinc-800/60">
                <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                  <Lock className="h-2.5 w-2.5" /> MFA Enforced
                </span>
                <span className="text-zinc-500">{member.lastActive}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Member Modal */}
      {showAddMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 text-zinc-100 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-emerald-400" />
                {editingMember ? 'Edit Team Member' : 'Invite New Team Member'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAddMember(false);
                  resetForm();
                }}
                className="text-zinc-400 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1 font-medium">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Kulkarni"
                  className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-zinc-200 focus:outline-none focus:border-emerald-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 font-medium">Corporate Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. ramesh.k@company.com"
                  className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-zinc-200 focus:outline-none focus:border-emerald-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1 font-medium">Designated Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-zinc-200 focus:outline-none focus:border-emerald-500 text-xs"
                  >
                    <option value="Compliance Officer">Compliance Officer</option>
                    <option value="Weighbridge Officer">Weighbridge Officer</option>
                    <option value="Sustainability Lead">Sustainability Lead</option>
                    <option value="Auditor">Regulatory Auditor</option>
                    <option value="Super Admin">Super Admin</option>
                    <option value="Plant Manager">Plant Manager</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1 font-medium">Department</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. Weighbridge Bay Operations"
                    className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-zinc-200 focus:outline-none focus:border-emerald-500 text-xs"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white text-xs block">Enforce Multi-Factor Auth (MFA)</span>
                  <span className="text-[11px] text-zinc-400">Require TOTP authentication for regulatory submissions.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMfaEnforced(!mfaEnforced)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                    mfaEnforced ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {mfaEnforced ? 'Enabled' : 'Off'}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setShowAddMember(false);
                  resetForm();
                }}
                className="flex-1 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-semibold text-xs transition border border-zinc-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 transition shadow-md shadow-emerald-950/50"
              >
                {editingMember ? 'Save Changes' : 'Send Invitation & Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Recent Audit Actions Stream */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-lg">
        <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-400" />
          Multi-Department Approval & Audit History
        </h2>

        <div className="space-y-2 text-xs">
          {auditLogs.slice(0, 4).map((log) => (
            <div key={log.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white">{log.action}</span>
                <p className="text-[11px] text-zinc-400 mt-0.5">{log.details}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] text-zinc-500 block">{log.timestamp}</span>
                <span className="text-[10px] text-emerald-400 font-semibold">{log.user} ({log.role})</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
