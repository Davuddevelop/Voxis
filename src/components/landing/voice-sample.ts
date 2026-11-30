import { scoreProfile } from "@/lib/scoring";
import type { Criterion, Profile } from "@/lib/schema";

// The sample candidate shown in the landing page's hero. The numbers are NOT typed in: the score and every
// "met / partial / not met" label come out of the same scoreProfile() the product uses, so this page cannot show a result
// the product would not produce. voice-sample.test.ts pins the values; if the scoring rules change, that test says so.

export const SAMPLE_CRITERIA: Criterion[] = [
  { id: "exp", label: "Ən azı 6 ay təcrübə", field: "experience_months", op: "number_gte", value: 6, priority: 4 },
  { id: "shifts", label: "Növbəli işləyə bilər", field: "can_work_shifts", op: "bool_true", priority: 5 },
  { id: "weekends", label: "Həftəsonu işləyə bilər", field: "can_work_weekends", op: "bool_true", priority: 2 },
];

// What the candidate "says", split so each sentence can be tied to the criterion it answers.
export const SAMPLE_SENTENCES = [
  { text: "Mən dörd aydır bir marketdə kassir işləyirəm.", criterionId: "exp", evidence: "Mən dörd aydır bir marketdə kassir işləyirəm" },
  { text: "Növbəli işləyə bilərəm.", criterionId: "shifts", evidence: "Növbəli işləyə bilərəm" },
  { text: "Həftəsonu işləyə bilmirəm, çünki dərsim var.", criterionId: "weekends", evidence: "Həftəsonu işləyə bilmirəm" },
] as const;

const PROFILE: Profile = {
  experience_months: 4,
  can_work_shifts: true,
  can_work_weekends: false,
  languages: null,
  has_driving_license: null,
  available_within_days: null,
  evidence: {
    experience_months: SAMPLE_SENTENCES[0].evidence,
    can_work_shifts: SAMPLE_SENTENCES[1].evidence,
    can_work_weekends: SAMPLE_SENTENCES[2].evidence,
  },
};

export const SAMPLE_RESULT = scoreProfile(PROFILE, SAMPLE_CRITERIA);
