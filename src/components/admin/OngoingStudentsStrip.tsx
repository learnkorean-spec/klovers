import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, ArrowRight, AlertTriangle, Link2, Link2Off, Users, GripVertical } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  useAllBundles, useMyStudents, useBundleBalances, useBundleSessionSummaries, useReorderStudents,
} from "@/hooks/admin/useMyStudents";
import { privatePaidBalance, type PaidBalance } from "@/lib/paidBalance";
import PrivateStudentPause from "@/components/admin/PrivateStudentPause";
import {
  formatMoney,
  formatWeeklySummary,
  SUBJECT_LABEL,
  type BundleBalance,
  type MyStudentWithClasses,
} from "@/types/students";

/**
 * Every student Re teaches, in one card, at the top of the Enrollments tab.
 *
 * Enrollments only ever contained people who signed up on the site: the table
 * requires an auth account (user_id is NOT NULL), and three of the five people
 * Re actually teaches every week had never made one. So this screen — the one
 * that answers "who is studying with me and who owes me money" — was reading
 * "3 approved" while five students were mid-bundle.
 *
 * They are not folded into the enrollment list, because they are not in that
 * pipeline: there is nothing to approve, no receipt to review, no class link to
 * send. They are shown beside it, read-only, so the tab stops lying about the
 * size of the business. Editing still happens in Student Admin, and the button
 * goes there rather than duplicating those controls here.
 *
 * Balances come from get_student_bundle_balances(), which counts confirmed
 * sessions — nothing here holds a running total that could drift.
 *
 * WHY EACH ROW NOW SAYS WHETHER SHE HAS AN ACCOUNT
 * ------------------------------------------------
 * Re looked at the enrollment list and at My Students and asked why the same
 * person is not connected. She was right to: the two screens showed the same
 * people as strangers, and nothing on either said whether they were the same
 * person at all. Three of five ARE linked (`teacher_students.user_id`) and it
 * was simply never displayed.
 *
 * Whether she has an account is not a cosmetic fact. It decides whether she can
 * be written to from "Write a letter", whether a payment reminder can ever
 * reach her, and whether her lessons and her enrolment are one history or two.
 * So it is stated plainly, per student, in the place where the two worlds sit
 * next to each other.
 *
 * Read directly rather than through useMyStudents, because `MyStudent` does not
 * carry `user_id` and widening that type would reach into the 95 KB manager
 * this file exists to stay out of.
 *
 * WHY GROUP STUDENTS ARE HERE TOO (2026-09-21)
 * --------------------------------------------
 * This card said "my ongoing students" and listed only the private ones, so
 * Aya — seated in Hangul · Friday, paid and approved — appeared on no screen
 * that answers "who are my students". The two kinds live in different tables
 * (`teacher_students` for 1:1, `pkg_group_members` for classes) and nothing
 * put them side by side, which is exactly why the headcount was wrong
 * wherever it was read.
 *
 * They stay in two sections rather than one merged list. A private student
 * has a bundle, a balance and money owed; a group student has a class, a
 * schedule and a seat. Flattening them would mean columns that are blank for
 * half the rows, and the question "how many private, how many in classes" is
 * one Re asks constantly. The count in the title is the total, because that
 * is the number she was missing.
 *
 * AND WHY PAUSED STUDENTS ARE LISTED, NOT HIDDEN (2026-09-23)
 * -----------------------------------------------------------
 * This list filtered on status === "active". The moment a private student
 * could be paused, that filter would have made Pause look like Delete — press
 * it and she disappears from the only card that says who you teach. A frozen
 * student is still a student; she is shown, said to be paused, and given the
 * button back. She is not amber either: amber means something needs doing, and
 * a deliberate freeze is the opposite of that.
 *
 * WHY "CLASSMATES" ARE MATCHED BY MEETING LINK, NOT SCHEDULE TEXT (2026-11-16)
 * -----------------------------------------------------------------------------
 * Naira and Renad Elsenduony are one real class — same Monday 00:00 Meet
 * link — billed as two separate private bundles in different currencies
 * (EGP vs USD) because each pays a different amount. Re flagged that they
 * must always show as the same color and read as "Group", regardless of what
 * either one pays. Matching on the formatted weekly-schedule text alone (the
 * previous approach) was wrong in both directions: two unrelated students who
 * each happen to teach Mon 00:00, on different Meet links, would be colored
 * as classmates; two real classmates with more than one weekly class, listed
 * in a different order, could fail to match. The fix is the same rule
 * `classmatesByStudent` in MyStudentsManager.tsx already uses for this exact
 * pair: same `meeting_url` AND a matching weekday/start time/length. That is
 * what "the same class" actually means here, independent of billing.
 *
 * WHY THE PRIVATE LIST IS DRAGGABLE (2026-11-16)
 * -----------------------------------------------
 * Coloring classmates the same was only half the ask: Naira and Renad
 * Elsenduony are one class, but Namy — alphabetically between them — still
 * sits in between on screen, because the list was sorted by name with nothing
 * else to go on. Automatic grouping can color two classmates alike; it cannot
 * know Re wants them adjacent, because "adjacent" is a layout preference, not
 * a fact the data implies. So this list is manually ordered instead of
 * name-sorted: `teacher_students.sort_order` (added for exactly this — see
 * `MyStudent.sort_order`'s own doc) holds the position, dragging a row writes
 * it via `useReorderStudents`, and `useMyStudents` orders by it everywhere —
 * so Student Admin's roster reflects the same order without needing its own
 * drag handles. MyStudentsManager's own list is the one exception: it sorts
 * "needs action" first on purpose (a triage view, not a roster), so it is
 * deliberately left alone rather than switched to sort_order.
 *
 * WHY NAIRA AND RENAD ARE UNDER THEIR OWN "GROUP" SECTION NOW (2026-11-16)
 * --------------------------------------------------------------------------
 * Coloring them alike and dragging them adjacent still left them inside the
 * "Private · N" list and its count — correct about the billing, wrong about
 * the question Re actually asked: "those 2 in a group not private". Private
 * billing and being taught together are two different facts, and this card
 * was only showing the first one structurally.
 *
 * MyStudentsManager.tsx already drew this exact line for this exact pair —
 * see its own classmatesByStudent/kind comment, which names Naira and Renad
 * as the reason it exists: a private student with a classmate (same
 * meeting_url + weekday/start_time/duration, via classmatesById above) is
 * "group" for display, full stop, while her teacher_students row, her
 * bundle, her currency and her price are not touched at all. This section
 * applies that same split here: any private row with a classmatesById match
 * renders under "Group" instead of "Private", using the identical
 * SortablePrivateRow (still her own bundle, still her own balance, still
 * her own drag handle to reorder relative to her classmates) — only which
 * list it appears in, and which count it's added to, changes. Nothing about
 * teacher_students or its bundle rows is written by this split; it reads
 * classmatesById, which is already purely derived.
 */

interface Props {
  /** Switches the admin dashboard to another tab. Same prop EnrollmentsTab already takes. */
  setAdminTab: (tab: string) => void;
}

type Row = {
  student: MyStudentWithClasses;
  balance: BundleBalance | undefined;
  /** The same account My students shows: paid, taken, paid classes left. */
  money: PaidBalance | null;
};

/** The account a private student is linked to, or null when there is none. */
type Account = { name: string | null; email: string | null };

/** One seated student of a group class. */
type GroupStudent = {
  userId: string;
  name: string;
  email: string;
  groupName: string;
  /** "Friday 15:00 Cairo", or "" when the group has no schedule slot. */
  when: string;
  /** Seats with no enrolment get no first class date and no payment letter. */
  linkedToEnrolment: boolean;
  started: boolean;
};

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "23:00:00" or "23:00" -> "23:00". Matches MyStudentsManager.tsx's own helper of the same name. */
const trimSeconds = (t: string) => t.slice(0, 5);

/**
 * Colors that mark which students actually belong together — the same class,
 * or (for private students) the exact same weekly slot — so a scan of the
 * list answers "who's together" without reading every row. Amber and pink are
 * already used elsewhere on this card (needs attention, paused), so they're
 * deliberately left out here: a group color must never be mistaken for a
 * status.
 *
 * "violet" and "orange" are deliberately NOT in this list (2026-11-16).
 * tailwind.config.ts retunes both of those hue names to the Klovers brand's
 * near-monochrome charcoal/pale-yellow ramp (its own comment: "any colour
 * outside the Klovers palette gets fixed") — so `bg-violet-500` renders as
 * charcoal and `bg-violet-50`/`text-violet-700` as pale-yellow-on-charcoal,
 * not purple. On this card that is indistinguishable from "no color at all",
 * which is exactly the opposite of what this array is for: Naira and Renad
 * Elsenduony hashed to "violet" and rendered as a flat gray bar with no
 * visible grouping. "rose" and "lime" are not retuned anywhere in
 * tailwind.config.ts, so they're used here instead.
 */
const GROUP_COLORS = [
  { border: "border-indigo-300", bg: "bg-indigo-50", text: "text-indigo-700", dot: "bg-indigo-500" },
  { border: "border-teal-300", bg: "bg-teal-50", text: "text-teal-700", dot: "bg-teal-500" },
  { border: "border-rose-300", bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-500" },
  { border: "border-sky-300", bg: "bg-sky-50", text: "text-sky-700", dot: "bg-sky-500" },
  { border: "border-emerald-300", bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  { border: "border-lime-300", bg: "bg-lime-50", text: "text-lime-700", dot: "bg-lime-500" },
  { border: "border-cyan-300", bg: "bg-cyan-50", text: "text-cyan-700", dot: "bg-cyan-500" },
  { border: "border-fuchsia-300", bg: "bg-fuchsia-50", text: "text-fuchsia-700", dot: "bg-fuchsia-500" },
] as const;

type GroupColor = (typeof GROUP_COLORS)[number];

/** The same key always gets the same color, stable across reloads and re-renders. */
function colorForGroup(key: string): GroupColor {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return GROUP_COLORS[hash % GROUP_COLORS.length];
}

/**
 * Why this student needs attention, or null when they do not.
 *
 * Only two things are worth interrupting for: nobody has recorded anything they
 * bought, or they have used everything they bought. A bundle with classes left
 * on it is simply running, and saying so in amber would train the eye to ignore
 * the colour.
 *
 * A paused student is never amber. Everything amber would say about her — her
 * bundle is finished, she is past it — is true and deliberate: Re froze her.
 *
 * A missing account is deliberately NOT one of them either. It is worth knowing
 * and it is shown, but it is not a fault: a private student who never signed up
 * on the site is a perfectly ordinary student, and colouring her amber every
 * week for it would be the fastest way to stop reading the amber.
 */
function attentionReason(row: Row): string | null {
  if (row.student.status === "paused") return null;
  if (!row.balance) return "No bundle recorded — nothing has been paid for yet";
  if (row.balance.remaining_classes < 0) {
    return `${Math.abs(row.balance.remaining_classes)} class${
      Math.abs(row.balance.remaining_classes) === 1 ? "" : "es"
    } taken beyond the bundle — needs to pay`;
  }
  if (row.balance.remaining_classes === 0) return "Bundle finished — needs to renew";
  return null;
}

/** One private-student row, draggable to set `sort_order`. Pulled out of the
 * list render because `useSortable` is a hook: it cannot be called from
 * inside a `.map()` callback in the parent, only from its own component. */
function SortablePrivateRow({
  student, balance, money, reason, account, accountsLoaded, paused, classmate, onChanged,
}: {
  student: MyStudentWithClasses;
  balance: BundleBalance | undefined;
  money: PaidBalance | null;
  reason: string | null;
  account: Account | undefined;
  accountsLoaded: boolean;
  paused: boolean;
  classmate: { color: GroupColor; label: string } | undefined;
  onChanged: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: student.id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={
        "relative rounded-xl border px-3 py-2 space-y-1 " +
        (classmate ? "pl-4 " : "") +
        (isDragging ? "z-10 shadow-md " : "") +
        (paused
          ? "border-pink-400 bg-pink-50/40 dark:bg-pink-950/10"
          : reason
            ? "border-amber-300/60 bg-amber-50/60 dark:bg-amber-950/20"
            : "bg-muted/30")
      }
    >
      {classmate && (
        <span
          className={`absolute inset-y-0 left-0 w-1.5 rounded-l-xl ${classmate.color.dot}`}
          aria-hidden="true"
        />
      )}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <button
          type="button"
          className="cursor-grab touch-none text-muted-foreground/50 hover:text-muted-foreground active:cursor-grabbing"
          aria-label={`Drag to reorder ${student.full_name}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        <span className="text-sm font-medium text-foreground">{student.full_name}</span>
        <span className="text-xs text-muted-foreground">
          {SUBJECT_LABEL[student.subject]}
        </span>
        {classmate && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${classmate.color.bg} ${classmate.color.text}`}
          >
            Group
          </span>
        )}
        {paused && (
          <Badge variant="outline" className="text-[11px] border-pink-400 text-pink-600">
            Paused
          </Badge>
        )}
        {balance && (
          <span className="text-xs text-muted-foreground">
            {balance.label}
          </span>
        )}
        {money && (
          <span className="text-xs text-muted-foreground">
            {`Paid ${formatMoney(money.paid, money.currency)} = ${money.covered} classes · took ${money.taken} · `}
            <span className={money.left < 0 ? "font-medium text-destructive" : "text-foreground"}>
              {money.left < 0 ? `${-money.left} classes taken and not paid` : `${money.left} paid classes left`}
            </span>
          </span>
        )}
        <PrivateStudentPause
          student={student}
          onChanged={onChanged}
          className="ms-auto"
        />
      </div>

      <p className="text-[11px] text-muted-foreground/80">
        {formatWeeklySummary(student.classes)}
      </p>

      {accountsLoaded && (
        account ? (
          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
            <Link2 className="h-3 w-3 shrink-0" />
            Same person as{" "}
            <span className="text-foreground">{account.name || "an account"}</span>
            {account.email && <span className="text-muted-foreground/80">· {account.email}</span>}
          </p>
        ) : (
          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
            <Link2Off className="h-3 w-3 shrink-0" />
            No account and no address — cannot be emailed or reminded
          </p>
        )
      )}

      {paused ? (
        <p className="text-[11px] text-pink-600 dark:text-pink-400">
          Paused — no lessons go on her calendar, her package does not renew, and no
          payment letter is sent. Her package, her counted lessons and her balance are
          all kept, so Resume puts her straight back.
        </p>
      ) : reason ? (
        <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400 flex items-center gap-1">
          <AlertTriangle className="h-3 w-3 shrink-0" />
          {reason}
        </p>
      ) : null}
    </li>
  );
}

export default function OngoingStudentsStrip({ setAdminTab }: Props) {
  const studentsQ = useMyStudents();
  const balancesQ = useBundleBalances();
  const { data: allBundles } = useAllBundles();
  const { data: sessionSummaries } = useBundleSessionSummaries();
  const [accounts, setAccounts] = useState<Map<string, Account> | null>(null);
  const [groupStudents, setGroupStudents] = useState<GroupStudent[] | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data: links, error: linkError } = await supabase
        .from("teacher_students")
        .select("id,user_id")
        .not("user_id", "is", null);
      // A failure here must not take the strip down with it: the bundles and
      // the schedule are the reason this card exists, and they are already
      // loaded. The account line is simply absent instead.
      if (linkError || !links || !alive) return;

      const userIds = [...new Set(links.map(l => l.user_id as string))];
      if (userIds.length === 0) {
        setAccounts(new Map());
        return;
      }

      const { data: people, error: peopleError } = await supabase
        .from("profiles")
        .select("user_id,name,email")
        .in("user_id", userIds);
      if (peopleError || !people || !alive) return;

      const byUser = new Map(
        people.map(p => [p.user_id as string, { name: p.name, email: p.email } as Account]),
      );
      const next = new Map<string, Account>();
      for (const link of links) {
        const account = byUser.get(link.user_id as string);
        if (account) next.set(link.id as string, account);
      }
      setAccounts(next);
    })();
    return () => { alive = false; };
  }, []);

  // The other half of the roster. Read here rather than through a shared hook
  // because nothing else needs it yet, and the alternative is widening a type
  // that lives inside the 104 KB manager this file exists to stay out of.
  useEffect(() => {
    let alive = true;
    (async () => {
      const [membersRes, groupsRes, pkgRes] = await Promise.all([
        supabase
          .from("pkg_group_members")
          .select("group_id,user_id,enrollment_id")
          .eq("member_status", "active"),
        (supabase as any).from("pkg_groups").select("id,name,package_id,start_date"),
        supabase.from("schedule_packages").select("id,day_of_week,start_time"),
      ]);
      // Same rule as above: a failure here leaves the section out, it does not
      // take the private list down with it.
      if (membersRes.error || groupsRes.error || pkgRes.error || !alive) return;

      const members = (membersRes.data ?? []) as Array<{ group_id: string; user_id: string; enrollment_id: string | null }>;
      if (members.length === 0) {
        setGroupStudents([]);
        return;
      }

      const { data: people, error: peopleError } = await supabase
        .from("profiles")
        .select("user_id,name,email")
        .in("user_id", [...new Set(members.map(m => m.user_id))]);
      if (peopleError || !alive) return;

      const byUser = new Map(
        ((people ?? []) as Array<{ user_id: string; name: string | null; email: string | null }>)
          .map(p => [p.user_id, p]),
      );
      const slots = new Map(
        ((pkgRes.data ?? []) as Array<{ id: string; day_of_week: number | null; start_time: string | null }>)
          .map(p => [p.id, p]),
      );
      const groups = new Map(
        ((groupsRes.data ?? []) as Array<{ id: string; name: string | null; package_id: string | null; start_date: string | null }>)
          .map(g => [g.id, g]),
      );

      const rows: GroupStudent[] = members.map(m => {
        const group = groups.get(m.group_id);
        const slot = group?.package_id ? slots.get(group.package_id) : undefined;
        const dow = slot?.day_of_week ?? null;
        const time = (slot?.start_time ?? "").slice(0, 5);
        return {
          userId: m.user_id,
          name: byUser.get(m.user_id)?.name || "Unnamed",
          email: byUser.get(m.user_id)?.email || "",
          groupName: group?.name || "Group",
          when: dow != null && time ? `${DAY_NAMES[dow]} ${time} Cairo` : "",
          linkedToEnrolment: !!m.enrollment_id,
          started: !!group?.start_date,
        };
      });
      rows.sort((a, b) => a.groupName.localeCompare(b.groupName) || a.name.localeCompare(b.name));
      if (alive) setGroupStudents(rows);
    })();
    return () => { alive = false; };
  }, []);

  // Paused students are listed. See the note at the top of this file: hiding
  // them would turn Pause into Delete. 'inactive' — stopped for good — stays
  // out, which is what that status is for.
  const rows = useMemo<Row[]>(() => {
    const students = studentsQ.data ?? [];
    const balances = balancesQ.data;
    return students
      .filter((s) => s.status === "active" || s.status === "paused")
      .map((student) => ({
        student,
        balance: balances?.get(student.id),
        money: allBundles && sessionSummaries
          ? privatePaidBalance(
              allBundles.get(student.id) ?? [], (id) => sessionSummaries.get(id)?.used ?? 0, [], Number(student.credit_balance ?? 0),
            )
          : null,
      }));
  }, [studentsQ.data, balancesQ.data, allBundles, sessionSummaries]);

  function reload() {
    void studentsQ.refetch();
    void balancesQ.refetch();
  }

  const reorderMutation = useReorderStudents();
  // A small move distance before a drag starts, so clicking Pause or any other
  // control inside a row still registers as a click rather than a cancelled
  // drag.
  const dragSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  // Scoped to whichever section's own id list is dragged within — "Private"
  // and "Group" reorder independently of each other, each still just writing
  // sort_order 10-apart on teacher_students for its own rows. The two
  // sections never need a shared order: nothing reads "where does a Private
  // row rank against a Group row", only "where does she rank among her own
  // section".
  function makeDragEndHandler(sectionIds: string[]) {
    return (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const from = sectionIds.indexOf(active.id as string);
      const to = sectionIds.indexOf(over.id as string);
      if (from === -1 || to === -1) return;
      reorderMutation.mutate(arrayMove(sectionIds, from, to));
    };
  }

  const groupRows = groupStudents ?? [];
  const total = rows.length + groupRows.length;

  // Private students who are actually taught together, in the same session —
  // same meeting link, same weekday/time/length — even though each has her
  // own teacher_students row, her own bundle and her own price. See the
  // "CLASSMATES ARE MATCHED BY MEETING LINK" note above: this must hold
  // however their billing differs, so matching is on the meeting room and
  // the class slot, never on how the schedule happens to format as text.
  const classmatesById = useMemo(() => {
    const colorByMeetingUrl = new Map<string, GroupColor>();
    const info = new Map<string, { color: GroupColor; label: string }>();
    const withLink = rows.filter((r) => r.student.meeting_url);
    for (const { student: a } of withLink) {
      for (const { student: b } of withLink) {
        if (a.id === b.id || a.meeting_url !== b.meeting_url) continue;
        const shared = a.classes.find((ca) =>
          b.classes.some(
            (cb) =>
              ca.weekday === cb.weekday &&
              trimSeconds(ca.start_time) === trimSeconds(cb.start_time) &&
              ca.duration_minutes === cb.duration_minutes,
          ),
        );
        if (shared) {
          const key = a.meeting_url as string;
          if (!colorByMeetingUrl.has(key)) colorByMeetingUrl.set(key, colorForGroup(key));
          info.set(a.id, {
            color: colorByMeetingUrl.get(key)!,
            label: `${DAY_NAMES[shared.weekday].slice(0, 3)} ${trimSeconds(shared.start_time)}`,
          });
          break;
        }
      }
    }
    return info;
  }, [rows]);

  // "those 2 in a group not private" — a private row with a classmatesById
  // match is structurally a Group row now, not just a colored Private one.
  // See the "WHY NAIRA AND RENAD ARE UNDER THEIR OWN GROUP SECTION" note at
  // the top of this file.
  const soloRows = useMemo(() => rows.filter((r) => !classmatesById.has(r.student.id)), [rows, classmatesById]);
  const pairedRows = useMemo(() => rows.filter((r) => classmatesById.has(r.student.id)), [rows, classmatesById]);

  // A class seat's group name is the real, authoritative grouping (unlike a
  // private schedule that merely happens to line up), so every seat gets a
  // color, even one whose only other members aren't on this list.
  const classGroupColors = useMemo(() => {
    const colors = new Map<string, GroupColor>();
    for (const s of groupRows) {
      if (!colors.has(s.groupName)) colors.set(s.groupName, colorForGroup(s.groupName));
    }
    return colors;
  }, [groupRows]);

  const legendEntries = useMemo(() => {
    const byLabel = new Map<string, GroupColor>();
    for (const { label, color } of classmatesById.values()) {
      if (!byLabel.has(label)) byLabel.set(label, color);
    }
    return [
      ...[...byLabel].map(([label, color]) => ({ label, color })),
      ...[...classGroupColors].map(([label, color]) => ({ label, color })),
    ];
  }, [classmatesById, classGroupColors]);

  // Nobody at all means no strip, rather than an empty card sitting above the
  // list on every load.
  if (!studentsQ.isLoading && total === 0) return null;

  const needsAttention = rows.filter((r) => attentionReason(r) !== null).length;
  const pausedCount = rows.filter((r) => r.student.status === "paused").length;
  const unlinked = accounts
    ? rows.filter(r => !accounts.get(r.student.id)).length
    : 0;

  return (
    <Card className="rounded-2xl mb-4">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            My ongoing students
            {!studentsQ.isLoading && (
              <span className="text-xs font-normal text-muted-foreground">({total})</span>
            )}
            {needsAttention > 0 && (
              <Badge variant="destructive" className="text-[11px]">
                {needsAttention} need{needsAttention === 1 ? "s" : ""} attention
              </Badge>
            )}
            {pausedCount > 0 && (
              <Badge variant="outline" className="text-[11px] border-pink-400 text-pink-600">
                {pausedCount} paused
              </Badge>
            )}
          </CardTitle>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-7"
            onClick={() => setAdminTab("my-students")}
          >
            Student Admin
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Everyone currently studying — {soloRows.length} private, {pairedRows.length > 0 && `${pairedRows.length} in a group (private billing), `}
          {groupRows.length} in a class.
          Private students say whether they are also an account on the site, which is what decides
          whether a letter or a payment reminder can reach them. Pause freezes a private student:
          nothing automatic happens to her and everything is kept. Edit private students in Student
          Admin; class seats are managed on the group's card.
          {accounts && unlinked > 0 && (
            <>
              {" "}
              <span className="text-foreground">
                {unlinked} of the {rows.length} private {unlinked === 1 ? "has" : "have"} no address on file.
              </span>
            </>
          )}
        </p>
        {legendEntries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1" aria-label="Class and shared-slot colors">
            {legendEntries.map(({ label, color }) => (
              <span
                key={label}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${color.bg} ${color.text}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`} aria-hidden="true" />
                {label}
              </span>
            ))}
          </div>
        )}
      </CardHeader>

      <CardContent className="pt-0 space-y-4">
        {studentsQ.isLoading ? (
          <p className="text-sm text-muted-foreground" role="status">Loading…</p>
        ) : (
          <>
            {soloRows.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Private · {soloRows.length}
                </p>
                <DndContext
                  sensors={dragSensors}
                  collisionDetection={closestCenter}
                  onDragEnd={makeDragEndHandler(soloRows.map((r) => r.student.id))}
                >
                  <SortableContext items={soloRows.map((r) => r.student.id)} strategy={verticalListSortingStrategy}>
                    <ul className="space-y-2">
                      {soloRows.map(({ student, balance, money }) => (
                        <SortablePrivateRow
                          key={student.id}
                          student={student}
                          balance={balance}
                          money={money}
                          reason={attentionReason({ student, balance, money })}
                          account={accounts?.get(student.id)}
                          accountsLoaded={!!accounts}
                          paused={student.status === "paused"}
                          classmate={classmatesById.get(student.id)}
                          onChanged={reload}
                        />
                      ))}
                    </ul>
                  </SortableContext>
                </DndContext>
              </div>
            )}

            {pairedRows.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <Users className="h-3 w-3" />
                  Group (private billing) · {pairedRows.length}
                </p>
                <DndContext
                  sensors={dragSensors}
                  collisionDetection={closestCenter}
                  onDragEnd={makeDragEndHandler(pairedRows.map((r) => r.student.id))}
                >
                  <SortableContext items={pairedRows.map((r) => r.student.id)} strategy={verticalListSortingStrategy}>
                    <ul className="space-y-2">
                      {pairedRows.map(({ student, balance, money }) => (
                        <SortablePrivateRow
                          key={student.id}
                          student={student}
                          balance={balance}
                          money={money}
                          reason={attentionReason({ student, balance, money })}
                          account={accounts?.get(student.id)}
                          accountsLoaded={!!accounts}
                          paused={student.status === "paused"}
                          classmate={classmatesById.get(student.id)}
                          onChanged={reload}
                        />
                      ))}
                    </ul>
                  </SortableContext>
                </DndContext>
              </div>
            )}

            {groupRows.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <Users className="h-3 w-3" />
                  In a class · {groupRows.length}
                </p>
                <ul className="space-y-2">
                  {groupRows.map(s => {
                    const color = classGroupColors.get(s.groupName)!;
                    return (
                    <li key={`${s.groupName}-${s.userId}`} className="relative rounded-xl border bg-muted/30 px-3 py-2 pl-4 space-y-1">
                      <span
                        className={`absolute inset-y-0 left-0 w-1.5 rounded-l-xl ${color.dot}`}
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span className="text-sm font-medium text-foreground">{s.name}</span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${color.bg} ${color.text}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`} aria-hidden="true" />
                          {s.groupName}
                        </span>
                        {!s.started && (
                          <Badge variant="outline" className="text-[11px] text-amber-600 border-amber-300">
                            class not started
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground/80">
                        {s.when || "no day or time set"}
                        {s.email && <span> · {s.email}</span>}
                      </p>
                      {!s.linkedToEnrolment && (
                        <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400 flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3 shrink-0" />
                          Seat is not linked to an enrolment — she gets no first class date and no payment letter
                        </p>
                      )}
                    </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
