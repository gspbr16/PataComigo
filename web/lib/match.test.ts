import { describe, expect, it } from "vitest";
import { calcularMatch, ordenarPorCompatibilidade, type Pet, type PerfilTutor } from "./match";

const tutorBase: PerfilTutor = {
  quer_adotar: "tanto_faz",
  moradia: "casa_com_quintal",
  horas_fora: "ate_4h",
  atividade: "bastante",
  tem_criancas: false,
  outros_animais: "nenhum",
  experiencia: "tem_hoje",
  tem_rede_protecao: true,
};

const petBase: Pet = {
  especie: "cao",
  porte: "medio",
  energia: "moderada",
  nao_convive_outros_pets: false,
  aceita_criancas: true,
  exige_rede_protecao: false,
  exige_quintal: false,
  exige_experiencia: false,
};

describe("filtros eliminatórios", () => {
  it("elimina quando a espécie não é a procurada", () => {
    const r = calcularMatch({ ...tutorBase, quer_adotar: "gato" }, petBase);
    expect(r.elegivel).toBe(false);
  });

  it("aceita qualquer espécie quando o tutor escolhe 'tanto faz'", () => {
    expect(calcularMatch(tutorBase, { ...petBase, especie: "gato" }).elegivel).toBe(true);
  });

  it("elimina pet que não convive com outros animais se o tutor já tem um", () => {
    const r = calcularMatch({ ...tutorBase, outros_animais: "gato" }, { ...petBase, nao_convive_outros_pets: true });
    expect(r.elegivel).toBe(false);
  });

  it("elimina pet que não aceita crianças se há crianças em casa", () => {
    const r = calcularMatch({ ...tutorBase, tem_criancas: true }, { ...petBase, aceita_criancas: false });
    expect(r.elegivel).toBe(false);
  });

  it("elimina quando exige rede de proteção e o tutor não tem", () => {
    const r = calcularMatch({ ...tutorBase, tem_rede_protecao: false }, { ...petBase, exige_rede_protecao: true });
    expect(r.elegivel).toBe(false);
  });

  it("elimina quando exige quintal e o tutor mora em apartamento", () => {
    const r = calcularMatch({ ...tutorBase, moradia: "apartamento" }, { ...petBase, exige_quintal: true });
    expect(r.elegivel).toBe(false);
  });

  it("elimina quando exige experiência e o tutor nunca teve pet", () => {
    const r = calcularMatch({ ...tutorBase, experiencia: "nunca_teve" }, { ...petBase, exige_experiencia: true });
    expect(r.elegivel).toBe(false);
  });
});

describe("pontuação por pesos", () => {
  it("dá 100% para um encaixe perfeito", () => {
    const r = calcularMatch(tutorBase, petBase);
    expect(r).toMatchObject({ elegivel: true, porcentagem: 100 });
  });

  it("perde os 30 pontos de espaço com cão grande em apartamento", () => {
    const r = calcularMatch({ ...tutorBase, moradia: "apartamento" }, { ...petBase, porte: "grande" });
    expect(r).toMatchObject({ elegivel: true, porcentagem: 70, detalhes: { espaco: 0 } });
  });

  it("gato não perde pontos de espaço em apartamento", () => {
    const r = calcularMatch({ ...tutorBase, moradia: "apartamento" }, { ...petBase, especie: "gato", porte: null });
    expect(r).toMatchObject({ elegivel: true, detalhes: { espaco: 30 } });
  });

  it("perde metade dos pontos de energia quando o pet precisa de um nível a mais", () => {
    const r = calcularMatch({ ...tutorBase, atividade: "moderado" }, { ...petBase, energia: "alta" });
    expect(r).toMatchObject({ elegivel: true, detalhes: { energia: 15 } });
  });

  it("tutor muito ativo com pet calmo não é penalizado", () => {
    const r = calcularMatch(tutorBase, { ...petBase, energia: "baixa" });
    expect(r).toMatchObject({ elegivel: true, detalhes: { energia: 30 } });
  });

  it("cão sozinho mais de 8h reduz a disponibilidade do tutor", () => {
    const r = calcularMatch(
      { ...tutorBase, atividade: "moderado", horas_fora: "mais_8h" },
      { ...petBase, energia: "moderada" }
    );
    expect(r).toMatchObject({ elegivel: true, detalhes: { energia: 15 } });
  });

  it("tutor sem experiência perde pontos com pet que exige mais", () => {
    const r = calcularMatch({ ...tutorBase, experiencia: "nunca_teve" }, { ...petBase, energia: "alta" });
    expect(r).toMatchObject({ elegivel: true, detalhes: { experiencia: 0 } });
  });
});

describe("ordenarPorCompatibilidade", () => {
  it("ordena do mais para o menos compatível e remove os eliminados", () => {
    const tutor: PerfilTutor = { ...tutorBase, moradia: "apartamento", quer_adotar: "tanto_faz" };
    const gato = { ...petBase, especie: "gato" as const, porte: null, energia: "baixa" as const };
    const caoGrande = { ...petBase, porte: "grande" as const };
    const eliminado = { ...petBase, exige_quintal: true };

    const lista = ordenarPorCompatibilidade(tutor, [caoGrande, eliminado, gato]);

    expect(lista).toHaveLength(2);
    expect(lista[0].pet).toBe(gato);
    expect(lista[0].porcentagem).toBeGreaterThan(lista[1].porcentagem);
  });
});
