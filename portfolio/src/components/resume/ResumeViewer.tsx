"use client";

import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

import type { PDFDocumentProxy } from "pdfjs-dist";

import styles from "@/components/resume/Resume.module.css";

/**
 * Bind the pdfjs worker to the same module URL react-pdf ships with.
 * Tested with `react-pdf@9.1.1`.
 */
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

interface Props {
  /** Public URL of the PDF to render. */
  src: string;
}

/**
 * Client-only PDF viewer wrapper. Lives in `src/components/resume` so that
 * other surfaces (e.g. a future preview thumbnail) can reuse it.
 */
export default function ResumeViewer({ src }: Props) {
  const [numPages, setNumPages] = useState<number>();

  function onLoaded({ numPages: n }: PDFDocumentProxy) {
    setNumPages(n);
  }

  return (
    <div className={styles.resumeDocument}>
      <Document
        file={src}
        onLoadSuccess={onLoaded}
        loading={
          <div className={`${styles.resumeLoading} w-full grid text-center`}>
            Opening the scroll…
          </div>
        }
        error={<a href={src}>Open the original PDF</a>}
      >
        {Array.from(new Array(numPages ?? 0), (_el, idx) => (
          <Page
            key={`page_${idx + 1}`}
            pageNumber={idx + 1}
            renderAnnotationLayer={false}
            renderTextLayer={false}
            width={820}
            loading={
              <div
                className={`${styles.resumeLoading} w-full grid text-center`}
              >
                Rendering the page…
              </div>
            }
          />
        ))}
      </Document>
    </div>
  );
}
