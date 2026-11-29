export interface ConversationResponse {
  id: string;
  userId: string | null;
  title: string;
  summary: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationsPage {
  data: ConversationResponse[];
  meta: { page: number; limit: number; hasNextPage: boolean };
}

export interface MessageSource {
  chunkId: string;
  documentId: string;
  filename: string;
  content: string;
  pageStart: number;
  pageEnd: number;
  score: number;
}

export interface MessageResponse {
  id: string;
  conversationId: string;
  sequence: number;
  role: "USER" | "ASSISTANT";
  content: string;
  clientRequestId: string | null;
  sources: MessageSource[] | null;
  equipmentIds: string[];
  equipmentCards?: ChatEquipmentCard[];
  createdAt: string;
}

export interface ChatEquipmentCard {
  id: string;
  title: string;
  mainImage: string;
  category: { id: string; title: string };
  subCategory: { id: string; title: string };
}

export interface SendMessage {
  content: string;
  clientRequestId: string;
}

export interface SendMessageResponse {
  userMessage: MessageResponse;
  assistantMessage: MessageResponse;
}
