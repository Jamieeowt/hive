import { useEffect, useState } from "react";

// tells the page what is happening
// returns { data, error, isLoading, retry }
//   isLoading - true while waiting (show a skeleton)
//   error     - set when the request failed (show <ErrorState />)
//   data      - the result when it worked
//   retry()   - runs the request again (used by the "Try again" button)
//
// BACKEND NOTE: when the real API is connected, nothing here changes.
// If the fetcher throws (network down, server error), the page shows the
// error screen automatically.
export default function useAsyncData(fetcher, param) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({
    requestKey: null,
    data: null,
    error: null,
  });

  // changes whenever the param changes or "Try again" is pressed
  const requestKey = `${param}#${attempt}`;

  useEffect(() => {
    let cancelled = false;

    fetcher(param)
      .then((data) => {
        if (!cancelled) setResult({ requestKey, data, error: null });
      })
      .catch((error) => {
        if (!cancelled) setResult({ requestKey, data: null, error });
      });

    return () => {
      cancelled = true;
    };
  }, [fetcher, param, requestKey]);

  const isLoading = result.requestKey !== requestKey;

  return {
    data: isLoading ? null : result.data,
    error: isLoading ? null : result.error,
    isLoading,
    retry: () => setAttempt((count) => count + 1),
  };
}
