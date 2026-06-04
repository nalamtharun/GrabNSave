// frontend/src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx"; // 💡 Ensure there are NO curly braces around App
import { store } from "./store";
import { Provider } from "react-redux";

// ... the rest of your root rendering code

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
);
