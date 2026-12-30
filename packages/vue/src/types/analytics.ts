export interface Sale {
  date: string | Date,
  category: string,
  total: number
}

export type Sales = Sale[];

export interface SaleOrOpportunityByCategory {
  name: string,
  value: number,
}

export type SalesOrOpportunitiesByCategory = SaleOrOpportunityByCategory[];

export interface SaleByState {
  stateName: string,
  stateCoords: string,
  total: number,
  percentage: number,
}

export type SalesByState = SaleByState[];

export interface SaleByStateAndCity {
  stateName: string,
  stateCoords: string,
  city: string,
  total: number,
  percentage: number,
}

export type SalesByStateAndCity = SaleByStateAndCity[];
