
export enum UserRole {
  DRIVER = 'DRIVER',
  COMPANY = 'COMPANY'
}

export interface DriverReferences {
  ref1: { name: string; contact: string };
  ref2: { name: string; contact: string };
  ref3: { name: string; contact: string };
  ref4: { name: string; contact: string };
}

export interface InterestedDriver {
  id: string;
  cargo_id: string;
  name: string;
  phone: string;
  whatsapp_phone?: string;
  phone_whatsapp?: string;
  cpf: string;
  vehicle_plate: string;
  trailer_plate_1?: string;
  trailer_plate_2?: string;
  has_tracker: boolean;
  tracker_company?: string;
  created_at: string;
  status?: string;
  city_state?: string;
  doc_status?: 'COMPLETA' | 'PENDENTE';
  rntrc_status?: 'ATIVO' | 'PENDENTE' | 'EM_ANALISE';
  docs_sent?: boolean;
  has_references?: boolean;
  validation_status?: 'VALIDADO' | 'EM_ANALISE';
}

export interface Cargo {
  id: string;
  origin: string;
  destination: string;
  product: string;
  weight: number;
  vehicleType: string;
  bodywork: string;
  price: number;
  advancePercentage: number;
  companyName: string;
  createdAt: string;
  observations?: string;
  deliveriesCount: number;
  distance: number;
  hideCompanyName?: boolean;
  isPaid?: boolean;
  selected_driver_name?: string;
  selected_driver_plate_v?: string;
  selected_driver_plate_t1?: string;
  selected_driver_plate_t2?: string;
}

export interface SearchFilters {
  origin: string;
  destination: string;
  vehicleType: string;
}

/**
 * Contrato de Arquitetura do Chat Interno Nova Rota (Evolução Futura)
 * Permite comunicação segura entre Empresa e Motorista sem exposição prévia de dados pessoais.
 */
export interface ChatMessage {
  id: string;
  cargoId: string;
  driverCpf: string;
  companyCnpj: string;
  senderRole: 'DRIVER' | 'COMPANY';
  senderName: string;
  content: string;
  createdAt: string;
  isRead: boolean;
}

export interface ChatRoom {
  id: string;
  cargoId: string;
  driverCpf: string;
  companyCnpj: string;
  lastMessageAt: string;
  unreadCountCompany: number;
  unreadCountDriver: number;
}

export interface InternalChatServiceContract {
  sendMessage(params: { cargoId: string; driverCpf: string; senderRole: 'DRIVER' | 'COMPANY'; content: string }): Promise<{ success: boolean; data?: ChatMessage; error?: any }>;
  getMessages(cargoId: string, driverCpf: string): Promise<ChatMessage[]>;
  markAsRead(cargoId: string, userRole: 'DRIVER' | 'COMPANY'): Promise<void>;
}

