"use client";

// ============================================================
// CoinScope — Header Navigation, Search, Currency & Theme
// ============================================================

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ChevronDown,
  Menu,
  Moon,
  Search,
  Sun,
  X,
  Loader2,
  ArrowUpRight,
} from "lucide-react";
import { SUPPORTED_CURRENCIES } from "@/config/constants";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useSearchCoins } from "@/hooks/useMarketSearch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

export function Header() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const currency = useSettingsStore((s) => s.currency);
  const setCurrency = useSettingsStore((s) => s.setCurrency);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const currencyRef = useRef<HTMLDivElement>(null);

  const { data: searchResults = [], isFetching: isSearching } =
    useSearchCoins(searchQuery);

  // Keyboard shortcut: "/" or Cmd/Ctrl+K focuses search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((e.key === "/" && !isTyping) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setCurrencyOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
      if (
        currencyRef.current &&
        !currencyRef.current.contains(e.target as Node)
      ) {
        setCurrencyOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const currentCurrencyObj =
    SUPPORTED_CURRENCIES.find((c) => c.code === currency) ??
    SUPPORTED_CURRENCIES[0];

  const handleSelectCoin = (coinId: string) => {
    setSearchOpen(false);
    setSearchQuery("");
    setMobileMenuOpen(false);
    router.push(`/coin/${coinId}`);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchResults.length > 0) {
      e.preventDefault();
      handleSelectCoin(searchResults[0].id);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
        {/* Brand & Nav */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-bold tracking-tight group"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-purple-500 text-white shadow-sm transition-transform group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="h-4 w-4"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v10M9 10.5c0-1.1 1.3-2 3-2s3 .9 3 2-1.3 1.8-3 2-3 .9-3 2 1.3 2 3 2 3-.9 3-2" />
              </svg>
            </div>
            <span className="text-lg font-bold gradient-text">CoinScope</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            <Link
              href="/"
              className="rounded-lg px-3 py-1.5 text-foreground transition-colors hover:bg-accent"
            >
              Markets
            </Link>
            <Link
              href="/#trending"
              className="rounded-lg px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              Trending
            </Link>
            <Link
              href="/coin/bitcoin"
              className="rounded-lg px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              Bitcoin
            </Link>
            <Link
              href="/coin/ethereum"
              className="rounded-lg px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              Ethereum
            </Link>
          </nav>
        </div>

        {/* Search + Controls */}
        <div className="flex items-center gap-2.5 flex-1 justify-end max-w-xl">
          {/* Search Input */}
          <div ref={searchContainerRef} className="relative flex-1 max-w-xs sm:max-w-sm">
            <Input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search coins (e.g. BTC, Solana)..."
              aria-label="Search cryptocurrencies"
              startIcon={<Search className="h-4 w-4" />}
              endIcon={
                isSearching ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      searchInputRef.current?.focus();
                    }}
                    className="pointer-events-auto hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-flex h-5 items-center rounded border border-border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground">
                    /
                  </kbd>
                )
              }
              className="bg-secondary/50 border-border/80"
            />

            {/* Search Dropdown */}
            {searchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 z-50 rounded-xl border border-border bg-popover p-1.5 shadow-xl">
                {isSearching && searchResults.length === 0 ? (
                  <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Searching markets...</span>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="py-6 text-center text-xs text-muted-foreground">
                    No coins found for &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  <ul className="max-h-80 overflow-y-auto divide-y divide-border/40">
                    {searchResults.slice(0, 8).map((coin) => (
                      <li key={coin.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectCoin(coin.id)}
                          className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {coin.thumb ? (
                              <Image
                                src={coin.thumb}
                                alt={coin.name}
                                width={22}
                                height={22}
                                className="h-5 w-5 rounded-full shrink-0"
                              />
                            ) : (
                              <div className="h-5 w-5 rounded-full bg-muted shrink-0" />
                            )}
                            <span className="font-medium truncate">{coin.name}</span>
                            <span className="text-xs uppercase text-muted-foreground shrink-0">
                              {coin.symbol}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {coin.market_cap_rank && (
                              <Badge variant="rank" className="text-[10px] px-1.5 py-0">
                                #{coin.market_cap_rank}
                              </Badge>
                            )}
                            <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Currency Selector */}
          <div ref={currencyRef} className="relative">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCurrencyOpen((o) => !o)}
              className="gap-1.5 font-mono uppercase"
              aria-label="Select display currency"
            >
              <span>{currentCurrencyObj.symbol}</span>
              <span className="hidden sm:inline">{currentCurrencyObj.code}</span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>

            {currencyOpen && (
              <div className="absolute right-0 top-full mt-2 w-44 z-50 rounded-xl border border-border bg-popover p-1 shadow-xl">
                {SUPPORTED_CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      setCurrency(c.code);
                      setCurrencyOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors hover:bg-accent",
                      currency === c.code && "bg-accent font-semibold text-primary"
                    )}
                  >
                    <span>{c.name}</span>
                    <span className="font-mono uppercase text-muted-foreground">
                      {c.symbol} {c.code}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label="Toggle color theme"
            className="h-8 w-8"
          >
            {mounted ? (
              resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )
            ) : (
              <Sun className="h-4 w-4 opacity-50" />
            )}
          </Button>

          {/* Mobile Nav Toggle */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="h-8 w-8 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-background px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1 text-sm font-medium">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-accent"
            >
              Markets Overview
            </Link>
            <Link
              href="/#trending"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              Trending &amp; Movers
            </Link>
            <Link
              href="/coin/bitcoin"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              Bitcoin (BTC)
            </Link>
            <Link
              href="/coin/ethereum"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              Ethereum (ETH)
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
