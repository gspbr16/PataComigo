import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function formatarIdade(meses: number | null) {
  if (meses === null) return "";
  if (meses < 12) return `${meses} meses`;
  const anos = Math.floor(meses / 12);
  return anos === 1 ? "1 ano" : `${anos} anos`;
}

export default async function Home() {
  const { data: pets, error } = await supabase
    .from("pets")
    .select("id, nome, especie, idade_meses, temperamento")
    .eq("status", "disponivel")
    .order("nome");

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">PataComigo</h1>
      <p className="mt-1 text-sm opacity-70">
        Pets da 101 Vira-Latas esperando um lar
      </p>

      {error && (
        <p className="mt-6 rounded-lg border border-red-500 p-4 text-red-400">
          Erro ao buscar pets: {error.message}
        </p>
      )}

      {pets && pets.length === 0 && (
        <p className="mt-6 opacity-70">Nenhum pet cadastrado ainda.</p>
      )}

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {pets?.map((pet) => (
          <li key={pet.id} className="rounded-xl border border-white/20 p-4">
            <h2 className="text-xl font-semibold">{pet.nome}</h2>
            <p className="text-sm opacity-70">
              {pet.especie === "cao" ? "Cão" : "Gato"}
              {pet.idade_meses !== null && ` · ${formatarIdade(pet.idade_meses)}`}
            </p>
            {pet.temperamento && <p className="mt-2 text-sm">{pet.temperamento}</p>}
          </li>
        ))}
      </ul>
    </main>
  );
}