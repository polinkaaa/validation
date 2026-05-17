import { reactive, computed, watch, type ComputedRef } from "vue";

export type ValidationRule = (value: any, allValues: Record<string, any>) => true | string;

export interface FieldConfig {
    rules: ValidationRule[]
}

export type ValidationSchema = Record<string, FieldConfig>;

export interface FormOptions {
    validateOnInput?: boolean;
    validateImmediately?: boolean;
    focusErrorField?: boolean;
}

export interface FormReturn {
    values: Record<string, any>;
    errors: Record<string, string>;
    validateField: (fieldName: string) => boolean;
    validateForm: () => boolean;
    focusFirstError: () => void;
    isValid: ComputedRef<boolean>;
    resetForm: () => void;
}

export function useFormValidation(
    initialValues: Record<string, any>,
    validationSchema: ValidationSchema,
    options: FormOptions = {}
): FormReturn {
    const {
        validateOnInput = true,
        validateImmediately = false
    } = options;

    const values = reactive({ ...initialValues });
    const errors = reactive<Record<string, string>>({});

    for (const key of Object.keys(initialValues)) {
        errors[key] = '';
    }

    function validateField(fieldName: string): boolean {
        const config = validationSchema[fieldName];
        if (!config || !config.rules || config.rules.length === 0) {
            errors[fieldName] = '';
            return true;
        }

        const value = values[fieldName];
        const allValues = values;

        for (const rule of config.rules) {
            const result = rule(value, allValues);
            if (result !== true) {
                errors[fieldName] = result;
                return false;
            }
        }

        errors[fieldName] = '';
        return true;
    }

    function validateForm(): boolean {
        let allValid = true;
        for (const fieldName of Object.keys(validationSchema)) {
            if (!validateField(fieldName)) {
                allValid = false;
            }
        }

        return allValid;
    }

    function focusFirstError(): void {
        const firstErrorField = Object.keys(errors).find(key => errors[key] !== '');
        if (firstErrorField) {
            const element = document.querySelector(`[name="${firstErrorField}"]`) as HTMLElement;
            if (element && typeof element.focus === 'function') {
                element.focus();
            }
        }
    }

    if (validateOnInput) {
        for (const fieldName of Object.keys(initialValues)) {
            watch(
                () => values[fieldName],
                () => validateField(fieldName)
            )
        }
    }

    if (validateImmediately) {
        validateForm();
    }

    const isValid = computed<boolean>(() => {
        for (const err of Object.values(errors)) {
            if (err !== '') return false;
        }
        return true;
    })

    function resetForm(): void {
        Object.assign(values, initialValues);
        for (const field of Object.keys(errors)) {
            errors[field] = ''
        }
    }

    return {
        values,
        errors,
        validateField,
        validateForm,
        focusFirstError,
        isValid,
        resetForm
    }
}