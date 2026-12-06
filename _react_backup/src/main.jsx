import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { ContentProvider } from "./context/ContentContext";
import { CookieConsentProvider } from "./context/CookieConsentContext";
import { LangProvider } from "./context/LangContext";
import "./styles/global.css";
import "./admin/admin.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LangProvider>
      <AuthProvider>
        <ContentProvider>
          <CookieConsentProvider>
            <App />
          </CookieConsentProvider>
        </ContentProvider>
      </AuthProvider>
    </LangProvider>
  </StrictMode>
);
