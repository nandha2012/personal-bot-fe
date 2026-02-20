// src/services/drive.api.ts
import api from "./api.config";

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
}

export interface DriveFilePage {
  files: DriveFile[];
  nextPageToken: string | null;
}

export interface DriveFilesParams {
  pageSize?:  number;
  pageToken?: string;
  /** Case-insensitive filename search across all folders in My Drive */
  search?:    string;
}

/**
 * List Google Drive files (My Drive only, paginated + optional search)
 */
export const getDriveFiles = async (
  params?: DriveFilesParams,
): Promise<DriveFilePage> => {
  const res = await api.get<DriveFilePage>("/drive/files", {
    params: {
      ...(params?.pageSize  ? { pageSize:  params.pageSize  } : {}),
      ...(params?.pageToken ? { pageToken: params.pageToken } : {}),
      ...(params?.search    ? { search:    params.search    } : {}),
    },
  });
  return res.data;
};

/**
 * Get files by folder (My Drive only, paginated)
 */
export const getFilesByFolder = async (
  folderId: string,
  params?: DriveFilesParams,
): Promise<DriveFilePage> => {
  const res = await api.get<DriveFilePage>(`/drive/folders/${folderId}/files`, {
    params: {
      ...(params?.pageSize  ? { pageSize:  params.pageSize  } : {}),
      ...(params?.pageToken ? { pageToken: params.pageToken } : {}),
    },
  });
  return res.data;
};
