import React, { useState } from "react"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { db } from "../firebase"
import { useAuth } from "../context/AuthContext"
console.log("DB:", db)


const EFIR: React.FC = () => {
  const { user } = useAuth()
  const [description, setDescription] = useState("")
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!description.trim()) {
      setMessage({ type: "error", text: "Please enter FIR details" })
      return
    }

    if (!user) {
      setMessage({ type: "error", text: "You must be logged in to file an FIR" })
      return
    }

    try {
      await addDoc(collection(db, "fir"), {
        userId: user.email || user.uid,
        description,
        status: "pending",
        timestamp: serverTimestamp(),
      })

      setMessage({ type: "success", text: "FIR filed successfully ✅" })
      setDescription("")
    } catch (error) {
      console.error("Error adding FIR:", error)
      setMessage({ type: "error", text: "Failed to file FIR. Please try again." })
    }
  }

  return (
    <div className="p-4 max-w-2xl mx-auto bg-neutral-800 rounded-lg border border-gray-700">
      <h2 className="text-xl font-bold text-white mb-4">File an E-FIR</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter FIR details..."
          rows={6}
          className="w-full p-3 rounded bg-gray-900 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          Submit FIR
        </button>
      </form>

      {message && (
        <p
          className={`mt-3 text-sm ${
            message.type === "success" ? "text-green-400" : "text-red-400"
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  )
}

export default EFIR
