
"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  Settings,
  Sun,
  Moon,
  Monitor,
  Globe,
} from "lucide-react";
import Cookies from "js-cookie";

type Language = "en" | "tl" | "ceb";

const languages = {
  en: "English",
  tl: "Tagalog",
  ceb: "Bisaya",
};

const ThemeSettings = () => {
  const { theme, setTheme } = useTheme();

  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<Language>("en");

  // Reference to the entire settings component
  const settingsRef = useRef<HTMLDivElement>(null);

  // Load saved language
  useEffect(() => {
    const savedLanguage =
      Cookies.get("pulmocare-language") as Language;

    if (
      savedLanguage === "en" ||
      savedLanguage === "tl" ||
      savedLanguage === "ceb"
    ) {
      setLanguage(savedLanguage);
    }
  }, []);

  // Close settings when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  // Change language
  const changeLanguage = (newLanguage: Language) => {
    setLanguage(newLanguage);

    Cookies.set("pulmocare-language", newLanguage, {
      expires: 365,
    });

    window.dispatchEvent(
      new CustomEvent("pulmocare-language-change")
    );

    setOpen(false);
  };

  return (
    <div className="relative" ref={settingsRef}>
      {/* ================= SETTINGS BUTTON ================= */}
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label="Settings"
        aria-expanded={open}
        className="
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
          border
          border-transparent
          bg-transparent
          text-gray-700
          transition-all
          duration-200
          hover:border-yellow-200
          hover:bg-white
          hover:text-red-700
          hover:shadow-sm
          dark:border-transparent
          dark:bg-transparent
          dark:text-gray-200
          dark:hover:border-dark-500
          dark:hover:bg-dark-300
          dark:hover:text-red-400
        "
      >
        <Settings className="h-5 w-5" />
      </button>

      {/* ================= SETTINGS MENU ================= */}
      {open && (
        <div
          className="
            absolute
            right-0
            z-50
            mt-2
            w-64
            rounded-xl
            border
            border-gray-200
            bg-white
            p-2
            shadow-lg
            dark:border-dark-500
            dark:bg-dark-400
          "
        >
          {/* ================= THEME ================= */}
          <p className="mb-2 px-2 text-xs font-semibold text-gray-900 dark:text-white">
            Theme
          </p>

          {/* Light Mode */}
          <button
            type="button"
            onClick={() => {
              setTheme("light");
              setOpen(false);
            }}
            className={`
              flex w-full items-center gap-2 rounded-lg
              px-2.5 py-2 text-left transition
              ${
                theme === "light"
                  ? "bg-gray-100 dark:bg-dark-500"
                  : "hover:bg-gray-100 dark:hover:bg-dark-500"
              }
            `}
          >
            <Sun className="h-4 w-4 shrink-0 text-yellow-500" />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                Light mode
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Use the light theme
              </p>
            </div>
            {theme === "light" && (
              <span className="ml-auto text-xs text-green-500">✓</span>
            )}
          </button>

          {/* Dark Mode */}
          <button
            type="button"
            onClick={() => {
              setTheme("dark");
              setOpen(false);
            }}
            className={`
              flex w-full items-center gap-2 rounded-lg
              px-2.5 py-2 text-left transition
              ${
                theme === "dark"
                  ? "bg-gray-100 dark:bg-dark-500"
                  : "hover:bg-gray-100 dark:hover:bg-dark-500"
              }
            `}
          >
            <Moon className="h-4 w-4 shrink-0 text-blue-500" />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                Dark mode
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Use the dark theme
              </p>
            </div>
            {theme === "dark" && (
              <span className="ml-auto text-xs text-green-500">✓</span>
            )}
          </button>

          {/* System Default */}
          <button
            type="button"
            onClick={() => {
              setTheme("system");
              setOpen(false);
            }}
            className={`
              flex w-full items-center gap-2 rounded-lg
              px-2.5 py-2 text-left transition
              ${
                theme === "system"
                  ? "bg-gray-100 dark:bg-dark-500"
                  : "hover:bg-gray-100 dark:hover:bg-dark-500"
              }
            `}
          >
            <Monitor className="h-4 w-4 shrink-0 text-gray-500 dark:text-gray-300" />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                System default
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Follow your device settings
              </p>
            </div>
            {theme === "system" && (
              <span className="ml-auto text-xs text-green-500">✓</span>
            )}
          </button>

          {/* Divider */}
          <div className="my-2 border-t border-gray-200 dark:border-dark-500" />

          {/* ================= LANGUAGE ================= */}
          <p className="mb-2 px-2 text-xs font-semibold text-gray-900 dark:text-white">
            Language
          </p>

          {/* English */}
          <button
            type="button"
            onClick={() => changeLanguage("en")}
            className={`
              flex w-full items-center gap-2 rounded-lg
              px-2.5 py-2 text-left transition
              ${
                language === "en"
                  ? "bg-gray-100 dark:bg-dark-500"
                  : "hover:bg-gray-100 dark:hover:bg-dark-500"
              }
            `}
          >
            <Globe className="h-4 w-4 shrink-0 text-blue-500" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {languages.en}
            </span>
            {language === "en" && (
              <span className="ml-auto text-xs text-green-500">✓</span>
            )}
          </button>

          {/* Tagalog */}
          <button
            type="button"
            onClick={() => changeLanguage("tl")}
            className={`
              flex w-full items-center gap-2 rounded-lg
              px-2.5 py-2 text-left transition
              ${
                language === "tl"
                  ? "bg-gray-100 dark:bg-dark-500"
                  : "hover:bg-gray-100 dark:hover:bg-dark-500"
              }
            `}
          >
            <Globe className="h-4 w-4 shrink-0 text-green-500" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {languages.tl}
            </span>
            {language === "tl" && (
              <span className="ml-auto text-xs text-green-500">✓</span>
            )}
          </button>

          {/* Bisaya */}
          <button
            type="button"
            onClick={() => changeLanguage("ceb")}
            className={`
              flex w-full items-center gap-2 rounded-lg
              px-2.5 py-2 text-left transition
              ${
                language === "ceb"
                  ? "bg-gray-100 dark:bg-dark-500"
                  : "hover:bg-gray-100 dark:hover:bg-dark-500"
              }
            `}
          >
            <Globe className="h-4 w-4 shrink-0 text-orange-500" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {languages.ceb}
            </span>
            {language === "ceb" && (
              <span className="ml-auto text-xs text-green-500">✓</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default ThemeSettings;
