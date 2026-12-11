import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { CheckoutFormValues } from "@/schemas/address";
import { INDIAN_STATES } from "@/utils/constants";
import { FormField } from "./FormField";
import { SelectField } from "./SelectField";

interface Props { prefix: "shipping" | "billing"; register: UseFormRegister<CheckoutFormValues>; errors: FieldErrors<CheckoutFormValues>; autoCompletePrefix: "shipping" | "billing" }

/** Reusable address block used for both shipping and billing. */
export const AddressFields = ({ prefix, register, errors, autoCompletePrefix: ac }: Props) => {
  const e = errors[prefix] as Record<string, { message?: string }> | undefined;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField label="Full name" className="sm:col-span-2" autoComplete={`${ac} name`} error={e?.fullName?.message} {...register(`${prefix}.fullName`)} />
      <FormField label="Mobile number" inputMode="tel" maxLength={10} autoComplete={`${ac} tel-national`} error={e?.phone?.message} {...register(`${prefix}.phone`)} />
      <FormField label="PIN code" inputMode="numeric" maxLength={6} autoComplete={`${ac} postal-code`} error={e?.postalCode?.message} {...register(`${prefix}.postalCode`)} />
      <FormField label="Address" className="sm:col-span-2" autoComplete={`${ac} address-line1`} placeholder="House no., building, street" error={e?.line1?.message} {...register(`${prefix}.line1`)} />
      <FormField label="Apartment, landmark (optional)" className="sm:col-span-2" autoComplete={`${ac} address-line2`} error={e?.line2?.message} {...register(`${prefix}.line2`)} />
      <FormField label="City" autoComplete={`${ac} address-level2`} error={e?.city?.message} {...register(`${prefix}.city`)} />
      <SelectField label="State" options={INDIAN_STATES} autoComplete={`${ac} address-level1`} error={e?.state?.message} {...register(`${prefix}.state`)} />
    </div>
  );
};

