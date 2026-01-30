"use client";

import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure worker
// We use the worker from pdfjs-dist. 
// Next.js (Webpack) will bundle this worker file.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export default function PdfViewer() {
  const [file, setFile] = useState<File | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number>(600);

  useEffect(() => {
    function resize() {
        setContainerWidth(Math.min(600, window.innerWidth - 40));
    }
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { files } = event.target;

    if (files && files[0]) {
      setFile(files[0]);
      setPageNumber(1);
    }
  }

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  return (
    <div className="flex flex-col items-center p-4 w-full">
      <div className="mb-6 w-full max-w-md">
        <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white" htmlFor="file_input">
          Upload PDF
        </label>
        <input
          className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-400 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
          id="file_input"
          type="file"
          accept=".pdf"
          onChange={onFileChange}
        />
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-300" id="file_input_help">Select a PDF file from your computer.</p>
      </div>

      {file && (
        <div className="flex flex-col items-center w-full">
          <div className="border border-gray-200 shadow-md rounded-md overflow-hidden bg-white dark:bg-gray-800 dark:border-gray-700 p-2">
            <Document
              file={file}
              onLoadSuccess={onDocumentLoadSuccess}
              loading={<div className="p-4 text-center">Loading PDF...</div>}
              error={<div className="p-4 text-center text-red-500">Failed to load PDF.</div>}
            >
              <Page 
                  pageNumber={pageNumber} 
                  width={containerWidth}
                  className="mx-auto"
              />
            </Document>
          </div>

          {numPages > 0 && (
             <div className="mt-4 flex gap-4 items-center justify-center">
              <button
                disabled={pageNumber <= 1}
                onClick={() => setPageNumber(prev => prev - 1)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                Page {pageNumber} of {numPages}
              </span>
              <button
                disabled={pageNumber >= numPages}
                onClick={() => setPageNumber(prev => prev + 1)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
