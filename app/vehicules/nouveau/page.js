"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "../../../lib/supabaseClient"

export default function NouveauVehicule() {
  const router = useRouter()

  const [numSoc, setNumSoc] = useState("")
  const [num, setNum] = useState("")
  const [nom, setNom] = useState("")
  const [plaque, setPlaque] = useState("")
  const [actif, setActif] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage("")

    if (!numSoc || !num || !nom) {
      setMessage("Société, Numéro et Nom sont obligatoires.")
      return
    }

    setSaving(true)

    const { data, error } = await supabase
      .from("vehicules")
      .insert([
        {
          NUM_SOC: numSoc,
          NUM: num,
          NUMINT: num,        // on reprend le même numéro interne
          NOM: nom,
          PLAQUE: plaque || null,
          GLOBAL: actif ? 1 : 0,
        },
      ])
      .select()

    if (error) {
      console.error("Erreur insertion:", error)
      setMessage(
        error.message ||
          "Erreur lors de la création du véhicule (peut-être un doublon NUM_SOC/NUM ?)."
      )
    } else {
      setMessage("Véhicule créé.")
      if (data && data[0] && data[0].id) {
        router.push(`/vehicules/${data[0].id}`)
      } else {
        router.push("/vehicules")
      }
    }

    setSaving(false)
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f3f4f6",
        padding: 24,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: 700,
          margin: "0 auto",
          background: "white",
          borderRadius: 12,
          padding: 24,
          boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
        }}
      >
        <h1 style={{ marginTop: 0, marginBottom: 16 }}>Nouveau véhicule</h1>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label>Société (NUM_SOC) *</label>
            <input
              value={numSoc}
              onChange={(e) => setNumSoc(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label>Numéro (NUM) *</label>
            <input
              value={num}
              onChange={(e) => setNum(e.target.value)}
            />
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              gridColumn: "1 / -1",
            }}
          >
            <label>Nom *</label>
            <input
              value={nom}
              onChange={(e) => setNom(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label>Plaque</label>
            <input
              value={plaque}
              onChange={(e) => setPlaque(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label>Actif</label>
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input
                type="checkbox"
                checked={actif}
                onChange={(e) => setActif(e.target.checked)}
              />
              <span>(coché = actif)</span>
            </label>
          </div>

          <div
            style={{
              gridColumn: "1 / -1",
              display: "flex",
              gap: 10,
              alignItems: "center",
              marginTop: 8,
            }}
          >
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: "8px 16px",
                borderRadius: 999,
                border: "none",
                background: saving ? "#93c5fd" : "#3b82f6",
                color: "white",
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              {saving ? "Enregistrement..." : "Créer le véhicule"}
            </button>
            <a href="/vehicules" style={{ fontSize: 14 }}>
              ⬅ Retour à la liste
            </a>
            {message && <span style={{ fontSize: 13 }}>{message}</span>}
          </div>
        </form>
      </div>
    </div>
  )
}
