import { adminDir, adminLang } from "@/lib/adminArabic";
import { Button } from "@/components/ui/button";

/** A failed load must not look like an empty list: say it failed and offer a retry. */
const LoadError = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 py-8 px-4 text-center">
    <p dir={adminDir()} lang={adminLang()} className="text-sm font-medium">ما قدرناش نحمّل البيانات. ده مش معناه إن القايمة فاضية.</p>
    <p className="mt-1 text-xs text-muted-foreground">{message}</p>
    <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onRetry}>
      إعادة المحاولة
    </Button>
  </div>
);

export default LoadError;
