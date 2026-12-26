"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import type { PerfilTutor } from "@/lib/match";

type Opcao<T> = { valor: T; rotulo: string };

function Pergunta<T extends string | boolean>({
  titulo,
  opcoes,
  valor,
  onChange,
}: {
  titulo: string;
  opcoes: Opcao<T>[];
  valor: T;
  onChange: (novo: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{titulo}</legend>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((o) => {
          const ativo = valor === o.valor;
          return (
            <button
              key={String(o.valor)}
              type="button"
              aria-pressed={ativo}
              onClick={() => onChange(o.valor)}
              className={`rounded-full border px-4 py-2 text-sm ${
                ativo ? "border-orange-600 bg-orange-600 text-white" : "border-white/20"
              }`}
            >
              {o.rotulo}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

const PADRAO: PerfilTutor = {
  quer_adotar: "tanto_faz",
  moradia: "apartamento",
  horas_fora: "4_a_8h",
  atividade: "moderado",
  tem_criancas: false,
  outros_animais: "nenhum",
  experiencia: "ja_teve",
  tem_rede_protecao: false,
};

export default function QuestionarioPage() {
  const router = useRouter();
  const [perfil, setPerfil] = useState<PerfilTutor>(PADRAO);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    async function carregar() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/entrar");
        return;
      }

      const { data } = await supabase
        .from("perfis_tutor")
        .select(
          "quer_adotar, moradia, horas_fora, atividade, tem_criancas, outros_animais, experiencia, tem_rede_protecao"
        )
        .eq("user_id", user.id)
        .maybeSingle();

      if (data) setPerfil(data as PerfilTutor);
      setCarregando(false);
    }
    carregar();
  }, [router]);

  function mudar<K extends keyof PerfilTutor>(campo: K, valor: PerfilTutor[K]) {
    setPerfil((atual) => ({ ...atual, [campo]: valor }));
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setSalvando(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/entrar");
      return;
    }

    const { error } = await supabase.from("perfis_tutor").upsert({
      user_id: user.id,
      ...perfil,
      atualizado_em: new Date().toISOString(),
    });

    setSalvando(false);

    if (error) {
      setErro(error.message);
      return;
    }

    router.push("/");
    router.refresh();
  }

  if (carregando) {
    return <main className="mx-auto max-w-xl p-8 opacity-70">Carregando...</main>;
  }

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-bold">Conte como é a sua rotina</h1>
      <p className="mt-1 text-sm opacity-70">
        Com isso mostramos primeiro os pets que combinam de verdade com o seu dia a dia.
      </p>

      <form onSubmit={salvar} className="mt-8 flex flex-col gap-6">
        <Pergunta
          titulo="O que você quer adotar?"
          valor={perfil.quer_adotar}
          onChange={(v) => mudar("quer_adotar", v)}
          opcoes={[
            { valor: "cao", rotulo: "Cão" },
            { valor: "gato", rotulo: "Gato" },
            { valor: "tanto_faz", rotulo: "Tanto faz" },
          ]}
        />

        <Pergunta
          titulo="Onde você mora?"
          valor={perfil.moradia}
          onChange={(v) => mudar("moradia", v)}
          opcoes={[
            { valor: "casa_com_quintal", rotulo: "Casa com quintal" },
            { valor: "casa_sem_quintal", rotulo: "Casa sem quintal" },
            { valor: "apartamento", rotulo: "Apartamento" },
          ]}
        />

        <Pergunta
          titulo="Quanto tempo fica fora de casa por dia?"
          valor={perfil.horas_fora}
          onChange={(v) => mudar("horas_fora", v)}
          opcoes={[
            { valor: "ate_4h", rotulo: "Até 4 h" },
            { valor: "4_a_8h", rotulo: "4 a 8 h" },
            { valor: "mais_8h", rotulo: "Mais de 8 h" },
          ]}
        />

        <Pergunta
          titulo="Quanto você se exercita ou passeia?"
          valor={perfil.atividade}
          onChange={(v) => mudar("atividade", v)}
          opcoes={[
            { valor: "pouco", rotulo: "Pouco" },
            { valor: "moderado", rotulo: "Moderado" },
            { valor: "bastante", rotulo: "Bastante" },
          ]}
        />

        <Pergunta
          titulo="Moram crianças na casa?"
          valor={perfil.tem_criancas}
          onChange={(v) => mudar("tem_criancas", v)}
          opcoes={[
            { valor: true, rotulo: "Sim" },
            { valor: false, rotulo: "Não" },
          ]}
        />

        <Pergunta
          titulo="Já tem outros animais?"
          valor={perfil.outros_animais}
          onChange={(v) => mudar("outros_animais", v)}
          opcoes={[
            { valor: "nenhum", rotulo: "Nenhum" },
            { valor: "cao", rotulo: "Cão" },
            { valor: "gato", rotulo: "Gato" },
            { valor: "ambos", rotulo: "Cão e gato" },
          ]}
        />

        <Pergunta
          titulo="Experiência com pets"
          valor={perfil.experiencia}
          onChange={(v) => mudar("experiencia", v)}
          opcoes={[
            { valor: "nunca_teve", rotulo: "Nunca tive" },
            { valor: "ja_teve", rotulo: "Já tive" },
            { valor: "tem_hoje", rotulo: "Tenho hoje" },
          ]}
        />

        <Pergunta
          titulo="Sua casa tem rede de proteção nas janelas?"
          valor={perfil.tem_rede_protecao}
          onChange={(v) => mudar("tem_rede_protecao", v)}
          opcoes={[
            { valor: true, rotulo: "Sim" },
            { valor: false, rotulo: "Não" },
          ]}
        />

        {erro && <p className="text-sm text-red-400">{erro}</p>}

        <button
          type="submit"
          disabled={salvando}
          className="rounded-lg bg-orange-600 p-3 font-semibold text-white disabled:opacity-50"
        >
          {salvando ? "Salvando..." : "Salvar e ver meus matches"}
        </button>
      </form>
    </main>
  );
}