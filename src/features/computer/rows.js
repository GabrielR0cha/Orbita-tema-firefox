const GB = 1024 ** 3;
const gb = bytes => (bytes / GB).toLocaleString("pt-BR", { maximumFractionDigits: bytes < 100 * GB ? 1 : 0 });

/** Transforma a leitura do programa nativo nas linhas da tela. */
export function rowsOf({ cpu, memUsed, memTotal, diskFree, diskTotal, battery, charging }) {
  const rows = [
    { label: "Disco", value: `${gb(diskFree)} GB livres`, percent: (1 - diskFree / diskTotal) * 100, detail: true },
    { label: "CPU", value: `${Math.round(cpu)}%`, percent: cpu },
    { label: "Memória", value: `${gb(memUsed)} de ${gb(memTotal)} GB`, percent: memUsed / memTotal * 100 }
  ];
  if (battery !== null) {
    rows.push({ label: "Bateria", value: `${Math.round(battery)}%${charging ? ", carregando" : ""}`, percent: battery });
  }
  return rows;
}
