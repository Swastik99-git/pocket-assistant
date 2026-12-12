// The models and personas the server offers (GET /api/options), loaded once.

import { useEffect, useState } from "react";
import { api } from "../api/client.js";

export function useOptions() {
  const [options, setOptions] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api("/api/options").then(setOptions).catch((err) => setError(err.message));
  }, []);

  return { options, error };
}
