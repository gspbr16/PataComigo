"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase-browser";

export default function CadastroPage() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setAviso(null);
    setCarregando(true);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: { data: { nome } },
    });

    setCarregando(false);

    if (error) {
      setErro(error.message);
      return;
    }

    // Com "Confirm email" ligado, não vem sessão: o usuário precisa confirmar pelo e-mail.
    if (!data.session) {
      setAviso("Cadastro feito! Confira seu e-mail para confirmar a conta.");
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-sm p-8">
      <h1 className="text-2xl font-bold">Criar conta</h1>
      <p className="mt-1 text-sm opacity-70">Para encontrar o pet certo para você</p>

      <form onSubmit={enviar} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Nome
          <input
            type="text"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="rounded-lg border border-white/20 bg-transparent p-3"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          E-mail
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-white/20 bg-transparent p-3"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Senha (mínimo 6 caracteres)
          <input
            type="password"
            required
            minLength={6}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="rounded-lg border border-white/20 bg-transparent p-3"
          />
        </label>

        {erro && <p className="text-sm text-red-400">{erro}</p>}
        {aviso && <p className="text-sm text-green-400">{aviso}</p>}

        <button
          type="submit"
          disabled={carregando}
          className="rounded-lg bg-orange-600 p-3 font-semibold text-white disabled:opacity-50"
        >
          {carregando ? "Criando..." : "Criar conta"}
        </button>
      </form>

      <p className="mt-6 text-sm">
        Já tem conta?{" "}
        <Link href="/entrar" className="underline">
          Entrar
        </Link>
      </p>
    </main>
  );
}