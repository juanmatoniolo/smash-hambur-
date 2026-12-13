"use client";
import { useState } from "react";
import Sheet from "@/components/ui/Sheet";
import Stepper from "@/components/ui/Stepper";
import ShareButton from "@/components/ui/ShareButton";
import { addItem } from "@/lib/cart";
import {
  MAX_AGREGADO_QTY,
  SITE_NAME,
  acceptsAgregados,
  agregadosPrice,
  baseMeats,
  formatPrice,
  includesFries,
  isCustomizable,
  linePrice,
  meatLabel,
  meatOptions,
  pickAgregados,
  productPath,
} from "@/lib/site";
import ProductImage from "./ProductImage";
import { Price } from "./ProductRow";
import s from "./menu.module.css";

function ProductForm({ product, agregados, onAdded }) {
  const custom = isCustomizable(product);
  const base = baseMeats(product);
  const extrasList = acceptsAgregados(product) ? agregados || [] : [];
  const [meats, setMeats] = useState(base);
  const [qty, setQty] = useState(1);
  const [nota, setNota] = useState("");
  const [extras, setExtras] = useState({});

  const picked = pickAgregados(extras, extrasList);
  const unit = linePrice(product, { meats }) + agregadosPrice(picked);
  const total = unit * qty;

  function add() {
    addItem({ id: product.id, qty, meats: custom ? meats : null, nota, extras: extrasList.length ? extras : null });
    onAdded(qty);
  }

  const meatList = meatOptions(product);

  return (
    <>
      <ProductImage src={product.imagen} alt={product.nombre} width={960} ratio="16 / 10" className={s.sheetImg} eager />
      <div className={s.sheetHead}>
        <p className={s.sheetName} aria-hidden="true">
          {product.nombre}
        </p>
        <Price product={product} big />
      </div>
      {product.descripcion ? <p className={s.sheetDesc}>{product.descripcion}</p> : null}
      {includesFries(product) ? <p className={s.fries}>Incluye papas fritas</p> : null}

      {custom && meatList.length > 1 ? (
        <fieldset className={s.optGroup}>
          <legend className={s.optLegend}>Cantidad de carnes</legend>
          <div className={s.optList}>
            {meatList.map((n) => (
              <label key={n} className={s.opt}>
                <input type="radio" name="meats" value={n} checked={meats === n} onChange={() => setMeats(n)} />
                <span className={s.optLabel}>{meatLabel(n)}</span>
                <span className={s.optPrice}>{formatPrice(linePrice(product, { meats: n }))}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      {extrasList.length ? (
        <fieldset className={s.optGroup}>
          <legend className={s.optLegend}>Agregados</legend>
          <ul className={s.optList}>
            {extrasList.map((a) => {
              const n = extras[a.key] || 0;
              return (
                <li key={a.key} className={s.extra} data-active={n > 0 ? "true" : "false"}>
                  <span className={s.extraText}>
                    <span className={s.optLabel}>{a.nombre}</span>
                    <span className={s.optPrice}>+{formatPrice(a.precio)}</span>
                  </span>
                  <Stepper
                    size="sm"
                    min={0}
                    max={MAX_AGREGADO_QTY}
                    value={n}
                    label={a.nombre}
                    onChange={(v) => setExtras((e) => ({ ...e, [a.key]: v }))}
                  />
                </li>
              );
            })}
          </ul>
        </fieldset>
      ) : null}

      <label className={`field ${s.notes}`}>
        <span>Aclaraciones</span>
        <textarea
          className="input"
          value={nota}
          maxLength={200}
          onChange={(e) => setNota(e.target.value)}
          placeholder="Ej: sin cebolla, bien cocida"
          rows={2}
        />
      </label>

      <div className={s.addBar}>
        <Stepper value={qty} onChange={setQty} max={20} />
        <button type="button" className="btn btn-primary btn-lg" onClick={add} style={{ flex: 1 }}>
          Agregar {formatPrice(total)}
        </button>
      </div>

      <div className={s.shareRow}>
        <ShareButton title={product.nombre} text={`Mirá ${product.nombre} en ${SITE_NAME}`} path={productPath(product.id)} />
      </div>
    </>
  );
}

export default function ProductSheet({ product, agregados, onClose, onAdded }) {
  return (
    <Sheet open={Boolean(product)} onClose={onClose} title={product?.nombre || "Producto"} hideTitle>
      {product ? (
        <ProductForm
          key={product.id}
          product={product}
          agregados={agregados}
          onAdded={(qty) => {
            onAdded?.(product, qty);
            onClose();
          }}
        />
      ) : null}
    </Sheet>
  );
}
