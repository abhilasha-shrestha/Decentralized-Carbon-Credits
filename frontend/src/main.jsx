import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // ✅
import App from './App.jsx'
import './index.css'
import { Web3Provider } from "./context/Web3Context";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter> {/* ✅ Router wraps everything */}
    <Web3Provider> {/* ✅ Provider inside Router */}
      <App />
    </Web3Provider>
  </BrowserRouter>
);