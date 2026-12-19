import { useEffect } from 'react';
import { APP_NAME } from '../utils/constants.js';

/** Sets the document title for the current page. */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : `${APP_NAME} — Freshly Baked Daily`;
  }, [title]);
}

export default useDocumentTitle;
