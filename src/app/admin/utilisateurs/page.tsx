import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { getSessionUser } from "@/lib/auth";
import { adminCreateUser, adminUpdateUser, adminDeleteUser } from "@/app/actions";
import { UserRowActions } from "@/components/admin/UserRowActions";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminUsers({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const lang = await getLang();
  const ar = lang === "ar";
  const me = await getSessionUser();
  if (me?.role !== "ADMIN") redirect("/");
  const { edit } = await searchParams;

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });
  const editing = edit ? users.find((u) => u.id === edit) : null;

  const input = "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white";
  const labels = {
    phone: ar ? "الهاتف" : "Téléphone",
    email: "Email",
    name: ar ? "الاسم" : "Nom",
    password: ar ? "كلمة المرور" : "Mot de passe",
    passwordHint: ar ? "(6 أحرف على الأقل)" : "(min. 6)",
    role: ar ? "الدور" : "Rôle",
    admin: "ADMIN",
    client: "CLIENT",
    create: ar ? "إنشاء" : "Créer",
    save: ar ? "حفظ" : "Enregistrer",
    edit: ar ? "تعديل" : "Modifier",
    newUser: ar ? "مستخدم جديد" : "Nouvel utilisateur",
    editUser: ar ? "تعديل المستخدم" : "Modifier l'utilisateur",
    orders: ar ? "الطلبات" : "Cmds",
    delete: ar ? "حذف" : "Suppr.",
    you: ar ? "أنت" : "vous",
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      {/* Création / édition */}
      <form
        action={editing ? adminUpdateUser.bind(null, editing.id) : adminCreateUser}
        className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-4"
      >
        <h2 className="font-bold">{editing ? labels.editUser : labels.newUser}</h2>
        {editing && (
          <>
            <input type="hidden" name="role" value={editing.role} />
            <div>
              <label className="text-xs font-semibold text-slate-500">{labels.role}</label>
              <select name="role" defaultValue={editing.role} className={`mt-1 ${input}`}>
                <option value="CUSTOMER">{labels.client}</option>
                <option value="ADMIN">{labels.admin}</option>
              </select>
            </div>
          </>
        )}
        {!editing && (
          <div>
            <label className="text-xs font-semibold text-slate-500">{labels.role}</label>
            <select name="role" defaultValue="CUSTOMER" className={`mt-1 ${input}`}>
              <option value="CUSTOMER">{labels.client}</option>
              <option value="ADMIN">{labels.admin}</option>
            </select>
          </div>
        )}
        <div>
          <label className="text-xs font-semibold text-slate-500">{labels.phone} *</label>
          <input name="phone" required dir="ltr" defaultValue={editing?.phone} disabled={!!editing} className={`mt-1 ${input} disabled:bg-slate-50`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">{labels.name}</label>
          <input name="name" defaultValue={editing?.name ?? ""} className={`mt-1 ${input}`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">
            {labels.password} {!editing && "*"} {editing && <span className="text-slate-400">{labels.passwordHint} — {ar ? "اتركه فارغاً لعدم التغيير" : "vide = inchangé"}</span>}
          </label>
          <input name="password" type="password" minLength={6} dir="ltr" required={!editing} className={`mt-1 ${input}`} />
        </div>
        <button className="w-full rounded-xl bg-brand-600 py-3 font-bold text-white hover:bg-brand-700">
          {editing ? labels.save : labels.create}
        </button>
        {editing && (
          <a href="/admin/utilisateurs" className="block text-center text-xs text-slate-400 hover:text-brand-600">
            {ar ? "إلغاء" : "Annuler"}
          </a>
        )}
      </form>

      {/* Liste */}
      <div className="space-y-2">
        {users.map((u) => (
          <div key={u.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">
                {u.name ?? "—"}
                {u.id === me?.id && <span className="ms-2 text-[10px] font-bold text-brand-600">({labels.you})</span>}
              </p>
              <p className="text-xs text-slate-400" dir="ltr">{u.email ?? u.phone}</p>
            </div>
            <span className="text-xs text-slate-400">{u._count.orders} {labels.orders}</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${u.role === "ADMIN" ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-slate-600"}`}>
              {u.role}
            </span>
            <UserRowActions id={u.id} isSelf={u.id === me?.id} editLabel={labels.edit} deleteLabel={labels.delete} />
          </div>
        ))}
      </div>
    </div>
  );
}
