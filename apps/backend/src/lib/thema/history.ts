import type { ThemeContent } from "./types";

export interface HistoryState {
  present: ThemeContent;
  past: ThemeContent[];
  future: ThemeContent[];
  /** Conteúdo como está gravado, em JSON, para saber se há alterações não salvas. */
  saved: string;
  lastCoalesce: { key: string; at: number } | null;
}

export type HistoryAction =
  | { type: "update"; fn: (c: ThemeContent) => ThemeContent; coalesceKey?: string; now?: number }
  | { type: "undo" }
  | { type: "redo" }
  /** `sent` é o que foi enviado ao servidor. Se o usuário já editou depois disso, as edições novas são mantidas. */
  | { type: "saved"; content: ThemeContent; sent?: ThemeContent };

const LIMIT = 100;
export const COALESCE_MS = 1000;

// A versão sobe a cada gravação e não conta como alteração do usuário.
const fingerprint = (c: ThemeContent): string => JSON.stringify({ ...c, version: 0 });

export function initHistory(content: ThemeContent): HistoryState {
  return { present: content, past: [], future: [], saved: fingerprint(content), lastCoalesce: null };
}

export function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  switch (action.type) {
    case "update": {
      let next: ThemeContent;
      try {
        next = action.fn(state.present);
      } catch {
        return state; // operação não permitida: não muda nada
      }
      if (next === state.present) return state;
      const now = action.now ?? Date.now();
      const key = action.coalesceKey;
      // Digitar vários caracteres no mesmo campo vira um único passo de desfazer.
      const merge = Boolean(key && state.lastCoalesce && state.lastCoalesce.key === key && now - state.lastCoalesce.at < COALESCE_MS && state.past.length > 0);
      return {
        ...state,
        present: next,
        past: merge ? state.past : [...state.past, state.present].slice(-LIMIT),
        future: [],
        lastCoalesce: key ? { key, at: now } : null,
      };
    }
    case "undo": {
      if (state.past.length === 0) return state;
      const prev = state.past[state.past.length - 1];
      return { ...state, present: prev, past: state.past.slice(0, -1), future: [state.present, ...state.future], lastCoalesce: null };
    }
    case "redo": {
      if (state.future.length === 0) return state;
      const [next, ...rest] = state.future;
      return { ...state, present: next, past: [...state.past, state.present], future: rest, lastCoalesce: null };
    }
    case "saved": {
      // Se o usuário editou durante o salvamento, mantém o que ele fez e só atualiza o que está gravado.
      if (action.sent && fingerprint(state.present) !== fingerprint(action.sent)) {
        return { ...state, saved: fingerprint(action.content) };
      }
      // Depois de salvar não dá mais para desfazer nem refazer.
      return { present: action.content, past: [], future: [], saved: fingerprint(action.content), lastCoalesce: null };
    }
  }
}

export const isDirty = (s: HistoryState): boolean => fingerprint(s.present) !== s.saved;
