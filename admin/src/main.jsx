import { Component } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen grid place-items-center p-6">
          <div className="max-w-md w-full bg-white border border-[#d9e5ec] rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-red-600 mb-2">Kuch ghalat ho gaya</h2>
            <p className="text-sm text-[#647d89] mb-4">{this.state.error.message}</p>
            <button
              onClick={() => location.reload()}
              className="px-4 py-2 rounded-xl bg-[#2d5a6f] text-white text-sm font-semibold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ErrorBoundary>
);
