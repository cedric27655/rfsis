import { useSyncExternalStore } from "react";
import { financialRecords, type FinancialRecord } from "./mock-data";

/**
 * Single source of truth for financial records.
 *
 * Today it is seeded with demonstration data (see mock-data.ts). To connect a real
 * backend, replace `records` initialisation with a fetch and keep the same
 * add/update/replace actions — every chart and KPI subscribes to this store.
 */
let records: FinancialRecord[] = financialRecords;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const recordsActions = {
  add(r: FinancialRecord) {
    records = [r, ...records];
    emit();
  },
  update(r: FinancialRecord) {
    records = records.map((x) => (x.id === r.id ? r : x));
    emit();
  },
  replaceAll(next: FinancialRecord[]) {
    records = next;
    emit();
  },
};

export function useRecords(): FinancialRecord[] {
  return useSyncExternalStore(subscribe, () => records, () => financialRecords);
}
