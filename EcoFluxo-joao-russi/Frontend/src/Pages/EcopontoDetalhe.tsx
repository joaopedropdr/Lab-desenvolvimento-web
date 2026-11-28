import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ecopontoApi, lixeiraApi } from "../utils/api";

interface Ecoponto {
  id: number;
  nome: string;
  descricao?: string | null;
  logradouro?: string | null;
  numero?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  uf?: string | null;
}

interface Lixeira {
  id: number;
  tipo: string;
  uuid_sensor: string;
  volume_max: number;
  nivel_cheio: number;
  taxa_ocupacao: number;
  ecoponto_id: number;
}

export default function EcopontoDetalhe() {
  const { id } = useParams();
  const [ecoponto, setEcoponto] = useState<Ecoponto | null>(null);
  const [lixeiras, setLixeiras] = useState<Lixeira[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;
    const carregar = async () => {
      const [ecopontosResult, lixeirasResult] = await Promise.allSettled([
        ecopontoApi.getAll(),
        lixeiraApi.getAll(),
      ]);
      if (!ativo) return;

      const ecopontoId = Number(id);
      const erros: string[] = [];
      if (ecopontosResult.status === "fulfilled") {
        setEcoponto(ecopontosResult.value.data.find((item: Ecoponto) => item.id === ecopontoId) ?? null);
      } else {
        erros.push("Não foi possível carregar os dados do ecoponto.");
      }
      if (lixeirasResult.status === "fulfilled") {
        setLixeiras(lixeirasResult.value.data
          .filter((item: Lixeira) => item.ecoponto_id === ecopontoId)
          .map((item: Lixeira) => ({ ...item, taxa_ocupacao: item.taxa_ocupacao ?? (item.nivel_cheio / item.volume_max) * 100 })));
      } else {
        erros.push("Não foi possível carregar as lixeiras. Entre novamente na sua conta e tente outra vez.");
      }
      setErro(erros.join(" "));
      setCarregando(false);
    };
    void carregar();
    return () => { ativo = false; };
  }, [id]);

  return <section className="mx-auto w-full max-w-7xl px-6 py-8">
    <Link to="/ecopontos" className="font-semibold text-emerald-700 underline">← Voltar ao mapa</Link>
    {carregando ? <p className="py-12 text-center font-semibold text-emerald-700">Carregando situação…</p> : erro ? <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 font-semibold text-red-700">{erro}</p> : !ecoponto ? <p className="mt-6 rounded-3xl bg-white p-8 text-emerald-800">Ecoponto não encontrado.</p> : <>
      <p className="mt-6 font-semibold uppercase tracking-widest text-emerald-600">Situação do ecoponto</p>
      <h1 className="mt-2 text-4xl font-black text-emerald-950">{ecoponto.nome}</h1>
      <p className="mt-2 text-emerald-800">{[ecoponto.logradouro, ecoponto.numero, ecoponto.bairro, ecoponto.cidade, ecoponto.uf].filter(Boolean).join(", ") || "Endereço não informado"}</p>
      {lixeiras.length === 0 ? <div className="mt-8 rounded-3xl border border-dashed border-emerald-200 bg-white p-10 text-center text-emerald-800">Este ecoponto ainda não possui lixeiras cadastradas.</div> : <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {lixeiras.map(lixeira => <article key={lixeira.id} className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3"><h2 className="text-xl font-black text-emerald-950">{lixeira.tipo}</h2><span className={`rounded-full px-3 py-1 text-xs font-bold ${lixeira.taxa_ocupacao > 90 ? "bg-rose-100 text-rose-800" : "bg-emerald-50 text-emerald-700"}`}>{lixeira.taxa_ocupacao.toFixed(2)}%</span></div>
          <p className="mt-4 text-sm text-emerald-800">Taxa de ocupação</p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-emerald-100"><div className={`h-full rounded-full ${lixeira.taxa_ocupacao > 90 ? "bg-rose-600" : "bg-emerald-600"}`} style={{ width: `${Math.min(lixeira.taxa_ocupacao, 100)}%` }} /></div>
          <p className="mt-3 text-sm text-emerald-800">Nível: {lixeira.nivel_cheio} / {lixeira.volume_max}</p>
          <p className="mt-1 text-xs text-emerald-600">Sensor {lixeira.uuid_sensor}</p>
        </article>)}
      </div>}
    </>}
  </section>;
}
