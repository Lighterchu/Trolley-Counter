"use client";

import { useEffect, useMemo, useState } from "react";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";



type Entry = {
  id: number;
  type: string;
  time: string;
  trolleys: number;
};

export default function Home() {
  const [trolleys, setTrolleys] = useState(1);
  const [trolleyType, setTrolleyType] =
    useState("Waste");

  const [entries, setEntries] = useState<Entry[]>(
    []
  );

  // Load entries
  useEffect(() => {
    const saved = localStorage.getItem(
      "trolley-tracker"
    );

    if (saved) {
      const parsedEntries = JSON.parse(saved);
      setTimeout(() => setEntries(parsedEntries), 0);
    }
  }, []);

  // Save entries
  useEffect(() => {
    localStorage.setItem(
      "trolley-tracker",
      JSON.stringify(entries)
    );
  }, [entries]);

  // Current Time
  function GetTime() {
    const today = new Date();

    let hh = today.getHours();
    const mm = today.getMinutes();

    const ampm = hh >= 12 ? "PM" : "AM";

    hh = hh % 12;

    hh = hh ? hh : 12;

    const formattedMm =
      mm < 10 ? "0" + mm : mm.toString();

    return hh + ":" + formattedMm + " " + ampm;
  }

  // Current Date
  function GetCurrentDate() {
    const today = new Date();

    const yyyy = today.getFullYear();
    const mm = today.getMonth() + 1;
    const dd = today.getDate();

    const formattedDd =
      dd < 10 ? "0" + dd : dd.toString();

    const formattedMm =
      mm < 10 ? "0" + mm : mm.toString();

    return (
      yyyy +
      "-" +
      formattedMm +
      "-" +
      formattedDd
    );
  }

  // Count by type
  const GetCount = (type: string) => {
    return entries
      .filter((entry) => entry.type === type)
      .reduce(
        (sum, entry) => sum + entry.trolleys,
        0
      );
  };

  // Add entry
  const addEntry = () => {
    if (!trolleys) return;

    const newEntry: Entry = {
      id: Date.now(),
      type: trolleyType,
      time: GetTime(),
      trolleys: Number(trolleys),
    };

    setEntries((prev) =>
      [...prev, newEntry].sort(
        (a, b) => b.id - a.id
      )
    );
  };

  // Remove entry
  const removeEntry = (id: number) => {
    setEntries((prev) =>
      prev.filter((entry) => entry.id !== id)
    );
  };

  // Total trolleys
  const totalTrolleys = useMemo(() => {
    return entries.reduce(
      (sum, entry) => sum + entry.trolleys,
      0
    );
  }, [entries]);

  // Average
  const average = useMemo(() => {
    if (entries.length === 0) return 0;

    return Math.round(
      totalTrolleys / entries.length
    );
  }, [entries, totalTrolleys]);

  // Export Excel
  const exportToExcel = () => {
    // Main entry data
    const formattedData = entries.map((entry) => ({
      Date: new Date(
        entry.id
      ).toLocaleDateString(),
  
      Time: entry.time,
  
      Type: entry.type,
  
      Trolleys: entry.trolleys,
    }));
  
    // Totals
    const totalWaste = entries
      .filter((entry) => entry.type === "Waste")
      .reduce(
        (sum, entry) => sum + entry.trolleys,
        0
      );
  
    const totalCentrifuge = entries
      .filter(
        (entry) => entry.type === "Centrifuge"
      )
      .reduce(
        (sum, entry) => sum + entry.trolleys,
        0
      );
  
    const totalOverall = entries.reduce(
      (sum, entry) => sum + entry.trolleys,
      0
    );
  
    // Create worksheet
    const worksheet =
      XLSX.utils.json_to_sheet(formattedData);
  
    // Add summary rows
    XLSX.utils.sheet_add_json(
      worksheet,
      [
        {},
  
        {
          Date: "TOTAL WASTE",
          Trolleys: totalWaste,
        },
  
        {
          Date: "TOTAL CENTRIFUGE",
          Trolleys: totalCentrifuge,
        },
  
        {
          Date: "TOTAL OVERALL",
          Trolleys: totalOverall,
        },
      ],
      {
        skipHeader: true,
        origin: -1,
      }
    );
  
    // Create workbook
    const workbook =
      XLSX.utils.book_new();
  
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Trolleys"
    );
  
    // Export
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
  
    const data = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });
  
    saveAs(data, "trolley-report.xlsx");
  };
  
  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-5xl font-bold text-[#111827]">
                Egg Trolleys Dashboard
              </h1>

              <p className="text-[#6b7280] text-lg mt-3">
                Track trolley productivity.
              </p>
            </div>

            <button
              onClick={exportToExcel}
              className="
                bg-green-600
                hover:bg-green-700
                text-white
                px-6
                py-3
                rounded-2xl
                font-semibold
                transition
              "
            >
              Export Excel
            </button>
          </div>

          <div className="flex justify-between items-center mt-6">
            <p className="text-[#6b7280] text-lg">
              Daily productivity tracker
            </p>

            <p className="text-[#6b7280] text-lg">
              {GetCurrentDate()}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#e5e7eb]">
            <p className="text-sm text-[#6b7280] mb-2">
              TOTAL TROLLEYS
            </p>

            <h2 className="text-5xl font-bold text-[#111827]">
              {totalTrolleys}
            </h2>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#e5e7eb]">
            <p className="text-sm text-[#6b7280] mb-2">
              WASTE
            </p>

            <h2 className="text-5xl font-bold text-[#111827]">
              {GetCount("Waste")}
            </h2>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#e5e7eb]">
            <p className="text-sm text-[#6b7280] mb-2">
              CENTRIFUGE
            </p>

            <h2 className="text-5xl font-bold text-[#111827]">
              {GetCount("Centrifuge")}
            </h2>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#e5e7eb] mb-8">
          <h2 className="text-2xl font-semibold text-[#111827] mb-6">
            Add Entry
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Trolleys */}
            <input
              type="number"
              placeholder="Number of trolleys"
              value={trolleys}
              onChange={(e) =>
                setTrolleys(Number(e.target.value))
              }
              className="
                w-full
                rounded-2xl
                border
                border-[#d1d5db]
                bg-white
                px-4
                py-4
                text-[#111827]
                outline-none
                focus:border-blue-500
              "
            />

            {/* Type */}
            <select
              value={trolleyType}
              onChange={(e) =>
                setTrolleyType(e.target.value)
              }
              className="
                w-full
                rounded-2xl
                border
                border-[#d1d5db]
                bg-white
                px-4
                py-4
                text-[#111827]
                outline-none
                focus:border-blue-500
              "
            >
              <option value="Waste">
                Waste
              </option>

              <option value="Centrifuge">
                Centrifuge
              </option>
            </select>

            {/* Button */}
            <button
              onClick={addEntry}
              className="
                rounded-2xl
                bg-blue-600
                text-white
                font-semibold
                px-6
                py-4
                hover:bg-blue-700
                transition
              "
            >
              Save Entry
            </button>
          </div>
        </div>
        {/* Entries */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#e5e7eb]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-[#111827]">
              Entry History
            </h2>

            <span className="text-sm text-[#6b7280]">
              {entries.length} entries
            </span>
          </div>

          {entries.length === 0 ? (
            <div className="border-2 border-dashed border-[#d1d5db] rounded-3xl p-12 text-center">
              <p className="text-[#6b7280] text-lg">
                No trolley entries added yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="
                    flex
                    items-center
                    justify-between
                    rounded-2xl
                    border
                    border-[#e5e7eb]
                    bg-[#fafafa]
                    p-5
                  "
                >
                  <div>
                    <p className="font-semibold text-lg text-[#111827]">
                      {new Date(
                        entry.id
                      ).toLocaleDateString()}
                    </p>

                    <p className="text-sm text-[#6b7280] mt-1">
                      Recorded at {entry.time}
                    </p>

                    <p className="text-sm text-blue-600 font-medium mt-1">
                      Type: {entry.type}
                    </p>

                    <p className="text-[#374151] mt-2">
                      {entry.trolleys} trolleys
                      completed
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      removeEntry(entry.id)
                    }
                    className="
                      bg-red-500
                      hover:bg-red-600
                      text-white
                      px-5
                      py-3
                      rounded-xl
                      transition
                    "
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}