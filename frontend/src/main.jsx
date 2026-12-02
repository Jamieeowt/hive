import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import SessionProvider from "./context/SessionProvider";
import BeestieProfileProvider from "./context/BeestieProfileProvider";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <SessionProvider>
        <BeestieProfileProvider>
          <App />
        </BeestieProfileProvider>
      </SessionProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
