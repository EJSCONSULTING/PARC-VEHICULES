"use client"

import { useState, useEffect } from "react"
import { supabase } from "../lib/supabaseClient"

export default function Vehicules() {
  const [vehicules, setVehicules] = useState([])
  const [search, setSearch] = useState("")

  useEffect(() => {
    loadVehicules()
  }, [])

  async function loadVehicules() {
    const { data, error } = await supabase
      .from("vehicules")
      .select("*")
      .order("NUM", { ascending: true })

    if (error) console.error(error)
    else setVehicules(data)
  }

  const filtered = vehicules.filter(v =>
    (v.NOM || "").toLowerCase().includes(search.toLowerCase()) ||
    (v.NUM || "").toLowerCase().includes(search.toLowerCase()) ||
    (v.PLAQUE || "").toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ padding: "20px" }}>
      <h1>Liste des véhicules</h1>

      <input
        type="text"
        placeholder="Rechercher…"
        style={{
          padding: "10px",
          marginBottom: "20px",
          width: "300px",
          fontSize: "16px"
        }}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <table border="1" cellPadding="8" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>Société</th>
            <th>Numéro</th>
            <th>Nom</th>
            <th>Plaque</th>
            <th>Détail</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((v) => (
            <tr key={v.id}>
              <td>{v.NUM_SOC}</td>
              <td>{v.NUM}</td>
              <td>{v.NOM}</td>
              <td>{v.PLAQUE}</td>
              <td>
                <a href={`/vehicules/${v.id}`}>Voir</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
