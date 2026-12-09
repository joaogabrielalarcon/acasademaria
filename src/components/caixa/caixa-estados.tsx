import { Lock, Plus, SearchX, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Vazio } from "./CaixaGrupos";

export function CaixaSemPermissao() {
  return <div className="flex flex-col items-center gap-2 py-16 text-center"><Lock aria-hidden className="h-8 w-8 text-ink-secondary" /><p className="font-display text-2xl">O Caixa é da administração e da direção</p><p className="max-w-sm text-sm text-ink-secondary">Se precisar de algo daqui, fale com a administração.</p></div>;
}
export function CaixaErro({ onTentar }: { onTentar: () => void }) {
  return <div role="alert" className="rounded-lg bg-card p-6 shadow-e2"><Vazio titulo="Não conseguimos carregar o Caixa." texto="Verifique a conexão e tente de novo." /><div className="flex justify-center"><Button variant="outline" onClick={onTentar}>Tentar novamente</Button></div></div>;
}
export function CaixaSemResultado({ onLimpar }: { onLimpar: () => void }) {
  return <div className="flex flex-col items-center gap-2 rounded-lg bg-card py-10 text-center shadow-e2"><SearchX aria-hidden className="h-8 w-8 text-ink-secondary" /><p className="font-display text-xl">Nada com esses filtros.</p><p className="text-sm text-ink-secondary">Tire um filtro ou limpe todos para ver o resto.</p><Button variant="outline" className="mt-2" onClick={onLimpar}>Limpar filtros</Button></div>;
}
export function CaixaPrimeiroUso({ onLancar, onImportar }: { onLancar: () => void; onImportar?: () => void }) {
  return (
    <div className="rounded-lg bg-card p-6 shadow-e2">
      <Vazio titulo="O Caixa está pronto para começar." texto="Lance a primeira conta a pagar ou receber, ou traga a planilha que vocês usavam até agora." />
      <div className="flex justify-center gap-2"><Button onClick={onLancar}><Plus className="mr-2 h-4 w-4" />Lançar</Button>{onImportar && <Button variant="outline" onClick={onImportar}><Upload className="mr-2 h-4 w-4" />Importar planilha</Button>}</div>
    </div>
  );
}
