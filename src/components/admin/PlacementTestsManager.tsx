import { useEffect, useState, useMemo, memo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Search, Download } from "lucide-react";
import { getLevelByKey } from "@/constants/levels";
import { exportCSV as exportCSVUtil } from "@/lib/admin-utils";
import LoadError from "@/components/admin/LoadError";

/**
 * The denominator a row is read against.
 *
 * This cell printed "/30" as a literal for as long as the bank was thirty
 * questions long. The bank is fifty-two now, and a student who finishes early
 * is scored out of what she was actually asked, so the number belongs to the
 * attempt: `placement_tests.max_score`, written by the placement page.
 *
 * A NULL means a row from before that column existed, and every one of those
 * was sat on the thirty-item bank -- so 30 is the honest fallback rather than
 * a guess. Zero is different: it is the student who said up front that she
 * cannot read Hangul and was shown no question at all, and "0/0" would read as
 * a fail rather than as what it is.
 */
const LEGACY_MAX = 30;

interface PlacementTestRow {
  id: string;
  user_id: string;
  score: number;
  level: string;
  max_score?: number | null;
  created_at: string;
  profile_name?: string;
  profile_email?: string;
}

const PlacementTestsManager = () => {
  const [tests, setTests] = useState<PlacementTestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(50);

  const fetchTests = async () => {
    setLoading(true);
    setLoadError(null);
    const [testsRes, profilesRes] = await Promise.all([
      supabase.from("placement_tests").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("user_id, name, email"),
    ]);

    if (testsRes.error) {
      setLoadError(testsRes.error.message);
      toast({ title: "Error loading placement tests", description: testsRes.error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    const profileMap: Record<string, { name: string; email: string }> = {};
    if (profilesRes.data) {
      profilesRes.data.forEach((p) => {
        profileMap[p.user_id] = { name: p.name, email: p.email };
      });
    }

    const enriched = (testsRes.data || []).map((t) => ({
      ...t,
      profile_name: profileMap[t.user_id]?.name || "",
      profile_email: profileMap[t.user_id]?.email || "",
    }));

    setTests(enriched);
    setLoading(false);
  };

  useEffect(() => { fetchTests(); }, []);

  const filtered = useMemo(() => {
    if (!search) return tests;
    const q = search.toLowerCase();
    return tests.filter((t) =>
      t.profile_name?.toLowerCase().includes(q) ||
      t.profile_email?.toLowerCase().includes(q) ||
      t.level.toLowerCase().includes(q)
    );
  }, [tests, search]);

  const exportCSV = () => {
    // "Out of" is its own column rather than a "23/52" string: a spreadsheet can
    // sort and average two numbers, and cannot do either with a fraction.
    const headers = ["Name", "Email", "Score", "Out of", "Level", "Date"];
    const rows = filtered.map((t) => [
      t.profile_name, t.profile_email, t.score,
      t.max_score ?? LEGACY_MAX,
      getLevelByKey(t.level)?.shortLabel || t.level,
      new Date(t.created_at).toLocaleDateString(),
    ]);
    exportCSVUtil(headers, rows, "placement-tests");
  };

  return (
    <Card className="rounded-2xl">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-base">Placement Test Results</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{tests.length} total</Badge>
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={exportCSV}>
              <Download className="h-3 w-3" /> CSV
            </Button>
          </div>
        </div>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, or level..."
            aria-label="Search by name, email, or level"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {loading ? (
          <p className="text-muted-foreground text-center py-8" role="status">Loading...</p>
        ) : loadError ? (
          <LoadError message={loadError} onRetry={() => void fetchTests()} />
        ) : filtered.length === 0 ? (
          <p className="text-muted-foreground text-center py-8" role="status">No placement tests found.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table aria-label="Placement test results">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-center">Score</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.slice(0, visible).map((t) => {
                  const levelObj = getLevelByKey(t.level);
                  return (
                    <TableRow key={t.id}>
                      <TableCell className="font-medium">{t.profile_name || "—"}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{t.profile_email || "—"}</TableCell>
                      <TableCell className="text-center font-semibold">
                        {t.max_score === 0 ? (
                          <span className="font-normal text-muted-foreground" title="Said up front she cannot read Hangul yet — no question was shown">
                            not attempted
                          </span>
                        ) : (
                          <>{t.score}/{t.max_score ?? LEGACY_MAX}</>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{levelObj?.shortLabel || t.level}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(t.created_at).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {filtered.length > visible && (
              <div className="py-3 text-center">
                <Button variant="outline" size="sm" onClick={() => setVisible((v) => v + 50)}>
                  عرض المزيد ({filtered.length - visible})
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default memo(PlacementTestsManager);
