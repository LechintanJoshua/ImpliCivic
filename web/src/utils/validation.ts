export interface ValidationErrors {
  [field: string]: string | undefined;
}

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface RegisterFormValues {
  username: string;
  email: string;
  password: string;
}

export interface IncidentFormValues {
  title: string;
  category: string;
  description: string;
  address: string;
  latitude?: string;
  longitude?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function unicodeLength(text: string): number {
  return Array.from(text).length;
}

export function parseOptionalCoordinate(
  raw: string | undefined,
  min: number,
  max: number,
  label: string,
): { value: number | null; error?: string } {
  const trimmed = raw?.trim() ?? '';
  if (trimmed === '') {
    return { value: null };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return {
      value: null,
      error: `${label} trebuie să fie un număr între ${min} și ${max}.`,
    };
  }

  return { value: parsed };
}

export function validateLoginForm(values: LoginFormValues): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!values.email.trim()) {
    errors.email = 'Adresa de email este obligatorie.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Formatul adresei de email nu este valid.';
  }

  if (!values.password) {
    errors.password = 'Parola este obligatorie.';
  }

  return errors;
}

export function validateRegisterForm(values: RegisterFormValues): ValidationErrors {
  const errors: ValidationErrors = {};
  const username = values.username.trim();
  const email = values.email.trim();

  if (!username) {
    errors.username = 'Numele de utilizator este obligatoriu.';
  } else if (unicodeLength(username) > 50) {
    errors.username = 'Numele de utilizator poate avea maximum 50 de caractere.';
  }

  if (!email) {
    errors.email = 'Adresa de email este obligatorie.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Formatul adresei de email nu este valid.';
  } else if (unicodeLength(email) > 255) {
    errors.email = 'Adresa de email este prea lungă.';
  }

  if (!values.password) {
    errors.password = 'Parola este obligatorie.';
  } else if (values.password.length < 6 || values.password.length > 72) {
    errors.password = 'Parola trebuie să aibă între 6 și 72 de caractere.';
  }

  return errors;
}

export function validateIncidentForm(values: IncidentFormValues): ValidationErrors {
  const errors: ValidationErrors = {};
  const title = values.title.trim();
  const category = values.category.trim();
  const description = values.description.trim();
  const address = values.address.trim();

  if (!title) {
    errors.title = 'Titlul sesizării este obligatoriu.';
  } else if (unicodeLength(title) > 200) {
    errors.title = 'Titlul nu poate depăși 200 de caractere.';
  }

  if (!category) {
    errors.category = 'Categoria este obligatorie.';
  } else if (unicodeLength(category) > 50) {
    errors.category = 'Categoria nu poate depăși 50 de caractere.';
  }

  if (!description) {
    errors.description = 'Descrierea problemei este obligatorie.';
  }

  if (!address) {
    errors.address = 'Adresa este obligatorie.';
  } else if (unicodeLength(address) > 255) {
    errors.address = 'Adresa nu poate depăși 255 de caractere.';
  }

  const latResult = parseOptionalCoordinate(values.latitude, -90, 90, 'Latitudinea');
  if (latResult.error) {
    errors.latitude = latResult.error;
  }

  const lngResult = parseOptionalCoordinate(values.longitude, -180, 180, 'Longitudinea');
  if (lngResult.error) {
    errors.longitude = lngResult.error;
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.values(errors).some((msg) => Boolean(msg));
}
