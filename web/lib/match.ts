// Função de match do PataComigo.
// Passo 1: filtros eliminatórios (restrições absolutas do pet).
// Passo 2: pontuação por pesos: espaço 30, energia 30, convivência 20, experiência 20.

export type PerfilTutor = {
  quer_adotar: "cao" | "gato" | "tanto_faz";
  moradia: "casa_com_quintal" | "casa_sem_quintal" | "apartamento";
  horas_fora: "ate_4h" | "4_a_8h" | "mais_8h";
  atividade: "pouco" | "moderado" | "bastante";
  tem_criancas: boolean;
  outros_animais: "nenhum" | "cao" | "gato" | "ambos";
  experiencia: "nunca_teve" | "ja_teve" | "tem_hoje";
  tem_rede_protecao: boolean;
};

export type Pet = {
  especie: "cao" | "gato";
  porte: "pequeno" | "medio" | "grande" | null;
  energia: "baixa" | "moderada" | "alta";
  nao_convive_outros_pets: boolean;
  aceita_criancas: boolean;
  exige_rede_protecao: boolean;
  exige_quintal: boolean;
  exige_experiencia: boolean;
};

export type Detalhes = {
  espaco: number; // de 0 a 30
  energia: number; // de 0 a 30
  convivencia: number; // de 0 a 20
  experiencia: number; // de 0 a 20
};

export type Resultado =
  | { elegivel: false; motivo: string }
  | { elegivel: true; porcentagem: number; detalhes: Detalhes };

export const PESOS = { espaco: 30, energia: 30, convivencia: 20, experiencia: 20 } as const;

// Quanto "falta" para atender o pet: 0 = atende, 1 = quase, 2 = longe.
// Nota 100% se atende, 50% se falta 1 nível, 0% se faltam 2 ou mais.
function proporcao(necessario: number, oferecido: number): number {
  const falta = Math.max(0, necessario - oferecido);
  if (falta === 0) return 1;
  if (falta === 1) return 0.5;
  return 0;
}

function barreira(tutor: PerfilTutor, pet: Pet): string | null {
  if (tutor.quer_adotar !== "tanto_faz" && tutor.quer_adotar !== pet.especie) {
    return "Espécie diferente da que o adotante procura";
  }
  if (pet.nao_convive_outros_pets && tutor.outros_animais !== "nenhum") {
    return "Não convive com outros animais";
  }
  if (tutor.tem_criancas && !pet.aceita_criancas) {
    return "Não é indicado para casas com crianças";
  }
  if (pet.exige_rede_protecao && !tutor.tem_rede_protecao) {
    return "Exige rede de proteção nas janelas";
  }
  if (pet.exige_quintal && tutor.moradia !== "casa_com_quintal") {
    return "Exige casa com quintal";
  }
  if (pet.exige_experiencia && tutor.experiencia === "nunca_teve") {
    return "Exige tutor com experiência";
  }
  return null;
}

function pontosEspaco(tutor: PerfilTutor, pet: Pet): number {
  // Gato vive bem em qualquer moradia. Cão depende do porte.
  const necessario = pet.especie === "gato" ? 1 : { pequeno: 1, medio: 2, grande: 3 }[pet.porte ?? "medio"];
  const oferecido = { apartamento: 1, casa_sem_quintal: 2, casa_com_quintal: 3 }[tutor.moradia];
  return PESOS.espaco * proporcao(necessario, oferecido);
}

function pontosEnergia(tutor: PerfilTutor, pet: Pet): number {
  const necessario = { baixa: 1, moderada: 2, alta: 3 }[pet.energia];
  let oferecido: number = { pouco: 1, moderado: 2, bastante: 3 }[tutor.atividade];
  // Cão deixado muito tempo sozinho perde um nível de disponibilidade.
  if (pet.especie === "cao" && tutor.horas_fora === "mais_8h") {
    oferecido = Math.max(1, oferecido - 1);
  }
  return PESOS.energia * proporcao(necessario, oferecido);
}

function pontosConvivencia(): number {
  // Quem chegou até aqui já passou pelas barreiras de crianças e outros pets,
  // então a pontuação é cheia. Refinar no futuro (ex.: "bom com crianças pequenas").
  return PESOS.convivencia;
}

function pontosExperiencia(tutor: PerfilTutor, pet: Pet): number {
  const nivelPorte = pet.especie === "cao" ? { pequeno: 0, medio: 1, grande: 2 }[pet.porte ?? "medio"] : 0;
  const nivelEnergia = { baixa: 0, moderada: 1, alta: 2 }[pet.energia];
  const dificuldade = Math.max(nivelPorte, nivelEnergia);
  const experiencia = { nunca_teve: 0, ja_teve: 1, tem_hoje: 2 }[tutor.experiencia];
  return PESOS.experiencia * proporcao(dificuldade, experiencia);
}

export function calcularMatch(tutor: PerfilTutor, pet: Pet): Resultado {
  const motivo = barreira(tutor, pet);
  if (motivo) return { elegivel: false, motivo };

  const detalhes: Detalhes = {
    espaco: pontosEspaco(tutor, pet),
    energia: pontosEnergia(tutor, pet),
    convivencia: pontosConvivencia(),
    experiencia: pontosExperiencia(tutor, pet),
  };
  const total = detalhes.espaco + detalhes.energia + detalhes.convivencia + detalhes.experiencia;
  return { elegivel: true, porcentagem: Math.round(total), detalhes };
}

// Devolve só os pets elegíveis, do mais compatível para o menos.
export function ordenarPorCompatibilidade<T extends Pet>(tutor: PerfilTutor, pets: T[]) {
  return pets
    .map((pet) => ({ pet, resultado: calcularMatch(tutor, pet) }))
    .flatMap(({ pet, resultado }) =>
      resultado.elegivel ? [{ pet, porcentagem: resultado.porcentagem, detalhes: resultado.detalhes }] : []
    )
    .sort((a, b) => b.porcentagem - a.porcentagem);
}
