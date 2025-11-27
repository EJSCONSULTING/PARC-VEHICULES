"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { supabase } from "../../../lib/supabaseClient"

// styles réutilisables
const labelStyle = { fontWeight: 600, fontSize: 13, marginBottom: 2 }
const inputStyle = {
  padding: "8px 10px",
  border: "1px solid #d1d5db",
  borderRadius: 6,
  fontSize: 14,
  width: "100%",
  boxSizing: "border-box",
}
const readOnlyBoxStyle = {
  padding: "8px 10px",
  border: "1px solid #e5e7eb",
  borderRadius: 6,
  fontSize: 14,
  background: "#f9fafb",
}

export default function VehiculeDetail() {
  const params = useParams()
  const id = params?.id

  const [vehicule, setVehicule] = useState(null)
  const [editable, setEditable] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState("")
  const [activeTab, setActiveTab] = useState("base")

  useEffect(() => {
    if (!id) return

    async function fetchVehicule() {
      const { data, error } = await supabase
        .from("vehicules")
        .select("*")
        .eq("id", id)
        .single()

      if (error) {
        console.error("Erreur chargement véhicule:", error)
        setVehicule(null)
      } else {
        setVehicule(data)
        setEditable(data)
      }
      setLoading(false)
    }

    fetchVehicule()
  }, [id])

  async function handleSave() {
    if (!editable) return
    setSaving(true)
    setSaveMessage("")

    const toNumber = (val) =>
      val !== null && val !== "" && !isNaN(Number(val)) ? Number(val) : null

    const updateData = {
      // base
      NOM: editable.NOM,
      PLAQUE: editable.PLAQUE,
      MARQUE: editable.MARQUE,
      MARQ_TYPE: editable.MARQ_TYPE,
      GLOBAL: editable.GLOBAL ?? null,

      // technique
      KW: toNumber(editable.KW),
      CV_FISC: toNumber(editable.CV_FISC),
      CO2_DNA: toNumber(editable.CO2_DNA),
      POIDS_VIDE: toNumber(editable.POIDS_VIDE),
      MMA: toNumber(editable.MMA),

      // fiscal
      VEH_ATN: editable.VEH_ATN,
      DNA_LOG: toNumber(editable.DNA_LOG),

      // compteur
      CUMKM: toNumber(editable.CUMKM),
      KM_LAST: toNumber(editable.KM_LAST),
      DATEKM: editable.DATEKM,

      // assurance / usage
      POL_ASS: editable.POL_ASS,
      PROPRIO: editable.PROPRIO,
      NEUFOCCAS: editable.NEUFOCCAS,
      CARPASS: editable.CARPASS,

      // eurovignette
      EUROVIGNET: editable.EUROVIGNET,
      EURO_DATE: editable.EURO_DATE,
      EURO_JOUR: toNumber(editable.EURO_JOUR),
      EURO_MOIS: toNumber(editable.EURO_MOIS),
      EURO_ESSIE: editable.EURO_ESSIE,
      EUROV_TAR: editable.EUROV_TAR,
      EUROV_NOR: editable.EUROV_NOR,
      CARTEVDEB: editable.CARTEVDEB,
      CARTEVFIN: editable.CARTEVFIN,

      // transport exceptionnel
      TRANS_EXC: editable.TRANS_EXC,
      TE_CODE: editable.TE_CODE,
      TE_AUTOR: editable.TE_AUTOR,
      TE_DOSSIER: editable.TE_DOSSIER,
      TE_DATVAL: editable.TE_DATVAL,
      TE_NUMINT: editable.TE_NUMINT,
    }

    const { data, error } = await supabase
      .from("vehicules")
      .update(updateData)
      .eq("id", id)
      .select()

    console.log("UPDATE result data:", data)
    console.log("UPDATE result error:", error)

    if (error) {
      console.error(
        "Erreur sauvegarde détaillée:",
        JSON.stringify(error, null, 2)
      )
      setSaveMessage(
        `Erreur lors de l’enregistrement : ${error.message || "inconnue"}`
      )
    } else {
      setSaveMessage("Modifications enregistrées.")
      setVehicule(editable)
    }

    setSaving(false)
    setTimeout(() => setSaveMessage(""), 6000)
  }

  if (loading) {
    return <div style={{ padding: 20 }}>Chargement...</div>
  }

  if (!vehicule || !editable) {
    return <div style={{ padding: 20 }}>Véhicule introuvable</div>
  }

  function renderTabContent() {
    if (activeTab === "base") {
      return (
        <div style={tabBoxStyle}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Marque</span>
              <input
                style={inputStyle}
                value={editable.MARQUE || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, MARQUE: e.target.value }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Type commercial</span>
              <input
                style={inputStyle}
                value={editable.MARQ_TYPE || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    MARQ_TYPE: e.target.value,
                  }))
                }
              />
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gridColumn: "1 / -1",
              }}
            >
              <span style={labelStyle}>Nom</span>
              <input
                style={inputStyle}
                value={editable.NOM || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, NOM: e.target.value }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Plaque</span>
              <input
                style={inputStyle}
                value={editable.PLAQUE || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, PLAQUE: e.target.value }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Actif</span>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13,
                }}
              >
                <input
                  type="checkbox"
                  checked={editable.GLOBAL === 1}
                  onChange={(e) =>
                    setEditable((prev) => ({
                      ...prev,
                      GLOBAL: e.target.checked ? 1 : 0,
                    }))
                  }
                />
                <span>(coché = 1)</span>
              </label>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Numéro interne</span>
              <div style={readOnlyBoxStyle}>{editable.NUMINT}</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Code matériel</span>
              <div style={readOnlyBoxStyle}>{editable.CODE_MAT}</div>
            </div>
          </div>
        </div>
      )
    }

    if (activeTab === "technique") {
      return (
        <div style={tabBoxStyle}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Puissance (kW)</span>
              <input
                style={inputStyle}
                type="number"
                value={editable.KW || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, KW: e.target.value }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Puissance fiscale (CV_FISC)</span>
              <input
                style={inputStyle}
                type="number"
                value={editable.CV_FISC || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, CV_FISC: e.target.value }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>CO2 (CO2_DNA)</span>
              <input
                style={inputStyle}
                type="number"
                value={editable.CO2_DNA || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    CO2_DNA: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Poids à vide</span>
              <input
                style={inputStyle}
                type="number"
                value={editable.POIDS_VIDE || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    POIDS_VIDE: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>MMA</span>
              <input
                style={inputStyle}
                type="number"
                value={editable.MMA || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, MMA: e.target.value }))
                }
              />
            </div>
          </div>
        </div>
      )
    }

    if (activeTab === "fiscal") {
      return (
        <div style={tabBoxStyle}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Véhicule soumis à ATN</span>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13,
                }}
              >
                <input
                  type="checkbox"
                  checked={!!editable.VEH_ATN}
                  onChange={(e) =>
                    setEditable((prev) => ({
                      ...prev,
                      VEH_ATN: e.target.checked,
                    }))
                  }
                />
                <span>(coché = oui)</span>
              </label>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>DNA_LOG</span>
              <input
                style={inputStyle}
                type="number"
                value={editable.DNA_LOG || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, DNA_LOG: e.target.value }))
                }
              />
            </div>
          </div>
        </div>
      )
    }

    if (activeTab === "compteur") {
      return (
        <div style={tabBoxStyle}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Cumul km (CUMKM)</span>
              <input
                style={inputStyle}
                type="number"
                value={editable.CUMKM || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, CUMKM: e.target.value }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Dernier km (KM_LAST)</span>
              <input
                style={inputStyle}
                type="number"
                value={editable.KM_LAST || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, KM_LAST: e.target.value }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Date compteur (DATEKM, yyyymmdd)</span>
              <input
                style={inputStyle}
                value={editable.DATEKM || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, DATEKM: e.target.value }))
                }
                placeholder="yyyymmdd"
              />
            </div>
          </div>
        </div>
      )
    }

    if (activeTab === "assurance") {
      return (
        <div style={tabBoxStyle}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>N° police d’assurance (POL_ASS)</span>
              <input
                style={inputStyle}
                value={editable.POL_ASS || ""}
                onChange={(e) =>
                  setEditable((prev) => ({ ...prev, POL_ASS: e.target.value }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Propriétaire (PROPRIO)</span>
              <input
                style={inputStyle}
                value={editable.PROPRIO || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    PROPRIO: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Neuf / occasion (NEUFOCCAS)</span>
              <input
                style={inputStyle}
                value={editable.NEUFOCCAS || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    NEUFOCCAS: e.target.value,
                  }))
                }
                placeholder="N / O ?"
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Carpass</span>
              <input
                style={inputStyle}
                value={editable.CARPASS || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    CARPASS: e.target.value,
                  }))
                }
                placeholder="Oui / Non ?"
              />
            </div>
          </div>
        </div>
      )
    }

    if (activeTab === "eurovignette") {
      return (
        <div style={tabBoxStyle}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Eurovignette (EUROVIGNET)</span>
              <input
                style={inputStyle}
                value={editable.EUROVIGNET || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    EUROVIGNET: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>
                Date eurovignette (EURO_DATE, yyyymmdd)
              </span>
              <input
                style={inputStyle}
                value={editable.EURO_DATE || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    EURO_DATE: e.target.value,
                  }))
                }
                placeholder="yyyymmdd"
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Jours (EURO_JOUR)</span>
              <input
                style={inputStyle}
                type="number"
                value={editable.EURO_JOUR || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    EURO_JOUR: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Mois (EURO_MOIS)</span>
              <input
                style={inputStyle}
                type="number"
                value={editable.EURO_MOIS || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    EURO_MOIS: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Essieux (EURO_ESSIE)</span>
              <input
                style={inputStyle}
                value={editable.EURO_ESSIE || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    EURO_ESSIE: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Tarif (EUROV_TAR)</span>
              <input
                style={inputStyle}
                value={editable.EUROV_TAR || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    EUROV_TAR: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>N° eurovignette (EUROV_NOR)</span>
              <input
                style={inputStyle}
                value={editable.EUROV_NOR || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    EUROV_NOR: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>
                Carte carburant début (CARTEVDEB, yyyymmdd)
              </span>
              <input
                style={inputStyle}
                value={editable.CARTEVDEB || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    CARTEVDEB: e.target.value,
                  }))
                }
                placeholder="yyyymmdd"
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>
                Carte carburant fin (CARTEVFIN, yyyymmdd)
              </span>
              <input
                style={inputStyle}
                value={editable.CARTEVFIN || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    CARTEVFIN: e.target.value,
                  }))
                }
                placeholder="yyyymmdd"
              />
            </div>
          </div>
        </div>
      )
    }

    if (activeTab === "transport") {
      return (
        <div style={tabBoxStyle}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Transport exceptionnel (TRANS_EXC)</span>
              <input
                style={inputStyle}
                value={editable.TRANS_EXC || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    TRANS_EXC: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Code autorisation (TE_CODE)</span>
              <input
                style={inputStyle}
                value={editable.TE_CODE || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    TE_CODE: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Autorité (TE_AUTOR)</span>
              <input
                style={inputStyle}
                value={editable.TE_AUTOR || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    TE_AUTOR: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Dossier (TE_DOSSIER)</span>
              <input
                style={inputStyle}
                value={editable.TE_DOSSIER || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    TE_DOSSIER: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>
                Date validité (TE_DATVAL, yyyymmdd)
              </span>
              <input
                style={inputStyle}
                value={editable.TE_DATVAL || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    TE_DATVAL: e.target.value,
                  }))
                }
                placeholder="yyyymmdd"
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>N° interne (TE_NUMINT)</span>
              <input
                style={inputStyle}
                value={editable.TE_NUMINT || ""}
                onChange={(e) =>
                  setEditable((prev) => ({
                    ...prev,
                    TE_NUMINT: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        </div>
      )
    }

    if (activeTab === "contact") {
      return (
        <div style={tabBoxStyle}>
          <p style={{ fontSize: 14, margin: 0 }}>
            Ici on affiche uniquement des infos de contact déjà présentes dans
            la table (lecture seule) :
          </p>
          <div style={{ height: 8 }} />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Code pilote (CODEPILOTE)</span>
              <div style={readOnlyBoxStyle}>{editable.CODEPILOTE || ""}</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Code véhicule 1 (CODEVEH1)</span>
              <div style={readOnlyBoxStyle}>{editable.CODEVEH1 || ""}</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Nom contact (CONNOM)</span>
              <div style={readOnlyBoxStyle}>{editable.CONNOM || ""}</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={labelStyle}>Type contrôle (CONTYP)</span>
              <div style={readOnlyBoxStyle}>{editable.CONTYP || ""}</div>
            </div>
          </div>
        </div>
      )
    }

    return null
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
          maxWidth: 1000,
          margin: "0 auto",
          background: "white",
          borderRadius: 12,
          padding: 24,
          boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
        }}
      >
        <h1 style={{ marginTop: 0, marginBottom: 16 }}>Fiche véhicule</h1>

        {/* Résumé */}
        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 10,
            padding: 16,
            marginBottom: 20,
            background: "#f9fafb",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 8,
            fontSize: 14,
          }}
        >
          <p style={{ margin: 0 }}>
            <strong>Société :</strong> {editable.NUM_SOC}
          </p>
          <p style={{ margin: 0 }}>
            <strong>Numéro :</strong> {editable.NUM}
          </p>
          <p style={{ margin: 0 }}>
            <strong>Nom :</strong> {editable.NOM}
          </p>
          <p style={{ margin: 0 }}>
            <strong>Plaque :</strong> {editable.PLAQUE}
          </p>
          <p style={{ margin: 0 }}>
            <strong>Statut :</strong>{" "}
            <span
              style={{
                display: "inline-block",
                padding: "2px 10px",
                borderRadius: 999,
                fontSize: 12,
                background: editable.GLOBAL === 1 ? "#dcfce7" : "#fee2e2",
                color: editable.GLOBAL === 1 ? "#166534" : "#991b1b",
              }}
            >
              {editable.GLOBAL === 1 ? "Actif" : "Inactif"}
            </span>
          </p>
        </div>

        {/* Onglets */}
        <div
          style={{
            marginBottom: 12,
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          {[
            { id: "base", label: "Base" },
            { id: "technique", label: "Technique" },
            { id: "fiscal", label: "Fiscal" },
            { id: "compteur", label: "Compteur" },
            { id: "assurance", label: "Assurance" },
            { id: "eurovignette", label: "Eurovignette" },
            { id: "transport", label: "Transport" },
            { id: "contact", label: "Contact" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "8px 14px",
                borderRadius: 999,
                border:
                  activeTab === tab.id ? "1px solid #2563eb" : "1px solid #d1d5db",
                background:
                  activeTab === tab.id ? "#eff6ff" : "rgba(249,250,251,0.9)",
                color: activeTab === tab.id ? "#1d4ed8" : "#374151",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Contenu de l’onglet */}
        {renderTabContent()}

        {/* Bas de page */}
        <div
          style={{
            marginTop: 20,
            display: "flex",
            gap: 12,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={handleSave}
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
            {saving ? "Enregistrement..." : "Enregistrer les modifications"}
          </button>
          <a href="/vehicules" style={{ fontSize: 14 }}>
            ⬅ Retour à la liste
          </a>
          {saveMessage && <span style={{ fontSize: 13 }}>{saveMessage}</span>}
        </div>
      </div>
    </div>
  )
}

const tabBoxStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: 10,
  padding: 16,
  marginBottom: 20,
  background: "white",
  fontSize: 14,
}
