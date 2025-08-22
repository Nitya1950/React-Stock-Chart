// src/StockChart.jsx
import React, { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function StockChart() {
  const symbols = ["AAPL", "MSFT", "TSLA", "NVDA", "GME", "NKE", "AMZN"];
  const API_KEY = import.meta.env.VITE_FINNHUB_API_KEY;;
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchStocks() {
      try {
        const results = [];
        for (const symbol of symbols) {
          const res = await fetch(
            `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`
          );
          const data = await res.json();
          if (data.c) {
            results.push({
              symbol,
              price: data.c, // current price
              changePercent:
                ((data.c - data.pc) / data.pc) * 100, // % change from prev close
            });
          }
        }
        setStocks(results);
      } catch (err) {
        setError("Failed to fetch stock data.");
      } finally {
        setLoading(false);
      }
    }
    fetchStocks();
  }, []);

  if (loading) return <div className="text-center text-xl p-4">Loading...</div>;
  if (error) return <div className="text-center text-red-500">{error}</div>;

  const chartData = {
    labels: stocks.map((s) => s.symbol),
    datasets: [
      {
        label: "Price (USD)",
        data: stocks.map((s) => s.price),
        backgroundColor: stocks.map((s) =>
          s.changePercent >= 0 ? "rgba(34,197,94,0.7)" : "rgba(239,68,68,0.7)"
        ),
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: "Stock Prices Dashboard" },
    },
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="w-full max-w-4xl bg-white p-6 rounded-2xl shadow-lg">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}

export default StockChart;
