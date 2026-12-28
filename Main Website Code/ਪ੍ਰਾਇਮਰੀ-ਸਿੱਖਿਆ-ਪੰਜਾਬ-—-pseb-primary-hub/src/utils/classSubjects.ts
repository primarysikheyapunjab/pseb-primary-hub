import { ClassNumber, SubjectId } from '../types/app';
import type { CommonActivityItem } from './htmlPanel';

/**
 * Single source of truth for PSEB Primary strict Class -> Subject mapping:
 * - Class 1 & 2: Punjabi (P), Maths (M), English (E) ONLY (no EVS / Hindi)
 * - Class 3:     Punjabi (P), Maths (M), English (E), EVS (V) ONLY (no Hindi)
 * - Class 4 & 5: Punjabi (P), Maths (M), English (E), EVS (V), Hindi (H)
 */
export const CLASS_SUBJECT_MAP: Record<ClassNumber, SubjectId[]> = {
  1: ['punjabi', 'maths', 'english'],
  2: ['punjabi', 'maths', 'english'],
  3: ['punjabi', 'maths', 'english', 'evs'],
  4: ['punjabi', 'maths', 'english', 'evs', 'hindi'],
  5: ['punjabi', 'maths', 'english', 'evs', 'hindi'],
};

export const ALL_PRIMARY_SUBJECTS: SubjectId[] = [
  'punjabi',
  'maths',
  'english',
  'evs',
  'hindi',
];

function parseNumericClass(cls: ClassNumber | 'all' | 'teachers' | string): ClassNumber | null {
  if (typeof cls === 'number' && cls >= 1 && cls <= 5) return cls;
  if (typeof cls === 'string') {
    const trimmed = cls.trim();
    if (/^[1-5]$/.test(trimmed)) return Number(trimmed) as ClassNumber;
    const match = trimmed.toLowerCase().match(/class\s*([1-5])/);
    if (match?.[1]) return Number(match[1]) as ClassNumber;
  }
  return null;
}

export function getAllowedSubjectsForClass(
  cls: ClassNumber | 'all' | 'teachers' | string
): SubjectId[] {
  const num = parseNumericClass(cls);
  if (num) return CLASS_SUBJECT_MAP[num];
  return ALL_PRIMARY_SUBJECTS;
}

export function isSubjectAllowedForClass(
  cls: ClassNumber | 'all' | 'teachers' | string,
  subject: SubjectId | 'all' | 'general' | string
): boolean {
  if (subject === 'all' || subject === 'general') return true;
  const allowed = getAllowedSubjectsForClass(cls);
  return allowed.includes(subject as SubjectId);
}

/**
 * Infers subject code from common activity filename prefix:
 * e.g. C123_M_Counting_1_to_20_Interactive_Panel.html -> 'maths'
 */
export function inferCommonActivitySubject(
  activity: Pick<CommonActivityItem, 'name' | 'title'>
): SubjectId | null {
  const name = (activity.name || '').trim();
  const prefixMatch = name.match(/^C[1-5]+_([PMEVH])_/i);
  const code = prefixMatch?.[1]?.toUpperCase();
  if (code === 'P') return 'punjabi';
  if (code === 'M') return 'maths';
  if (code === 'E') return 'english';
  if (code === 'V') return 'evs';
  if (code === 'H') return 'hindi';

  const lower = `${name} ${activity.title || ''}`.toLowerCase();
  if (lower.includes('count') || lower.includes('math') || lower.includes('table')) return 'maths';
  return null;
}

/**
 * Returns common activities matching the currently viewed Class + Subject.
 * - Matches class when selectedClass === 'all', activity.classes is empty (all classes),
 *   or activity.classes includes selectedClass.
 * - Matches subject when selectedSubject === 'all', activity subject is null (general),
 *   or activity subject equals selectedSubject.
 */
export function getMatchingCommonActivities(
  activities: CommonActivityItem[],
  selectedClass: ClassNumber | 'all',
  selectedSubject: SubjectId | 'all'
): CommonActivityItem[] {
  if (!Array.isArray(activities) || activities.length === 0) return [];
  return activities.filter((act) => {
    const classMatches =
      selectedClass === 'all' ||
      act.classes.length === 0 ||
      act.classes.includes(selectedClass);
    if (!classMatches) return false;

    if (selectedSubject === 'all') return true;
    const inferredSub = inferCommonActivitySubject(act);
    return inferredSub === null || inferredSub === selectedSubject;
  });
}
