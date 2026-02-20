// src/services/chat.api.ts
import api from "./api.config";

export interface AskDriveResponse {
  answer: string;
  sources?: string[];
}

export const askDriveQuestion = async (
  question: string,
): Promise<AskDriveResponse> => {
  const res = await api.post<AskDriveResponse>("/chat/ask", {
    question,
  });
  return res.data;
};
