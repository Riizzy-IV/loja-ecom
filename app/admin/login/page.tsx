"use client";
import { useActionState } from "react";
import { login } from "../actions";
import { store } from "@/store.config";

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <div className="grid min-h-screen place-items-center bg-gray-100">
      <form action={action} className="card w-full max-w-sm space-y-4">
        <h1 className="text-xl font-black">{store.name} · Admin</h1>
        <div><label className="label">E-mail</label><input name="email" type="email" required className="input" /></div>
        <div><label className="label">Senha</label><input name="password" type="password" required className="input" /></div>
        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        <button disabled={pending} className="btn w-full">{pending ? "Entrando..." : "Entrar"}</button>
      </form>
    </div>
  );
}
