export class Falha extends Error { constructor(m: string, readonly codigo: number) { super(m); } }
/** Toda ação passa por aqui. Se o servidor reiniciou, recarrega para pegar a sessão nova. */
export async function api<T = any>(metodo: string, caminho: string, dados?: unknown): Promise<T> {
  let r: Response;
  try { r = await fetch(`/api/${caminho}`, { method: metodo, headers: metodo === 'GET' ? {} : { 'content-type': 'application/json' }, body: metodo === 'GET' ? undefined : JSON.stringify(dados ?? {}) }); } catch { throw new Falha('O estúdio está fechado. Abra de novo pelo iniciador.', 0); }
  if (r.status === 401) { if (!sessionStorage.getItem('recarregou')) { sessionStorage.setItem('recarregou', '1'); location.reload(); } throw new Falha('Sessão vencida. Recarregue a página.', 401); }
  sessionStorage.removeItem('recarregou');
  const d = await r.json().catch(() => null);
  if (!r.ok) throw new Falha(d?.erro ?? 'Não deu certo. Tente de novo.', r.status);
  return d as T;
}
export const pega = <T = any>(c: string) => api<T>('GET', c);
export const manda = <T = any>(c: string, d?: unknown) => api<T>('POST', c, d);
