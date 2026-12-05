import { useEffect } from "react";

export const SITE_NAME = "Rahul Ram";

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
