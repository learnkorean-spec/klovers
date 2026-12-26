import { de } from "@/i18n/deRuntime";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CalendarCheck, ChevronDown } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { AttendanceDate } from "./types";

// Moved out of StudentDashboard.tsx as part of splitting that 1300-line page
// into per-component files — behavior and markup are unchanged. The header
// is a real <button> (not a clickable CardHeader) so the whole trigger is
// keyboard-focusable and gets a visible focus ring; row icons use the
// charcoal/foreground text color token rather than a hardcoded amber.
export const AttendanceHistoryCard = ({ dates }: { dates: AttendanceDate[] }) => {
  const { t, tInterpolate, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const dateLocale = language === "ar" ? "ar-EG-u-nu-latn" : language === "de" ? de("de-DE") : language === "zh" ? de("zh-CN") : "en-GB";
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card>
        <CardHeader className="p-0">
          <CollapsibleTrigger asChild>
            <button type="button" className="flex min-h-12 w-full items-center justify-between gap-2 rounded-lg px-6 py-4 text-start hover:bg-muted/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground">
              <CardTitle className="text-lg flex items-center gap-2">
                <CalendarCheck className="h-5 w-5" aria-hidden="true" />
                {tInterpolate(t("dashboardPage.attendanceHistory"), { count: dates.length })}
              </CardTitle>
              <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent>
            <div className="space-y-1">
              {dates.map((d, i) => (
                <div key={`${d.date}-${i}`} className="flex items-center justify-between p-2 rounded-lg border border-border">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground w-5 text-end">{i + 1}.</span>
                    <CalendarCheck className="h-4 w-4 text-charcoal dark:text-foreground" />
                    <span className="text-sm font-medium text-foreground">
                      {new Date(d.date + "T00:00:00").toLocaleDateString(dateLocale, { day: "2-digit", month: "2-digit", year: "numeric" })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
};

export default AttendanceHistoryCard;
