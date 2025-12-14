import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import clientPromise from "@/lib/db";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Read Excel file buffer
    const buffer = await file.arrayBuffer();

    // Load into ExcelJS Workbook
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);

    // Get the first worksheet
    const worksheet = workbook.getWorksheet(1); // ExcelJS uses 1-based indexing for sheets

    const updates = [];

    // Iterate over rows
    worksheet.eachRow((row, rowNumber) => {
      // Skip headers (Original code skipped indices 0, 1, 2 -> started at 3)
      // ExcelJS rowNumber is 1-based. So we skip 1, 2, 3.
      if (rowNumber <= 3) return;

      // Extract values using 1-based column indexing
      // Original: row[2] (White Name) -> ExcelJS: Column 3
      // Original: row[3] (White Score) -> ExcelJS: Column 4
      // Original: row[5] (Black Score) -> ExcelJS: Column 6
      // Original: row[6] (Black Name) -> ExcelJS: Column 7

      const whiteName = getCellValue(row.getCell(3));
      const whiteScore = getCellValue(row.getCell(4));

      const blackScore = getCellValue(row.getCell(6));
      const blackName = getCellValue(row.getCell(7));

      // Process White player
      if (whiteName && whiteScore !== null && whiteScore !== "") {
        updates.push({
          name: String(whiteName).trim(),
          score: convertFraction(whiteScore),
        });
      }

      // Process Black player
      if (blackName && blackScore !== null && blackScore !== "") {
        updates.push({
          name: String(blackName).trim(),
          score: convertFraction(blackScore),
        });
      }
    });

    if (updates.length === 0) {
      return NextResponse.json(
        { message: "No data found to update" },
        { status: 200 },
      );
    }

    // Update MongoDB
    const client = await clientPromise;
    const db = client.db("usae-sport");

    const bulkOps = updates.map((update) => ({
      updateOne: {
        filter: { Name: update.name },
        update: { $set: { Score: update.score } },
      },
    }));

    const result = await db.collection("Players").bulkWrite(bulkOps);

    return NextResponse.json({
      updatedCount: result.modifiedCount,
      matchedCount: result.matchedCount,
    });
  } catch (error) {
    console.error("Error processing file:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process file" },
      { status: 500 },
    );
  }
}

// Helper to safely extract value from ExcelJS cell
// ExcelJS can return objects for Hyperlinks, Rich Text, or Formulas
function getCellValue(cell) {
  const val = cell.value;
  if (val && typeof val === "object") {
    if (val.text) return val.text; // Rich text or Hyperlink
    if (val.result !== undefined) return val.result; // Formula result
  }
  return val;
}

// Convert fraction strings to numbers
function convertFraction(score) {
  if (typeof score === "number") return score;
  const scoreStr = String(score);
  if (scoreStr.includes("½")) return parseFloat(scoreStr.replace("½", ".5"));
  return parseFloat(scoreStr);
}

