import "./globals.css"

export const metadata = {
  title: "Currency Converter",
  description: "Convert currencies with emoji flags & history",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-100 min-h-screen flex items-center justify-center p-6">
        {children}
      </body>
    </html>
  )
}
