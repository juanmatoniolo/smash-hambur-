"use client";
import { useEffect, useState } from "react";
import Loading from "@/components/Loading";
import { getDatos, saveDatos } from "@/lib/admin-data";
import { authError } from "@/lib/session";
import { Plus, X } from "lucide-react";
import { DEFAULT_AGREGADOS, MAX_AGREGADOS, SHIPPING_ZONES, envioLabel, localAgregados, fullAddress, instagramUrl, facebookUrl, waNumber } from "@/lib/site";
import { useDashboard } from "./DashboardShell";
import s from "./dashboard.module.css";

let rowSeq = 0;
// id local solo para las keys de React: el nombre puede cambiar mientras se escribe.
const newRow = (nombre = "", precio = "") => ({ id: ++rowSeq, nombre, precio });
const toRows = (list) => list.map((a) => newRow(a.nombre, String(a.precio)));

export default function DatosForm() {
  const { local } = useDashboard();
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState({ saving: false, msg: "", error: "" });

  useEffect(() => {
    getDatos(local)
      .then((d) =>
        setForm({
          nombre: d.nombre || "",
          whatsapp: d.whatsapp || "",
          direccion: d.direccion || "",
          alias: d.alias || "",
          costoEnvio: d.costoEnvio === null || d.costoEnvio === undefined ? "" : String(d.costoEnvio),
          costoEnvioFuera: d.costoEnvioFuera === null || d.costoEnvioFuera === undefined ? "" : String(d.costoEnvioFuera),
          redes: { instagram: d.redes?.instagram || "", facebook: d.redes?.facebook || "" },
          agregados: toRows(localAgregados(d.agregados)),
        })
      )
      .catch((e) => setStatus({ saving: false, msg: "", error: authError(e) }));
  }, [local]);

  if (!form) return status.error ? <p className="error-text">{status.error}</p> : <Loading />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setNested = (g, k) => (e) => setForm((f) => ({ ...f, [g]: { ...f[g], [k]: e.target.value } }));
  const wa = waNumber(form.whatsapp);
  const setAgregado = (i, k, v) =>
    setForm((f) => ({ ...f, agregados: f.agregados.map((a, j) => (j === i ? { ...a, [k]: v } : a)) }));

  async function submit(e) {
    e.preventDefault();
    setStatus({ saving: true, msg: "", error: "" });
    try {
      await saveDatos(local, form);
      setStatus({ saving: false, msg: "Guardado. La carta se actualiza en segundos.", error: "" });
    } catch (err) {
      setStatus({ saving: false, msg: "", error: authError(err) });
    }
  }

  return (
    <form className={s.stack} onSubmit={submit} noValidate>
      <h1 className={s.h1}>Datos del local</h1>

      <fieldset className={s.card}>
        <legend className={s.legend}>General</legend>
        <label className="field">
          <span>Nombre del local</span>
          <input className="input" value={form.nombre} onChange={set("nombre")} maxLength={80} placeholder="Smash Burger El Toro" />
        </label>
        <label className="field">
          <span>WhatsApp para pedidos</span>
          <input className="input" type="tel" inputMode="tel" value={form.whatsapp} onChange={set("whatsapp")} maxLength={30} placeholder="03456 15 123456" />
          <span className="hint">{form.whatsapp ? `Los pedidos llegan a wa.me/${wa}` : "Sin WhatsApp no se pueden enviar pedidos."}</span>
        </label>
        <label className="field">
          <span>Dirección</span>
          <input className="input" value={form.direccion} onChange={set("direccion")} maxLength={160} placeholder="Calle y número" />
          {form.direccion ? <span className="hint">Se muestra como: {fullAddress(form.direccion)}</span> : null}
        </label>
      </fieldset>

      <fieldset className={s.card}>
        <legend className={s.legend}>Cobro y envío</legend>
        <label className="field">
          <span>Alias para transferencias</span>
          <input className="input" value={form.alias} onChange={set("alias")} maxLength={60} placeholder="eltoro.smash" autoCapitalize="none" />
        </label>
        <div className="field">
          <div className={s.row2}>
            {SHIPPING_ZONES.map((z) => (
              <label key={z.id} className="field">
                <span>Envío {z.label.charAt(0).toLowerCase() + z.label.slice(1)} ($)</span>
                <input
                  className="input"
                  inputMode="numeric"
                  value={form[z.field]}
                  onChange={(e) => setForm((f) => ({ ...f, [z.field]: e.target.value.replace(/\D/g, "").slice(0, 9) }))}
                  placeholder="A confirmar"
                />
                <span className="hint">En la carta: {envioLabel(form[z.field])}</span>
              </label>
            ))}
          </div>
          <span className="hint">Vacío = a confirmar, 0 = gratis.</span>
        </div>
      </fieldset>

      <fieldset className={s.card}>
        <legend className={s.legend}>Agregados de las hamburguesas</legend>
        <p className="hint">El cliente los suma a cada burger y el precio se agrega al total. Si los quitás todos, la carta no ofrece agregados.</p>
        {form.agregados.map((a, i) => (
          <div key={a.id} className={s.agregado}>
            <label className="field">
              <span>Agregado</span>
              <input className="input" value={a.nombre} onChange={(e) => setAgregado(i, "nombre", e.target.value)} maxLength={40} placeholder="Ej: Bacon extreme" />
            </label>
            <label className="field">
              <span>Precio ($)</span>
              <input
                className="input"
                inputMode="numeric"
                value={a.precio}
                onChange={(e) => setAgregado(i, "precio", e.target.value.replace(/\D/g, "").slice(0, 9))}
                placeholder="0"
              />
            </label>
            <button
              type="button"
              className={s.iconAction}
              aria-label={`Quitar ${a.nombre || `agregado ${i + 1}`}`}
              onClick={() => setForm((f) => ({ ...f, agregados: f.agregados.filter((_, j) => j !== i) }))}
            >
              <X size={18} aria-hidden />
            </button>
          </div>
        ))}
        <div className={s.dayActions}>
          {form.agregados.length < MAX_AGREGADOS ? (
            <button type="button" className="btn btn-ghost" onClick={() => setForm((f) => ({ ...f, agregados: [...f.agregados, newRow()] }))}>
              <Plus size={18} aria-hidden /> Otro agregado
            </button>
          ) : null}
          {form.agregados.length === 0 ? (
            <button type="button" className="btn btn-ghost" onClick={() => setForm((f) => ({ ...f, agregados: toRows(DEFAULT_AGREGADOS) }))}>
              Cargar los de la carta impresa
            </button>
          ) : null}
        </div>
      </fieldset>

      <fieldset className={s.card}>
        <legend className={s.legend}>Redes</legend>
        <label className="field">
          <span>Instagram</span>
          <input className="input" value={form.redes.instagram} onChange={setNested("redes", "instagram")} placeholder="@eltoro.smash" autoCapitalize="none" />
          {form.redes.instagram ? <span className="hint">{instagramUrl(form.redes.instagram) || "No parece un usuario válido"}</span> : null}
        </label>
        <label className="field">
          <span>Facebook</span>
          <input className="input" value={form.redes.facebook} onChange={setNested("redes", "facebook")} placeholder="Página o link" autoCapitalize="none" />
          {form.redes.facebook ? <span className="hint">{facebookUrl(form.redes.facebook) || "No parece un link válido"}</span> : null}
        </label>
      </fieldset>

      <div className={s.saveBar}>
        {status.error ? (
          <p className="error-text" role="alert">
            {status.error}
          </p>
        ) : null}
        {status.msg ? (
          <p className={s.ok} role="status">
            {status.msg}
          </p>
        ) : null}
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={status.saving}>
          {status.saving ? "Guardando..." : "Guardar datos"}
        </button>
      </div>
    </form>
  );
}
