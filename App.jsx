import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

export default function App() {
  const [phone, setPhone] = useState('')
  const [pairingCode, setPairingCode] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)

  async function generateCode() {
    if (!phone.trim()) {
      setError('Please enter a phone number')
      return
    }
    setError(null)
    setLoading(true)
    try {
      const res = await axios.post('http://localhost:3000/generate-code', {
        phoneNumber: phone
      })
      setPairingCode(res.data.pairingCode)
    } catch (err) {
      setError('Failed to generate code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await axios.get('http://localhost:3000/status')
        setStatus(res.data)
      } catch (err) {
        console.error('Status fetch failed:', err)
      }
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">WhatsApp Bot Pairing</h1>
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Enter your phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <button
            onClick={generateCode}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 transition"
          >
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            Generate Pairing Code
          </button>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          {pairingCode && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-100 p-4 rounded-xl text-center"
            >
              <p className="text-gray-600">Your Pairing Code:</p>
              <p className="text-2xl font-mono font-bold text-green-700">{pairingCode}</p>
            </motion.div>
          )}
          {status && (
            <div className="mt-6">
              <h2 className="font-semibold mb-2">Connection Status</h2>
              <pre className="bg-gray-100 p-3 rounded-xl text-sm">
                {JSON.stringify(status, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
