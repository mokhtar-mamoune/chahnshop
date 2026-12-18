import { redirect } from "next/navigation";
import { getCart, getSessionUser } from "@/lib/auth";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { CheckoutForm } from "@/components/CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const lang = await getLang();
  const t = dict[lang];
  const cart = await getCart();
  const user = await getSessionUser();

  if (cart.items.length === 0) redirect("/catalogue");
  // Achat réservé aux comptes : le visiteur doit se connecter/créer un compte
  if (!user) redirect("/connexion?next=/commande");

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold">{t.checkout}</h1>
      <CheckoutForm
        lang={lang}
        labels={{
          customerInfo: t.customerInfo,
          fullName: t.fullName,
          phone: t.phone,
          address: t.address,
          city: t.city,
          notes: t.notes,
          paymentMethod: t.paymentMethod,
          placeOrder: t.placeOrder,
          bankily: t.bankily,
          masrvi: t.masrvi,
          sedad: t.sedad,
          virement: t.virement,
          login: t.login,
        }}
        defaultName={user?.name ?? ""}
        defaultPhone={user?.phone ?? ""}
        itemCount={cart.items.length}
      />
    </div>
  );
}
