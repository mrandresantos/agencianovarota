export interface CityData {
  name: string;
  uf: string;
  lat: number;
  lng: number;
}

export const STATE_COORDS: Record<string, { lat: number; lng: number }> = {
  'AC': { lat: -9.9749, lng: -67.8243 },
  'AL': { lat: -9.6658, lng: -35.7353 },
  'AP': { lat: 0.0349, lng: -51.0694 },
  'AM': { lat: -3.1190, lng: -60.0217 },
  'BA': { lat: -12.9714, lng: -38.5014 },
  'CE': { lat: -3.7319, lng: -38.5267 },
  'DF': { lat: -15.7975, lng: -47.8919 },
  'ES': { lat: -20.3155, lng: -40.3128 },
  'GO': { lat: -16.6869, lng: -49.2648 },
  'MA': { lat: -2.5307, lng: -44.3068 },
  'MT': { lat: -15.6010, lng: -56.0974 },
  'MS': { lat: -20.4697, lng: -54.6201 },
  'MG': { lat: -19.9167, lng: -43.9345 },
  'PA': { lat: -1.4558, lng: -48.4902 },
  'PB': { lat: -7.1195, lng: -34.8450 },
  'PR': { lat: -25.4284, lng: -49.2733 },
  'PE': { lat: -8.0476, lng: -34.8770 },
  'PI': { lat: -5.0920, lng: -42.8038 },
  'RJ': { lat: -22.9068, lng: -43.1729 },
  'RN': { lat: -5.7945, lng: -35.2110 },
  'RS': { lat: -30.0346, lng: -51.2177 },
  'RO': { lat: -8.7619, lng: -63.9039 },
  'RR': { lat: 2.8235, lng: -60.6758 },
  'SC': { lat: -27.5954, lng: -48.5480 },
  'SP': { lat: -23.5505, lng: -46.6333 },
  'SE': { lat: -10.9472, lng: -37.0731 },
  'TO': { lat: -10.2491, lng: -48.3243 }
};

export const BRAZILIAN_CITIES: CityData[] = [
  // SP
  { name: 'São Paulo', uf: 'SP', lat: -23.5505, lng: -46.6333 },
  { name: 'Campinas', uf: 'SP', lat: -22.9099, lng: -47.0626 },
  { name: 'Paulínia', uf: 'SP', lat: -22.7611, lng: -47.1542 },
  { name: 'Paulo de Faria', uf: 'SP', lat: -20.0306, lng: -49.3972 },
  { name: 'Santos', uf: 'SP', lat: -23.9608, lng: -46.3339 },
  { name: 'Guarulhos', uf: 'SP', lat: -23.4628, lng: -46.5333 },
  { name: 'São José dos Campos', uf: 'SP', lat: -23.1896, lng: -45.8841 },
  { name: 'Ribeirão Preto', uf: 'SP', lat: -21.1704, lng: -47.8103 },
  { name: 'Sorocaba', uf: 'SP', lat: -23.5015, lng: -47.4581 },
  { name: 'Osasco', uf: 'SP', lat: -23.5325, lng: -46.7917 },
  { name: 'Bauru', uf: 'SP', lat: -22.3147, lng: -49.0606 },
  { name: 'Piracicaba', uf: 'SP', lat: -22.7253, lng: -47.6492 },
  { name: 'Franca', uf: 'SP', lat: -20.5386, lng: -47.4008 },
  { name: 'Jundiaí', uf: 'SP', lat: -23.1857, lng: -46.8892 },
  { name: 'São José do Rio Preto', uf: 'SP', lat: -20.8197, lng: -49.3794 },
  { name: 'Presidente Prudente', uf: 'SP', lat: -22.1256, lng: -51.3889 },
  { name: 'Marília', uf: 'SP', lat: -22.2139, lng: -49.9458 },
  { name: 'Araçatuba', uf: 'SP', lat: -21.2089, lng: -50.4328 },
  { name: 'Limeira', uf: 'SP', lat: -22.5647, lng: -47.4017 },
  { name: 'Taubaté', uf: 'SP', lat: -23.0264, lng: -45.5558 },
  { name: 'Araraquara', uf: 'SP', lat: -21.7944, lng: -48.1756 },
  { name: 'Barueri', uf: 'SP', lat: -23.5111, lng: -46.8764 },
  { name: 'Americana', uf: 'SP', lat: -22.7392, lng: -47.3314 },
  { name: 'Indaiatuba', uf: 'SP', lat: -23.0903, lng: -47.2181 },
  { name: 'São Carlos', uf: 'SP', lat: -22.0175, lng: -47.8908 },

  // PE
  { name: 'Recife', uf: 'PE', lat: -8.0476, lng: -34.8770 },
  { name: 'Paulista', uf: 'PE', lat: -7.9408, lng: -34.8728 },
  { name: 'Olinda', uf: 'PE', lat: -8.0089, lng: -34.8553 },
  { name: 'Jaboatão dos Guararapes', uf: 'PE', lat: -8.1130, lng: -35.0150 },
  { name: 'Caruaru', uf: 'PE', lat: -8.2839, lng: -35.9761 },
  { name: 'Petrolina', uf: 'PE', lat: -9.3891, lng: -40.5028 },
  { name: 'Garanhuns', uf: 'PE', lat: -8.8906, lng: -36.4928 },
  { name: 'Vitória de Santo Antão', uf: 'PE', lat: -8.1189, lng: -35.2917 },
  { name: 'Cabo de Santo Agostinho', uf: 'PE', lat: -8.2858, lng: -35.0347 },
  { name: 'Ipojuca', uf: 'PE', lat: -8.3989, lng: -35.0636 },
  { name: 'Serra Talhada', uf: 'PE', lat: -7.9911, lng: -38.2981 },
  { name: 'Arcoverde', uf: 'PE', lat: -8.4186, lng: -37.0544 },
  { name: 'Salgueiro', uf: 'PE', lat: -8.0742, lng: -39.1194 },
  { name: 'Goiana', uf: 'PE', lat: -7.5606, lng: -35.0022 },
  { name: 'Gravatá', uf: 'PE', lat: -8.2028, lng: -35.5667 },
  { name: 'Belo Jardim', uf: 'PE', lat: -8.3339, lng: -36.4231 },
  { name: 'Santa Cruz do Capibaribe', uf: 'PE', lat: -7.9481, lng: -36.2081 },

  // CE
  { name: 'Fortaleza', uf: 'CE', lat: -3.7319, lng: -38.5267 },
  { name: 'Caucaia', uf: 'CE', lat: -3.7361, lng: -38.6531 },
  { name: 'Juazeiro do Norte', uf: 'CE', lat: -7.2131, lng: -39.3153 },
  { name: 'Sobral', uf: 'CE', lat: -3.6861, lng: -40.3497 },
  { name: 'Maracanaú', uf: 'CE', lat: -3.8767, lng: -38.6256 },
  { name: 'Crato', uf: 'CE', lat: -7.2339, lng: -39.4089 },
  { name: 'Itapipoca', uf: 'CE', lat: -3.4947, lng: -39.5786 },
  { name: 'Iguatu', uf: 'CE', lat: -6.3589, lng: -39.2986 },
  { name: 'Quixadá', uf: 'CE', lat: -4.9714, lng: -39.0153 },
  { name: 'Aquiraz', uf: 'CE', lat: -3.9011, lng: -38.3911 },

  // BA
  { name: 'Salvador', uf: 'BA', lat: -12.9714, lng: -38.5014 },
  { name: 'Paulo Afonso', uf: 'BA', lat: -9.4069, lng: -38.2197 },
  { name: 'Feira de Santana', uf: 'BA', lat: -12.2664, lng: -38.9669 },
  { name: 'Vitória da Conquista', uf: 'BA', lat: -14.8661, lng: -40.8386 },
  { name: 'Camaçari', uf: 'BA', lat: -12.6975, lng: -38.3242 },
  { name: 'Juazeiro', uf: 'BA', lat: -9.4128, lng: -40.5033 },
  { name: 'Itabuna', uf: 'BA', lat: -14.7858, lng: -39.2803 },
  { name: 'Ilhéus', uf: 'BA', lat: -14.7889, lng: -39.0494 },
  { name: 'Lauro de Freitas', uf: 'BA', lat: -12.8944, lng: -38.3272 },
  { name: 'Barreiras', uf: 'BA', lat: -12.1528, lng: -44.9903 },
  { name: 'Jequié', uf: 'BA', lat: -13.8578, lng: -40.0833 },
  { name: 'Alagoinhas', uf: 'BA', lat: -12.1356, lng: -38.4192 },
  { name: 'Porto Seguro', uf: 'BA', lat: -16.4497, lng: -39.0647 },
  { name: 'Teixeira de Freitas', uf: 'BA', lat: -17.5358, lng: -39.7422 },
  { name: 'Luís Eduardo Magalhães', uf: 'BA', lat: -12.0958, lng: -45.7831 },
  { name: 'Eunápolis', uf: 'BA', lat: -16.3711, lng: -39.5833 },
  { name: 'Guanambi', uf: 'BA', lat: -14.2233, lng: -42.7814 },

  // MG
  { name: 'Belo Horizonte', uf: 'MG', lat: -19.9167, lng: -43.9345 },
  { name: 'Paula Cândido', uf: 'MG', lat: -20.8358, lng: -42.8803 },
  { name: 'Uberlândia', uf: 'MG', lat: -18.9186, lng: -48.2772 },
  { name: 'Contagem', uf: 'MG', lat: -19.9317, lng: -44.0536 },
  { name: 'Juiz de Fora', uf: 'MG', lat: -21.7642, lng: -43.3503 },
  { name: 'Betim', uf: 'MG', lat: -19.9678, lng: -44.1983 },
  { name: 'Montes Claros', uf: 'MG', lat: -16.7281, lng: -43.8578 },
  { name: 'Ribeirão das Neves', uf: 'MG', lat: -19.7672, lng: -44.0869 },
  { name: 'Uberaba', uf: 'MG', lat: -19.7483, lng: -47.9319 },
  { name: 'Governador Valadares', uf: 'MG', lat: -18.8511, lng: -41.9483 },
  { name: 'Ipatinga', uf: 'MG', lat: -19.4686, lng: -42.5369 },
  { name: 'Sete Lagoas', uf: 'MG', lat: -19.4658, lng: -44.2467 },
  { name: 'Divinópolis', uf: 'MG', lat: -20.1439, lng: -44.8858 },
  { name: 'Poços de Caldas', uf: 'MG', lat: -21.7878, lng: -46.5614 },
  { name: 'Patos de Minas', uf: 'MG', lat: -18.5789, lng: -46.5181 },
  { name: 'Pouso Alegre', uf: 'MG', lat: -22.2300, lng: -45.9364 },
  { name: 'Varginha', uf: 'MG', lat: -21.5519, lng: -45.4308 },
  { name: 'Araxá', uf: 'MG', lat: -19.5933, lng: -46.9406 },

  // RJ
  { name: 'Rio de Janeiro', uf: 'RJ', lat: -22.9068, lng: -43.1729 },
  { name: 'São Gonçalo', uf: 'RJ', lat: -22.8269, lng: -43.0539 },
  { name: 'Duque de Caxias', uf: 'RJ', lat: -22.7856, lng: -43.3117 },
  { name: 'Nova Iguaçu', uf: 'RJ', lat: -22.7592, lng: -43.4511 },
  { name: 'Niterói', uf: 'RJ', lat: -22.8833, lng: -43.1036 },
  { name: 'Campos dos Goytacazes', uf: 'RJ', lat: -21.7547, lng: -41.3244 },
  { name: 'Petrópolis', uf: 'RJ', lat: -22.5050, lng: -43.1789 },
  { name: 'Volta Redonda', uf: 'RJ', lat: -22.5228, lng: -44.1042 },
  { name: 'Macaé', uf: 'RJ', lat: -22.3708, lng: -41.7869 },
  { name: 'Cabo Frio', uf: 'RJ', lat: -22.8794, lng: -42.0186 },
  { name: 'Resende', uf: 'RJ', lat: -22.4689, lng: -44.4497 },

  // PR
  { name: 'Curitiba', uf: 'PR', lat: -25.4284, lng: -49.2733 },
  { name: 'Londrina', uf: 'PR', lat: -23.3103, lng: -51.1628 },
  { name: 'Maringá', uf: 'PR', lat: -23.4210, lng: -51.9331 },
  { name: 'Ponta Grossa', uf: 'PR', lat: -25.0950, lng: -50.1619 },
  { name: 'Cascavel', uf: 'PR', lat: -24.9558, lng: -53.4553 },
  { name: 'São José dos Pinhais', uf: 'PR', lat: -25.5350, lng: -49.2064 },
  { name: 'Foz do Iguaçu', uf: 'PR', lat: -25.5163, lng: -54.5854 },
  { name: 'Guarapuava', uf: 'PR', lat: -25.3953, lng: -51.4625 },
  { name: 'Paranaguá', uf: 'PR', lat: -25.5206, lng: -48.5092 },
  { name: 'Toledo', uf: 'PR', lat: -24.7136, lng: -53.7428 },
  { name: 'Apucarana', uf: 'PR', lat: -23.5511, lng: -51.4614 },

  // SC
  { name: 'Florianópolis', uf: 'SC', lat: -27.5954, lng: -48.5480 },
  { name: 'Paulo Lopes', uf: 'SC', lat: -27.9622, lng: -48.6781 },
  { name: 'Joinville', uf: 'SC', lat: -26.3044, lng: -48.8464 },
  { name: 'Blumenau', uf: 'SC', lat: -26.9194, lng: -49.0661 },
  { name: 'São José', uf: 'SC', lat: -27.6136, lng: -48.6367 },
  { name: 'Chapecó', uf: 'SC', lat: -27.1004, lng: -52.6152 },
  { name: 'Criciúma', uf: 'SC', lat: -28.6775, lng: -49.3703 },
  { name: 'Itajaí', uf: 'SC', lat: -26.9078, lng: -48.6619 },
  { name: 'Jaraguá do Sul', uf: 'SC', lat: -26.4853, lng: -49.0683 },
  { name: 'Lages', uf: 'SC', lat: -27.8158, lng: -50.3261 },
  { name: 'Balneário Camboriú', uf: 'SC', lat: -26.9925, lng: -48.6353 },
  { name: 'Brusque', uf: 'SC', lat: -27.0978, lng: -48.9108 },
  { name: 'Tubarão', uf: 'SC', lat: -28.4739, lng: -49.0069 },

  // RS
  { name: 'Porto Alegre', uf: 'RS', lat: -30.0346, lng: -51.2177 },
  { name: 'Caxias do Sul', uf: 'RS', lat: -29.1678, lng: -51.1794 },
  { name: 'Canoas', uf: 'RS', lat: -29.9178, lng: -51.1836 },
  { name: 'Pelotas', uf: 'RS', lat: -31.7760, lng: -52.3426 },
  { name: 'Santa Maria', uf: 'RS', lat: -29.6842, lng: -53.8069 },
  { name: 'Gravataí', uf: 'RS', lat: -29.9439, lng: -50.9936 },
  { name: 'Passo Fundo', uf: 'RS', lat: -28.2611, lng: -52.4083 },
  { name: 'Rio Grande', uf: 'RS', lat: -32.0350, lng: -52.0986 },
  { name: 'Uruguaiana', uf: 'RS', lat: -29.7547, lng: -57.0883 },
  { name: 'Bento Gonçalves', uf: 'RS', lat: -29.1719, lng: -51.5189 },

  // GO & DF
  { name: 'Goiânia', uf: 'GO', lat: -16.6869, lng: -49.2648 },
  { name: 'Aparecida de Goiânia', uf: 'GO', lat: -16.8228, lng: -49.2469 },
  { name: 'Anápolis', uf: 'GO', lat: -16.3267, lng: -48.9528 },
  { name: 'Rio Verde', uf: 'GO', lat: -17.7922, lng: -50.9192 },
  { name: 'Luziânia', uf: 'GO', lat: -16.2525, lng: -47.9503 },
  { name: 'Itumbiara', uf: 'GO', lat: -18.4189, lng: -49.2158 },
  { name: 'Jataí', uf: 'GO', lat: -17.8814, lng: -51.7144 },
  { name: 'Catalão', uf: 'GO', lat: -18.1658, lng: -47.9464 },
  { name: 'Brasília', uf: 'DF', lat: -15.7975, lng: -47.8919 },

  // ES
  { name: 'Vitória', uf: 'ES', lat: -20.3155, lng: -40.3128 },
  { name: 'Vila Velha', uf: 'ES', lat: -20.3297, lng: -40.2925 },
  { name: 'Serra', uf: 'ES', lat: -20.1286, lng: -40.3078 },
  { name: 'Cariacica', uf: 'ES', lat: -20.2639, lng: -40.4200 },
  { name: 'Cachoeiro de Itapemirim', uf: 'ES', lat: -20.8489, lng: -41.1128 },
  { name: 'Linhares', uf: 'ES', lat: -19.3911, lng: -40.0719 },

  // MA, PB, RN, AL, SE, PI
  { name: 'São Luís', uf: 'MA', lat: -2.5307, lng: -44.3068 },
  { name: 'Imperatriz', uf: 'MA', lat: -5.5264, lng: -47.4917 },
  { name: 'Caxias', uf: 'MA', lat: -4.8589, lng: -43.3558 },
  { name: 'João Pessoa', uf: 'PB', lat: -7.1195, lng: -34.8450 },
  { name: 'Campina Grande', uf: 'PB', lat: -7.2219, lng: -35.8811 },
  { name: 'Patos', uf: 'PB', lat: -7.0244, lng: -37.2800 },
  { name: 'Natal', uf: 'RN', lat: -5.7945, lng: -35.2110 },
  { name: 'Mossoró', uf: 'RN', lat: -5.1878, lng: -37.3442 },
  { name: 'Maceió', uf: 'AL', lat: -9.6658, lng: -35.7353 },
  { name: 'Arapiraca', uf: 'AL', lat: -9.7517, lng: -36.6606 },
  { name: 'Aracaju', uf: 'SE', lat: -10.9472, lng: -37.0731 },
  { name: 'Teresina', uf: 'PI', lat: -5.0920, lng: -42.8038 },
  { name: 'Paulistana', uf: 'PI', lat: -8.1342, lng: -41.1469 },
  { name: 'Parnaíba', uf: 'PI', lat: -2.9056, lng: -41.7767 },

  // MT, MS, AM, PA, RO, AC, AP, RR, TO
  { name: 'Cuiabá', uf: 'MT', lat: -15.6010, lng: -56.0974 },
  { name: 'Rondonópolis', uf: 'MT', lat: -16.4708, lng: -54.6358 },
  { name: 'Sinop', uf: 'MT', lat: -11.8642, lng: -55.5028 },
  { name: 'Sorriso', uf: 'MT', lat: -12.5425, lng: -55.7114 },
  { name: 'Lucas do Rio Verde', uf: 'MT', lat: -13.0531, lng: -55.9122 },
  { name: 'Campo Grande', uf: 'MS', lat: -20.4697, lng: -54.6201 },
  { name: 'Dourados', uf: 'MS', lat: -22.2231, lng: -54.8064 },
  { name: 'Três Lagoas', uf: 'MS', lat: -20.7511, lng: -51.6783 },
  { name: 'Manaus', uf: 'AM', lat: -3.1190, lng: -60.0217 },
  { name: 'Belém', uf: 'PA', lat: -1.4558, lng: -48.4902 },
  { name: 'Santarém', uf: 'PA', lat: -2.4431, lng: -54.7083 },
  { name: 'Marabá', uf: 'PA', lat: -5.3686, lng: -49.1178 },
  { name: 'Parauapebas', uf: 'PA', lat: -6.0678, lng: -49.9022 },
  { name: 'Porto Velho', uf: 'RO', lat: -8.7619, lng: -63.9039 },
  { name: 'Ji-Paraná', uf: 'RO', lat: -10.8828, lng: -61.9458 },
  { name: 'Rio Branco', uf: 'AC', lat: -9.9749, lng: -67.8243 },
  { name: 'Macapá', uf: 'AP', lat: 0.0349, lng: -51.0694 },
  { name: 'Boa Vista', uf: 'RR', lat: 2.8235, lng: -60.6758 },
  { name: 'Palmas', uf: 'TO', lat: -10.2491, lng: -48.3243 },
  { name: 'Araguaína', uf: 'TO', lat: -7.1911, lng: -48.2072 }
];

export function normalizeText(str: string): string {
  return (str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function searchCities(query: string, limit = 10): string[] {
  if (!query || query.trim().length === 0) return [];
  const q = normalizeText(query);
  const results: string[] = [];
  const added = new Set<string>();

  // 1. First priority: cities where name or formatted "Name - UF" starts with query or contains query
  for (const c of BRAZILIAN_CITIES) {
    const formatted = `${c.name} - ${c.uf}`;
    const normName = normalizeText(c.name);
    const normFormatted = normalizeText(formatted);
    const normUF = normalizeText(c.uf);

    if (normName.startsWith(q) || normFormatted.startsWith(q)) {
      if (!added.has(formatted)) {
        added.add(formatted);
        results.push(formatted);
      }
    }
    if (results.length >= limit) break;
  }

  // 2. Second priority: cities where query is contained anywhere in name or UF
  if (results.length < limit) {
    for (const c of BRAZILIAN_CITIES) {
      const formatted = `${c.name} - ${c.uf}`;
      const normFormatted = normalizeText(formatted);
      const normUF = normalizeText(c.uf);

      if (normFormatted.includes(q) || normUF === q) {
        if (!added.has(formatted)) {
          added.add(formatted);
          results.push(formatted);
        }
      }
      if (results.length >= limit) break;
    }
  }

  return results;
}

export function findCityCoordinates(str: string): { lat: number; lng: number } | null {
  if (!str) return null;
  const norm = normalizeText(str);

  for (const c of BRAZILIAN_CITIES) {
    const formatted = normalizeText(`${c.name} - ${c.uf}`);
    const compact = normalizeText(`${c.name} ${c.uf}`);
    const justName = normalizeText(c.name);

    if (norm === formatted || norm === compact || norm === justName) {
      return { lat: c.lat, lng: c.lng };
    }
  }

  // Fallback: check UF code at the end (e.g., "SP", "PE", "CE")
  const matchUF = str.match(/\b([A-Za-z]{2})\b$/);
  if (matchUF) {
    const uf = matchUF[1].toUpperCase();
    if (STATE_COORDS[uf]) {
      return STATE_COORDS[uf];
    }
  }

  return null;
}

export function calculateCityDistance(originStr: string, destStr: string): number {
  if (!originStr || !destStr) return 0;

  const c1 = findCityCoordinates(originStr);
  const c2 = findCityCoordinates(destStr);

  if (!c1 || !c2) return 0;
  if (c1.lat === c2.lat && c1.lng === c2.lng) return 15;

  const R = 6371; // Earth's radius in KM
  const dLat = (c2.lat - c1.lat) * Math.PI / 180;
  const dLon = (c2.lng - c1.lng) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(c1.lat * Math.PI / 180) * Math.cos(c2.lat * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightDistance = R * c;

  // Road factor multiplier (~1.22)
  const roadDistance = Math.round(straightDistance * 1.22);
  return Math.max(10, roadDistance);
}
