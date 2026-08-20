import { calculateCityDistance } from "./brazilCities";

export const getAIAssistantResponse = async (prompt: string) => {
  return "Assistente logístico em operação. Utilize os filtros da plataforma para localizar as melhores rotas.";
};

export const generateCargoDescription = async (cargoData: any) => {
  return `Carga de ${cargoData.product || 'Mercadoria'} saindo de ${cargoData.origin || 'Origem'} para ${cargoData.destination || 'Destino'}.`;
};

export const estimateDistance = async (origin: string, destination: string): Promise<number> => {
  // Try high-precision coordinate + Brazilian highway factor calculation
  const localDist = calculateCityDistance(origin, destination);
  if (localDist > 0) {
    return localDist;
  }
  return 0;
};

