import React, { useEffect, useState } from "react";
import useWindowsStore from "@store/window";

const SettingsAppearancePane = () => {
  const { systemSettings, updateSystemSetting } = useWindowsStore();
  const { darkMode } = systemSettings;
  const [selectedMode, setSelectedMode] = useState(darkMode ? "dark" : "light");

  useEffect(() => {
    if (selectedMode === "auto") {
      const prefersDark =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      updateSystemSetting("darkMode", prefersDark);
    }
  }, [selectedMode, updateSystemSetting]);

  const handleSelectMode = (mode) => {
    setSelectedMode(mode);
    if (mode === "light") {
      updateSystemSetting("darkMode", false);
    } else if (mode === "dark") {
      updateSystemSetting("darkMode", true);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <h3 className="text-[12px] font-semibold text-gray-500 uppercase tracking-wider ml-1 mb-4">
        Appearance
      </h3>
      <div className="flex gap-8 mb-6" role="radiogroup" aria-label="Appearance theme">
        {/* Light Mode */}
        <button
          type="button"
          role="radio"
          aria-checked={selectedMode === "light"}
          onClick={() => handleSelectMode("light")}
          className="flex flex-col items-center gap-2 cursor-pointer bg-transparent border-none p-0"
        >
          <div
            className={`w-24 h-16 rounded-md bg-gray-100 border-2 shadow-sm overflow-hidden flex flex-col transition-all ${
              selectedMode === "light"
                ? "border-blue-500"
                : "border-transparent opacity-60 hover:opacity-100"
            }`}
          >
            <div className="h-4 bg-white border-b border-gray-200"></div>
            <div className="flex-1 bg-gray-100 p-1">
              <div className="w-full h-full bg-white rounded-sm shadow-sm"></div>
            </div>
          </div>
          <span
            className={`text-[12px] font-medium transition-colors ${
              selectedMode === "light" ? "text-gray-900 font-semibold" : "text-gray-500"
            }`}
          >
            Light
          </span>
        </button>

        {/* Dark Mode */}
        <button
          type="button"
          role="radio"
          aria-checked={selectedMode === "dark"}
          onClick={() => handleSelectMode("dark")}
          className="flex flex-col items-center gap-2 cursor-pointer bg-transparent border-none p-0"
        >
          <div
            className={`w-24 h-16 rounded-md bg-gray-800 border-2 shadow-sm overflow-hidden flex flex-col transition-all ${
              selectedMode === "dark"
                ? "border-blue-500"
                : "border-transparent opacity-60 hover:opacity-100"
            }`}
          >
            <div className="h-4 bg-[#2c2c2e] border-b border-black"></div>
            <div className="flex-1 bg-[#1e1e1e] p-1">
              <div className="w-full h-full bg-[#2c2c2e] rounded-sm shadow-sm"></div>
            </div>
          </div>
          <span
            className={`text-[12px] font-medium transition-colors ${
              selectedMode === "dark" ? "text-gray-900 font-semibold" : "text-gray-500"
            }`}
          >
            Dark
          </span>
        </button>

        {/* Auto Mode */}
        <button
          type="button"
          role="radio"
          aria-checked={selectedMode === "auto"}
          onClick={() => handleSelectMode("auto")}
          className="flex flex-col items-center gap-2 cursor-pointer bg-transparent border-none p-0"
        >
          <div
            className={`w-24 h-16 rounded-md bg-gradient-to-r from-gray-100 to-gray-800 border-2 shadow-sm overflow-hidden flex flex-col transition-all ${
              selectedMode === "auto"
                ? "border-blue-500"
                : "border-transparent opacity-60 hover:opacity-100"
            }`}
          >
            <div className="h-4 flex">
              <div className="flex-1 bg-white border-b border-gray-200"></div>
              <div className="flex-1 bg-[#2c2c2e] border-b border-black"></div>
            </div>
            <div className="flex-1 flex">
              <div className="flex-1 bg-gray-100 p-1">
                <div className="w-full h-full bg-white rounded-sm shadow-sm"></div>
              </div>
              <div className="flex-1 bg-[#1e1e1e] p-1">
                <div className="w-full h-full bg-[#2c2c2e] rounded-sm shadow-sm"></div>
              </div>
            </div>
          </div>
          <span
            className={`text-[12px] font-medium transition-colors ${
              selectedMode === "auto" ? "text-gray-900 font-semibold" : "text-gray-500"
            }`}
          >
            Auto
          </span>
        </button>
      </div>

      <p className="text-[12px] text-gray-500">
        Active theme:{" "}
        <span className="font-semibold text-gray-800">
          {darkMode ? "Dark Appearance" : "Light Appearance"}
        </span>
      </p>
    </div>
  );
};

export default SettingsAppearancePane;
