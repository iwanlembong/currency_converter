'use client'

import { useState, useEffect } from "react"
import twemoji from "twemoji"

// Utility: format angka (ribuan + 2 desimal)
function formatNumber(num) {
  const number = parseFloat(num)
  if (isNaN(number)) return num
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(number)
}

// Komponen kecil untuk menampilkan teks dengan emoji Twemoji
function EmojiText({ text }) {
  const [html, setHtml] = useState(text)

  useEffect(() => {
    if (typeof window !== "undefined" && text) {
      const parsed = twemoji.parse(text, {
        folder: "svg",
        ext: ".svg",
        base: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/",
      })
      setHtml(parsed)
    }
  }, [text])

  return <span dangerouslySetInnerHTML={{ __html: html }} />
}

// Data bendera per currency
const currencyFlags = {
  USD: "🇺🇸",
  IDR: "🇮🇩",
  SGD: "🇸🇬",
  EUR: "🇪🇺",
  JPY: "🇯🇵",
  GBP: "🇬🇧",
  AUD: "🇦🇺",
  CAD: "🇨🇦",
  CNH: "🇨🇳",
  HKD: "🇭🇰",
}

export default function CurrencyConverter() {
  const [amount, setAmount] = useState(1)
  const [fromCurrency, setFromCurrency] = useState("USD")
  const [toCurrency, setToCurrency] = useState("IDR")
  const [result, setResult] = useState(null)
  const [error, setError] = useState("")
  const [history, setHistory] = useState([])
  const [rates, setRates] = useState({})
  const currencies = Object.keys(currencyFlags)

  // Load history dari localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("conversionHistory")
      if (saved) {
        try {
          setHistory(JSON.parse(saved))
        } catch {
          localStorage.removeItem("conversionHistory")
        }
      }
    }
  }, [])

  // Simpan history ke localStorage setiap kali berubah
  useEffect(() => {
    if (history.length > 0)
      localStorage.setItem("conversionHistory", JSON.stringify(history))
    else localStorage.removeItem("conversionHistory")
  }, [history])

  // Fetch data kurs berdasarkan currency asal
  useEffect(() => {
    fetch(`https://open.er-api.com/v6/latest/${fromCurrency}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.result === "success") setRates(data.rates)
        else throw new Error("Failed to load rates")
      })
      .catch(() => setError("⚠️ Failed to load exchange rates."))
  }, [fromCurrency])

  const convert = () => {
    if (!rates[toCurrency]) {
      setError("⚠️ Target currency not found.")
      return
    }

    const converted = (amount * rates[toCurrency]).toFixed(2)
    setResult(converted)
    setError("")

    const record = {
      id: Date.now(),
      from: fromCurrency,
      to: toCurrency,
      amount,
      result: converted,
      time: new Date().toLocaleTimeString(),
    }

    setHistory((prev) => [record, ...prev.slice(0, 4)]) // max 5 riwayat
  }

  const clearHistory = () => {
    setHistory([])
    localStorage.removeItem("conversionHistory")
  }

  const swapCurrency = () => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
    setResult(null)
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-2xl border border-gray-100">
        {/* Header */}
        <h1 className="text-4xl font-extrabold text-center mb-10 text-gray-800">
          <EmojiText text="💱 Currency Converter" />
        </h1>

        {/* Input Section */}
        <div className="space-y-6">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border border-gray-300 rounded-xl p-4 text-gray-700 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter amount"
          />

          <div className="flex items-center justify-between gap-4">
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="flex-1 border border-gray-300 rounded-xl p-4 bg-gray-50 text-lg focus:ring-2 focus:ring-blue-500"
            >
              {currencies.map((cur) => (
                <option key={cur} value={cur}>
                  {currencyFlags[cur]} {cur}
                </option>
              ))}
            </select>

            <button
              onClick={swapCurrency}
              className="p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition"
              title="Swap currencies"
            >
              🔁
            </button>

            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="flex-1 border border-gray-300 rounded-xl p-4 bg-gray-50 text-lg focus:ring-2 focus:ring-blue-500"
            >
              {currencies.map((cur) => (
                <option key={cur} value={cur}>
                  {currencyFlags[cur]} {cur}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={convert}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold text-lg transition"
          >
            Convert
          </button>

          {error && (
            <p className="text-center text-red-600 mt-2 font-medium">
              <EmojiText text={error} />
            </p>
          )}

          {/* Result */}
          {result && !error && (
            <div className="text-center mt-6 bg-blue-50 rounded-xl p-4">
              <p className="text-gray-600 text-sm mb-1">Conversion Result:</p>
              <p className="text-2xl font-bold text-gray-900 flex justify-center items-center gap-2">
                <EmojiText text={currencyFlags[fromCurrency]} />
                {formatNumber(amount)} {fromCurrency}
                <span className="text-gray-500 font-medium">=</span>
                {formatNumber(result)} {toCurrency}
                <EmojiText text={currencyFlags[toCurrency]} />
              </p>
            </div>
          )}
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="mt-10 border-t border-gray-200 pt-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-gray-700 text-lg flex items-center gap-2">
                <EmojiText text="🕓 Recent Conversions" />
              </h2>
              <button
                onClick={clearHistory}
                className="text-red-500 hover:text-red-700 text-xs font-medium transition"
              >
                Clear History
              </button>
            </div>

            <ul className="space-y-2 text-sm text-gray-700">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between items-center bg-gray-50 px-4 py-2.5 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <EmojiText text={currencyFlags[item.from]} />
                    <span>{formatNumber(item.amount)} {item.from}</span>
                    <span className="text-gray-400 font-medium">→</span>
                    <span>{formatNumber(item.result)} {item.to}</span>
                    <EmojiText text={currencyFlags[item.to]} />
                  </div>
                  <span className="text-gray-400">{item.time}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
