export interface ConfirmRequest {
  message: string;
  resolve: (ok: boolean) => void;
}

let host: ((req: ConfirmRequest) => void) | null = null;

export function registerConfirmHost(show: (req: ConfirmRequest) => void) {
  host = show;
  return () => {
    if (host === show) host = null;
  };
}

/** The site's own delete confirmation. Falls back to the browser's if no host is mounted. */
export function confirmDialog(message: string): Promise<boolean> {
  if (!host) return Promise.resolve(window.confirm(message));
  const show = host;
  return new Promise((resolve) => show({ message, resolve }));
}
