
import { useRef, useState, type ChangeEvent } from "react";
import {
  Upload,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import * as XLSX from "xlsx";
import { env } from "@/app/config/env";
import "./BulkProductUpload.css";

const API_URL = `${env.apiUrl.replace(/\/$/, "")}/products`;

interface ImportRow {
  rowNumber: number;
  name: string;
  sku: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number | null;
  errors: string[];
  imported?: boolean;
  importError?: string;
}

function normalizeHeader(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function getCell(
  row: Record<string, unknown>,
  aliases: string[]
): string {
  const key = Object.keys(row).find((header) =>
    aliases.includes(normalizeHeader(header))
  );

  return key ? String(row[key] ?? "").trim() : "";
}

function BulkProductUpload() {
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Download Excel or CSV template
  const downloadTemplate = (format: "xlsx" | "csv") => {
    const data = [
      {
        name: "Samsung Galaxy S25",
        sku: "SAMSUNG-S25-001",
        description: "Samsung smartphone",
        price: 59999,
        stock: 10,
        categoryId: "",
      },
      {
        name: "Wireless Headphones",
        sku: "AUDIO-001",
        description: "Wireless headphones",
        price: 2499,
        stock: 25,
        categoryId: "",
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(data);

    worksheet["!cols"] = [
      { wch: 25 },
      { wch: 20 },
      { wch: 35 },
      { wch: 12 },
      { wch: 12 },
      { wch: 14 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Products"
    );

    XLSX.writeFile(
      workbook,
      `product-import-template.${format}`,
      { bookType: format }
    );
  };

  // Read and validate uploaded spreadsheet
  const handleFileUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setRows([]);
    setFileName("");

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["xlsx", "xls", "csv"].includes(extension || "")) {
      setError(
        "Please upload an Excel (.xlsx, .xls) or CSV file."
      );
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    try {
      setLoading(true);

      const buffer = await file.arrayBuffer();

      const workbook = XLSX.read(buffer, {
        type: "array",
      });

      const firstSheet =
        workbook.Sheets[workbook.SheetNames[0]];

      if (!firstSheet) {
        throw new Error("The uploaded file contains no worksheet.");
      }

      const rawRows = XLSX.utils.sheet_to_json<
        Record<string, unknown>
      >(firstSheet, {
        defval: "",
        raw: false,
      });

      if (rawRows.length === 0) {
        throw new Error("The uploaded file contains no product data.");
      }

      // Validate required spreadsheet columns
      const headers = Object.keys(rawRows[0]).map(normalizeHeader);

      const requiredColumns = [
        {
          name: "Product Name",
          aliases: ["name", "productname"],
        },
        {
          name: "SKU",
          aliases: ["sku"],
        },
        {
          name: "Price",
          aliases: ["price"],
        },
        {
          name: "Stock",
          aliases: ["stock", "stockquantity", "quantity"],
        },
      ];

      const missingColumns = requiredColumns
        .filter(
          (column) =>
            !headers.some((header) =>
              column.aliases.includes(header)
            )
        )
        .map((column) => column.name);

      if (missingColumns.length > 0) {
        throw new Error(
          `Missing required columns: ${missingColumns.join(", ")}`
        );
      }

      // Parse rows and validate individual products
      const parsedRows: ImportRow[] = rawRows.flatMap(
        (row, index) => {
          // Ignore completely empty spreadsheet rows
          const hasData = Object.values(row).some(
            (value) => String(value ?? "").trim() !== ""
          );

          if (!hasData) return [];

          const name = getCell(row, [
            "name",
            "productname",
          ]);

          const sku = getCell(row, ["sku"]);

          const description = getCell(row, [
            "description",
            "productdescription",
          ]);

          const priceValue = getCell(row, ["price"]);
          const stockValue = getCell(row, [
            "stock",
            "stockquantity",
            "quantity",
          ]);

          const price = priceValue
            ? Number(priceValue.replace(/,/g, ""))
            : Number.NaN;

          const stock = stockValue
            ? Number(stockValue.replace(/,/g, ""))
            : Number.NaN;

          const categoryValue = getCell(row, ["categoryid"]);

          const categoryId = categoryValue
            ? Number(categoryValue)
            : null;

          const errors: string[] = [];

          if (!name) {
            errors.push("Product name is required.");
          }

          if (!sku) {
            errors.push("SKU is required.");
          }

          if (!Number.isFinite(price) || price <= 0) {
            errors.push("Price must be greater than zero.");
          }

          if (!Number.isInteger(stock) || stock < 0) {
            errors.push(
              "Stock must be a non-negative whole number."
            );
          }

          if (
            categoryId !== null &&
            (!Number.isInteger(categoryId) || categoryId <= 0)
          ) {
            errors.push(
              "Category ID must be a positive whole number."
            );
          }

          return [
            {
              rowNumber: index + 2,
              name,
              sku,
              description,
              price,
              stock,
              categoryId,
              errors,
            },
          ];
        }
      );

      if (parsedRows.length === 0) {
        throw new Error("No product data rows were found.");
      }

      // Detect duplicate SKUs within the uploaded spreadsheet
      const skuCounts = new Map<string, number>();

      parsedRows.forEach((row) => {
        const normalizedSku = row.sku.toLowerCase();

        if (normalizedSku) {
          skuCounts.set(
            normalizedSku,
            (skuCounts.get(normalizedSku) || 0) + 1
          );
        }
      });

      parsedRows.forEach((row) => {
        const count = skuCounts.get(row.sku.toLowerCase()) || 0;

        if (row.sku && count > 1) {
          row.errors.push(
            "Duplicate SKU in uploaded file."
          );
        }
      });

      setRows(parsedRows);
      setFileName(file.name);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to read the uploaded file."
      );
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  };

  // Calculate summary counts from actual row statuses
  const validRows = rows.filter(
    (row) =>
      row.errors.length === 0 &&
      !row.imported
  );

  const invalidRows = rows.filter(
    (row) => row.errors.length > 0
  );

  const importedCount = rows.filter(
    (row) => row.imported
  ).length;

  const failedCount = rows.filter(
    (row) => Boolean(row.importError)
  ).length;

  // Import valid products using existing Product API
  const handleImport = async () => {
    if (validRows.length === 0 || importing) return;

    setImporting(true);
    setError("");

    let updatedRows = [...rows];

    for (const row of validRows) {
      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: row.name,
            sku: row.sku,
            description: row.description,
            price: row.price,
            stock: row.stock,
            categoryId: row.categoryId,
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Product import failed."
          );
        }

        // Mark successfully imported row
        updatedRows = updatedRows.map((item) =>
          item.rowNumber === row.rowNumber
            ? {
                ...item,
                imported: true,
                importError: undefined,
              }
            : item
        );
      } catch (err) {
        // Store individual import error
        updatedRows = updatedRows.map((item) =>
          item.rowNumber === row.rowNumber
            ? {
                ...item,
                importError:
                  err instanceof Error
                    ? err.message
                    : "Import failed.",
              }
            : item
        );
      }

      setRows([...updatedRows]);
    }

    setImporting(false);
  };

  // Clear uploaded spreadsheet
  const clearFile = () => {
    if (importing) return;

    setRows([]);
    setFileName("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bulk-upload-page">

      {/* Page Header */}
      <header className="bulk-upload-header">
        <div>
          <h1>Bulk Product Upload</h1>
          <p>
            Import multiple products using Excel or CSV files.
          </p>
        </div>

        <div className="template-actions">
          <button
            type="button"
            onClick={() => downloadTemplate("xlsx")}
          >
            <Download size={17} />
            Excel Template
          </button>

          <button
            type="button"
            onClick={() => downloadTemplate("csv")}
          >
            <Download size={17} />
            CSV Template
          </button>
        </div>
      </header>

      {/* File Upload Section */}
      <section className="bulk-upload-card">
        <div className="bulk-upload-icon">
          <FileSpreadsheet size={38} />
        </div>

        <h2>Upload Product File</h2>

        <p>
          Choose an Excel or CSV file containing your product details.
        </p>

        <label className="bulk-file-btn">
          <Upload size={18} />
          Choose File

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileUpload}
            disabled={loading || importing}
            hidden
          />
        </label>

        <span className="bulk-file-hint">
          Supported formats: XLSX, XLS and CSV · Maximum 10 MB
        </span>

        {fileName && (
          <div className="bulk-selected-file">
            <FileSpreadsheet size={18} />
            <span>{fileName}</span>

            <button
              type="button"
              onClick={clearFile}
              title="Remove file"
              disabled={importing}
            >
              <XCircle size={18} />
            </button>
          </div>
        )}

        {loading && <p>Reading spreadsheet...</p>}

        {error && (
          <p className="bulk-error">
            <AlertCircle size={17} />
            {error}
          </p>
        )}
      </section>

      {/* Import Summary */}
      {rows.length > 0 && (
        <>
          <section className="bulk-summary-grid">

            <div className="bulk-summary-card">
              <span>Total Rows</span>
              <strong>{rows.length}</strong>
            </div>

            <div className="bulk-summary-card valid">
              <span>Ready to Import</span>
              <strong>{validRows.length}</strong>
            </div>

            <div className="bulk-summary-card invalid">
              <span>Invalid Rows</span>
              <strong>{invalidRows.length}</strong>
            </div>

            <div className="bulk-summary-card imported">
              <span>Imported</span>
              <strong>{importedCount}</strong>
            </div>

          </section>

          {/* Import Result */}
          {(importedCount > 0 || failedCount > 0) && (
            <div className="bulk-import-result">
              <CheckCircle2 size={20} />

              <span>
                {importedCount} products imported successfully.
              </span>

              {failedCount > 0 && (
                <span>
                  {failedCount} products failed to import.
                  You can retry them.
                </span>
              )}
            </div>
          )}

          {/* Product Preview */}
          <section className="bulk-preview-card">

            <div className="bulk-preview-header">
              <div>
                <h2>Product Preview</h2>
                <p>Review your data before importing.</p>
              </div>

              <button
                type="button"
                className="bulk-import-btn"
                onClick={handleImport}
                disabled={
                  validRows.length === 0 || importing
                }
              >
                {importing
                  ? "Importing..."
                  : `Import ${validRows.length} Valid Products`}
              </button>
            </div>

            <div className="bulk-table-wrapper">
              <table className="bulk-preview-table">
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Category ID</th>
                    <th>Validation</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row) => (
                    <tr key={row.rowNumber}>
                      <td>{row.rowNumber}</td>

                      <td>{row.name || "—"}</td>

                      <td>{row.sku || "—"}</td>

                      <td>
                        {Number.isFinite(row.price)
                          ? `₹${row.price.toLocaleString("en-IN")}`
                          : "—"}
                      </td>

                      <td>
                        {Number.isFinite(row.stock)
                          ? row.stock
                          : "—"}
                      </td>

                      <td>{row.categoryId ?? "—"}</td>

                      <td>
                        {row.errors.length > 0 ? (
                          <span className="bulk-row-invalid">
                            {row.errors.join(" ")}
                          </span>
                        ) : row.imported ? (
                          <span className="bulk-row-success">
                            Imported
                          </span>
                        ) : row.importError ? (
                          <span className="bulk-row-invalid">
                            {row.importError}
                          </span>
                        ) : (
                          <span className="bulk-row-valid">
                            Valid
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Instructions */}
      <section className="bulk-instructions">
        <h3>Required Spreadsheet Columns</h3>

        <p>
          Your spreadsheet must include <strong>name</strong>,
          <strong> sku</strong>, <strong>price</strong> and
          <strong> stock</strong>.
        </p>

        <p>
          Optional columns: <strong>description</strong> and
          <strong>categoryId</strong>. Category ID must refer to an
          existing category.
        </p>
      </section>

    </div>
  );
}

export default BulkProductUpload;
