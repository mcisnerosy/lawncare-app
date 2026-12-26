import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/client";
import { errorText } from "../data/errorText";

type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export interface Field {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "password" | "textarea" | "select";
  defaultValue?: string | number | null;
  options?: { value: string | number; label: string }[];
  isOptional?: boolean;
  // Shown when the browser says the value breaks the type, pattern, or range below.
  invalidMessage?: string;
  pattern?: string;
  min?: number;
  max?: number;
  step?: number;
  minLength?: number;
  maxLength?: number;
  autoComplete?: string;
}

interface EntityFormProps {
  fields: Field[];
  submitLabel: string;
  onSubmit: (values: Record<string, string>) => Promise<void>;
  onCancel?: () => void;
  // Lets a form explain a specific failure, otherwise a general message is shown.
  describeError?: (error: unknown) => string | undefined;
  // Extra content between the fields and the buttons.
  children?: ReactNode;
}

// Every form in the app is a list of fields passed to this component, so labels,
// validation, and error announcements work the same way everywhere.
export function EntityForm({ fields, submitLabel, onSubmit, onCancel, describeError, children }: EntityFormProps)
{
  const { t } = useTranslation();
  const formId = useId();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>();
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // The browser decides what is valid, we only supply the translated text.
  function findProblem(field: Field, element: FieldElement): string | undefined
  {
    if (element.validity.badInput)
    {
      return field.invalidMessage ?? t("errors.invalid");
    }

    if (!element.value.trim())
    {
      return field.isOptional ? undefined : t("errors.required");
    }

    return element.validity.valid ? undefined : field.invalidMessage ?? t("errors.invalid");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>)
  {
    event.preventDefault();

    if (isSubmitting)
    {
      return;
    }

    const form = event.currentTarget;
    const elementOf = (name: string) => form.elements.namedItem(name) as FieldElement;

    function showErrors(found: [string, string][])
    {
      setErrors(Object.fromEntries(found));
      elementOf(found[0][0]).focus();
    }

    const problems = fields.flatMap((field): [string, string][] =>
    {
      const problem = findProblem(field, elementOf(field.name));
      return problem ? [[field.name, problem]] : [];
    });

    setFormError(undefined);

    if (problems.length > 0)
    {
      showErrors(problems);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try
    {
      await onSubmit(Object.fromEntries(fields.map((field) =>
      {
        const { value } = elementOf(field.name);
        // Spaces can be a real part of a password.
        return [field.name, field.type === "password" ? value : value.trim()];
      })));
    }
    catch (error)
    {
      const rejected = fields.filter((field) => error instanceof ApiError && error.invalidFields.includes(field.name));

      if (rejected.length > 0)
      {
        showErrors(rejected.map((field) => [field.name, field.invalidMessage ?? t("errors.invalid")]));
      }
      else
      {
        setFormError(describeError?.(error) ?? errorText(error));
      }
    }
    finally
    {
      setIsSubmitting(false);
    }
  }

  function renderInput(field: Field)
  {
    const { name, type = "text", options, defaultValue, pattern, min, max, step, minLength, maxLength, autoComplete = "off" } = field;
    const id = `${formId}-${name}`;

    const shared = {
      id,
      name,
      required: !field.isOptional,
      defaultValue: defaultValue ?? "",
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${id}-error` : undefined,
    };

    if (type === "select")
    {
      return (
        // When the options change, the browser would silently pick another one. A new
        // key starts the field over, so the user chooses again.
        <select {...shared} key={options?.map((option) => option.value).join()}>
          <option value="" disabled>{t("fields.choose")}</option>
          {options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      );
    }

    if (type === "textarea")
    {
      return <textarea {...shared} {...{ minLength, maxLength }} rows={3} />;
    }

    if (type === "password")
    {
      return (
        <span className="password-field">
          <input {...shared} {...{ minLength, maxLength, autoComplete }} type={showPasswords ? "text" : "password"} />
          <button
            type="button"
            aria-label={t("password.show")}
            aria-pressed={showPasswords}
            onClick={() => setShowPasswords(!showPasswords)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12Z" />
              <circle cx="12" cy="12" r="3" />
              {showPasswords && <path d="M4 20 20 4" />}
            </svg>
          </button>
        </span>
      );
    }

    return <input {...shared} {...{ type, pattern, min, max, step, minLength, maxLength, autoComplete }} />;
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit} noValidate>
      {fields.map((field) => (
        <div className="field" key={field.name}>
          <label htmlFor={`${formId}-${field.name}`}>
            {field.isOptional ? t("fields.optional", { label: field.label }) : field.label}
          </label>
          {renderInput(field)}
          {errors[field.name] && (
            <p className="error-text" id={`${formId}-${field.name}-error`}>{errors[field.name]}</p>
          )}
        </div>
      ))}

      {children}

      <p className="error-text" role="alert">{formError}</p>

      <div className="form-buttons">
        <button type="submit" className="primary-button" aria-disabled={isSubmitting}>{submitLabel}</button>
        {onCancel && <button type="button" className="text-button" onClick={onCancel}>{t("actions.cancel")}</button>}
      </div>
    </form>
  );
}
