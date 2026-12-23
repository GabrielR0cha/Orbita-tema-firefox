/** Código meteorológico da OMM, como a Open-Meteo devolve, para [ícone, texto]. */
export function describe(code) {
  if (code === 0) return ["sun", "Céu limpo"];
  if (code <= 2) return ["cloud", "Parcialmente nublado"];
  if (code === 3) return ["cloud", "Nublado"];
  if (code <= 48) return ["fog", "Neblina"];
  if (code <= 57) return ["rain", "Garoa"];
  if (code <= 61 || code === 66 || code === 80) return ["rain", "Chuva fraca"];
  if (code === 65 || code === 82) return ["rain", "Chuva forte"];
  if (code <= 67 || code === 81) return ["rain", "Chuva"];
  if (code <= 77 || code === 85 || code === 86) return ["snow", "Neve"];
  return ["storm", "Tempestade"];
}
