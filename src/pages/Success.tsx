import { useState, useEffect, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { cls, variants } from "@/theme";
import { getDriveFiles, type DriveFile, type DriveFilePage } from "@/services/drive.api";
import { getTokenFromUrl, saveToken, cleanTokenFromUrl, isAuthenticated } from "@/utils/auth";

const FOLDER_MIME = "application/vnd.google-apps.folder";
const PAGE_SIZE   = 20;
const DEBOUNCE_MS = 350;

const MIME_LABELS: Record<string, string> = {
  "application/vnd.google-apps.folder":       "Folder",
  "application/vnd.google-apps.document":     "Google Doc",
  "application/vnd.google-apps.spreadsheet":  "Google Sheet",
  "application/vnd.google-apps.presentation": "Google Slides",
  "application/vnd.google-apps.form":         "Google Form",
  "application/vnd.google-apps.drawing":      "Google Drawing",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":         "Excel",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":   "Word",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PowerPoint",
  "application/pdf": "PDF",
  "text/plain":      "Text",
  "image/jpeg":      "JPEG",
  "image/png":       "PNG",
};

function formatMimeType(mimeType: string) {
  return MIME_LABELS[mimeType] ?? (mimeType.split("/").pop() ?? mimeType);
}

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" width="13" height="13">
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" width="13" height="13">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" x2="16.65" y1="21" y2="16.65" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" width="12" height="12">
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="#facc15" width="15" height="15">
      <path d="M19.5 21a3 3 0 0 0 3-3v-4.5a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h15ZM1.5 10.146V6a3 3 0 0 1 3-3h5.379a2.25 2.25 0 0 1 1.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 0 1 3 3v1.146A4.483 4.483 0 0 0 19.5 9h-15a4.483 4.483 0 0 0-3 1.146Z" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="#94a3b8" width="15" height="15">
      <path fillRule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM7.5 15a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 15Zm.75 2.25a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5H8.25Z" clipRule="evenodd" />
      <path d="M12.971 1.816A5.23 5.23 0 0 1 14.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 0 1 3.434 1.279 9.768 9.768 0 0 0-6.963-6.963Z" />
    </svg>
  );
}

export default function Success() {
  const [files,         setFiles]         = useState<DriveFile[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [loading,       setLoading]       = useState(false);
  const [loadingMore,   setLoadingMore]   = useState(false);
  const [error,         setError]         = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [fetched,       setFetched]       = useState(false);

  // Search state
  const [searchInput,   setSearchInput]   = useState("");
  const [activeSearch,  setActiveSearch]  = useState("");   // debounced value sent to API
  const debounceRef   = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Infinite scroll sentinel
  const sentinelRef   = useRef<HTMLDivElement | null>(null);

  /* ── Auth setup + auto-fetch on mount ───────────────────────────── */
  useEffect(() => {
    const token = getTokenFromUrl();
    if (token) {
      saveToken(token);
      cleanTokenFromUrl();
      setAuthenticated(true);
    } else if (isAuthenticated()) {
      setAuthenticated(true);
    } else {
      window.location.href = "/";
    }
  }, []);

  // Trigger initial fetch as soon as auth is confirmed
  useEffect(() => {
    if (authenticated) fetchFiles("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated]);

  /* ── Debounce search input ────────────────────────────────────── */
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setActiveSearch(searchInput.trim());
    }, DEBOUNCE_MS);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchInput]);

  /* ── Re-fetch when debounced search changes ───────────────────── */
  useEffect(() => {
    if (!authenticated) return;
    fetchFiles(activeSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSearch]);

  /* ── Data fetching ────────────────────────────────────────────── */
  const fetchFiles = async (search: string, pageToken?: string) => {
    const isFirstPage = !pageToken;

    if (isFirstPage) {
      setLoading(true);
      setError(null);
      setFiles([]);
      setNextPageToken(null);
    } else {
      setLoadingMore(true);
    }

    try {
      const page: DriveFilePage = await getDriveFiles({
        pageSize: PAGE_SIZE,
        ...(pageToken ? { pageToken } : {}),
        ...(search    ? { search }    : {}),
      });

      if (isFirstPage) {
        setFiles(page.files);
      } else {
        setFiles((prev) => [...prev, ...page.files]);
      }

      setNextPageToken(page.nextPageToken);
      setFetched(true);
    } catch {
      setError(isFirstPage
        ? "Failed to fetch files. Please try again."
        : "Failed to load more files.",
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  /* ── Infinite scroll via IntersectionObserver ────────────────── */
  const handleLoadMore = useCallback(() => {
    if (nextPageToken && !loadingMore && !loading) {
      fetchFiles(activeSearch, nextPageToken);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextPageToken, loadingMore, loading, activeSearch]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) handleLoadMore(); },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [handleLoadMore]);

  const handleLoadFiles = () => fetchFiles(activeSearch);

  const handleClearSearch = () => {
    setSearchInput("");
    // activeSearch will update via debounce → triggers re-fetch automatically
  };

  /* ── Auth loading ─────────────────────────────────────────────── */
  if (!authenticated) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className={cn("w-5 h-5 mx-auto mb-3 border", variants.spinner)} />
          <p className={cn(cls.size.xs, cls.text.muted)}>Setting up your session…</p>
        </div>
      </div>
    );
  }

  const isSearchActive  = activeSearch.length > 0;
  const showEmpty       = fetched && files.length === 0 && !loading;

  return (
    <div className="flex flex-col h-full">

      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className={variants.toolbar}>

        {/* Refresh button */}
        <button
          type="button"
          onClick={handleLoadFiles}
          disabled={loading}
          className={cn(variants.btn, "shrink-0")}
        >
          {loading
            ? <span className={cn("w-3 h-3", variants.spinner)} />
            : <RefreshIcon />}
          Refresh
        </button>

        {/* Divider */}
        <span className="mx-2 h-4 w-px bg-gray-200 shrink-0" />

        {/* Search input */}
        <div className="relative flex items-center">
          <span className={cn(
            "absolute left-2.5 pointer-events-none",
            isSearchActive ? cls.text.secondary : cls.text.muted,
          )}>
            <SearchIcon />
          </span>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search files…"
            className={cn(
              "pl-8 pr-7 py-1.5 w-56 text-xs border rounded bg-white",
              "focus:outline-none focus:border-gray-400",
              "placeholder:text-gray-300 transition-colors",
              cls.border.base,
            )}
          />
          {isSearchActive && (
            <button
              type="button"
              onClick={handleClearSearch}
              className={cn(
                "absolute right-2 p-0.5 rounded",
                cls.text.muted,
                "hover:text-gray-600 transition-colors",
              )}
            >
              <ClearIcon />
            </button>
          )}
        </div>

        {/* Result count */}
        <span className={cn("ml-3 shrink-0", cls.size.xs, cls.text.muted)}>
          {loading ? "Loading…" : (
            fetched
              ? isSearchActive
                  ? `${files.length} result${files.length !== 1 ? "s" : ""} for "${activeSearch}"`
                  : `${files.length} item${files.length !== 1 ? "s" : ""}${nextPageToken ? " · more available" : ""}`
              : ""
          )}
        </span>
      </div>

      {/* ── Error ───────────────────────────────────────────────────── */}
      {error && (
        <div className={cn("mx-5 mt-4", variants.errorBanner)}>{error}</div>
      )}

      {/* ── Empty state ─────────────────────────────────────────────── */}
      {showEmpty && (
        <div className={cn(variants.emptyState.wrap, "flex-1")}>
          {isSearchActive ? (
            <>
              <p className={variants.emptyState.title}>No files found</p>
              <p className={variants.emptyState.subtitle}>
                No files in My Drive match "<span className="text-gray-600">{activeSearch}</span>".
              </p>
            </>
          ) : (
            <>
              <p className={variants.emptyState.title}>No results found</p>
              <p className={variants.emptyState.subtitle}>Your Drive doesn't have any owned files.</p>
            </>
          )}
        </div>
      )}

      {/* ── Table ───────────────────────────────────────────────────── */}
      {files.length > 0 && (
        <div className="flex-1 overflow-y-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className={cn("border-b", cls.border.base)}>
                <th className="w-8 px-4 py-2" />
                <th className={cn("px-4 py-2 text-left", variants.th)}>Name</th>
                <th className={cn("px-4 py-2 text-left", variants.th)}>Type</th>
                <th className={cn("px-4 py-2 text-right", variants.th)}>Modified</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => {
                const isFolder = file.mimeType === FOLDER_MIME;
                return (
                  <tr key={file.id} className={variants.tr}>
                    <td className="px-4 py-2 text-center">
                      {isFolder ? <FolderIcon /> : <FileIcon />}
                    </td>
                    <td className={variants.td}>
                      <span className="truncate block max-w-xs">{file.name}</span>
                    </td>
                    <td className={variants.tdMuted}>
                      {formatMimeType(file.mimeType)}
                    </td>
                    <td className={cn(variants.tdMuted, "text-right whitespace-nowrap")}>
                      {new Date(file.modifiedTime).toLocaleDateString(undefined, {
                        year: "numeric", month: "short", day: "numeric",
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Infinite scroll sentinel + footer message */}
          <div ref={sentinelRef} className="flex justify-center py-5">
            {loadingMore ? (
              <span className={cn("w-4 h-4 border", variants.spinner)} />
            ) : !nextPageToken ? (
              <p className={cn(cls.size.xs, cls.text.muted)}>
                {isSearchActive
                  ? `${files.length} result${files.length !== 1 ? "s" : ""} — end of results`
                  : `All ${files.length} files loaded`}
              </p>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
