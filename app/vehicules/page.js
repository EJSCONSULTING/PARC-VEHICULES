"use client"

import { useState, useEffect } from "react"
import { supabase } from "../../lib/supabaseClient"

export default function Vehicules() {
  const [vehicules, setVehicules] = useState([])
  const [search, setSearch] = useState("")
  const [filterActif, setFilterActif] = useState("tous")
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    loadVehicules()
  }, [])

  async function loadVehicules() {
    setLoading(true)
    const { data, error } = await supabase
      .from("vehicules")
      .select("*")
      .order("NUM", { ascending: true })

    if (error) {
      console.error("Erreur chargement:", error)
      setVehicules([])
    } else {
      setVehicules(data || [])
    }

    setLoading(false)
  }

  const filtered = vehicules.filter((v) => {
    const term = search.toLowerCase()

    const matchSearch =
      (v.NOM || "").toLowerCase().includes(term) ||
      (v.NUM || "").toLowerCase().includes(term) ||
      (v.PLAQUE || "").toLowerCase().includes(term)

    let matchActif = true
    if (filterActif === "actifs") matchActif = v.GLOBAL === 1
    if (filterActif === "inactifs") matchActif = v.GLOBAL !== 1

    return matchSearch && matchActif
  })

  async function handleExport() {
    setExporting(true)

    const { data, error } = await supabase
      .from("vehicules")
      .select("*")
      .order("NUM", { ascending: true })

    if (error) {
      console.error("Erreur export:", error)
      setExporting(false)
      return
    }

    const rows = data || []

    // Colonnes qu’on exporte (tu peux en ajouter)
    const headers = [
      "NUM_SOC",
      "NUM",
      "NOM",
      "PLAQUE",
      "GLOBAL",
      "MARQUE",
      "MARQ_TYPE",
      "CUMKM",
      "KM_LAST",
    ]

    const escape = (value) => {
      if (value === null || value === undefined) return ""
      const str = String(value)
      // on entoure de " et on remplace " par ""
      return `"${str.replace(/"/g, '""')}"`
    }

    const lines = []

    // ligne d’en-tête
    lines.push(headers.join(";"))

    // lignes de données
    for (const row of rows) {
      const line = headers.map((h) => escape(row[h])).join(";")
      lines.push(line)
    }

    const csv = lines.join("\r\n")
    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.setAttribute("download", "vehicules_export.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    setExporting(false)
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#eef1f5",
        padding: "32px",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          background: "white",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 12px 32px rgba(0,0,0,0.08)",
        }}
      >
        {/* HEADER */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 24,
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 28,
                fontWeight: 600,
                color: "#1f2937",
              }}
            >
              Parc véhicules
            </h1>
            <p style={{ margin: 0, color: "#6b7280", fontSize: 14 }}>
              {loading
                ? "Chargement..."
                : `${filtered.length} véhicule(s) affiché(s) sur ${vehicules.length}`}
            </p>
          </div>

          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              justifyContent: "flex-end",
            }}
          >
            <a
              href="/vehicules/nouveau"
              style={{
                padding: "10px 18px",
                borderRadius: 999,
                border: "none",
                background: "#10b981",
                color: "white",
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              + Nouveau véhicule
            </a>

            <button
              onClick={handleExport}
              disabled={exporting}
              style={{
                padding: "10px 18px",
                borderRadius: 999,
                border: "1px solid #d1d5db",
                background: exporting ? "#e5e7eb" : "#f3f4f6",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              {exporting ? "Export en cours..." : "Exporter CSV (Excel)"}
            </button>

            <button
              onClick={loadVehicules}
              style={{
                padding: "10px 18px",
                borderRadius: 999,
                border: "1px solid #d1d5db",
                background: "#f3f4f6",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              🔄 Rafraîchir
            </button>
          </div>
        </div>

        {/* SEARCH + FILTERS */}
        <div
          style={{
            display: "flex",
            gap: 12,
            marginBottom: 24,
            flexWrap: "wrap",
          }}
        >
          <input
            type="text"
            placeholder="Recherche (nom, numéro, plaque)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: 1,
              minWidth: 280,
              padding: "12px 16px",
              borderRadius: 12,
              border: "1px solid #d1d5db",
              fontSize: 15,
            }}
          />

          <select
            value={filterActif}
            onChange={(e) => setFilterActif(e.target.value)}
            style={{
              padding: "12px 16px",
              borderRadius: 12,
              border: "1px solid #d1d5db",
              fontSize: 15,
              background: "white",
            }}
          >
            <option value="tous">Tous</option>
            <option value="actifs">Actifs</option>
            <option value="inactifs">Inactifs</option>
          </select>
        </div>

        {/* TABLE */}
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "separate",
              borderSpacing: "0 8px",
              fontSize: 15,
            }}
          >
            <thead>
              <tr>
                <th style={thStyle}>Société</th>
                <th style={thStyle}>Numéro</th>
                <th style={thStyle}>Nom</th>
                <th style={thStyle}>Plaque</th>
                <th style={thStyle}>Statut</th>
                <th style={thStyle}>Action</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((v) => (
                <tr
                  key={v.id}
                  style={{
                    background: "white",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                  }}
                >
                  <td style={tdStyle}>{v.NUM_SOC}</td>
                  <td style={tdStyle}>{v.NUM}</td>
                  <td style={tdStyle}>{v.NOM}</td>
                  <td style={tdStyle}>{v.PLAQUE}</td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: 8,
                        fontSize: 13,
                        background: v.GLOBAL === 1 ? "#dcfce7" : "#fee2e2",
                        color: v.GLOBAL === 1 ? "#166534" : "#991b1b",
                      }}
                    >
                      {v.GLOBAL === 1 ? "Actif" : "Inactif"}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, textAlign: "center" }}>
                    <a
                      href={`/vehicules/${v.id}`}
                      style={{
                        padding: "6px 14px",
                        borderRadius: 8,
                        background: "#2563eb",
                        color: "white",
                        fontSize: 14,
                        textDecoration: "none",
                        display: "inline-block",
                      }}
                    >
                      Voir →
                    </a>
                  </td>
                </tr>
              ))}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td style={tdStyle} colSpan={6}>
                    Aucun véhicule trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

const thStyle = {
  textAlign: "left",
  padding: "12px 10px",
  fontWeight: 600,
  color: "#4b5563",
  fontSize: 13,
  borderBottom: "2px solid #e5e7eb",
}

const tdStyle = {
  padding: "12px 10px",
  borderBottom: "1px solid #e5e7eb",
}
