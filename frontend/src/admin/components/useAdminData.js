import { useEffect, useState } from "react";
import { adminFetch } from "../../app/utils/api";

// Loads one admin endpoint. data stays null until it arrives.
export default function useAdminData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch(path)
      .then(setData)
      .catch((err) => setError(`Could not load this page. ${err.message}`));
  }, [path]);

  return { data, setData, error, setError };
}
