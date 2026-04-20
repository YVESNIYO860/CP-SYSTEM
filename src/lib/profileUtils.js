
export const PROFILE_FIELDS = [
  { key: 'name',        label: 'Full Name',        weight: 10 },
  { key: 'email',       label: 'Email',             weight: 10 },
  { key: 'phone',       label: 'Phone Number',      weight: 8  },
  { key: 'whatsapp',   label: 'WhatsApp',          weight: 8  },
  { key: 'avatar',     label: 'Profile Photo',     weight: 8  },
  { key: 'classGroup', label: 'My Class Group',    weight: 10 },
  { key: 'bio',         label: 'Bio / About',       weight: 5  },
  { key: 'gender',      label: 'Gender',            weight: 4  },
  { key: 'nationality', label: 'Nationality',       weight: 4  },
  { key: 'yearOfStudy', label: 'Year of Study',    weight: 8  },
  { key: 'studentCount',label: 'Student Count',    weight: 6  },
  { key: 'linkedin',    label: 'LinkedIn',          weight: 5  },
  { key: 'twitter',     label: 'Twitter/X',         weight: 3  },
  { key: 'website',     label: 'Website',           weight: 2  },
  { key: 'regNo',       label: 'Registration No.', weight: 5  },
  { key: 'assignedClassId', label: 'Owned Class',  weight: 4  },
];

export function computeCompletion(user) {
  if (!user) return 0;
  const total = PROFILE_FIELDS.reduce((s, f) => s + f.weight, 0);
  const earned = PROFILE_FIELDS.reduce((s, f) => {
    const val = user[f.key];
    const filled = val && String(val).trim() !== '';
    return s + (filled ? f.weight : 0);
  }, 0);
  return Math.round((earned / total) * 100);
}

export function getCompletionColor(pct) {
  if (pct >= 80) return { bar: 'bg-green-500', text: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' };
  if (pct >= 50) return { bar: 'bg-yellow-400', text: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' };
  return { bar: 'bg-orange-400', text: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' };
}
