/**
 * inputProps içindeki serbest `data` nesnelerini daraltan okuyucular.
 * Tüm `data[k]` erişimi buradan geçer (noUncheckedIndexedAccess); yanlış türdeki alan yok sayılır.
 */
export type Data = Record<string, unknown>;

export const isData = (v: unknown): v is Data => typeof v === 'object' && v !== null && !Array.isArray(v);

export const getStr = (d: Data | undefined, k: string): string | undefined => {
  const v = d?.[k];
  return typeof v === 'string' ? v : undefined;
};

export const getNum = (d: Data | undefined, k: string): number | undefined => {
  const v = d?.[k];
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined;
};

export const getBool = (d: Data | undefined, k: string): boolean | undefined => {
  const v = d?.[k];
  return typeof v === 'boolean' ? v : undefined;
};

export const getStrList = (d: Data | undefined, k: string): string[] => {
  const v = d?.[k];
  if (typeof v === 'string') return [v];
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
};

export const getNumList = (d: Data | undefined, k: string): number[] => {
  const v = d?.[k];
  return Array.isArray(v) ? v.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)) : [];
};

export const getObj = (d: Data | undefined, k: string): Data | undefined => {
  const v = d?.[k];
  return isData(v) ? v : undefined;
};

export const getObjList = (d: Data | undefined, k: string): Data[] => {
  const v = d?.[k];
  return Array.isArray(v) ? v.filter(isData) : [];
};

/** {text, at} biçimli ipuçlu metin. */
export type TimedText = { text: string; at?: number };

export const toTimedText = (d: Data): TimedText | undefined => {
  const text = getStr(d, 'text');
  if (text === undefined) return undefined;
  const at = getNum(d, 'at');
  return at === undefined ? { text } : { text, at };
};

export const getTimedList = (d: Data | undefined, k: string): TimedText[] =>
  getObjList(d, k)
    .map(toTimedText)
    .filter((x): x is TimedText => x !== undefined);
