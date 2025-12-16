import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
// import AppTest from "./AppTest"; // Descomente para testar

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
    {/* <AppTest /> */}
  </React.StrictMode>,
);
