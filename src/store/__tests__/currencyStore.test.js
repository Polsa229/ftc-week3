import { beforeEach, describe, expect, it } from "vitest";
import { useCurrencyStore } from "../currencyStore";

// On repart d'un etat propre avant chaque test : le store est persistant
// (zustand/persist + localStorage), donc un test ne doit pas dependre
// de l'ordre d'execution des autres.
beforeEach(() => {
  localStorage.clear();
  useCurrencyStore.setState({ currency: "VND" });
});

describe("useCurrencyStore", () => {
  it("demarre sur la devise par defaut (VND) quand localStorage est vide", () => {
    expect(useCurrencyStore.getState().getCurrency()).toBe("VND");
  });

  it("change la devise courante et la persiste dans localStorage", () => {
    useCurrencyStore.getState().setCurrency("EUR");

    expect(useCurrencyStore.getState().getCurrency()).toBe("EUR");
    expect(localStorage.getItem("selectedCurrency")).toBe("EUR");
  });

  it("convertit un montant en VND vers la devise selectionnee", () => {
    useCurrencyStore.getState().setCurrency("USD");

    const result = useCurrencyStore.getState().convertAmount(6000000);

    expect(result).toEqual({ price: "249.60", currency: "USD" });
  });

  it("retombe sur un taux de 1 pour une devise inconnue", () => {
    useCurrencyStore.getState().setCurrency("XYZ");

    const result = useCurrencyStore.getState().convertAmount(1000);

    expect(result).toEqual({ price: "1000.00", currency: "XYZ" });
  });

  it("expose les taux de change disponibles", () => {
    const rates = useCurrencyStore.getState().getRates();

    expect(rates).toMatchObject({
      USD: expect.any(Number),
      EUR: expect.any(Number),
      VND: 1,
      XOF: expect.any(Number),
    });
  });
});
