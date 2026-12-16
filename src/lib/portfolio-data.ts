import { PORTFOLIO_DATA } from "@/lib/constants";

type WithItemVisibility<T> = T extends Array<infer Item>
  ? Array<
      WithItemVisibility<Item> &
        (Item extends object ? { visible?: boolean } : unknown)
    >
  : T extends object
  ? { [Key in keyof T]: WithItemVisibility<T[Key]> }
  : T;

export type PortfolioData = WithItemVisibility<typeof PORTFOLIO_DATA>;
