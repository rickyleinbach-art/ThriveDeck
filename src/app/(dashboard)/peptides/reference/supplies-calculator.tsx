"use client";

import { useMemo, useState } from "react";
import { Info, PackageCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import { formatNumber, type TargetUnit, type VialUnit } from "@/lib/peptides/reconstitution";
import {
  BAC_WATER_VIAL_ML,
  CADENCE_PRESETS,
  SOLVENT_BEYOND_USE_DAYS,
  bacWaterVials,
  planSupplies,
} from "@/lib/peptides/supplies";

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <div className="mt-1.5 flex gap-2">{children}</div>
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
  lead = false,
}: {
  label: string;
  value: string;
  unit?: string;
  lead?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border p-3",
        lead
          ? "border-primary/40 bg-primary/10"
          : "border-border bg-muted/40"
      )}
    >
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          "mt-1 text-xl font-semibold tabular-nums",
          lead && "text-primary"
        )}
      >
        {value}
        {unit && (
          <span className="ml-1 text-xs font-normal text-muted-foreground">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

// What to have on hand before a run starts. The dose is always something the
// user types — this plans around it, it does not propose one.
export function SuppliesCalculator({
  initialVialStrength = "10",
  initialSolventMl = "2",
}: {
  initialVialStrength?: string;
  initialSolventMl?: string;
}) {
  const [vialStrength, setVialStrength] = useState(initialVialStrength);
  const [vialUnit, setVialUnit] = useState<VialUnit>("mg");
  const [solventMl, setSolventMl] = useState(initialSolventMl);
  const [dose, setDose] = useState("250");
  const [doseUnit, setDoseUnit] = useState<TargetUnit>("mcg");
  const [perWeek, setPerWeek] = useState("7");
  const [weeks, setWeeks] = useState("8");
  const [beyondUseDays, setBeyondUseDays] = useState("28");
  const [bacVialMl, setBacVialMl] = useState("30");

  const result = useMemo(
    () =>
      planSupplies({
        vialStrength: parseFloat(vialStrength),
        vialUnit,
        solventMl: parseFloat(solventMl),
        dosePerInjection: parseFloat(dose),
        doseUnit,
        injectionsPerWeek: parseFloat(perWeek),
        weeks: parseFloat(weeks),
        beyondUseDays: parseFloat(beyondUseDays),
      }),
    [vialStrength, vialUnit, solventMl, dose, doseUnit, perWeek, weeks, beyondUseDays]
  );

  const waterVials =
    result.bacWaterMl != null
      ? bacWaterVials(result.bacWaterMl, parseFloat(bacVialMl))
      : null;

  const n = (v: number | null, d = 0) => (v == null ? "—" : formatNumber(v, d));

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold">Plan a run</h3>
        <p className="text-xs text-muted-foreground">
          Your vial, your dose, your cycle length
        </p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Vial strength" htmlFor="sup-strength">
          <Input
            id="sup-strength"
            type="number"
            min="0"
            step="any"
            value={vialStrength}
            onChange={(e) => setVialStrength(e.target.value)}
          />
          <Select
            aria-label="Vial strength unit"
            value={vialUnit}
            onChange={(e) => setVialUnit(e.target.value as VialUnit)}
            className="w-24"
          >
            <option value="mg">mg</option>
            <option value="iu">IU</option>
          </Select>
        </Field>

        <Field label="Solvent per vial" htmlFor="sup-solvent">
          <Input
            id="sup-solvent"
            type="number"
            min="0"
            step="any"
            value={solventMl}
            onChange={(e) => setSolventMl(e.target.value)}
          />
          <Select aria-label="Solvent unit" disabled className="w-24">
            <option>mL</option>
          </Select>
        </Field>

        <Field label="Your dose, per injection" htmlFor="sup-dose">
          <Input
            id="sup-dose"
            type="number"
            min="0"
            step="any"
            value={dose}
            onChange={(e) => setDose(e.target.value)}
          />
          <Select
            aria-label="Dose unit"
            value={doseUnit}
            onChange={(e) => setDoseUnit(e.target.value as TargetUnit)}
            className="w-24"
          >
            <option value="mcg">mcg</option>
            <option value="mg">mg</option>
            <option value="iu">IU</option>
          </Select>
        </Field>

        <Field label="How often" htmlFor="sup-cadence">
          <Select
            id="sup-cadence"
            value={perWeek}
            onChange={(e) => setPerWeek(e.target.value)}
          >
            {CADENCE_PRESETS.map((c) => (
              <option key={c.label} value={String(c.perWeek)}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Cycle length" htmlFor="sup-weeks">
          <Input
            id="sup-weeks"
            type="number"
            min="1"
            step="1"
            value={weeks}
            onChange={(e) => setWeeks(e.target.value)}
          />
          <Select aria-label="Cycle unit" disabled className="w-24">
            <option>weeks</option>
          </Select>
        </Field>

        <Field label="Vial good for, once mixed" htmlFor="sup-bud">
          <Select
            id="sup-bud"
            value={beyondUseDays}
            onChange={(e) => setBeyondUseDays(e.target.value)}
          >
            {SOLVENT_BEYOND_USE_DAYS.map((s) => (
              <option key={s.label} value={String(s.days)}>
                {s.days} days — {s.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {result.unitMismatch ? (
        <p className="mt-5 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
          <Icon icon={Info} size="sm" className="mt-0.5 shrink-0" />
          <span>{result.unitMismatch}</span>
        </p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat lead label="Vials to buy" value={n(result.vialsNeeded)} />
            <Stat
              label="Syringes"
              value={n(result.syringesNeeded)}
              unit="one per dose"
            />
            <Stat
              label="Bacteriostatic water"
              value={n(result.bacWaterMl, 1)}
              unit="mL"
            />
            <Stat label="Total injections" value={n(result.totalInjections)} />
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Stat
              label="Doses per vial"
              value={n(result.dosesPerVial)}
              unit={
                result.limitingFactor === "shelf-life"
                  ? "capped by shelf life"
                  : "capped by volume"
              }
            />
            <Stat
              label="Vial holds"
              value={n(result.dosesPerVialByVolume)}
              unit="doses"
            />
            <Stat
              label="Draw per dose"
              value={n(result.syringeUnitsPerDose, 1)}
              unit="units"
            />
          </div>

          {waterVials != null && result.bacWaterMl != null && (
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Icon icon={PackageCheck} size="sm" className="text-primary" />
              <span>
                That is{" "}
                <span className="font-medium text-foreground">
                  {waterVials} × {bacVialMl} mL
                </span>{" "}
                bacteriostatic water {waterVials === 1 ? "vial" : "vials"}.
              </span>
              <Select
                aria-label="Bacteriostatic water vial size"
                value={bacVialMl}
                onChange={(e) => setBacVialMl(e.target.value)}
                className="h-8 w-auto py-0 text-xs"
              >
                {BAC_WATER_VIAL_ML.map((ml) => (
                  <option key={ml} value={String(ml)}>
                    {ml} mL vials
                  </option>
                ))}
              </Select>
            </p>
          )}

          {result.wastedDoses > 0 && (
            <p className="mt-3 rounded-xl border border-border bg-muted/40 p-3 text-sm">
              <span className="font-medium">
                {result.wastedDoses} doses go unused
              </span>{" "}
              across the run — paid for, but past the vial&apos;s shelf life
              before they come up.
            </p>
          )}

          {result.notes.map((note) => (
            <p
              key={note}
              className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300"
            >
              <Icon icon={Info} size="sm" className="mt-0.5 shrink-0" />
              <span>{note}</span>
            </p>
          ))}
        </>
      )}
    </div>
  );
}
