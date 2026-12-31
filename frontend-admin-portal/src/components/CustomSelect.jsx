import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Check, Search, X } from "lucide-react";

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  searchPlaceholder = "Type to search...",
  searchable = true,
  allowCreate = false,
  disabled = false,
  className = "",
  triggerClassName = "",
  menuClassName = "",
  align = "left",
  mono = false,
  ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const optionRefs = useRef([]);

  const selectedOption =
    options.find((opt) => String(opt.value) === String(value)) ||
    (allowCreate && value ? { value, label: String(value) } : null);

  const trimmedQuery = query.trim();
  const hasExactMatch = trimmedQuery
    ? options.some(
        (opt) =>
          String(opt.label).toLowerCase() === trimmedQuery.toLowerCase() ||
          String(opt.value).toLowerCase() === trimmedQuery.toLowerCase(),
      )
    : true;
  const showCreateOption = allowCreate && Boolean(trimmedQuery) && !hasExactMatch;

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        String(opt.label).toLowerCase().includes(q) ||
        String(opt.value).toLowerCase().includes(q),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return undefined;
    }

    const activeIdx = filteredOptions.findIndex(
      (opt) => String(opt.value) === String(value),
    );
    setHighlightedIdx(activeIdx >= 0 ? activeIdx : 0);

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    requestAnimationFrame(() => {
      if (searchable) {
        searchInputRef.current?.focus();
      }
      if (activeIdx >= 0) {
        optionRefs.current[activeIdx]?.scrollIntoView({ block: "nearest" });
      }
    });

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setHighlightedIdx(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[highlightedIdx]?.scrollIntoView({ block: "nearest" });
  }, [highlightedIdx, open]);

  const handleSelect = (optValue) => {
    onChange?.(optValue);
    setOpen(false);
    setQuery("");
  };

  const handleMenuKeyDown = (e) => {
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!filteredOptions.length) return;
      setHighlightedIdx((prev) => (prev + 1) % filteredOptions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!filteredOptions.length) return;
      setHighlightedIdx(
        (prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredOptions[highlightedIdx];
      if (target) handleSelect(target.value);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      onKeyDown={handleMenuKeyDown}
      className={`relative ${className}`}
    >
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 border bg-slate-950/90 text-left font-semibold text-slate-100 transition duration-150 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
          open
            ? "border-indigo-500 ring-3 ring-indigo-500/20"
            : "border-slate-700/90 hover:border-slate-500"
        } ${mono ? "font-mono-num" : ""} ${triggerClassName}`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180 text-cyan-400" : ""
          }`}
        />
      </button>

      {open && (
        <div
          className={`animate-dropdown-in absolute z-50 mt-1.5 min-w-full overflow-hidden rounded-2xl border border-slate-700/90 bg-slate-900/95 shadow-2xl shadow-black/50 backdrop-blur-xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {searchable && (
            <div className="relative border-b border-slate-800 p-2">
              <Search className="pointer-events-none absolute top-1/2 left-4.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={`Search ${ariaLabel || "options"}`}
                className={`h-8 w-full rounded-xl border border-slate-700 bg-slate-950 pr-7 pl-8 text-xs font-medium text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none ${
                  mono ? "font-mono-num" : ""
                }`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          <ul
            role="listbox"
            className={`max-h-56 overflow-y-auto p-1.5 ${menuClassName}`}
          >
            {showCreateOption && (
              <li>
                <button
                  type="button"
                  onClick={() => handleSelect(trimmedQuery)}
                  className="mb-1 flex w-full cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-left text-xs font-bold text-cyan-300 transition hover:bg-cyan-500/20"
                >
                  <span>+ Add &ldquo;{trimmedQuery}&rdquo;</span>
                </button>
              </li>
            )}
            {filteredOptions.length === 0 && !showCreateOption ? (
              <li className="px-3 py-4 text-center text-xs text-slate-500">
                No matches for &ldquo;{query}&rdquo;
              </li>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = String(opt.value) === String(value);
                const isHighlighted = idx === highlightedIdx;
                return (
                  <li
                    key={opt.value}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setHighlightedIdx(idx)}
                      onClick={() => handleSelect(opt.value)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition ${
                        mono ? "font-mono-num" : ""
                      } ${
                        isSelected
                          ? "bg-indigo-500/20 font-bold text-cyan-300"
                          : isHighlighted
                            ? "bg-slate-800 font-semibold text-white"
                            : "font-medium text-slate-200 hover:bg-slate-800"
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
