import { Icon, type IconName } from "@designproof/ui/components/icon";
import { Chip, StatusChip, type ChipTone } from "@designproof/ui/components/status-chip";
import { cn } from "@designproof/ui/lib/cn";
import { applicabilityLabel, standardsNotice, suggestionLabel } from "@/lib/projects/catalog";
import type {
  Applicability,
  ApprovalState,
  FindingStatus,
  Severity,
  Suggestion,
} from "@/lib/projects/types";

/** Chips and the standards notice. No client state, so marketing pages can use them too. */

/** The assistive notice. Shown near every standards result. */
export function StandardsNotice({ className, id }: { className?: string; id?: string }) {
  return (
    <p
      id={id}
      className={cn(
        "flex items-start gap-2 rounded-md bg-sunken px-3 py-2.5 text-ui text-ink",
        className,
      )}
    >
      <Icon name="scale" className="mt-0.5 text-ink-muted" />
      <span>{standardsNotice}</span>
    </p>
  );
}

const applicabilityStyle: Record<Applicability, { tone: ChipTone; icon: IconName }> = {
  applicable: { tone: "approved", icon: "check-circle" },
  maybe: { tone: "warning", icon: "help-circle" },
  not_applicable: { tone: "neutral", icon: "circle-minus" },
};

export function ApplicabilityChip({ value, size }: { value: Applicability; size?: "sm" | "md" }) {
  const style = applicabilityStyle[value];
  return (
    <Chip tone={style.tone} icon={style.icon} size={size}>
      {applicabilityLabel[value]}
    </Chip>
  );
}

const severityStyle: Record<Severity, { tone: ChipTone; icon: IconName; label: string }> = {
  error: { tone: "rejected", icon: "alert-octagon", label: "Error" },
  warning: { tone: "warning", icon: "triangle-alert", label: "Warning" },
  note: { tone: "neutral", icon: "info", label: "Note" },
};

export const severityLabel = (s: Severity) => severityStyle[s].label;

export function SeverityChip({ value, size = "sm" }: { value: Severity; size?: "sm" | "md" }) {
  const style = severityStyle[value];
  return (
    <Chip tone={style.tone} icon={style.icon} size={size}>
      {style.label}
    </Chip>
  );
}

const findingStatusStyle: Record<FindingStatus, { tone: ChipTone; icon: IconName; label: string }> =
  {
    open: { tone: "pending", icon: "circle-dashed", label: "Open" },
    waived: { tone: "neutral", icon: "circle-slash", label: "Waived" },
    resolved: { tone: "approved", icon: "check-circle", label: "Resolved" },
  };

export const findingStatusLabel = (s: FindingStatus) => findingStatusStyle[s].label;

export function FindingStatusChip({
  value,
  size = "sm",
}: {
  value: FindingStatus;
  size?: "sm" | "md";
}) {
  const style = findingStatusStyle[value];
  return (
    <Chip tone={style.tone} icon={style.icon} size={size}>
      {style.label}
    </Chip>
  );
}

const suggestionStyle: Record<Suggestion | "pending", { tone: ChipTone; icon: IconName }> = {
  needed: { tone: "pending", icon: "clipboard-check" },
  deferred: { tone: "warning", icon: "calendar-clock" },
  not_needed: { tone: "neutral", icon: "circle-minus" },
  pending: { tone: "neutral", icon: "circle-dashed" },
};

export function SuggestionChip({
  value,
  size = "sm",
}: {
  value: Suggestion | "pending";
  size?: "sm" | "md";
}) {
  const style = suggestionStyle[value];
  return (
    <Chip tone={style.tone} icon={style.icon} size={size}>
      {suggestionLabel[value]}
    </Chip>
  );
}

/** Approval states use the fixed status words. */
export function ApprovalChip({ state, size = "sm" }: { state: ApprovalState; size?: "sm" | "md" }) {
  return <StatusChip status={state} size={size} />;
}

export const approvalLabel: Record<ApprovalState, string> = {
  proposed: "Proposed",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  restricted: "Restricted",
};
