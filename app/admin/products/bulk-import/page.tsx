"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ExcelJS from "exceljs";
import {
  ArrowLeft,
  FileSpreadsheet,
  UploadCloud,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Download,
  Image as ImageIcon,
  FolderOpen,
} from "lucide-react";

type ImportProduct = {
  productCode: string;
  name: string;
  description: string;
  longDescription: string;
  fragranceProfile: string;
  category: string;
  categoryOther: string;
  brand: string;
  manufacturer: string;
  type: string;
  gender: string;
  genderOther: string;
  sizes: {
    size: string;
    regularPrice: number;
    salePrice: number | null;
    stock: number;
    image: string;
  }[];
};

type ImageUploadItem = {
  rowNumber: number;
  file: File;
  groupKey: string;
  size: string;
};

type ImportReport = {
  imported: string[];
  skipped: string[];
  errors: { productCode: string; message: string }[];
};

const ALLOWED_SIZES = [
  "3g", "6g", "12g", "25g", "50g",
  "100g", "250g", "500g", "1000g", "1000g / 1Kg", "50ml Spray", "5ml Tester",
];

const ALLOWED_CATEGORIES = [
  "French Designer Impressions",
  "Oriental Perfume Oils",
  "other",
];

const ALLOWED_MANUFACTURERS = [
  "Charabot",
  "Iberchem",
  "Kaawa",
  "Expressions",
  "Only Fragrances",
  "Al Khaleej Perfumes",
  "Parfex",
  "LUZI (Premium Deluxe Grade Quality)",
  "MG Fragrances",
  "Seluz",
  "Exclusive (Own Formulation)",
  "MANE",
];

const HEADERS = [
  "Product ID",
  "Product Name",
  "Fragrance Profile / Notes",
  "Description 1",
  "Description 2",
  "Type",
  "For",
  "Category",
  "Brand",
  "Manufacturer",
  "Size",
  "Image Filename",
  "Regular Price",
  "Sale Price",
  "Stock Quantity",
];

function cellValue(value: unknown): string {
  if (value === null || value === undefined) return "";

  if (typeof value === "object") {
    const item = value as any;

    if (item.text) return String(item.text).trim();
    if (item.result !== undefined) return String(item.result).trim();

    if (Array.isArray(item.richText)) {
      return item.richText
        .map((part: any) => part.text || "")
        .join("")
        .trim();
    }
  }

  return String(value).trim();
}

function normalize(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function optionalNumber(value: unknown, label: string): number | null {
  const text = cellValue(value);

  if (!text) return label === "Regular Price" ? 0 : null;

  const number = Number(text);

  if (!Number.isFinite(number) || number < 0) {
    if (label === "Regular Price") return 0;
    throw new Error(`${label} must be a valid non-negative number.`);
  }

  return number;
}

function stockNumber(value: unknown): number {
  const text = cellValue(value);

  if (!text) return 0;

  const number = Number(text);

  if (!Number.isInteger(number) || number < 0) {
    throw new Error("Stock quantity must be a non-negative whole number.");
  }

  return number;
}

export default function BulkImportPage() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const folderInput = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [progress, setProgress] = useState("");
  const [stage, setStage] = useState("");
  const [percent, setPercent] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [imageCount, setImageCount] = useState(0);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function checkAdmin() {
      try {
        const response = await fetch("/api/admin/me", {
          cache: "no-store",
        });

        if (!response.ok) {
          router.replace("/admin/login");
          return;
        }

        if (mounted) setChecking(false);
      } catch {
        router.replace("/admin/login");
      }
    }

    checkAdmin();


    return () => {
      mounted = false;
    };
  }, [router]);

  function resetResults() {
    setError("");
    setReport(null);
    setProgress("");
    setStage("");
    setPercent(0);
    setProductCount(0);
    setImageCount(0);
  }

  function selectFile(selected: File | null) {
    setFile(selected);
    resetResults();
  }

  function selectFolder(selected: File[]) {
    setImageFiles(selected);
    resetResults();
  }

  async function downloadTemplate() {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Products");

    sheet.columns = [
      { header: HEADERS[0], key: "productCode", width: 20 },
      { header: HEADERS[1], key: "name", width: 30 },
      { header: HEADERS[2], key: "fragranceProfile", width: 45 },
      { header: HEADERS[3], key: "description", width: 38 },
      { header: HEADERS[4], key: "longDescription", width: 45 },
      { header: HEADERS[5], key: "type", width: 24 },
      { header: HEADERS[6], key: "gender", width: 14 },
      { header: HEADERS[7], key: "category", width: 30 },
      { header: HEADERS[8], key: "brand", width: 22 },
      { header: HEADERS[9], key: "manufacturer", width: 30 },
      { header: HEADERS[10], key: "size", width: 16 },
      { header: HEADERS[11], key: "imageFilename", width: 45 },
      { header: HEADERS[12], key: "regularPrice", width: 18 },
      { header: HEADERS[13], key: "salePrice", width: 18 },
      { header: HEADERS[14], key: "stock", width: 18 },
    ];

    sheet.getColumn(1).numFmt = "@";

    const example = {
      productCode: "TM-001",
      name: "Example Perfume",
      fragranceProfile: "Top Notes: Bergamot\nMiddle Notes: Rose\nBase Notes: Oud\nMain Accords: Woody, Floral",
      description: "Short product description",
      longDescription: "Complete product description goes here.",
      type: "Woody",
      gender: "men",
      category: "French Designer Impressions",
      brand: "Example Brand",
      manufacturer: "Charabot",
    };

    sheet.addRow({
      ...example,
      size: "3g",
      imageFilename: "Example Perfume__Example Brand__3g.jpg",
      regularPrice: 500,
      salePrice: 450,
      stock: 20,
    });

    sheet.addRow({
      ...example,
      size: "6g",
      imageFilename: "Example Perfume__Example Brand__6g.jpg",
      regularPrice: 900,
      salePrice: 850,
      stock: 15,
    });

    sheet.getRow(1).height = 30;
    sheet.getRow(1).font = {
      bold: true,
      color: { argb: "FFFFFFFF" },
    };
    sheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFC6A15B" },
    };

    const instructions = workbook.addWorksheet("Instructions");

    instructions.addRows([
      ["THE MODERN PERFUMES - BULK IMPORT"],
      ["1. Keep all 15 columns and their exact order in the Products sheet."],
      ["2. Each row represents one product-size combination."],
      ["3. Product ID is optional. Leave it blank to generate an automatic PP number."],
      ["4. Use the same Product ID on every size row belonging to the same product."],
      ["5. All rows with the same Product Name are grouped into one product, regardless of Brand."],
      ["6. A different Product Name creates a separate product."],
      ["7. Product Name matching is case-insensitive."],
      ["8. Product ID must not already exist in the database."],
      ["9. Select the folder containing all matching images on the import page."],
      ["10. Image Filename must exactly match the image file name, including extension."],
      ["11. You can use a shared manufacturer image, e.g. Charabot.png, for multiple products."],
      ["12. You can also use individual product/size images, e.g. Oud Wood__Tom Ford__3g.jpg."],
      ["13. The same image filename can be used in multiple Excel rows; it uploads only once and its URL is reused."],
      ["14. Each size needs its own regular price, sale price and stock. Different sizes can share the same image."],
      ["15. Allowed sizes: " + ALLOWED_SIZES.join(", ")],
      ["16. Allowed categories: " + ALLOWED_CATEGORIES.join(" | ")],
      ["17. Manufacturer must match the approved manufacturer list."],
      ["18. For values: men, women, unisex, or any custom value (automatically saved under Other)."],
      ["19. Fragrance Profile / Notes is one field. Include Top Notes, Middle Notes, Base Notes and Main Accords inside it."],
      ["20. Images must be under 5MB each."],
      ["21. Regular Price must be a valid non-negative number. Sale Price is optional and must be lower than Regular Price."],
      ["22. Stock Quantity must be a whole number. Blank stock is treated as zero."],
      ["23. Imported products are saved as Draft and Inactive."],
      ["24. Replace the example rows with your actual products and save as .xlsx."],
    ]);

    instructions.getColumn(1).width = 120;
    instructions.getRow(1).font = { bold: true, size: 16 };

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer as BlobPart], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "modern-perfumes-import-template.xlsx";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport() {
    if (!file || !imageFiles.length || busy) return;

    setBusy(true);
    setError("");
    setReport(null);
    setPercent(0);

    const result: ImportReport = {
      imported: [],
      skipped: [],
      errors: [],
    };

    try {
      setStage("Reading Excel file");
      setProgress("Opening workbook...");

      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());

      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        throw new Error("The Excel file does not contain a worksheet.");
      }

      for (let column = 1; column <= HEADERS.length; column++) {
        const actual = cellValue(
          worksheet.getRow(1).getCell(column).value
        );

        if (normalize(actual) !== normalize(HEADERS[column - 1])) {
          throw new Error(
            `Column ${column} must be "${HEADERS[column - 1]}". Download the provided template and keep its columns unchanged.`
          );
        }
      }

      const filesByName = new Map<string, File[]>();

      for (const imageFile of imageFiles) {
        const key = normalize(imageFile.name);
        const existing = filesByName.get(key) || [];
        existing.push(imageFile);
        filesByName.set(key, existing);
      }

      const products = new Map<string, ImportProduct>();
      const imageItems: ImageUploadItem[] = [];
      const uniqueImageNames = new Set<string>();
      const imageKeyByVariant = new Map<string, string>();
      const seenSizes = new Map<string, Set<string>>();
      const rowErrors: string[] = [];

      for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
        const row = worksheet.getRow(rowNumber);

        const values = HEADERS.map((_, index) =>
          cellValue(row.getCell(index + 1).value)
        );

        if (values.every((value) => !value)) continue;

        try {
          const [
            productCode,
            name,
            fragranceProfile,
            description,
            longDescription,
            type,
            genderRaw,
            categoryRaw,
            brand,
            manufacturerRaw,
            rawSize,
            imageFilename,
          ] = values;

          const manufacturer = ["epressions parfumees", "expressions parfumees"].includes(manufacturerRaw.trim().toLowerCase()) ? "Expressions" : manufacturerRaw.trim();

          const size = rawSize.trim().toLowerCase() === "1000g / 1kg" ? "1000g" : rawSize.trim();

          const normalizedCategory = categoryRaw.trim().toLowerCase();

          const category =
            ["french designer impressions", "french designer impression"].includes(normalizedCategory)
              ? "French Designer Impressions"
              : normalizedCategory === "oriental perfume oils"
                ? "Oriental Perfume Oils"
                : categoryRaw.trim()
                  ? "other"
                  : "";

          const categoryOther =
            category === "other" ? categoryRaw.trim() : "";

          const regularPriceValue = row.getCell(13).value;
          const salePriceValue = row.getCell(14).value;
          const stockValue = row.getCell(15).value;

          if (productCode.length > 100) {
            throw new Error("Product ID must be under 100 characters.");
          }

          if (!name) throw new Error("Product Name is required.");
          if (name.length > 150) throw new Error("Product Name exceeds 150 characters.");
          if (description.length > 5000) throw new Error("Short Description exceeds 5000 characters.");
          if (longDescription.length > 10000) throw new Error("Long Description exceeds 10000 characters.");
          if (fragranceProfile.length > 10000) throw new Error("Fragrance Profile / Notes exceeds 10000 characters.");

          if (!ALLOWED_CATEGORIES.includes(category)) {
            throw new Error(`Invalid or missing Category "${category}".`);
          }

          if (!manufacturer || !ALLOWED_MANUFACTURERS.includes(manufacturer)) {
            throw new Error(`Invalid or missing Manufacturer "${manufacturer}".`);
          }

          if (!type || type.length > 100) {
            throw new Error("Type is required and must be under 100 characters.");
          }

          const normalizedGender = genderRaw.trim().toLowerCase();
          const gender = ["men", "women", "unisex"].includes(normalizedGender) ? normalizedGender : "other";
          const genderOther = gender === "other" && normalizedGender !== "other" ? genderRaw.trim() : "";

          if (!genderRaw.trim() || genderOther.length > 100) {
            throw new Error('For is required and must be under 100 characters.');
          }

          if (brand.length > 100) {
            throw new Error("Brand exceeds 100 characters.");
          }

          if (!size || !ALLOWED_SIZES.includes(size)) {
            throw new Error(`Invalid size "${size}".`);
          }

          if (!imageFilename) {
            throw new Error("Image Filename is required.");
          }

          const regularPrice = optionalNumber(
            regularPriceValue,
            "Regular Price"
          );

          if (regularPrice === null || regularPrice < 0) {
            throw new Error("Regular Price must be a valid non-negative number.");
          }

          const effectiveSalePrice = null;

          const stock = stockNumber(stockValue);

          const matchingFiles = filesByName.get(normalize(imageFilename));

          if (matchingFiles && matchingFiles.length > 1) {
            throw new Error(`Duplicate image filename "${imageFilename}" exists in the selected folder.`);
          }

          const imageFile = matchingFiles?.[0];

          if (imageFile && !imageFile.type.startsWith("image/")) {
            throw new Error(`"${imageFilename}" is not a valid image file.`);
          }

          if (imageFile && imageFile.size === 0) {
            throw new Error(`Image "${imageFilename}" is empty.`);
          }

          if (imageFile && imageFile.size > 5 * 1024 * 1024) {
            throw new Error(`Image "${imageFilename}" exceeds 5MB.`);
          }

          const groupKey = productCode ? normalize(productCode) : `${normalize(name)}::${normalize(brand)}`;
          let product = products.get(groupKey);

          if (!product) {
            product = {
              productCode,
              name,
              description,
              longDescription,
              fragranceProfile,
              category,
              categoryOther,
              brand,
              manufacturer,
              type,
              gender,
              genderOther,
              sizes: [],
            };

            products.set(groupKey, product as ImportProduct);
            seenSizes.set(groupKey, new Set());
          } else {
            const sharedFields = [
              ["Product ID", product.productCode, productCode],
            ] as const;
            for (const [label, existing, current] of sharedFields) {
              if (normalize(existing) !== normalize(current)) {
                throw new Error(
                  `${label} differs between rows with the same Product Name.`
                );
              }
            }
          }

          const sizeSet = seenSizes.get(groupKey)!;

          if (sizeSet.has(size)) {
            throw new Error(`Duplicate size "${size}" for this Product Name.`);
          }

          sizeSet.add(size);

          const imageKey = normalize(imageFilename);
          if (imageFile) imageKeyByVariant.set(`${groupKey}::${size}`, imageKey);

          product!.sizes.push({
            size,
            regularPrice,
            salePrice: effectiveSalePrice,
            stock,
            image: "",
          });

          if (imageFile && !uniqueImageNames.has(imageKey)) {
            uniqueImageNames.add(imageKey);
            imageItems.push({
              rowNumber,
              file: imageFile,
              groupKey,
              size,
            });
          }
        } catch (err) {
          rowErrors.push(
            `Excel row ${rowNumber}: ${
              err instanceof Error ? err.message : "Invalid row."
            }`
          );
        }
      }

      if (rowErrors.length) {
        throw new Error(
          `Excel validation failed:\n${rowErrors.slice(0, 25).join("\n")}${
            rowErrors.length > 25
              ? `\nAnd ${rowErrors.length - 25} more row errors.`
              : ""
          }`
        );
      }

      if (products.size === 0) {
        throw new Error("No valid product rows were found in the workbook.");
      }

      

      setProductCount(products.size);
      setImageCount(imageItems.length);

      const productList = Array.from(products.entries()).map(
        ([groupKey, product]) => ({ groupKey, ...product })
      );

      setStage("Uploading images");
      setProgress(`0 / ${imageItems.length} images uploaded`);

      const uploadedUrls = new Map<string, string>();

      for (let start = 0; start < imageItems.length; start += 10) {
        const chunk = imageItems.slice(start, start + 10);
        const formData = new FormData();

        chunk.forEach((item) => {
          formData.append("images", item.file);
        });

        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok || !data.success || !Array.isArray(data.images)) {
          throw new Error(
            data.message || `Image upload failed at batch ${Math.floor(start / 10) + 1}.`
          );
        }

        if (data.images.length !== chunk.length) {
          throw new Error("Image upload returned an unexpected number of URLs.");
        }

        chunk.forEach((item, index) => {
          uploadedUrls.set(
            normalize(item.file.name),
            data.images[index]
          );
        });

        const completed = Math.min(start + chunk.length, imageItems.length);
        setProgress(`${completed} / ${imageItems.length} images uploaded`);
        setPercent(Math.round((completed / imageItems.length) * 70));
      }

      for (const product of productList) {
        for (const size of product.sizes) {
          const imageKey = imageKeyByVariant.get(
            `${product.groupKey}::${size.size}`
          );
          const url = imageKey ? uploadedUrls.get(imageKey) : undefined;

          size.image = url || "";
        }
      }

      setStage("Importing products");
      setProgress(`0 / ${productList.length} products imported`);

      for (let start = 0; start < productList.length; start += 25) {
        const batch = productList.slice(start, start + 25).map(
          ({ groupKey, ...product }) => product
        );

        const response = await fetch("/api/admin/bulk-import", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ products: batch }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || `Product import failed at batch ${Math.floor(start / 25) + 1}.`
          );
        }

        result.imported.push(...(data.imported || []));
        result.skipped.push(...(data.skipped || []));
        result.errors.push(...(data.errors || []));

        const completed = Math.min(start + batch.length, productList.length);

        setProgress(`${completed} / ${productList.length} products processed`);
        setPercent(70 + Math.round((completed / productList.length) * 30));
      }

      setReport(result);
      setStage("Import completed");
      setProgress("Import process finished.");
      setPercent(100);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Bulk import failed."
      );
    } finally {
      setBusy(false);
    }
  }

  if (checking) {
    return (
      <main className="min-h-screen bg-[#080808] flex items-center justify-center">
        <LoaderCircle className="w-8 h-8 text-[#D8A73B] animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="min-h-[80px] border-b border-white/10 bg-[#101010] flex items-center justify-between px-5 sm:px-8 gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/admin/products")}
            className="w-10 h-10 flex items-center justify-center rounded-lg border border-white/10 text-gray-400 hover:text-[#D8A73B]"
            aria-label="Back to products"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1 className="text-lg sm:text-xl font-semibold">
              Bulk Product Import
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Import Excel data and an image folder
            </p>
          </div>
        </div>

        <button
          onClick={downloadTemplate}
          disabled={busy}
          className="flex items-center gap-2 border border-[#D8A73B]/40 text-[#D8A73B] hover:bg-[#D8A73B]/10 px-3 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm transition-colors disabled:opacity-50"
        >
          <Download size={17} />
          <span>Download Template</span>
        </button>
      </header>

      <div className="max-w-[1100px] mx-auto p-5 sm:p-8">
        <div className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-7">
          <div className="flex items-start gap-3 mb-6">
            <div className="w-11 h-11 shrink-0 rounded-lg bg-[#D8A73B]/10 flex items-center justify-center">
              <FileSpreadsheet className="text-[#D8A73B]" size={23} />
            </div>

            <div>
              <h2 className="font-semibold">Excel + Images Folder</h2>
              <p className="text-sm text-gray-500 mt-1">
                Select the completed Excel workbook and the folder containing its product images.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={busy}
                className="w-full min-h-[165px] border-2 border-dashed border-white/15 hover:border-[#D8A73B]/60 rounded-xl flex flex-col items-center justify-center gap-3 px-5 transition-colors disabled:opacity-50"
              >
                <UploadCloud size={32} className="text-[#D8A73B]" />
                <span className="font-medium text-sm">
                  {file ? file.name : "Choose Excel File"}
                </span>
                <span className="text-xs text-gray-500">
                  {file
                    ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                    : "Supported format: .xlsx"}
                </span>
              </button>

              <input
                ref={fileInput}
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="hidden"
                disabled={busy}
                onChange={(event) =>
                  selectFile(event.target.files?.[0] || null)
                }
              />

              {file && !busy && (
                <button
                  onClick={() => {
                    selectFile(null);
                    if (fileInput.current) fileInput.current.value = "";
                  }}
                  className="text-xs text-red-400 hover:text-red-300 mt-2"
                >
                  Remove Excel file
                </button>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => folderInput.current?.click()}
                disabled={busy}
                className="w-full min-h-[165px] border-2 border-dashed border-white/15 hover:border-[#D8A73B]/60 rounded-xl flex flex-col items-center justify-center gap-3 px-5 transition-colors disabled:opacity-50"
              >
                <FolderOpen size={32} className="text-[#D8A73B]" />
                <span className="font-medium text-sm">
                  {imageFiles.length
                    ? `${imageFiles.length} images selected`
                    : "Choose Images Folder"}
                </span>
                <span className="text-xs text-gray-500">
                  Select the folder containing product images
                </span>
              </button>

              <input
                ref={(element) => {
                  folderInput.current = element;
                  if (element) {
                    element.setAttribute("webkitdirectory", "");
                    element.setAttribute("directory", "");
                  }
                }}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                disabled={busy}
                onChange={(event) =>
                  selectFolder(Array.from(event.target.files || []))
                }
              />

              {imageFiles.length > 0 && !busy && (
                <button
                  onClick={() => {
                    selectFolder([]);
                    if (folderInput.current) folderInput.current.value = "";
                  }}
                  className="text-xs text-red-400 hover:text-red-300 mt-2"
                >
                  Remove selected folder
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#080808] border border-white/10 rounded-lg p-4">
              <ImageIcon size={19} className="text-[#D8A73B] mb-2" />
              <p className="text-sm font-medium">Images Folder</p>
              <p className="text-xs text-gray-500 mt-1">
                One matching image for every size row
              </p>
            </div>

            <div className="bg-[#080808] border border-white/10 rounded-lg p-4">
              <UploadCloud size={19} className="text-[#D8A73B] mb-2" />
              <p className="text-sm font-medium">Image Upload</p>
              <p className="text-xs text-gray-500 mt-1">
                10 images per upload batch
              </p>
            </div>

            <div className="bg-[#080808] border border-white/10 rounded-lg p-4">
              <FileSpreadsheet size={19} className="text-[#D8A73B] mb-2" />
              <p className="text-sm font-medium">Database Import</p>
              <p className="text-xs text-gray-500 mt-1">
                25 products per batch
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-lg bg-[#D8A73B]/5 border border-[#D8A73B]/20">
            <p className="text-sm font-medium text-[#D8A73B]">
              Before importing
            </p>

            <ul className="mt-3 space-y-2 text-xs text-gray-400">
              <li>Keep all 15 Excel template columns in their exact order.</li>
              <li>Each row represents one product size.</li>
              <li>Product ID is optional; leave it blank for an automatic PP number.</li>
              <li>Use the same Product ID on every size row of the same product.</li>
              <li>Same Product Name + Brand = one product with multiple sizes.</li>
              <li>Different Product Name OR Brand = separate product.</li>
              <li>Product ID must be unique and must not already exist.</li>
              <li>For values: Men, Women, Unisex, or any custom value (saved under Other).</li>
              <li>You can use shared manufacturer images, e.g. Charabot.png, across multiple products.</li>
              <li>Individual product/size image filenames are also supported.</li>
              <li>Repeated filenames upload only once; the image URL is reused automatically.</li>
              <li>Select the folder containing all matching images. Each image must be under 5MB.</li>
              <li>Fragrance Profile / Notes is one combined field.</li>
              <li>Imported products are Draft and Inactive until you activate and publish them.</li>
            </ul>
          </div>

          {error && (
            <div className="mt-5 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400 whitespace-pre-wrap">
              <div className="flex items-center gap-2 mb-2 font-medium">
                <AlertCircle size={17} />
                Import Error
              </div>
              {error}
            </div>
          )}

          {busy && (
            <div className="mt-6 p-5 bg-[#080808] border border-white/10 rounded-lg">
              <div className="flex items-center justify-between gap-3 mb-3">
                <p className="text-sm font-medium">{stage}</p>
                <p className="text-xs text-[#D8A73B] tabular-nums">
                  {percent}%
                </p>
              </div>

              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D8A73B] transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <p className="text-xs text-gray-500 mt-3">{progress}</p>

              <div className="flex gap-4 mt-3 text-xs text-gray-500">
                <span>{productCount.toLocaleString()} products</span>
                <span>{imageCount.toLocaleString()} images</span>
              </div>
            </div>
          )}

          {report && (
            <div className="mt-6 p-5 bg-[#080808] border border-white/10 rounded-lg">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="text-green-400" size={21} />
                <h3 className="font-semibold">Import Results</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-lg bg-green-500/10">
                  <p className="text-xs text-gray-400">Imported</p>
                  <p className="text-2xl font-semibold text-green-400 mt-1">
                    {report.imported.length}
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-yellow-500/10">
                  <p className="text-xs text-gray-400">Skipped</p>
                  <p className="text-2xl font-semibold text-yellow-400 mt-1">
                    {report.skipped.length}
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-red-500/10">
                  <p className="text-xs text-gray-400">Failed</p>
                  <p className="text-2xl font-semibold text-red-400 mt-1">
                    {report.errors.length}
                  </p>
                </div>
              </div>

              {report.errors.length > 0 && (
                <div className="mt-5">
                  <h4 className="text-sm font-medium text-red-400 mb-2">
                    Failed Products
                  </h4>

                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {report.errors.map((item, index) => (
                      <div
                        key={`${item.productCode}-${index}`}
                        className="text-xs p-3 rounded bg-red-500/5 text-gray-400"
                      >
                        <span className="text-white font-medium">
                          {item.productCode}
                        </span>
                        <span className="mx-2">—</span>
                        {item.message}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {report.skipped.length > 0 && (
                <p className="text-xs text-yellow-400 mt-4">
                  Skipped: {report.skipped.join(", ")}
                </p>
              )}

              <button
                onClick={() => router.push("/admin/products")}
                className="mt-5 w-full bg-[#D8A73B] hover:bg-[#D8A73B] text-black font-semibold rounded-lg py-3 text-sm"
              >
                Go to Products
              </button>
            </div>
          )}

          {!report && (
            <button
              onClick={handleImport}
              disabled={!file || !imageFiles.length || busy}
              className="mt-6 w-full flex items-center justify-center gap-2 bg-[#D8A73B] hover:bg-[#D8A73B] disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold rounded-lg py-3.5 text-sm transition-colors"
            >
              {busy ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <UploadCloud size={18} />
                  Start Bulk Import
                </>
              )}
            </button>
          )}
        </div>

        <p className="text-center text-xs text-gray-600 mt-8">
          The Modern Perfumes · Bulk Product Import
        </p>
      </div>
    </main>
  );
}