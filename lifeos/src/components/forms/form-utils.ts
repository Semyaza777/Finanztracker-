export const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export const num = (f: FormData, k: string) => Number(String(f.get(k) ?? "").replace(",", "."));
export const required = (errors: Record<string, string>, f: FormData, k: string, label: string) => {
  if (!str(f, k)) errors[k] = `${label} is required`;
};
export const positive = (errors: Record<string, string>, f: FormData, k: string, label: string, allowZero = false) => {
  const v = num(f, k);
  if (!Number.isFinite(v) || (allowZero ? v < 0 : v <= 0)) errors[k] = `${label} must be ${allowZero ? "0 or more" : "greater than 0"}`;
};
