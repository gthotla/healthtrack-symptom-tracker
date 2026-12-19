/** Pure client-side validation helpers mirroring backend DTO rules. */

export interface SymptomFormValues {
  patientId: string;
  description: string;
  severity: string;
  timestamp: string;
}

export interface SymptomFormErrors {
  patientId?: string;
  description?: string;
  severity?: string;
  timestamp?: string;
}

export function validatePatientId(raw: string): string | undefined {
  const cleaned = raw.trim();
  if (!cleaned) {
    return "Patient ID is required.";
  }
  if (cleaned.length > 64) {
    return "Patient ID must be at most 64 characters.";
  }
  if (/\s/.test(cleaned)) {
    return "Patient ID cannot contain spaces.";
  }
  return undefined;
}

export function validateSymptomForm(values: SymptomFormValues): SymptomFormErrors {
  const errors: SymptomFormErrors = {};

  const patientError = validatePatientId(values.patientId);
  if (patientError) {
    errors.patientId = patientError;
  }

  const cleanedDesc = values.description.trim();
  if (!cleanedDesc) {
    errors.description = "Please enter a symptom description.";
  } else if (cleanedDesc.length > 1000) {
    errors.description = "Description must be at most 1000 characters.";
  }

  const parsedSeverity = Number(values.severity);
  if (values.severity.trim() === "" || Number.isNaN(parsedSeverity)) {
    errors.severity = "Severity must be a whole number between 1 and 10.";
  } else if (!Number.isInteger(parsedSeverity) || parsedSeverity < 1 || parsedSeverity > 10) {
    errors.severity = "Severity must be an integer from 1 to 10.";
  }

  const parsedDate = new Date(values.timestamp);
  if (!values.timestamp.trim() || Number.isNaN(parsedDate.getTime())) {
    errors.timestamp = "Please provide a valid date and time.";
  }

  return errors;
}

export function hasErrors(errors: SymptomFormErrors): boolean {
  return Object.keys(errors).length > 0;
}
