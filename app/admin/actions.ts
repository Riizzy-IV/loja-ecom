"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { COOKIE, createToken, verifyToken } from "@/lib/auth";
import { slugify, toCents } from "@/lib/format";
import { store } from "@/store.config";

async function requireAdmin() {
  if (!(await verifyToken((await cookies()).get(COOKIE)?.value))) redirect("/admin/login");
}
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

// ---------- Auth ----------
export async function login(_: unknown, fd: FormData) {
  if (str(fd, "email") !== process.env.ADMIN_EMAIL || str(fd, "password") !== process.env.ADMIN_PASSWORD)
    return { error: "E-mail ou senha inválidos" };
  (await cookies()).set(COOKIE, await createToken(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  redirect("/admin");
}
export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/admin/login");
}

// ---------- Produtos ----------
export async function saveProduct(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  const attributes: Record<string, string> = {};
  for (const a of store.productAttributes) attributes[a] = str(fd, `attr_${a}`);
  const images = str(fd, "images").split("\n").map((s) => s.trim()).filter(Boolean);
  const data = {
    name,
    slug: slugify(str(fd, "slug") || name),
    description: str(fd, "description"),
    price: toCents(fd.get("price")),
    comparePrice: str(fd, "comparePrice") ? toCents(fd.get("comparePrice")) : null,
    stock: Number(str(fd, "stock")) || 0,
    sku: str(fd, "sku") || null,
    images: JSON.stringify(images),
    attributes: JSON.stringify(attributes),
    active: fd.get("active") === "on",
    featured: fd.get("featured") === "on",
    categoryId: str(fd, "categoryId") || null,
  };
  if (id) await db.product.update({ where: { id }, data });
  else await db.product.create({ data });
  revalidatePath("/", "layout");
  redirect("/admin/produtos");
}
export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  await db.product.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/", "layout");
  redirect("/admin/produtos");
}

// ---------- Categorias ----------
export async function saveCategory(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  const data = { name, slug: slugify(str(fd, "slug") || name), order: Number(str(fd, "order")) || 0, image: str(fd, "image") || null };
  if (id) await db.category.update({ where: { id }, data });
  else await db.category.create({ data });
  revalidatePath("/", "layout");
}
export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  await db.category.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/", "layout");
}

// ---------- Pedidos ----------
export async function updateOrder(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const status = str(fd, "status");
  const current = await db.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
  await db.$transaction(async (tx) => {
    // Cancelou: devolve o estoque. Reativou um cancelado: baixa de novo.
    if (status === "canceled" && current.status !== "canceled")
      for (const i of current.items) if (i.productId) await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
    if (status !== "canceled" && current.status === "canceled")
      for (const i of current.items) if (i.productId) await tx.product.update({ where: { id: i.productId }, data: { stock: { decrement: i.quantity } } });
    await tx.order.update({ where: { id }, data: { status, trackingCode: str(fd, "trackingCode") || null, notes: str(fd, "notes") || null } });
  });
  revalidatePath("/admin", "layout");
}

// ---------- Cupons ----------
export async function saveCoupon(fd: FormData) {
  await requireAdmin();
  const type = str(fd, "type") === "fixed" ? "fixed" : "percent";
  const exp = str(fd, "expiresAt");
  await db.coupon.create({
    data: {
      code: str(fd, "code").toUpperCase(), type,
      value: type === "fixed" ? toCents(fd.get("value")) : Number(str(fd, "value")) || 0,
      minTotal: toCents(fd.get("minTotal")), expiresAt: exp ? new Date(exp) : null,
    },
  });
  revalidatePath("/admin/cupons");
}
export async function toggleCoupon(fd: FormData) {
  await requireAdmin();
  const c = await db.coupon.findUniqueOrThrow({ where: { id: str(fd, "id") } });
  await db.coupon.update({ where: { id: c.id }, data: { active: !c.active } });
  revalidatePath("/admin/cupons");
}
export async function deleteCoupon(fd: FormData) {
  await requireAdmin();
  await db.coupon.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/admin/cupons");
}
