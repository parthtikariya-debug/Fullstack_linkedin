import { CheckCircle2 } from 'lucide-react';
import type { Role } from '../types';

const ROLE_STYLES: Record<string, { label: string; cls: string }> = {
  STUDENT: { label: 'Student', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  ALUMNI: { label: 'Alumni', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  UNIVERSITY_ADMIN: { label: 'University Admin', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
  RECRUITER: { label: 'Recruiter', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  PLATFORM_ADMIN: { label: 'Platform Admin', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export function RoleBadge({ role, verified }: { role?: Role | string; verified?: boolean }) {
  if (!role) return null;
  const meta = ROLE_STYLES[role] || { label: role, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
  return (
    <span className="inline-flex items-center gap-1">
      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${meta.cls}`}>
        {meta.label}
      </span>
      {verified && (
        <span title="Verified affiliation" className="text-indigo-600 inline-flex items-center">
          <CheckCircle2 className="h-3.5 w-3.5" />
        </span>
      )}
    </span>
  );
}
