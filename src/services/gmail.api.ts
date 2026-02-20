// src/services/gmail.api.ts
import api from "./api.config";

export interface GmailMessage {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  isUnread: boolean;
}

export interface GmailMessagePage {
  messages: GmailMessage[];
  nextPageToken: string | null;
  resultSizeEstimate: number;
}

export interface GmailMessagesParams {
  pageSize?:  number;
  pageToken?: string;
  /** Gmail query syntax — e.g. "from:someone@gmail.com" or plain keyword */
  search?:    string;
}

/**
 * List Gmail inbox messages (paginated + optional search)
 */
export const getGmailMessages = async (
  params?: GmailMessagesParams,
): Promise<GmailMessagePage> => {
  const res = await api.get<GmailMessagePage>("/gmail/messages", {
    params: {
      ...(params?.pageSize  ? { pageSize:  params.pageSize  } : {}),
      ...(params?.pageToken ? { pageToken: params.pageToken } : {}),
      ...(params?.search    ? { search:    params.search    } : {}),
    },
  });
  return res.data;
};
