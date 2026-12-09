import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import SessionProvider from "./context/SessionProvider";
import BeestieProfileProvider from "./context/BeestieProfileProvider";
import MessagesProvider from "./context/MessagesProvider";
import "./index.css";

// "" in dev (npm run dev), "/hive/app" in the production build
const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <SessionProvider>
        <BeestieProfileProvider>
          <MessagesProvider>
            <App />
          </MessagesProvider>
        </BeestieProfileProvider>
      </SessionProvider>
    </BrowserRouter>
  </React.StrictMode>,
);