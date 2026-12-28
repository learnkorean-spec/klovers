import { LocalShopPrice } from "@/components/shop/LocalShopPrice";
import { de, deT } from "@/i18n/deRuntime";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  cartActions, formatPrice, productName, startCheckout, useCart, type ShopProduct,
  trackShop,
} from "@/lib/shop";
import { ProductImage } from "./ProductCard";
import KloverIcon from "@/components/KloverIcon";
import { SHOP_CARD_PAYMENT, WHATSAPP_BASE, INSTAPAY_NUMBER } from "@/lib/siteConfig";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

/**
 * The bag. Lines whose product is no longer in the shop are dropped from
 * view (and from checkout) rather than shown with a stale price.
 */
export function CartDrawer({ open, onOpenChange, products, isAr, isId }: {
  open: boolean; onOpenChange: (o: boolean) => void; products: ShopProduct[]; isAr: boolean; isId?: boolean;
}) {
  const tr = (en: string, ar: string, id?: string) => (isAr ? ar : isId ? (id ?? de(en)) : de(en));
  const cart = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  // Free bag: the download links that came back instead of a payment page.
  const [downloads, setDownloads] = useState<{ bookId: string; url: string; name: string; signedIn: boolean }[] | null>(null);

  const lines = cart
    .map((l) => ({ line: l, product: products.find((p) => p.price.id === l.priceId) }))
    .filter((x): x is { line: typeof x.line; product: ShopProduct } => !!x.product);
  const currencies = new Set(lines.map((x) => x.product.price.currency));
  const subtotal = lines.reduce((s, x) => s + x.product.price.amount * x.line.quantity, 0);
  const isFreeBag = lines.length > 0 && lines.every((x) => x.product.price.amount === 0 && !!x.product.bookId);
  // Arabic page (prices in EGP): pay by InstaPay with a receipt, the
  // same way as course fees (Re, 1 Oct 2026). Card checkout stays available.
  const isEgp = currencies.size === 1 && [...currencies][0].toLowerCase() === "egp";

  // A manual, non-Stripe way to pay (Egypt: InstaPay). The book is not delivered automatically here — Re
  // assigns it by hand once the transfer is confirmed, same as course
  // bundles paid this way. Kept as a fallback next to Stripe checkout, not a
  // replacement for it.
  const manualPayHref = () => {
    const items = lines.map((x) => `${productName(x.product, isAr)} × ${x.line.quantity}`).join(isAr ? "، " : ", ");
    const total = currencies.size === 1 ? formatPrice(subtotal, [...currencies][0], isAr) : "";
    const text = isAr
      ? `مرحبًا، أريد الدفع يدويًا (بدون بطاقة) عن: ${items}.${total ? ` الإجمالي: ${total}.` : ""} سأحوّل بإنستا باي على ${INSTAPAY_NUMBER}، وأرسل الإيصال هنا.`
      : isId
      ? `Halo, saya ingin membayar secara manual (tanpa kartu) untuk: ${items}.${total ? ` Total: ${total}.` : ""} Saya akan mengirim bukti transfer di sini.`
      : deT`Hi, I'd like to pay manually (no card) for: ${items}.${total ? ` Total: ${total}.` : ""} I'll send the transfer receipt here.`;
    return `${WHATSAPP_BASE}?text=${encodeURIComponent(text)}`;
  };

  const bankHref = () => {
    const items = lines.map((x) => `${productName(x.product, isAr)} × ${x.line.quantity}`).join(isAr ? "، " : ", ");
    const total = currencies.size === 1 ? formatPrice(subtotal, [...currencies][0], isAr) : "";
    const text = tr(
      deT`Hi, I'd like to order: ${items}. Total: ${total}. Please send me the bank account details.`,
      `مرحبًا، أريد طلب: ${items}. الإجمالي: ${total}. أرجو إرسال بيانات الحساب البنكي.`,
      `Halo, saya ingin memesan: ${items}. Total: ${total}. Tolong kirim data rekeningnya.`,
    );
    return `${WHATSAPP_BASE}?text=${encodeURIComponent(text)}`;
  };

  const checkout = async () => {
    setBusy(true);
    setNotice(null);
    trackShop({ event: "begin_checkout", items: lines.length, value: subtotal / 100, currency: [...currencies][0] ?? "" });
    const shown = [...currencies][0]?.toLowerCase();
    const res = await startCheckout(lines.map((x) => x.line), shown === "egp" || shown === "usd" ? shown : undefined);
    if (res.ok === true && "free" in res) {
      const found = res.downloads.map((d) => {
        const l = lines.find((x) => x.product.bookId === d.bookId);
        return { ...d, name: l ? productName(l.product, isAr) : d.bookId, signedIn: res.signedIn };
      });
      trackShop({ event: "free_download", items: found.length });
      lines.forEach((x) => cartActions.remove(x.line.priceId));
      setDownloads(found);
      setBusy(false);
      // One book starts downloading by itself; several are left as links,
      // because browsers block a burst of automatic downloads.
      if (found.length === 1) {
        const a = document.createElement("a");
        a.href = found[0].url;
        a.download = "";
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      return;
    }
    if (res.ok === true) {
      window.location.assign(res.url);
      return;
    }
    setBusy(false);
    const { reason } = res as Extract<typeof res, { ok: false }>;
    if (reason === "sign_in") {
      navigate(`/login?redirect=${encodeURIComponent("/shop")}`);
    } else if (reason === "owned") {
      setNotice(tr(
        "One of these books is already in My books on your dashboard. It can be removed from the bag.",
        "أحد الكتب في الحقيبة موجود بالفعل ضمن «كتبي» في لوحة الطالب، ويمكن حذفه من الحقيبة.",
        "Salah satu buku di tas ini sudah ada di Buku Saya pada dasbormu. Buku itu bisa dihapus dari tas.",
      ));
    } else {
      setNotice(tr(
        "Checkout could not open right now. Please try again in a moment.",
        "تعذّر فتح صفحة الدفع الآن. يُرجى المحاولة بعد قليل.",
        "Halaman checkout tidak bisa dibuka sekarang. Silakan coba lagi sebentar lagi.",
      ));
    }
  };

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) setDownloads(null); onOpenChange(o); }}>
      <SheetContent side={isAr ? "left" : "right"} className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-md" dir={isAr ? "rtl" : "ltr"}>
        <SheetHeader className="border-b border-border py-4 pl-5 pr-12 text-start">
          <SheetTitle className="font-display text-lg">{tr("Your bag", "الحقيبة", "Tasmu")}</SheetTitle>
          <SheetDescription className="sr-only">
            {tr("Items chosen before checkout", "المنتجات المختارة قبل الدفع", "Barang yang dipilih sebelum checkout")}
          </SheetDescription>
        </SheetHeader>

        {downloads ? (
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-6">
            <p className="font-display text-lg font-semibold text-foreground">
              {tr("Your book is ready.", "الكتاب جاهز للتنزيل.", "Bukumu sudah siap.")}
            </p>
            <ul className="space-y-2">
              {downloads.map((d) => (
                <li key={d.bookId}>
                  <a
                    href={d.url}
                    download
                    className="flex h-12 items-center justify-between rounded-lg border border-border px-4 text-sm font-semibold text-foreground hover:bg-accent"
                  >
                    <span className="truncate">{d.name}</span>
                    <span className="shrink-0 text-primary-foreground rounded-full bg-primary px-3 py-1 text-xs">
                      {tr("Download", "تنزيل", "Unduh")}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">
              {downloads[0]?.signedIn
                ? tr("It was also added to My books on your dashboard, so it can be downloaded there any time.", "أُضيف أيضًا إلى «كتبي» في لوحة الطالب، ويمكن تنزيله منها في أي وقت.", "Buku ini juga ditambahkan ke Buku Saya di dasbormu, jadi bisa diunduh dari sana kapan saja.")
                : tr("This link works for ten minutes. A free account keeps the book in My books for later.", "الرابط صالح لعشر دقائق. لحفظ الكتاب في «كتبي» وتنزيله لاحقًا يمكن إنشاء حساب مجاني.", "Tautan ini berlaku selama sepuluh menit. Buat akun gratis agar buku tersimpan di Buku Saya untuk nanti.")}
            </p>
            {!downloads[0]?.signedIn && (
              <Button variant="outline" onClick={() => navigate(`/signup?redirect=${encodeURIComponent("/shop")}`)}>
                {tr("Create a free account", "إنشاء حساب مجاني", "Buat akun gratis")}
              </Button>
            )}
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="font-display text-base font-semibold text-foreground">
              {tr("The bag is empty.", "الحقيبة فارغة.", "Tas masih kosong.")}
            </p>
            <p className="text-sm text-muted-foreground">
              {tr("One book from the shelf is a good start.", "يمكن البدء بكتاب واحد من الرف.", "Satu buku dari rak adalah awal yang baik.")}
            </p>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {tr("Keep browsing", "متابعة التصفّح", "Lanjut menjelajah")}
            </Button>
          </div>
        ) : (
          // ONE scroll area for items, gift and payment (1 Oct 2026): with the
          // tall Egypt payment box below, a separately scrolling list shrank to
          // a thin strip and the book names could not be read.
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <ul className="divide-y divide-border px-5">
              {lines.map(({ line, product }) => (
                <li key={line.priceId} className="flex gap-3 py-4">
                  <ProductImage product={product} isAr={isAr} className="h-20 w-16 shrink-0 rounded-lg" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Link
                      to={`/shop/products/${product.slug}`}
                      onClick={() => onOpenChange(false)}
                      className="font-medium leading-snug text-foreground hover:underline"
                    >
                      {productName(product, isAr)}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(product.price.amount, product.price.currency, isAr)}
                    </p>
                    <div className="mt-auto flex items-center gap-2">
                      {product.bookId ? (
                        <span className="text-xs text-muted-foreground">{tr("One copy", "نسخة واحدة", "Satu salinan")}</span>
                      ) : (
                        <div className="flex items-center rounded-full border border-border">
                          <button
                            type="button"
                            className="grid h-9 w-9 place-items-center rounded-full hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={tr("Decrease quantity", "تقليل الكمية", "Kurangi jumlah")}
                            onClick={() => cartActions.setQuantity(line.priceId, line.quantity - 1)}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-6 text-center text-sm" aria-live="polite">{line.quantity}</span>
                          <button
                            type="button"
                            className="grid h-9 w-9 place-items-center rounded-full hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={tr("Increase quantity", "زيادة الكمية", "Tambah jumlah")}
                            onClick={() => cartActions.setQuantity(line.priceId, line.quantity + 1)}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={isAr ? `حذف ${productName(product, isAr)}` : isId ? `Hapus ${productName(product, isAr)}` : deT`Remove ${productName(product, isAr)}`}
                    onClick={() => cartActions.remove(line.priceId)}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3 border-t border-border bg-muted/50 px-5 py-3">
              <KloverIcon name="flashcard-ga" className="h-10 w-10" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">
                  {tr("A free gift with every order", "هدية مجانية مع كل طلب", "Hadiah gratis di setiap pesanan")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {tr("The Hangul starter sheet, as a PDF.", "ورقة الهانغول للمبتدئين، بصيغة PDF.", "Lembar pemula Hangul, dalam format PDF.")}
                </p>
              </div>
              <a
                href={isAr ? "/hangul-starter-ar.pdf" : "/hangul-starter-en.pdf"}
                download
                className="shrink-0 text-xs font-semibold text-foreground underline underline-offset-4 hover:opacity-80"
              >
                {tr("Download", "تحميل", "Unduh")}
              </a>
            </div>

            <div className="space-y-3 border-t border-border px-5 py-4">
              {currencies.size === 1 && !isFreeBag && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{tr("Subtotal", "المجموع", "Subtotal")}</span>
                  <span className="font-semibold text-foreground">
                    {formatPrice(subtotal, [...currencies][0], isAr)}
                    <LocalShopPrice amount={subtotal} currency={[...currencies][0]} isAr={isAr} isId={isId} className="block text-end text-xs" />
                  </span>
                </div>
              )}
              {notice && <p role="alert" className="rounded-lg bg-muted px-3 py-2 text-sm text-foreground">{notice}</p>}
              {!isFreeBag && isEgp && (
                <EgyptPay
                  isAr={isAr}
                  isId={isId}
                  total={subtotal}
                  lines={lines}
                  onDone={() => lines.forEach((x) => cartActions.remove(x.line.priceId))}
                  onSignIn={() => navigate(`/login?redirect=${encodeURIComponent("/shop")}`)}
                  whatsappHref={manualPayHref()}
                />
              )}
              {!isFreeBag && !SHOP_CARD_PAYMENT ? (
                <>
                  <Button asChild variant={isEgp ? "outline" : "default"} className="h-auto min-h-12 w-full whitespace-normal text-base font-semibold">
                    <a href={bankHref()} target="_blank" rel="noopener noreferrer" onClick={() => trackShop({ event: "begin_checkout", items: lines.length, value: subtotal / 100, currency: [...currencies][0] ?? "" }, "bank_whatsapp")}>
                      {isEgp ? tr("Outside Egypt? Order on WhatsApp", "خارج مصر؟ الطلب عبر واتساب", "Di luar Mesir? Pesan lewat WhatsApp") : tr("Order on WhatsApp", "الطلب عبر واتساب", "Pesan lewat WhatsApp")}
                    </a>
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    {tr(
                      "Payment is by bank transfer. We send the account details on WhatsApp, and the book is added to My books once the transfer is confirmed.",
                      "الدفع بتحويل بنكي. نرسل بيانات الحساب عبر واتساب، ويُضاف الكتاب إلى «كتبي» بعد تأكيد التحويل.",
                      "Pembayaran lewat transfer bank. Data rekening kami kirim lewat WhatsApp, dan buku ditambahkan ke Buku Saya setelah transfer dikonfirmasi.",
                    )}
                  </p>
                </>
              ) : (<>
              <Button variant={isEgp && !isFreeBag ? "outline" : "default"} className="h-12 w-full text-base font-semibold" onClick={checkout} disabled={busy}>
                {isFreeBag
                  ? (busy ? tr("Getting it ready…", "جارٍ التجهيز…", "Sedang disiapkan…") : tr("Check out and download free", "إتمام الطلب وتنزيل مجاني", "Checkout dan unduh gratis"))
                  : (busy ? tr("Opening checkout…", "جارٍ فتح صفحة الدفع…", "Membuka halaman checkout…") : isEgp ? tr("Or pay by card", "أو الدفع بالبطاقة", "Atau bayar dengan kartu") : tr("Checkout Securely", "الدفع الآمن", "Checkout dengan Aman"))}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                {isFreeBag
                  ? tr("Completely free: no card and no account needed.", "مجاني بالكامل، دون بطاقة ودون حساب.", "Sepenuhnya gratis: tanpa kartu dan tanpa akun.")
                  : tr(
                      "Card payment happens on a secure payment page. Signing in is needed so books land in My books.",
                      "الدفع بالبطاقة عبر صفحة دفع آمنة، ويتطلّب الشراء تسجيل الدخول لإضافة الكتب إلى «كتبي».",
                      "Pembayaran kartu dilakukan di halaman pembayaran yang aman. Masuk akun diperlukan agar buku masuk ke Buku Saya.",
                    )}
              </p>
              </>)}
              {!isFreeBag && (
                <p className="text-center text-xs text-muted-foreground">
                  {tr(
                    "Books are digital files: a book is not refunded once downloaded, unless the file does not work or it was paid for twice by mistake. ",
                    "الكتب ملفات رقمية: لا يُردّ ثمن الكتاب بعد تحميله، إلا إذا لم يعمل الملف أو دُفع ثمنه مرتين بالخطأ. ",
                    "Buku adalah berkas digital: biaya buku tidak dikembalikan setelah diunduh, kecuali berkasnya tidak berfungsi atau terbayar dua kali karena kesalahan. ",
                  )}
                  <Link to="/terms" className="underline underline-offset-4">{tr("Terms", "الشروط", "Ketentuan")}</Link>
                </p>
              )}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

/**
 * Egypt: pay the bag by InstaPay, then upload the receipt —
 * the same steps as paying a course (EgyptPaymentPage). The receipt goes to the
 * private `receipts` bucket and a payment claim is filed with the RPC
 * student_submit_payment_claim; its note ends in "[shop:<book ids>]". Re
 * approves it in MONEY IN, which then calls edge function shop-manual-fulfil to
 * put the books in My books.
 */
function EgyptPay({ isAr, isId, total, lines, onDone, onSignIn, whatsappHref }: {
  isAr: boolean;
  isId?: boolean;
  total: number;
  lines: { line: { priceId: string }; product: ShopProduct }[];
  onDone: () => void;
  onSignIn: () => void;
  whatsappHref: string;
}) {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [sender, setSender] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [problem, setProblem] = useState<string | null>(null);
  const tr = (en: string, ar: string, id?: string) => (isAr ? ar : isId ? (id ?? de(en)) : de(en));
  const amount = total / 100;
  const books = lines.map((x) => x.product.bookId).filter((b): b is string => !!b);

  if (state === "sent") {
    return (
      <div role="status" className="rounded-xl border-2 border-klovers-green bg-ivory p-4 text-sm text-charcoal dark:bg-card dark:text-foreground">
        <p className="font-bold">{tr("Receipt received.", "تم استلام الإيصال.", "Bukti pembayaran diterima.")}</p>
        <p className="mt-1">
          {tr("The book is added to My books as soon as the transfer is confirmed.", "يُضاف الكتاب إلى «كتبي» فور تأكيد التحويل.", "Buku akan ditambahkan ke Buku Saya segera setelah transfer dikonfirmasi.")}
        </p>
      </div>
    );
  }

  const submit = async () => {
    setProblem(null);
    if (!user) { onSignIn(); return; }
    if (!file) { setProblem(tr("Please attach the receipt.", "يُرجى إرفاق صورة الإيصال.", "Silakan lampirkan bukti pembayaran.")); return; }
    if (file.size > 5 * 1024 * 1024) { setProblem(tr("The file is larger than 5 MB.", "حجم الملف أكبر من ٥ ميجابايت.", "Ukuran berkas lebih dari 5 MB.")); return; }
    setState("sending");
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${user.id}/shop-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("receipts").upload(path, file, { upsert: false });
    if (upErr) { setState("error"); setProblem(tr("The receipt could not be uploaded. Please try again.", "تعذّر رفع الإيصال. يُرجى المحاولة مرة أخرى.", "Bukti pembayaran gagal diunggah. Silakan coba lagi.")); return; }
    const names = lines.map((x) => productName(x.product, true)).join("، ");
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
    const { error: rpcErr } = await supabase.rpc("student_submit_payment_claim" as never, {
      p_amount: amount,
      p_currency: "EGP",
      p_paid_on: today,
      p_method: "instapay",
      p_sender_name: sender.trim() || null,
      p_note: `متجر كلوفرز: ${names} [shop:${books.join(",")}]`,
      p_bundle_id: null,
      p_receipt_path: path,
    } as never);
    if (rpcErr) {
      setState("error");
      setProblem(tr("The payment could not be recorded. Please try again or message us on WhatsApp.", "تعذّر تسجيل الدفع. يُرجى المحاولة مرة أخرى أو التواصل عبر واتساب.", "Pembayaran tidak dapat dicatat. Silakan coba lagi atau hubungi kami lewat WhatsApp."));
      return;
    }
    trackShop({ event: "begin_checkout", items: lines.length, value: amount, currency: "egp" }, "egypt_receipt_sent");
    setState("sent");
    onDone();
  };

  return (
    <div className="space-y-3 rounded-xl border-2 border-charcoal bg-ivory p-4 text-charcoal dark:bg-card dark:text-foreground">
      <p className="text-sm font-bold">{tr("Pay from Egypt with InstaPay", "الدفع من مصر عبر إنستاباي", "Bayar dari Mesir dengan InstaPay")}</p>
      <ol className="list-decimal space-y-1 ps-5 text-sm">
        <li>
          {tr("Send ", "تحويل ", "Kirim ")}<b>{formatPrice(total, "egp", isAr)}</b>{tr(" to ", " إلى الرقم ", " ke ")}
          <b dir="ltr" className="whitespace-nowrap">{INSTAPAY_NUMBER}</b>
        </li>
        <li>{tr("Attach a photo of the receipt and send it.", "إرفاق صورة الإيصال وإرساله.", "Lampirkan foto bukti pembayaran dan kirimkan.")}</li>
        <li>{tr("The book arrives in My books once the transfer is confirmed.", "يصل الكتاب إلى «كتبي» بعد تأكيد التحويل.", "Buku akan masuk ke Buku Saya setelah transfer dikonfirmasi.")}</li>
      </ol>
      <label className="block text-sm">
        <span className="mb-1 block font-semibold">{tr("Receipt (photo or PDF)", "صورة الإيصال (صورة أو ملف PDF)", "Bukti pembayaran (foto atau PDF)")}</span>
        <input id="egypt-pay-receipt" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full text-xs" />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-semibold">{tr("Sender name or number (optional)", "اسم المُحوِّل أو رقمه (اختياري)", "Nama atau nomor pengirim (opsional)")}</span>
        <input id="egypt-pay-sender" type="text" value={sender} onChange={(e) => setSender(e.target.value)} maxLength={80}
          className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm" />
      </label>
      {problem && <p role="alert" className="text-sm font-semibold">{problem}</p>}
      <Button className="h-11 w-full font-bold" onClick={submit} disabled={state === "sending"}>
        {state === "sending"
          ? tr("Sending…", "جارٍ الإرسال…", "Sedang mengirim…")
          : user ? tr("Send the receipt", "إرسال الإيصال", "Kirim bukti pembayaran") : tr("Sign in to send the receipt", "تسجيل الدخول لإرسال الإيصال", "Masuk akun untuk mengirim bukti pembayaran")}
      </Button>
      <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="block text-center text-xs font-semibold underline underline-offset-4">
        {tr("A question? WhatsApp", "استفسار؟ واتساب", "Ada pertanyaan? WhatsApp")}
      </a>
    </div>
  );
}
