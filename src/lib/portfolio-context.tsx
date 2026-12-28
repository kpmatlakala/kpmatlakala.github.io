import React, { createContext, useContext, type ReactNode } from "react";
import { PORTFOLIO_DATA } from "@/lib/constants";
import type { PortfolioData } from "@/lib/portfolio-data";

const PortfolioDataContext = createContext<PortfolioData>(PORTFOLIO_DATA);

interface PortfolioDataProviderProps {
  children: ReactNode;
  value?: PortfolioData;
}

export function PortfolioDataProvider({
  children,
  value = PORTFOLIO_DATA,
}: PortfolioDataProviderProps) {
  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData() {
  return useContext(PortfolioDataContext);
}
