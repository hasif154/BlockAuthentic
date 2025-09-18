import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { App } from "./App";
import VerifyProduct from "./components/VerifyProduct";
export function AppRouter() {
  return <BrowserRouter>
          <Routes>
            <Route path="/" element={<App />} />
            <Route path="/verify" element={<VerifyProduct />} />
          </Routes>
      </BrowserRouter>;
}